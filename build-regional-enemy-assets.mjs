import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const root='assets/region-enemies';
const designs=JSON.parse(fs.readFileSync(`${root}/designs.json`,'utf8'));
const sources={},missing=[];
for(const e of designs){
  const file=`${root}/${e.id}/source-sheet.png`;
  if(fs.existsSync(file))sources[e.id]=file;else missing.push(e.id);
}
if(missing.length&&!process.argv.includes('--partial'))throw new Error(`Missing source sheets: ${missing.join(', ')}`);
fs.writeFileSync(`${root}/sources.json`,JSON.stringify(sources,null,2)+'\n');
execFileSync(process.execPath,['build-enemy-animation-assets.mjs',root],{stdio:'inherit'});
console.log(`Regional creatures ready: ${Object.keys(sources).length}/${designs.length}`);
