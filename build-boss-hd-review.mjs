import fs from 'node:fs';
import sharp from 'sharp';
const bosses=JSON.parse(fs.readFileSync('assets/bosses/manifest.json')).bosses.filter(b=>b.assetScale===2);
const width=1800,height=bosses.length*270,layers=[];
let labels=`<svg width="${width}" height="${height}">`;
for(const [row,b] of bosses.entries()){
 await sharp(`assets/bosses/${b.atlas}`).flatten({background:'#1c2c3a'}).resize(2304,1440).png().toFile(`assets/bosses/${b.id}/hd/contact-sheet.png`);
 labels+=`<text x="12" y="${row*270+22}" fill="white" font-size="18" font-family="Arial">${b.name.split(',')[0]}</text>`;
 for(const [col,name] of ['idle-0','attackA-2','attackC-3','exposed-2','defeat-3','damagedMoveB-2'].entries()){
  layers.push({input:await sharp(`assets/bosses/${b.id}/hd/frames/${name}.png`).resize(288,240).png().toBuffer(),left:col*300,top:row*270+25});
 }
}
labels+='</svg>';
await sharp({create:{width,height,channels:4,background:'#1c2c3a'}}).composite([...layers,{input:Buffer.from(labels),left:0,top:0}]).png().toFile('output/bosses/hd-animation-review.png');
