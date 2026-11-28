import fs from 'node:fs';
import sharp from 'sharp';
const root='assets/inhabitants',catalog=JSON.parse(fs.readFileSync(`${root}/catalog.json`));
const width=1200,rowHeight=150,height=72+catalog.regions.length*rowHeight,layers=[],escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;');
let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#142027"/><text x="24" y="34" font-family="Arial" font-size="25" fill="#e6efdf">Ki Legends regional inhabitants</text><text x="24" y="57" font-family="Arial" font-size="14" fill="#a9c3bd">11 regions · 7 distinct residents each · four-direction standing and walking</text>`;
for(const[r,region]of catalog.regions.entries()){
 const top=72+r*rowHeight;svg+=`<rect x="8" y="${top}" width="1184" height="146" rx="8" fill="${r%2?'#203038':'#1a2a32'}"/>`;
 const words=region.name.split(' ');let line='',lines=[];for(const w of words){if((line+' '+w).trim().length>21){lines.push(line);line=w;}else line=(line+' '+w).trim();}if(line)lines.push(line);
 for(const[i,line]of lines.entries())svg+=`<text x="23" y="${top+61+i*21}" font-family="Arial" font-size="15" fill="#dbe9d7">${escape(line)}</text>`;
 for(const[c,p]of region.inhabitants.entries()){
  const x=228+c*137;const frame=await sharp(`${root}/${p.atlas}`).extract({left:0,top:0,width:96,height:128}).png().toBuffer();layers.push({input:frame,left:x+18,top:top+1});
  svg+=`<text x="${x+67}" y="${top+138}" text-anchor="middle" font-family="Arial" font-size="10" fill="#b6ccc3">${escape(p.name)}</text>`;
 }
}
svg+='</svg>';fs.mkdirSync('output/inhabitants',{recursive:true});await sharp(Buffer.from(svg)).composite(layers).png().toFile('output/inhabitants/regional-inhabitants-overview.png');console.log('Saved output/inhabitants/regional-inhabitants-overview.png');
