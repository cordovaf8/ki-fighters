import fs from 'node:fs';
import sharp from 'sharp';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';

function gutterCuts(data,info,vertical,count){
 const length=vertical?info.height:info.width,other=vertical?info.width:info.height,runs=[];let start=null;
 for(let a=0;a<length;a++){let n=0;for(let b=0;b<other;b++){const x=vertical?b:a,y=vertical?a:b;if(data[(y*info.width+x)*4+3]>=128)n++;}
  if(n>10&&start===null)start=a;if((n<=10||a===length-1)&&start!==null){const end=n>10?a:a-1;if(end-start>6)runs.push([start,end]);start=null;}
 }
 if(runs.length!==count)throw Error(`Expected ${count} ${vertical?'rows':'columns'}, found ${runs.length}; inspect source sheet`);
 return[0,...runs.slice(0,-1).map((r,i)=>Math.round((r[1]+runs[i+1][0])/2)),length];
}

export async function buildOverworldPack({id, name, detectGutters=false}) {
const root=`assets/characters/${id}/overworld`;
const source=await sharp(`${root}/source-sheet.png`).ensureAlpha().raw().toBuffer({resolveWithObject:true});
const {data,info}=source;
if(Math.abs(info.width/info.height-7/5)>.18)throw new Error('Expected a seven-column, five-row source sheet.');
const columnCuts=detectGutters?gutterCuts(data,info,false,7):Array.from({length:8},(_,i)=>Math.round(i*info.width/7));
const rowCuts=detectGutters?gutterCuts(data,info,true,5):Array.from({length:6},(_,i)=>Math.round(i*info.height/5));
if(detectGutters)fs.writeFileSync(`${root}/source-grid.json`,JSON.stringify({width:info.width,height:info.height,columns:columnCuts,rows:rowCuts},null,2)+'\n');
const views=['south','southwest','west','northwest','north'];
const directions=[...views,'northeast','east','southeast'];
const extracted=[];
fs.mkdirSync(`${root}/frames`,{recursive:true});
// Keep the character's connected opaque silhouette; ignore generated stray
// transparent particles outside it. This is atlas preparation, not new artwork.
for(let row=0;row<5;row++)for(let col=0;col<7;col++){
 const sx=columnCuts[col],sy=rowCuts[row];
 const cw=columnCuts[col+1]-sx,ch=rowCuts[row+1]-sy;
 const pixels=Buffer.alloc(cw*ch*4),visited=new Uint8Array(cw*ch);
 const opaque=(x,y)=>data[((sy+y)*info.width+sx+x)*4+3]>=128;
 let largest=[];
 for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){
  const i=y*cw+x;if(visited[i]||!opaque(x,y))continue;
  const queue=[i];visited[i]=1;
  for(let q=0;q<queue.length;q++){
   const at=queue[q],cx=at%cw,cy=Math.floor(at/cw);
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
    const nx=cx+dx,ny=cy+dy,ni=ny*cw+nx;
    if(nx<0||ny<0||nx>=cw||ny>=ch||visited[ni]||!opaque(nx,ny))continue;
    visited[ni]=1;queue.push(ni);
   }
  }
  if(queue.length>largest.length)largest=queue;
 }
 if(largest.length<1000)throw new Error(`Missing sprite ${row}/${col}`);
 let left=cw,top=ch,right=0,bottom=0;
 for(const i of largest){const x=i%cw,y=Math.floor(i/cw),s=((sy+y)*info.width+sx+x)*4;
  data.copy(pixels,i*4,s,s+4);pixels[i*4+3]=255;
  left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y);
 }
 if(left===0||top===0||right===cw-1||bottom===ch-1)console.warn(`Source touches cell border: ${views[row]} ${col}`);
 const edge=left===0||top===0||right===cw-1||bottom===ch-1;
 if(detectGutters&&edge)throw Error(`${id}/${views[row]}/${col}: source silhouette crosses cell boundary`);
 extracted.push({pixels,cw,ch,left,top,right,bottom,row,col,edge});
}
const globalScale=Math.min(106/Math.max(...extracted.map(p=>p.bottom-p.top+1)),detectGutters?82/Math.max(...extracted.map(p=>p.right-p.left+1)):Infinity);
const layers=[],frames=[],hashes=new Set();
for(let row=0;row<8;row++)for(let col=0;col<7;col++){
 const mirror=row>4,sourceRow=mirror?8-row:row,p=extracted[sourceRow*7+col];
 const width=p.right-p.left+1,height=p.bottom-p.top+1;
 const w=Math.round(width*globalScale),h=Math.round(height*globalScale);
 let pipeline=sharp(p.pixels,{raw:{width:p.cw,height:p.ch,channels:4}}).extract({left:p.left,top:p.top,width,height}).resize(w,h,{kernel:'nearest'});
 if(mirror)pipeline=pipeline.flop();
 const sprite=await pipeline.png().toBuffer();
 // Nearest-neighbor reduction can discard a lone source pixel on the sole.
 // Align the actual remaining pixels, rather than the resized image rectangle.
 const reduced=await sharp(sprite).raw().toBuffer();
 let sole=-1;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(reduced[(y*w+x)*4+3])sole=y;
 const frame=await sharp({create:{width:96,height:128,channels:4,background:'#00000000'}}).composite([{input:sprite,left:Math.round((96-w)/2),top:119-sole}]).png().toBuffer();
 const name=`${directions[row]}-${col===0?'idle':`walk-${col-1}`}`;
 fs.writeFileSync(`${root}/frames/${name}.png`,frame);
 hashes.add(createHash('sha256').update(frame).digest('hex'));
 layers.push({input:frame,left:col*96,top:row*128});
 frames.push({name,index:row*7+col,x:col*96,y:row*128,w:96,h:128,sourceRow,mirrored:mirror,sourceTouchesBoundary:p.edge});
}
await sharp({create:{width:672,height:1024,channels:4,background:'#00000000'}}).composite(layers).png().toFile(`${root}/${id}-overworld-atlas.png`);
const animations={};
directions.forEach((d,row)=>{
 animations[`idle-${d}`]={frames:[row*7],durations:[600],loop:true};
 animations[`walk-${d}`]={frames:[1,2,3,4,5,6].map(n=>row*7+n),durations:[83,83,83,83,83,83],loop:true};
});
const manifest={version:1,character:id,name,scope:'Base-form exploration movement; campaign map integration is separate.',atlas:`${id}-overworld-atlas.png`,frameWidth:96,frameHeight:128,columns:7,rows:8,anchor:{x:.5,y:120/128},feet:{x:48,y:120},directions,animations,frames,uniqueFrames:hashes.size,artwork:{originalViews:views,mirroredViews:['northeast','east','southeast'],walkFramesPerDirection:6,idleFramesPerDirection:1},movement:{speed:96,cycleDistance:48,note:'Screen-space directions. Normalized diagonal speed. Walk frame cadence follows distance. Idle retains facing.'}};
fs.writeFileSync(`${root}/manifest.json`,JSON.stringify(manifest,null,2)+'\n');
fs.writeFileSync(`${root}/manifest.js`,`window.${id.toUpperCase()}_OVERWORLD=`+JSON.stringify(manifest)+';\n');
await build({entryPoints:[`${root}/preview-source.js`],outfile:`${root}/preview.js`,bundle:true,format:'iife',target:'es2020'});
// Compact contact sheet on a dark neutral background for an at-a-glance review.
const overview=[];
for(let row=0;row<8;row++)for(let col=0;col<7;col++)overview.push({input:fs.readFileSync(`${root}/frames/${frames[row*7+col].name}.png`),left:col*112+8,top:row*144+8});
await sharp({create:{width:784,height:1152,channels:4,background:'#182537'}}).composite(overview).png().toFile(`${root}/contact-sheet.png`);
for(const direction of directions){
 const raw=await Promise.all(Array.from({length:6},(_,i)=>sharp(`${root}/frames/${direction}-walk-${i}.png`).raw().toBuffer()));
 await sharp(Buffer.concat(raw),{raw:{width:96,height:128*6,channels:4,pageHeight:128}}).gif({delay:83,loop:0}).toFile(`${root}/walk-${direction}.gif`);
}
const animated=[];
for(let f=0;f<6;f++){
 const tiles=directions.map((d,i)=>({input:fs.readFileSync(`${root}/frames/${d}-walk-${f}.png`),left:(i%4)*128+16,top:Math.floor(i/4)*160+8}));
 const labels=Buffer.from(`<svg width="512" height="320">${directions.map((d,i)=>`<text x="${i%4*128+64}" y="${Math.floor(i/4)*160+149}" fill="#abc6da" text-anchor="middle" font-family="sans-serif" font-size="11">${d.toUpperCase()}</text>`).join('')}</svg>`);
 animated.push(await sharp({create:{width:512,height:320,channels:4,background:'#182537'}}).composite([...tiles,{input:labels,left:0,top:0}]).raw().toBuffer());
}
await sharp(Buffer.concat(animated),{raw:{width:512,height:320*6,channels:4,pageHeight:320}}).gif({delay:83,loop:0}).toFile(`${root}/movement-preview.gif`);
console.log(`${name} overworld: ${frames.length} frames, ${hashes.size} unique, 8 directions, 16 clips.`);

}
