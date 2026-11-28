import fs from 'node:fs';
import sharp from 'sharp';
const characters=JSON.parse(fs.readFileSync('assets/overworld-roster/designs.json')),width=1000,height=370;
let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><text x="24" y="28" fill="#e5eef7" font-family="Arial" font-size="21">Ki Legends · ten new overworld characters</text>`;
for(const[i,c]of characters.entries())svg+=`<text x="${i%5*200+100}" y="${Math.floor(i/5)*156+193}" fill="#b4cadb" text-anchor="middle" font-family="Arial" font-size="15">${c.name}</text>`;svg+='</svg>';
const label={input:Buffer.from(svg),left:0,top:0},animated=[];
for(let f=0;f<7;f++){
 const layers=characters.map((c,i)=>({input:fs.readFileSync(`assets/characters/${c.id}/overworld/frames/south-${f===0?'idle':'walk-'+(f-1)}.png`),left:i%5*200+52,top:Math.floor(i/5)*156+49}));
 const img=sharp({create:{width,height,channels:4,background:'#182537'}}).composite([...layers,label]);
 if(f===0)await img.png().toFile('output/overworld/remaining-heroes-overview.png');else animated.push(await img.raw().toBuffer());
}
await sharp(Buffer.concat(animated),{raw:{width,height:height*6,channels:4,pageHeight:height}}).gif({delay:83,loop:0}).toFile('output/overworld/remaining-heroes-walking.gif');console.log('Saved remaining hero overview and animated walking montage.');
