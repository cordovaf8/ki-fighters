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
  const n = Math.floor((x.length - 1) / r), y = new Float32Array(n), H = 16, fc = 1 / r;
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
want = 'a'; await tts.generate(LINE, { voice: 'am_onyx', speed: 1.08 }); want = null;
const O = (id, w) => [['am_onyx', 1 - w], [id, w]];
const S = 1.12;
for (const [key, name, group, mix, r] of [
  ['onyx', 'Onyx, original', 'Original', [['am_onyx', 1]], 1],
  ['onyx-raise-1', 'Onyx, a bit younger', 'Raised', [['am_onyx', 1]], 1.08],
  ['onyx-raise-2', 'Onyx, younger', 'Raised', [['am_onyx', 1]], 1.15],
  ['onyx-raise-3', 'Onyx, much younger', 'Raised', [['am_onyx', 1]], 1.23],
  ['onyx-puck', 'Onyx + 30% Puck', 'Mixed', O('am_puck', 0.3), 1],
  ['onyx-fenrir', 'Onyx + 30% Fenrir', 'Mixed', O('am_fenrir', 0.3), 1],
  ['onyx-eric', 'Onyx + 30% Eric', 'Mixed', O('am_eric', 0.3), 1],
  ['onyx-puck-raise', 'Onyx + 30% Puck, raised', 'Mixed and raised', O('am_puck', 0.3), 1.1],
  ['onyx-fenrir-raise', 'Onyx + 30% Fenrir, raised', 'Mixed and raised', O('am_fenrir', 0.3), 1.1],
  ['onyx-eric-raise', 'Onyx + 30% Eric, raised', 'Mixed and raised', O('am_eric', 0.3), 1.1],
]) add(key, name, group, raise(await blend(mix, (r === 1 ? 1.08 : S) / r), r));
fs.writeFileSync(path.join(out, 'rows.json'), JSON.stringify(rows));
