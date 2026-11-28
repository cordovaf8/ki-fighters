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
  return rmsTo(raise(await blend(v.mix, v.speed / v.r), v.r));
}
const JIN = { mix: [['am_onyx', .7], ['am_eric', .3]], r: 1.1, speed: 1.12 };
const C = {
  goro: [
    ['lewis', 'Lewis', { mix: [['bm_lewis', 1]], r: 1, speed: .92, acc: 'b' }],
    ['george', 'George', { mix: [['bm_george', 1]], r: 1, speed: .95, acc: 'b' }],
    ['george-low', 'George, older', { mix: [['bm_george', 1]], r: .9, speed: .92, acc: 'b' }],
    ['lewis-george', 'Lewis + George', { mix: [['bm_lewis', .5], ['bm_george', .5]], r: 1, speed: .93, acc: 'b' }],
    ['fable-low', 'Fable, older', { mix: [['bm_fable', 1]], r: .9, speed: .94, acc: 'b' }],
    ['michael-low', 'Michael, older', { mix: [['am_michael', 1]], r: .88, speed: .92 }],
    ['santa', 'Santa', { mix: [['am_santa', 1]], r: 1, speed: .95 }],
    ['michael-santa', 'Michael + Santa, older', { mix: [['am_michael', .6], ['am_santa', .4]], r: .92, speed: .92 }],
    ['echo-low', 'Echo, older', { mix: [['am_echo', 1]], r: .86, speed: .92 }],
  ],
  renzai: [
    ['fenrir', 'Fenrir', { mix: [['am_fenrir', 1]], r: 1, speed: 1.08 }],
    ['fenrir-raise', 'Fenrir, younger', { mix: [['am_fenrir', 1]], r: 1.06, speed: 1.1 }],
    ['puck', 'Puck', { mix: [['am_puck', 1]], r: 1, speed: 1.08 }],
    ['puck-raise', 'Puck, younger', { mix: [['am_puck', 1]], r: 1.12, speed: 1.1 }],
    ['fenrir-puck', 'Fenrir + Puck', { mix: [['am_fenrir', .5], ['am_puck', .5]], r: 1.05, speed: 1.1 }],
    ['echo-raise', 'Echo, younger', { mix: [['am_echo', 1]], r: 1.12, speed: 1.1 }],
    ['puck-echo', 'Puck + Echo, younger', { mix: [['am_puck', .5], ['am_echo', .5]], r: 1.12, speed: 1.1 }],
    ['adam-fenrir', 'Adam + Fenrir, younger', { mix: [['am_adam', .5], ['am_fenrir', .5]], r: 1.08, speed: 1.1 }],
    ['liam-fenrir', 'Liam + Fenrir, younger', { mix: [['am_liam', .5], ['am_fenrir', .5]], r: 1.08, speed: 1.1 }],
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
