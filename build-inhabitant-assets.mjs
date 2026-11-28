import fs from 'node:fs';
import sharp from 'sharp';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';
const root='assets/inhabitants',designs=JSON.parse(fs.readFileSync(`${root}/designs.json`));
const directions=['south','west','north','east'],catalog={version:1,frameWidth:96,frameHeight:128,feet:{x:48,y:120},directions,regions:[]};
// Generated sheets contain deliberate gutters but not perfectly equal spacing.
// Find those gutters before slicing so a hat or toe never lands in its neighbor.
function axisCuts(data,info,vertical,count){
 const length=vertical?info.height:info.width,other=vertical?info.width:info.height,runs=[];let start=null;
 for(let a=0;a<length;a++){let n=0;for(let b=0;b<other;b++){const x=vertical?b:a,y=vertical?a:b;if(data[(y*info.width+x)*4+3]>=128)n++;}
  if(n>12&&start===null)start=a;
  if((n<=12||a===length-1)&&start!==null){const end=n>12?a:a-1;if(end-start>5)runs.push([start,end]);start=null;}
 }
 if(runs.length!==count)throw Error(`Expected ${count} ${vertical?'rows':'columns'}, found ${runs.length}; inspect source layout`);
 return[0,...runs.slice(0,-1).map((r,i)=>Math.round((r[1]+runs[i+1][0])/2)),length];
}
let count=0;const embeddedImages={};
for(const region of designs){
 const path=`${root}/${region.id}/source-sheet.png`;if(!fs.existsSync(path))throw Error(`Missing ${path}`);
 const {data,info}=await sharp(path).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const rows=axisCuts(data,info,true,7),columns=axisCuts(data,info,false,12);
 fs.writeFileSync(`${root}/${region.id}/source-grid.json`,JSON.stringify({width:info.width,height:info.height,columns,rows},null,2)+'\n');
 const item={id:region.id,name:region.name,theme:region.theme,inhabitants:[]};
 for(let row=0;row<7;row++){
  const design=region.inhabitants[row],parts=[];
  for(let col=0;col<12;col++){
   const sx=columns[col],sy=rows[row],cw=columns[col+1]-sx,ch=rows[row+1]-sy;
   const seen=new Uint8Array(cw*ch),opaque=(x,y)=>data[((sy+y)*info.width+sx+x)*4+3]>=128;let largest=[];
   for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){
    const start=y*cw+x;if(seen[start]||!opaque(x,y))continue;const queue=[start];seen[start]=1;
    for(let at=0;at<queue.length;at++){const x=queue[at]%cw,y=Math.floor(queue[at]/cw);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy,n=ny*cw+nx;if(nx<0||ny<0||nx>=cw||ny>=ch||seen[n]||!opaque(nx,ny))continue;seen[n]=1;queue.push(n);}}
    if(queue.length>largest.length)largest=queue;
   }
   if(largest.length<150)throw Error(`Empty frame ${design.id}/${col}`);
   const pixels=Buffer.alloc(cw*ch*4);let l=cw,t=ch,r=0,b=0,edge=0;
   for(const n of largest){const x=n%cw,y=Math.floor(n/cw),offset=((sy+y)*info.width+sx+x)*4;data.copy(pixels,n*4,offset,offset+4);pixels[n*4+3]=255;l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);if(!x||!y||x===cw-1||y===ch-1)edge++;}
   parts.push({pixels,cw,ch,l,t,r,b,edge});
  }
  const scale=Math.min(104/Math.max(...parts.map(p=>p.b-p.t+1)),78/Math.max(...parts.map(p=>p.r-p.l+1)));
  const dir=`${root}/${region.id}/${design.key}`;fs.mkdirSync(`${dir}/frames`,{recursive:true});const layers=[],frames=[],hashes=new Set(),clips={};
  for(const[view,direction]of directions.entries()){
   const sourceView={south:0,north:1,east:2,west:2}[direction],mirror=direction==='west';
   for(let pose=0;pose<4;pose++){
    const p=parts[sourceView*4+pose],w=Math.max(1,Math.round((p.r-p.l+1)*scale)),h=Math.max(1,Math.round((p.b-p.t+1)*scale));
    let pipe=sharp(p.pixels,{raw:{width:p.cw,height:p.ch,channels:4}}).extract({left:p.l,top:p.t,width:p.r-p.l+1,height:p.b-p.t+1}).resize(w,h,{kernel:'nearest'});if(mirror)pipe=pipe.flop();
    const sprite=await pipe.png().toBuffer(),rgba=await sharp(sprite).raw().toBuffer();let sole=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(rgba[(y*w+x)*4+3])sole=y;
    const frame=await sharp({create:{width:96,height:128,channels:4,background:'#00000000'}}).composite([{input:sprite,left:Math.round((96-w)/2),top:119-sole}]).png().toBuffer();
    const index=view*4+pose,name=`${direction}-${pose?'walk-'+(pose-1):'idle'}`;fs.writeFileSync(`${dir}/frames/${name}.png`,frame);layers.push({input:frame,left:pose*96,top:view*128});hashes.add(createHash('sha256').update(frame).digest('hex'));
    frames.push({index,name,direction,pose,x:pose*96,y:view*128,width:96,height:128,sourceColumn:sourceView*4+pose,mirrored:mirror,sourceEdgePixels:p.edge});
   }
   clips[`idle-${direction}`]={frames:[view*4],frameRate:1,repeat:-1};clips[`walk-${direction}`]={frames:[view*4+1,view*4+2,view*4+3,view*4+2],frameRate:10,repeat:-1};
  }
  const atlas=await sharp({create:{width:384,height:512,channels:4,background:'#00000000'}}).composite(layers).png().toBuffer();fs.writeFileSync(`${dir}/atlas.png`,atlas);
  embeddedImages[design.id]='data:image/webp;base64,'+(await sharp(atlas).webp({lossless:true,effort:4}).toBuffer()).toString('base64');
  await sharp({create:{width:384,height:512,channels:4,background:'#20313b'}}).composite(layers).png().toFile(`${dir}/contact-sheet.png`);
  const manifest={...design,region:region.id,atlas:`${region.id}/${design.key}/atlas.png`,frameWidth:96,frameHeight:128,origin:{x:.5,y:120/128},directions,frames,clips,speed:64,stepDistance:10,uniqueFrames:hashes.size};
  if(hashes.size<10)throw Error(`Insufficient pose variation ${design.id}: ${hashes.size}`);
  fs.writeFileSync(`${dir}/manifest.json`,JSON.stringify(manifest,null,2)+'\n');item.inhabitants.push(manifest);count++;
 }
 catalog.regions.push(item);console.log(`${region.name}: ${item.inhabitants.length} inhabitants packed`);
}
fs.writeFileSync(`${root}/catalog.json`,JSON.stringify(catalog,null,2)+'\n');
fs.writeFileSync(`${root}/catalog.js`,'// Generated by build-inhabitant-assets.mjs.\nwindow.INHABITANTS='+JSON.stringify(catalog)+';\n');
fs.writeFileSync('src/assets/inhabitant-images.js','// Generated lossless offline atlases.\nexport const inhabitantImages='+JSON.stringify(embeddedImages)+';\n');
await build({entryPoints:[`${root}/preview-source.js`],outfile:`${root}/preview.js`,bundle:true,minify:true,logLevel:'silent'});
console.log(`${count} inhabitants; ${count*16} frames; ${count*8} idle/walk clips.`);
