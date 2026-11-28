import fs from 'node:fs';
import sharp from 'sharp';
import {createHash} from 'node:crypto';
const root='assets/bosses',profiles=JSON.parse(fs.readFileSync(`${root}/designs.json`));
const only=process.argv.find(a=>a.startsWith('--id='))?.slice(5);
const oldManifest=JSON.parse(fs.readFileSync(`${root}/manifest-v1.json`,{encoding:'utf8',flag:'a+'})||'null');
// Keep the initial pack intact; active metadata is switched only after packing.
if(!oldManifest)fs.copyFileSync(`${root}/manifest.json`,`${root}/manifest-v1.json`);
const baseline=oldManifest||JSON.parse(fs.readFileSync(`${root}/manifest-v1.json`));
const active=JSON.parse(fs.readFileSync(`${root}/manifest.json`));
const median=values=>{const a=[...values].sort((x,y)=>x-y);return(a[Math.floor((a.length-1)/2)]+a[Math.ceil((a.length-1)/2)])/2;};
async function silhouettes(path){
 const{data,info}=await sharp(path).ensureAlpha().raw().toBuffer({resolveWithObject:true}),seen=new Uint8Array(info.width*info.height),objects=[];const opaque=(x,y)=>data[(y*info.width+x)*4+3]>=128;
 for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++){const start=y*info.width+x;if(seen[start]||!opaque(x,y))continue;const q=[start];seen[start]=1;let l=x,r=x,t=y,b=y;
  for(let at=0;at<q.length;at++){const x=q[at]%info.width,y=Math.floor(q[at]/info.width);l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy,n=ny*info.width+nx;if(nx<0||ny<0||nx>=info.width||ny>=info.height||seen[n]||!opaque(nx,ny))continue;seen[n]=1;q.push(n);}}
  if(q.length>500)objects.push({q,l,r,t,b,cy:(t+b)/2});
 }
 const best=objects.sort((a,b)=>b.q.length-a.q.length).slice(0,8).sort((a,b)=>a.cy-b.cy);if(best.length!==8)throw Error(`${path}: expected eight complete bodies`);
 const ordered=[...best.slice(0,4).sort((a,b)=>a.l-b.l),...best.slice(4).sort((a,b)=>a.l-b.l)];
 return ordered.map(p=>{const width=p.r-p.l+1,height=p.b-p.t+1,pixels=Buffer.alloc(width*height*4);for(const n of p.q){const x=n%info.width-p.l,y=Math.floor(n/info.width)-p.t;data.copy(pixels,(y*width+x)*4,n*4,n*4+4);}if(!p.l||!p.t||p.r===info.width-1||p.b===info.height-1)throw Error(`${path}: clipped source silhouette`);return{pixels,width,height,sourceBox:{x:p.l,y:p.t,width,height},sourceImage:{width:info.width,height:info.height}};});
}
async function opaqueBounds(path){const{data,info}=await sharp(path).ensureAlpha().raw().toBuffer({resolveWithObject:true});let l=info.width,r=0,t=info.height,b=0;for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++)if(data[(y*info.width+x)*4+3]>=128){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}return{left:l,width:r-l+1,height:b-t+1};}
for(const p of profiles.filter(p=>!only||p.id===only)){
 const dir=`${root}/${p.id}`,hd=`${dir}/hd`,old=baseline.bosses.find(b=>b.id===p.id),originalGrid=JSON.parse(fs.readFileSync(`${dir}/source-grid.json`)).frames;
 for(let i=0;i<6;i++)if(!fs.existsSync(`${hd}/source-${i}.png`))throw Error(`Missing ${p.id}/hd/source-${i}.png`);
 fs.mkdirSync(`${hd}/frames`,{recursive:true});const frames=[],layers=[],hashes=new Set(),gains=[],groups=[];
 for(let part=0;part<6;part++){
  const bodies=await silhouettes(`${hd}/source-${part}.png`),references=await Promise.all(bodies.map((b,i)=>opaqueBounds(`${dir}/frames/${old.frames[part*8+i].name}.png`)));
  let normalize=median(bodies.flatMap((b,i)=>[references[i].width/b.width,references[i].height/b.height]));
  for(const[b,ref]of bodies.map((b,i)=>[b,references[i]])){const center=(ref.left+ref.width/2)*2;normalize=Math.min(normalize,(Math.min(center-16,768-16-center)*2)/(b.width*2),548/(b.height*2));}
  groups.push({part,source:`source-${part}.png`,normalizationToLogicalPixels:normalize,frames:bodies.map(b=>b.sourceBox)});
  for(const[i,b]of bodies.entries()){
   const index=part*8+i,ref=references[i],name=old.frames[index].name,w=Math.max(1,Math.round(b.width*normalize*2)),h=Math.max(1,Math.round(b.height*normalize*2));
   const body=await sharp(b.pixels,{raw:{width:b.width,height:b.height,channels:4}}).resize(w,h,{kernel:'lanczos3'}).png().toBuffer(),rgba=await sharp(body).raw().toBuffer();let bottom=0;
   for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(rgba[(y*w+x)*4+3]>=128)bottom=y;
   const left=Math.round((ref.left+ref.width/2)*2-w/2),frame=await sharp({create:{width:768,height:640,channels:4,background:'#00000000'}}).composite([{input:body,left,top:587-bottom}]).png().toBuffer();
   fs.writeFileSync(`${hd}/frames/${name}.png`,frame);layers.push({input:frame,left:index%8*768,top:Math.floor(index/8)*640});hashes.add(createHash('sha256').update(frame).digest('hex'));
   const src=originalGrid[index],gain=Math.min(b.width/src.width,b.height/src.height);gains.push(gain);frames.push({index,name,clip:old.frames[index].clip,x:index%8*768,y:Math.floor(index/8)*640,width:768,height:640,sourceTouchesBoundary:false,sourcePart:part,sourceBox:b.sourceBox,nativeDetailGain:gain});
  }
 }
 if(hashes.size!==48)throw Error(`${p.id}: repeated poses in HD pack`);if(median(gains)<1.8)throw Error(`${p.id}: insufficient new native detail`);
 const atlas=await sharp({create:{width:6144,height:3840,channels:4,background:'#00000000'}}).composite(layers).png().toBuffer();fs.writeFileSync(`${hd}/atlas.png`,atlas);await sharp(atlas).webp({lossless:true,effort:4}).toFile(`${hd}/atlas.webp`);
 await sharp(atlas).flatten({background:'#1c2c3a'}).resize(2304,1440,{kernel:'lanczos3'}).png().toFile(`${hd}/contact-sheet.png`);
 const entry={...p,frameWidth:768,frameHeight:640,logicalFrameWidth:384,logicalFrameHeight:320,assetScale:2,anchor:{x:384,y:588},atlas:`${p.id}/hd/atlas.png`,webpAtlas:`${p.id}/hd/atlas.webp`,frames,uniqueFrames:hashes.size,quality:{version:2,method:'eight-pose generative repaint',medianNativeDetailGain:median(gains),sourceSheets:6,groups}};
 fs.writeFileSync(`${hd}/manifest.json`,JSON.stringify(entry,null,2)+'\n');const at=active.bosses.findIndex(b=>b.id===p.id);active.bosses[at]=entry;
 console.log(`${p.id}: 48 HD frames, native linear detail ${median(gains).toFixed(2)}x`);
}
active.frameWidth=768;active.frameHeight=640;active.logicalFrameWidth=384;active.logicalFrameHeight=320;active.assetScale=2;active.anchor={x:384,y:588};
fs.writeFileSync(`${root}/manifest.json`,JSON.stringify(active,null,2)+'\n');await import('./build-boss-runtime.mjs');
