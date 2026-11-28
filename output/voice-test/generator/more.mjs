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
const V = [
  ['American', ['am_fenrir', 'am_puck', 'am_michael', 'am_adam', 'am_echo', 'am_eric', 'am_liam', 'am_onyx']],
  ['British', ['bm_daniel', 'bm_fable', 'bm_george', 'bm_lewis']],
  ['Higher voices', ['af_heart', 'af_bella', 'af_nicole', 'af_sky']],
];
for (const [group, list] of V) for (const voice of list) {
  want = voice[0];
  const a = await tts.generate(LINE, { voice, speed: 1.08 });
  const n = voice.slice(3);
  add(n, n[0].toUpperCase() + n.slice(1), group, a.audio);
}
want = null;
for (const [key, name, mix] of [
  ['mix-fenrir-puck', 'Fenrir + Puck', [['am_fenrir', 0.5], ['am_puck', 0.5]]],
  ['mix-fenrir-echo', 'Fenrir + Echo', [['am_fenrir', 0.5], ['am_echo', 0.5]]],
  ['mix-puck-liam', 'Puck + Liam', [['am_puck', 0.5], ['am_liam', 0.5]]],
  ['mix-puck-bella', 'Puck + Bella', [['am_puck', 0.7], ['af_bella', 0.3]]],
]) add(key, name, 'Blends', await blend(mix, 1.08));
fs.writeFileSync(path.join(out, 'rows.json'), JSON.stringify(rows));
