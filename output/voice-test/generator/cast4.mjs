// usage: node more.mjs <kokoro folder> <output folder>
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const [, , kdir, out] = process.argv;
const req = createRequire(path.join(kdir, 'package.json'));
const { KokoroTTS } = await import(pathToFileURL(path.join(kdir, 'node_modules/kokoro-js/dist/kokoro.js')));
const hf = await import(pathToFileURL(req.resolve('@huggingface/transformers').replace(/\.cjs$/, '.mjs')));
hf.env.cacheDir = path.join(kdir, 'models');
hf.env.allowRemoteModels = false; // everything is already on disk

const LINE = 'The relay is flashing again. The lamps went out while I was on the bridge!';
const SR = 24000;
const vec = (id) => { const b = fs.readFileSync(path.join(kdir, 'node_modules/kokoro-js/voices', id + '.bin')); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };

const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'fp32', device: 'cpu' });

// Capture the phoneme ids for each accent, so blends can be run with a mixed style vector.
const ids = {};
const orig = tts.generate_from_ids.bind(tts);
let want = null;
tts.generate_from_ids = (i, o) => { if (want) ids[want] = i; return orig(i, o); };
async function blend(mix, speed) {
  const t = ids.a;
  const off = 256 * Math.min(Math.max(t.dims.at(-1) - 2, 0), 509);
  const st = new Float32Array(256);
  for (const [id, w] of mix) { const v = vec(id); for (let k = 0; k < 256; k++) st[k] += v[off + k] * w; }
  const { waveform } = await tts.model({ input_ids: t, style: new hf.Tensor('float32', st, [1, 256]), speed: new hf.Tensor('float32', [speed], [1]) });
  return waveform.data;
}

function finish(x) {
  let peak = 0;
  for (const v of x) peak = Math.max(peak, Math.abs(v));
  const th = peak * 0.015;
  let s = x.findIndex((v) => Math.abs(v) > th), e = x.findLastIndex((v) => Math.abs(v) > th);
  s = Math.max(0, s - SR * 0.06 | 0); e = Math.min(x.length, e + SR * 0.18 | 0);
  const g = 10 ** (-1.5 / 20) / peak;
  return x.slice(s, e).map((v) => v * g);
}
function f0(y) { // median pitch by normalized autocorrelation over 40 ms frames
  const N = 960, r = [];
  for (let p = 0; p + N * 2 < y.length; p += 480) {
    let en = 0; for (let i = 0; i < N; i++) en += y[p + i] ** 2;
    if (en / N < 0.002) continue;
    let best = 0, lag = 0;
    const c = [];
    for (let L = 60; L <= 340; L++) {
      let a = 0, b = 0; for (let i = 0; i < N; i++) { a += y[p + i] * y[p + i + L]; b += y[p + i + L] ** 2; }
      c[L] = a / Math.sqrt(en * b + 1e-9); if (c[L] > best) { best = c[L]; lag = L; }
    }
    if (best < 0.6) continue;
    for (let L = 61; L < lag; L++) if (c[L] > best * 0.93 && c[L] > c[L - 1] && c[L] >= c[L + 1]) { lag = L; break; }
    r.push(SR / lag);
  }
  r.sort((a, b) => a - b);
  return { mid: Math.round(r[r.length >> 1]), lo: Math.round(r[r.length * 0.1 | 0]), hi: Math.round(r[r.length * 0.9 | 0]) };
}
function wav(file, y) {
  const n = y.length, b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28);
  b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, y[i])) * 32767), 44 + i * 2);
  fs.writeFileSync(file, b);
}

fs.mkdirSync(out, { recursive: true });
const rows = [];
const add = (key, name, group, x) => {
  const y = finish(x); wav(path.join(out, key + '.wav'), y);
  const row = { key, name, group, sec: +(y.length / SR).toFixed(2), ...f0(y) };
  rows.push(row); console.log(JSON.stringify(row));
};

// Raise pitch and vocal-tract size together by resampling; the model speaks slower first so the timing stays natural.
function raise(x, r) {
  if (r === 1) return x;
  const n = Math.floor((x.length - 1) / r), y = new Float32Array(n), H = 16, fc = Math.min(1, 1 / r);
  for (let k = 0; k < n; k++) {
    const p = k * r, c = Math.floor(p); let v = 0;
    for (let q = c - H + 1; q <= c + H; q++) {
      if (q < 0 || q >= x.length) continue;
      const d = p - q, a = Math.PI * d * fc;
      v += x[q] * fc * (a === 0 ? 1 : Math.sin(a) / a) * (0.5 + 0.5 * Math.cos(Math.PI * d / H));
    }
    y[k] = v;
  }
  return y;
}

const rmsTo = (x) => { // trim, then match loudness across voices (speech RMS about -20 dBFS, peak at most -1.5 dB)
  let y = finish(x), act = 0, n = 0, pk = 0;
  for (const v of y) { pk = Math.max(pk, Math.abs(v)); if (Math.abs(v) > 0.02) { act += v * v; n++; } }
  const g = Math.min(0.1 * 1.25 / Math.sqrt(act / n), 0.84 / pk);
  return y.map((v) => v * g);
};
const SC = {
  goro: [['goro', 'Jin. The kettle has gone cold twice.'], ['jin', LINE], ['goro', 'Then today is a good day to be steady. A short lesson.'],
    ['goro', 'Move on the tiles. Use light blasts, then hold one and let it go. Guard when you mean to. Come close and strike.'],
    ['goro', 'If you catch a blast the moment you raise your guard, it goes back where it came from. Pretty, but not required.']],
  renzai: [['renzai', 'Took you long enough, Jin.'], ['renzai', "Goro says we spar until one of us can't stand. I've been practicing something new."],
    ['jin', 'You say that every time.'], ['renzai', 'And this time I mean it. Ready?']],
};
const seen = {};
async function idsFor(text, acc) {
  if (seen[acc + text]) return seen[acc + text];
  want = acc; await tts.generate(text, { voice: acc === 'b' ? 'bm_lewis' : 'am_onyx' }); want = null;
  return (seen[acc + text] = ids[acc]);
}
// v: { mix, r: voice raise (<1 lowers), speed, acc }
async function say(text, v) {
  ids.a = await idsFor(text, v.acc || 'a');
  const dry = finish(raise(await blend(v.mix, v.speed / v.r), v.r));
  return level(clarity(v.low ? lowGrowl(dry, v.low) : growl(dry, v.growl || 0), v.clear || 0));
}

// Guttural growl: a half-pitch pulse that follows the voice, light noise roughness, warm saturation.
function growl(x, depth) {
  if (!depth) return x;
  const hop = 240, N = 960, tr = [];
  let last = 95;
  for (let p = 0; p < x.length; p += hop) {
    let best = 0, lag = 0, en = 0;
    if (p + N + 340 < x.length) {
      for (let i = 0; i < N; i++) en += x[p + i] ** 2;
      if (en / N > 5e-4) for (let L = 120; L <= 340; L += 2) {
        let a = 0, b = 0; for (let i = 0; i < N; i += 2) { a += x[p + i] * x[p + i + L]; b += x[p + i + L] ** 2; }
        const c = a / Math.sqrt(en / 2 * b + 1e-9); if (c > best) { best = c; lag = L; }
      }
    }
    if (best > 0.55) last += 0.5 * (SR / lag - last);
    tr.push([last, best > 0.5 ? 1 : 0]);
  }
  let ph = 0, n1 = 0, amt = 0, seed = 7;
  const y = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) {
    const [f, v] = tr[Math.min(tr.length - 1, i / hop | 0)];
    seed = (seed * 1664525 + 1013904223) >>> 0;
    n1 += 0.012 * ((seed / 2 ** 32 * 2 - 1) - n1);      // slow noise, so the growl is uneven
    amt += 0.002 * (v - amt);
    ph += (f / 2) * (1 + n1 * 2.2) / SR;
    const pulse = 0.5 + 0.5 * Math.cos(2 * Math.PI * ph);
    const g = 1 - amt * depth * pulse * (1 + n1 * 1.5);
    y[i] = Math.tanh(x[i] * g * (1.4 + depth * 2)) ;
  }
  return y;
}

// --- clarity: RBJ biquads, zero-latency
function bq(x, type, f, gain = 0, Q = 0.707) {
  const A = 10 ** (gain / 40), w = 2 * Math.PI * f / SR, c = Math.cos(w), sn = Math.sin(w), al = sn / (2 * Q), sq = 2 * Math.sqrt(A) * al;
  let b, a;
  if (type === 'hp') { b = [(1 + c) / 2, -(1 + c), (1 + c) / 2]; a = [1 + al, -2 * c, 1 - al]; }
  else if (type === 'lp') { b = [(1 - c) / 2, 1 - c, (1 - c) / 2]; a = [1 + al, -2 * c, 1 - al]; }
  else if (type === 'peak') { b = [1 + al * A, -2 * c, 1 - al * A]; a = [1 + al / A, -2 * c, 1 - al / A]; }
  else { b = [A * ((A + 1) + (A - 1) * c + sq), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - sq)]; a = [(A + 1) - (A - 1) * c + sq, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - sq]; } // high shelf
  const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) { const v = (b[0] * x[i] + b[1] * x1 + b[2] * x2 - a[1] * y1 - a[2] * y2) / a[0]; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; }
  return y;
}
const plus = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
// Growl only below ~1 kHz (subtractive split, so it adds back up exactly); consonants stay clean.
function lowGrowl(x, depth) {
  let lo = bq(bq(x, 'lp', 1000), 'lp', 1000);
  const hi = plus(x, lo, -1);
  let pk0 = 0, g = growl(lo, depth), e0 = 0, e1 = 0;
  for (let i = 0; i < lo.length; i++) { e0 += lo[i] ** 2; e1 += g[i] ** 2; }
  const k = Math.sqrt(e0 / e1);
  return plus(hi, g, k);
}
function clarity(x, n) { // n: 0 none .. 1 full .. 1.4 strong
  if (!n) return x;
  let y = bq(x, 'peak', 280, -4.5 * n, 0.9);           // less mud
  y = bq(y, 'peak', 1500, 2 * n, 0.8);                 // vowel definition
  y = bq(y, 'peak', 3000, 6 * n, 0.7);                 // consonants, presence
  y = bq(y, 'hs', 6000, 5 * n);                        // air
  const band = bq(bq(x, 'hp', 1800), 'lp', 4500);      // exciter: new harmonics from the 2-4 kHz band
  const ex = bq(band.map((v) => Math.tanh(v * 9) / 9 - v * 0.6), 'hp', 3500);
  return plus(y, ex, 1.2 * n);
}

// Equal loudness for processed voices: RMS over the voiced part, then a 3 ms look-ahead limiter at -1.5 dB.
function level(x, target = 0.115, ceil = 0.84) {
  let y = x;
  for (let pass = 0; pass < 3; pass++) {
    let act = 0, n = 0;
    const fr = 480, es = [];
    for (let p = 0; p + fr <= y.length; p += fr) { let e = 0; for (let i = 0; i < fr; i++) e += y[p + i] ** 2; es.push(e / fr); }
    const th = Math.max(...es) * 0.01;
    for (const e of es) if (e > th) { act += e; n++; }
    const g = target / Math.sqrt(act / n);
    const z = y.map((v) => v * g), L = 72, out2 = new Float32Array(z.length);
    const need = new Float32Array(z.length);
    for (let i = 0; i < z.length; i++) need[i] = Math.min(1, ceil / (Math.abs(z[i]) + 1e-9));
    const min = new Float32Array(z.length);
    for (let i = 0; i < z.length; i++) { let m = 1; for (let k = i; k <= i + L && k < z.length; k++) if (need[k] < m) m = need[k]; min[i] = m; }
    let cur = 1;
    const att = Math.exp(-1 / 18), rel = Math.exp(-1 / 1400);
    for (let i = 0; i < z.length; i++) { cur = min[i] < cur ? att * cur + (1 - att) * min[i] : rel * cur + (1 - rel) * min[i]; out2[i] = Math.max(-ceil, Math.min(ceil, z[i] * Math.min(cur, 1))); }
    y = out2;
  }
  return y;
}
const JIN = { mix: [['am_onyx', .7], ['am_eric', .3]], r: 1.1, speed: 1.12 };
const C = {
  goro: [],
  renzai: [
    ['before', 'Onyx, heavy growl (before)', { mix: [['am_onyx', 1]], r: .96, speed: 1.03, growl: .75 }],
    ['eq', '1. Same voice, brightened', { mix: [['am_onyx', 1]], r: .96, speed: 1.03, growl: .75, clear: 1 }],
    ['low', '2. Growl kept low, brightened', { mix: [['am_onyx', 1]], r: .96, speed: 1.03, low: .8, clear: 1 }],
    ['low-strong', '3. Growl kept low, brightest', { mix: [['am_onyx', 1]], r: .96, speed: 1.03, low: .8, clear: 1.4 }],
    ['low-heavy', '4. Heavier low growl, brightened', { mix: [['am_onyx', 1]], r: .96, speed: 1.03, low: .95, clear: 1.1 }],
    ['natural', '5. Onyx at natural depth, low growl, brightened', { mix: [['am_onyx', 1]], r: 1, speed: 1.04, low: .85, clear: 1 }],
    ['fen', '6. Onyx + 20% Fenrir, low growl, brightened', { mix: [['am_onyx', .8], ['am_fenrir', .2]], r: .93, speed: 1.04, low: .85, clear: 1 }],
    ['echo', '7. Onyx + 25% Echo, low growl, brightened', { mix: [['am_onyx', .75], ['am_echo', .25]], r: .94, speed: 1.04, low: .85, clear: 1 }],
  ],
};
fs.mkdirSync(path.join(out, 'lines'), { recursive: true });
for (const who of ['goro', 'renzai']) {
  const jin = {};
  for (const [w, t] of SC[who]) if (w === 'jin') { jin[t] = await say(t, JIN); wav(path.join(out, 'lines', 'jin__' + who + '.wav'), jin[t]); }
  for (const [key, name, v] of C[who]) {
    const parts = [], own = []; let k = 0;
    for (const [w, t] of SC[who]) {
      const y = w === 'jin' ? jin[t] : await say(t, v);
      if (w !== 'jin') { own.push(y); wav(path.join(out, 'lines', who + '__' + key + '__' + k++ + '.wav'), y); }
      parts.push(y, new Float32Array(SR * .4 | 0));
    }
    const cat = (a) => { const z = new Float32Array(a.reduce((n, q) => n + q.length, 0)); let o = 0; for (const q of a) { z.set(q, o); o += q.length; } return z; };
    const all = cat(parts); wav(path.join(out, who + '__' + key + '.wav'), all);
    const row = { who, key, name, sec: +(all.length / SR).toFixed(1), ...f0(cat(own)) }; rows.push(row); console.log(JSON.stringify(row));
  }
}
fs.writeFileSync(path.join(out, 'script.json'), JSON.stringify(SC));
fs.writeFileSync(path.join(out, 'rows.json'), JSON.stringify(rows));
