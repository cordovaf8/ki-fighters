import fs from 'node:fs';
import sharp from 'sharp';
const root='output/charge-prototypes';
const specs=[['brakka','BRAKKA / FAULTSLIDE'],['kael','KAEL / FURNACE BREATH'],['aurelia','AURELIA / DAWN COLUMN'],['vaelis','VAELIS / ASTRAL RELAY']];
const clips=await Promise.all(specs.map(async([id])=>{
 const input=sharp(`${root}/${id}.gif`,{animated:true});
 return {meta:await input.metadata(),raw:await input.ensureAlpha().raw().toBuffer()};
}));
const titles=Buffer.from(`<svg width="960" height="540">${specs.map(([,title],i)=>`<text x="${i%2*480+18}" y="${Math.floor(i/2)*270+25}" fill="#e8f0fa" font-family="sans-serif" font-size="13" font-weight="bold">${title}</text>`).join('')}</svg>`);
const frames=[];
for(let frame=0;frame<48;frame++){
 const layers=await Promise.all(clips.map(async({raw,meta},i)=>{
  // GIF encoding merges identical consecutive frames. Recover the page by time.
  let page=0,elapsed=0;const at=frame*4000/48;
  while(page<meta.pages-1&&elapsed+(meta.delay[page]||80)<=at){elapsed+=meta.delay[page]||80;page++;}
  return {input:await sharp(raw.subarray(page*480*270*4,(page+1)*480*270*4),{raw:{width:480,height:270,channels:4}}).png().toBuffer(),left:i%2*480,top:Math.floor(i/2)*270};
 }));
 frames.push(await sharp({create:{width:960,height:540,channels:4,background:'#0a101b'}}).composite([...layers,{input:titles,left:0,top:0}]).raw().toBuffer());
}
await sharp(Buffer.concat(frames),{raw:{width:960,height:540*48,channels:4,pageHeight:540}}).gif({delay:83,loop:0,effort:3}).toFile(`${root}/four-charge-prototypes.gif`);
console.log('Saved four-charge-prototypes.gif');
