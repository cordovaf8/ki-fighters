import fs from 'node:fs';
import sharp from 'sharp';
import {createHash} from 'node:crypto';
const root='assets/bosses',designs=JSON.parse(fs.readFileSync(`${root}/designs.json`)),manifest={version:1,scope:'Animation assets and executable counter workshop; campaign battles are not wired.',frameWidth:384,frameHeight:320,anchor:{x:192,y:294},bosses:[]};
if(!process.argv.includes('--legacy')&&designs.every(d=>Array.from({length:6},(_,i)=>`assets/bosses/${d.id}/hd/source-${i}.png`).every(p=>fs.existsSync(p)))){await import('./build-boss-hd-assets.mjs');}else{
for(const d of designs){
 const dir=`${root}/${d.id}`,path=`${dir}/source-sheet.png`;if(!fs.existsSync(path))throw Error(`Missing ${path}`);
 const{data,info}=await sharp(path).ensureAlpha().raw().toBuffer({resolveWithObject:true}),seen=new Uint8Array(info.width*info.height),objects=[];
 const opaque=(x,y)=>data[(y*info.width+x)*4+3]>=128;
 for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++){
  const start=y*info.width+x;if(seen[start]||!opaque(x,y))continue;const q=[start];seen[start]=1;let l=x,r=x,t=y,b=y;
  for(let at=0;at<q.length;at++){const x=q[at]%info.width,y=Math.floor(q[at]/info.width);l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy,n=ny*info.width+nx;if(nx<0||ny<0||nx>=info.width||ny>=info.height||seen[n]||!opaque(nx,ny))continue;seen[n]=1;q.push(n);}}
  if(q.length>=150)objects.push({q,l,r,t,b,cy:(t+b)/2});
 }
 const largest=objects.sort((a,b)=>b.q.length-a.q.length).slice(0,48).sort((a,b)=>a.cy-b.cy);if(largest.length!==48)throw Error(d.id+': expected 48 connected boss bodies');
 const ordered=[];for(let row=0;row<6;row++){const group=largest.slice(row*8,row*8+8).sort((a,b)=>a.l+a.r-b.l-b.r);if(Math.max(...group.map(p=>p.cy))-Math.min(...group.map(p=>p.cy))>150)throw Error(d.id+': ambiguous row layout');ordered.push(...group);}
 const centers=Array.from({length:8},(_,col)=>{const a=ordered.filter((p,i)=>i%8===col).map(p=>(p.l+p.r)/2).sort((a,b)=>a-b);return(a[2]+a[3])/2;});
 const parts=ordered.map((p,index)=>{const cw=p.r-p.l+1,ch=p.b-p.t+1,pixels=Buffer.alloc(cw*ch*4);for(const n of p.q){const x=n%info.width-p.l,y=Math.floor(n/info.width)-p.t;data.copy(pixels,(y*cw+x)*4,n*4,n*4+4);pixels[(y*cw+x)*4+3]=255;}const edge=!p.l||!p.t||p.r===info.width-1||p.b===info.height-1;if(edge)throw Error(d.id+'/'+index+': source image clipping');return{pixels,cw,ch,l:0,t:0,r:cw-1,b:ch-1,sourceLeft:p.l,center:centers[index%8],sourceBox:{x:p.l,y:p.t,width:cw,height:ch}};});
 fs.writeFileSync(dir+'/source-grid.json',JSON.stringify({method:'48 largest connected silhouettes, six row clusters, eight bodies per row',width:info.width,height:info.height,frames:parts.map(p=>p.sourceBox)},null,2)+'\n');
 const scale=Math.min(170/Math.max(...parts.map(p=>Math.max(Math.abs(p.sourceLeft-p.center),Math.abs(p.sourceLeft+p.cw-1-p.center)))),258/Math.max(...parts.map(p=>p.b-p.t+1))),layers=[],frames=[],hashes=new Set();fs.mkdirSync(`${dir}/frames`,{recursive:true});
 for(const[index,p]of parts.entries()){
  const w=Math.round((p.r-p.l+1)*scale),h=Math.round((p.b-p.t+1)*scale),png=await sharp(p.pixels,{raw:{width:p.cw,height:p.ch,channels:4}}).extract({left:p.l,top:p.t,width:p.r-p.l+1,height:p.b-p.t+1}).resize(w,h,{kernel:'nearest'}).png().toBuffer(),rgba=await sharp(png).raw().toBuffer();let bottom=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(rgba[(y*w+x)*4+3])bottom=y;
  const left=192+Math.round((p.sourceLeft-p.center)*scale),frame=await sharp({create:{width:384,height:320,channels:4,background:'#00000000'}}).composite([{input:png,left,top:293-bottom}]).png().toBuffer();
  const clip=Object.keys(d.clips)[Math.floor(index/4)],name=`${clip}-${index%4}`;fs.writeFileSync(`${dir}/frames/${name}.png`,frame);layers.push({input:frame,left:index%8*384,top:Math.floor(index/8)*320});hashes.add(createHash('sha256').update(frame).digest('hex'));frames.push({index,name,clip,x:index%8*384,y:Math.floor(index/8)*320,width:384,height:320,sourceTouchesBoundary:false});
 }
 if(hashes.size<44)throw Error(`${d.id}: only ${hashes.size}/48 distinct poses`);
 const atlas=await sharp({create:{width:3072,height:1920,channels:4,background:'#00000000'}}).composite(layers).png().toBuffer();fs.writeFileSync(`${dir}/atlas.png`,atlas);await sharp(atlas).webp({lossless:true,effort:4}).toFile(`${dir}/atlas.webp`);
 await sharp({create:{width:3072,height:1920,channels:4,background:'#1c2c3a'}}).composite(layers).resize(1536,960,{kernel:'nearest'}).png().toFile(`${dir}/contact-sheet.png`);
 for(const key of ['idle','move','attackA','attackB','attackC','counter','exposed','defeat','damagedMoveA','damagedMoveB']){const clip=d.clips[key],raw=await Promise.all(clip.frames.map(i=>sharp(`${dir}/frames/${frames[i].name}.png`).resize(288,240,{kernel:'nearest'}).raw().toBuffer()));await sharp(Buffer.concat(raw),{raw:{width:288,height:240*4,channels:4,pageHeight:240}}).gif({delay:clip.frameMs,loop:0}).toFile(`${dir}/${key}.gif`);}
 const entry={...d,atlas:`${d.id}/atlas.png`,webpAtlas:`${d.id}/atlas.webp`,frames,uniqueFrames:hashes.size};fs.writeFileSync(`${dir}/manifest.json`,JSON.stringify(entry,null,2)+'\n');manifest.bosses.push(entry);console.log(`${d.name}: ${hashes.size}/48 poses, 12 clips`);
}
fs.writeFileSync(`${root}/manifest.json`,JSON.stringify(manifest,null,2)+'\n');fs.writeFileSync(`${root}/manifest.js`,'window.BOSS_LIBRARY='+JSON.stringify(manifest)+';\n');
await import('./build-boss-runtime.mjs');
console.log('11 boss packs, 528 frames and 132 animation clips ready.');

}
