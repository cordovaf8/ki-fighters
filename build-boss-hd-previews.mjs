import fs from 'node:fs';
import sharp from 'sharp';
const only=process.argv.find(a=>a.startsWith('--id='))?.slice(5),manifest=JSON.parse(fs.readFileSync('assets/bosses/manifest.json'));
for(const b of manifest.bosses.filter(b=>b.assetScale===2&&(!only||b.id===only))){
 for(const[key,clip]of Object.entries(b.clips)){
  const images=await Promise.all(clip.frames.map(i=>sharp(`assets/bosses/${b.id}/hd/frames/${b.frames[i].name}.png`).ensureAlpha().raw().toBuffer()));
  await sharp(Buffer.concat(images),{raw:{width:768,height:640*4,channels:4,pageHeight:640}}).webp({lossless:true,effort:4,delay:clip.frameMs,loop:0}).toFile(`assets/bosses/${b.id}/hd/${key}.webp`);
  const small=await Promise.all(clip.frames.map(i=>sharp(`assets/bosses/${b.id}/hd/frames/${b.frames[i].name}.png`).resize(576,480,{kernel:'lanczos3'}).raw().toBuffer()));
  await sharp(Buffer.concat(small),{raw:{width:576,height:480*4,channels:4,pageHeight:480}}).gif({delay:clip.frameMs,loop:0,dither:.25,effort:5}).toFile(`assets/bosses/${b.id}/${key}.gif`);
 }
 console.log(`${b.id}: lossless HD animated previews and refreshed larger GIFs`);
}
