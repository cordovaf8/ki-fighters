import fs from 'node:fs';
import sharp from 'sharp';
const manifest=JSON.parse(fs.readFileSync('assets/bosses/manifest.json'));
const id=process.argv.find(a=>a.startsWith('--id='))?.slice(5)||'stormbell',boss=manifest.bosses.find(b=>b.id===id);if(boss.assetScale!==2)throw Error('Pack this HD boss before comparing');
const before=await sharp(`assets/bosses/${id}/frames/idle-0.png`).resize(576,480,{kernel:'nearest'}).png().toBuffer();
const after=await sharp(`assets/bosses/${id}/hd/frames/idle-0.png`).resize(576,480,{kernel:'lanczos3'}).png().toBuffer();
const svg=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="580"><text x="28" y="32" font-family="Arial" font-size="24" fill="#e7eef4">${boss.name} · same displayed size</text><text x="300" y="72" text-anchor="middle" font-family="Arial" font-size="19" fill="#b5c8d7">Original crowded-sheet artwork</text><text x="900" y="72" text-anchor="middle" font-family="Arial" font-size="19" fill="#c1ebc9">Repainted fine-detail artwork</text><text x="600" y="563" text-anchor="middle" font-family="Arial" font-size="16" fill="#bdd0dc">${boss.quality.medianNativeDetailGain.toFixed(2)}× native linear source detail · original size and foot anchor retained</text></svg>`);
await sharp({create:{width:1200,height:580,channels:4,background:'#182c3b'}}).composite([{input:before,left:12,top:75},{input:after,left:612,top:75},{input:svg,left:0,top:0}]).png().toFile(`output/bosses/${id}-detail-before-after.png`);
console.log(`Saved output/bosses/${id}-detail-before-after.png`);
