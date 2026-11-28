// usage: node make.mjs <kokoro folder> <output folder>
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const [, , kdir, out] = process.argv;
const req = createRequire(path.join(kdir, 'package.json'));
const { KokoroTTS } = await import(pathToFileURL(path.join(kdir, 'node_modules/kokoro-js/dist/kokoro.js')));
const hf = await import(pathToFileURL(req.resolve('@huggingface/transformers').replace(/\.cjs$/, '.mjs'))).catch((e) => (console.log('cache dir not set:', e.message), null));
if (hf) hf.env.cacheDir = path.join(kdir, 'models');

const LINE = 'The relay is flashing again. The lamps went out while I was on the bridge!';
fs.mkdirSync(out, { recursive: true });
const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'fp32', device: 'cpu' });
for (const voice of ['am_fenrir', 'am_puck', 'am_michael']) {
  const t = Date.now();
  const a = await tts.generate(LINE, { voice, speed: 1.08 });
  const x = a.audio;
  // Trim silence, keep 60 ms of head and 180 ms of tail, normalize the peak to -1.5 dB.
  let peak = 0, sum = 0;
  for (const v of x) { peak = Math.max(peak, Math.abs(v)); sum += v * v; }
  const th = peak * 0.015;
  let s = x.findIndex((v) => Math.abs(v) > th), e = x.findLastIndex((v) => Math.abs(v) > th);
  s = Math.max(0, s - a.sampling_rate * 0.06 | 0); e = Math.min(x.length, e + a.sampling_rate * 0.18 | 0);
  const g = 10 ** (-1.5 / 20) / peak;
  const y = x.slice(s, e).map((v) => v * g);
  const n = y.length, b = Buffer.alloc(44 + n * 2), sr = a.sampling_rate;
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28);
  b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, y[i])) * 32767), 44 + i * 2);
  fs.writeFileSync(path.join(out, `jin-goro-${voice.slice(3)}.wav`), b);
  console.log(voice, 'raw peak', peak.toFixed(3), 'rms', Math.sqrt(sum / x.length).toFixed(3), 'seconds', (n / sr).toFixed(2), 'made in', Date.now() - t, 'ms');
}
