import fs from 'node:fs';
import sharp from 'sharp';
import {createHash} from 'node:crypto';
const jobs=JSON.parse(fs.readFileSync('assets/characters/charge-fidelity/jobs.json'));
const only=process.argv.find(a=>a.startsWith('--key='))?.slice(6),manifest={version:2,frameWidth:320,frameHeight:320,feetY:300,characters:[]};
async function bounds(image){const {data,info}=await sharp(image).ensureAlpha().raw().toBuffer({resolveWithObject:true});let l=info.width,t=info.height,r=-1,b=-1;for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++)if(data[(y*info.width+x)*4+3]>=128){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);}return{left:l,top:t,width:r-l+1,height:b-t+1};}
async function cells(file){
 const {data,info}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true}),seen=new Uint8Array(info.width*info.height),objects=[];
 const opaque=(x,y)=>data[(y*info.width+x)*4+3]>=128;
 for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++){
  const start=y*info.width+x;if(seen[start]||!opaque(x,y))continue;seen[start]=1;const q=[start];let l=x,t=y,r=x,b=y;
  for(let at=0;at<q.length;at++){const x=q[at]%info.width,y=Math.floor(q[at]/info.width);l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy,i=ny*info.width+nx;if(nx<0||ny<0||nx>=info.width||ny>=info.height||seen[i]||!opaque(nx,ny))continue;seen[i]=1;q.push(i);}}
  if(q.length>1500)objects.push({q,l,t,r,b,cy:(t+b)/2});
 }
 const best=objects.sort((a,b)=>b.q.length-a.q.length).slice(0,16).sort((a,b)=>a.cy-b.cy);
 if(best.length!==16)throw Error(`${file}: expected 16 separate complete bodies, got ${best.length}`);
 const ordered=Array.from({length:4},(_,row)=>best.slice(row*4,row*4+4).sort((a,b)=>a.l-b.l)).flat();
 return ordered.map((p,n)=>{
  if(!p.l||!p.t||p.r===info.width-1||p.b===info.height-1)throw Error(`${file}/${n}: clipped at source edge`);
  const width=p.r-p.l+1,height=p.b-p.t+1,pixels=Buffer.alloc(width*height*4);
  for(const i of p.q){const x=i%info.width,y=Math.floor(i/info.width);data.copy(pixels,((y-p.t)*width+x-p.l)*4,i*4,i*4+4);}
  return{pixels,width,height,sourceBox:{left:p.l,top:p.t,width,height}};
 });
}
for(const j of jobs.filter(j=>(!only||j.key===only)&&(!process.argv.includes('--available')||fs.existsSync(`${j.dir}/source-sheet.png`)))){
 const source=`${j.dir}/source-sheet.png`;if(!fs.existsSync(source))throw Error(`Missing ${source}`);
 const parts=await cells(source),idle=await bounds(j.idle),scale=Math.min(248/parts[0].height,280/Math.max(...parts.map(p=>p.height)),296/Math.max(...parts.map(p=>p.width)));
 const idleHeight=Math.round(parts[0].height*scale),idleWidth=Math.round(idle.width/idle.height*idleHeight),layers=[],frames=[],hashes=new Set();fs.mkdirSync(`${j.dir}/frames`,{recursive:true});
 for(const [n,p]of parts.entries()){
  const neutral=[0,11,15].includes(n),w=neutral?idleWidth:Math.round(p.width*scale),h=neutral?idleHeight:Math.round(p.height*scale);
  const art=neutral?sharp(j.idle).extract(idle):sharp(p.pixels,{raw:{width:p.width,height:p.height,channels:4}});
  const image=await art.resize(w,h,{kernel:'lanczos3'}).png().toBuffer(),box=await bounds(image);
  const frame=await sharp({create:{width:320,height:320,channels:4,background:'#00000000'}}).composite([{input:image,left:160-Math.round(w/2),top:299-(box.top+box.height-1)}]).png().toBuffer();
  fs.writeFileSync(`${j.dir}/frames/${String(n).padStart(2,'0')}.png`,frame);layers.push({input:frame,left:n%4*320,top:Math.floor(n/4)*320});hashes.add(createHash('sha256').update(frame).digest('hex'));frames.push({index:n,neutralReference:neutral,sourceBox:p.sourceBox,width:w,height:h,nativeSourceHeight:p.height});
 }
 const atlas=await sharp({create:{width:1280,height:1280,channels:4,background:'#00000000'}}).composite(layers).png().toBuffer();fs.writeFileSync(`${j.dir}/atlas.png`,atlas);await sharp(atlas).webp({lossless:true,effort:4}).toFile(`${j.dir}/atlas.webp`);await sharp(atlas).flatten({background:'#20303e'}).png().toFile(`${j.dir}/contact-sheet.png`);
 const entry={key:j.key,id:j.id,form:j.form,name:j.name,frameWidth:320,frameHeight:320,feetY:300,idleHeight,idleWidth,scale,frames,uniqueFrames:hashes.size,nativeIdleHeight:parts[0].height,atlas:`${j.key}/atlas.webp`,idleReference:j.idle,source,method:'Idle-referenced repaint; exact original neutral poses; uniform animation scale'};fs.writeFileSync(`${j.dir}/manifest.json`,JSON.stringify(entry,null,2));manifest.characters.push(entry);console.log(`${j.key}: ${parts[0].height}px native neutral, ${idleHeight}px packed; 16 poses`);
}
const packed=jobs.filter(j=>fs.existsSync(`${j.dir}/manifest.json`)).map(j=>JSON.parse(fs.readFileSync(`${j.dir}/manifest.json`)));
manifest.characters=packed;fs.writeFileSync('assets/characters/charge-fidelity/manifest.json',JSON.stringify(manifest,null,2));fs.writeFileSync('src/assets/charge-fidelity.js','// Generated idle-matched charge and transformation atlases. Embedded losslessly for local WebGL.\nexport const chargeFidelity='+JSON.stringify(Object.fromEntries(packed.map(c=>[c.key,{frameWidth:c.frameWidth,frameHeight:c.frameHeight,feetY:c.feetY,idleHeight:c.idleHeight,idleWidth:c.idleWidth,atlas:`assets/characters/charge-fidelity/${c.atlas}`}])) )+';\nexport const chargeFidelityImages='+JSON.stringify(Object.fromEntries(packed.map(c=>[c.key,'data:image/webp;base64,'+fs.readFileSync(`assets/characters/charge-fidelity/${c.atlas}`).toString('base64')])) )+';\n');
