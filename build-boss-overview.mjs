import fs from 'node:fs';
import sharp from 'sharp';
const bosses=JSON.parse(fs.readFileSync('assets/bosses/manifest.json')).bosses,density=bosses.every(b=>b.assetScale===2)?2:1,width=1080*density,height=1090*density;fs.mkdirSync('output/bosses',{recursive:true});
let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 1080 1090"><text x="24" y="30" fill="#edf2f3" font-size="25" font-family="Arial">Ki Legends · regional giant bosses</text><text x="24" y="55" fill="#b2c8d3" font-size="14" font-family="Arial">11 bosses · 48 poses each · attack, counter and exposed animations</text>`;
for(const[i,b]of bosses.entries()){const x=i%3*360,y=75+Math.floor(i/3)*252;svg+=`<rect x="${x+4}" y="${y}" width="352" height="246" rx="10" fill="#213341"/><text x="${x+180}" y="${y+218}" fill="#e4e8e1" font-size="15" text-anchor="middle" font-family="Arial">${b.name.split(',')[0]}</text><text x="${x+180}" y="${y+237}" fill="#a9c3d2" font-size="12" text-anchor="middle" font-family="Arial">${b.counter.type.toUpperCase()} · ${b.hp} HP</text>`;}svg+='</svg>';
const labels={input:Buffer.from(svg),left:0,top:0},animated=[];
for(let phase=-1;phase<12;phase++){
 const layers=[];for(const[i,b]of bosses.entries()){const clip=phase<0?'idle':phase<4?'attackA':phase<8?'counter':'exposed',n=phase<0?0:phase%4;const image=await sharp(`assets/bosses/${b.id}/${b.assetScale===2?'hd/':''}frames/${clip}-${n}.png`).resize(307*density,256*density,{kernel:'lanczos3'}).png().toBuffer();layers.push({input:image,left:(i%3*360+26)*density,top:(75+Math.floor(i/3)*252-25)*density});}
 const result=sharp({create:{width,height,channels:4,background:'#13212c'}}).composite([labels,...layers]);if(phase<0)await result.png().toFile('output/bosses/regional-boss-overview.png');else animated.push(await result.raw().toBuffer());
}
await sharp(Buffer.concat(animated),{raw:{width,height:height*12,channels:4,pageHeight:height}}).webp({lossless:true,effort:4,delay:160,loop:0}).toFile('output/bosses/regional-boss-animations.webp');console.log('Saved boss overview and attack/counter/exposed animation montage.');
const gifFrames=await Promise.all(animated.map(frame=>sharp(frame,{raw:{width,height,channels:4}}).resize(1080,1090).raw().toBuffer()));
await sharp(Buffer.concat(gifFrames),{raw:{width:1080,height:1090*12,channels:4,pageHeight:1090}}).gif({delay:160,loop:0,dither:.25,effort:5}).toFile('output/bosses/regional-boss-animations.gif');
