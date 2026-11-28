// usage: node page.mjs <clips folder> <output folder>
import fs from 'node:fs';
import path from 'node:path';
const [, , dir, out] = process.argv;
const rows = JSON.parse(fs.readFileSync(path.join(dir, 'rows.json'), 'utf8'));
const clear = new Set(['fenrir', 'puck', 'echo', 'heart', 'mix-fenrir-puck', 'mix-fenrir-echo', 'mix-puck-liam', 'mix-puck-bella']);
const picks = new Set(['fenrir', 'mix-puck-bella', 'mix-fenrir-puck']);
fs.mkdirSync(out, { recursive: true });
const depth = (hz) => (hz < 100 ? 'deep' : hz < 125 ? 'low' : hz < 150 ? 'medium' : hz < 175 ? 'higher' : 'high');
const row = (r) => {
  const b = fs.readFileSync(path.join(dir, r.key + '.mp3'));
  fs.writeFileSync(path.join(out, `jin-goro-${r.key}.mp3`), b);
  return `<li><div class="n"><b>${r.name}</b>${picks.has(r.key) ? '<i>try first</i>' : ''}<span>${depth(r.mid)} pitch, ${r.mid} Hz, ${r.sec.toFixed(1)} s${clear.has(r.key) ? ', clear' : ''}</span></div><audio controls preload="metadata" src="data:audio/mpeg;base64,${b.toString('base64')}"></audio></li>`;
};
const groups = ['American', 'Blends', 'British', 'Higher voices'];
fs.writeFileSync(path.join(out, 'compare.html'), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Jin voice options</title>
<style>
:root{color-scheme:light dark;--bg:#eef1ee;--ink:#1d2a30;--dim:#566870;--line:#c6d0cf;--hit:#0c7489}
@media(prefers-color-scheme:dark){:root{--bg:#142026;--ink:#e6edec;--dim:#9db0b5;--line:#2d3f47;--hit:#67c8dc}}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 "Segoe UI",system-ui,sans-serif}
main{max-width:760px;margin:0 auto;padding:40px 16px 64px}
h1{font-size:28px;margin:0 0 8px}h2{font-size:18px;margin:32px 0 4px}p{margin:0;color:var(--dim)}
ul{list-style:none;margin:0;padding:0}li{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;justify-content:space-between;padding:12px 0;border-top:1px solid var(--line)}
.n{flex:1 1 240px}.n span{display:block;color:var(--dim);font-size:14px}i{font-style:normal;font-size:14px;color:var(--hit);margin-left:8px}
audio{flex:1 1 280px;max-width:360px;height:40px}
</style><main><h1>Jin voice options</h1><p>&ldquo;The relay is flashing again. The lamps went out while I was on the bridge!&rdquo;</p>
${groups.map((g) => `<h2>${g}</h2><ul>${rows.filter((r) => r.group === g).map(row).join('')}</ul>`).join('')}
</main><script>document.addEventListener('play',e=>document.querySelectorAll('audio').forEach(a=>a!==e.target&&a.pause()),true)</script></html>`);
console.log(rows.length, fs.statSync(path.join(out, 'compare.html')).size);
