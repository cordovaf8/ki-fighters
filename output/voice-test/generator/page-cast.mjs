import fs from 'node:fs'; import path from 'node:path';
const [, , dir, out] = process.argv;
const rows = JSON.parse(fs.readFileSync(path.join(dir, 'rows.json'))), SC = JSON.parse(fs.readFileSync(path.join(dir, 'script.json'))), wer = JSON.parse(fs.readFileSync(path.join(dir, 'wer.json')));
const picks = new Set(['goro__fable-low', 'goro__lewis-george', 'renzai__adam-fenrir', 'renzai__fenrir-raise']);
const css = fs.readFileSync(path.join(dir, '../page.mjs'), 'utf8').match(/<style>[\s\S]*?<\/style>/)[0].replace('</style>', 'dl{margin:8px 0 12px;display:grid;grid-template-columns:auto 1fr;gap:2px 12px}dt{font-weight:600}dd{margin:0;color:var(--dim)}h2{font-size:22px;margin-top:40px}</style>');
fs.mkdirSync(out, { recursive: true });
const N = { goro: 'Goro', jin: 'Jin', renzai: 'Renzai' };
const sec = (who) => `<h2>${N[who]}</h2><dl>${SC[who].map(([w, t]) => `<dt>${N[w]}</dt><dd>${t}</dd>`).join('')}</dl><ul>${rows.filter((r) => r.who === who).sort((a, b) => wer[`${who}__${b.key}`] - wer[`${who}__${a.key}`]).map((r) => {
  const k = `${who}__${r.key}`, b = fs.readFileSync(path.join(dir, k + '.mp3')); fs.writeFileSync(path.join(out, k + '.mp3'), b);
  return `<li><div class="n"><b>${r.name}</b>${picks.has(k) ? '<i>try first</i>' : ''}<span>${r.mid} Hz, ${wer[k]}% of words recognized</span></div><audio controls preload="metadata" src="data:audio/mpeg;base64,${b.toString('base64')}"></audio></li>`;
}).join('')}</ul>`;
fs.writeFileSync(path.join(out, 'compare.html'), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Goro and Renzai voice options</title>${css}<main><h1>Goro and Renzai voice options</h1><p>Each player runs the whole first conversation, with Jin in the chosen voice.</p>${sec('goro')}${sec('renzai')}</main><script>document.addEventListener('play',e=>document.querySelectorAll('audio').forEach(a=>a!==e.target&&a.pause()),true)</script></html>`);
console.log(rows.length, fs.statSync(path.join(out, 'compare.html')).size);
