import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
const manifest=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const root='output/meshy/jin',views=['front','left-side','back','front-three-quarter'];
for(const item of manifest){
 const dest=path.join(root,item.folder);fs.mkdirSync(dest,{recursive:true});
 const sheet=path.join(dest,'jin-'+item.folder+'-turnaround.png');fs.copyFileSync(item.source,sheet);
 const m=await sharp(sheet).metadata();
 const raw=await sharp(sheet).removeAlpha().raw().toBuffer();
 const ink=Array.from({length:m.width},()=>0);
 for(let y=0;y<m.height;y++)for(let x=0;x<m.width;x++){const k=(y*m.width+x)*3;if(Math.min(raw[k],raw[k+1],raw[k+2])<210)ink[x]++;}
 const cuts=[0];
 for(let i=1;i<4;i++){
  const target=Math.round(i*m.width/4);let best=target,score=Infinity;
  for(let x=Math.max(cuts.at(-1)+1,target-Math.round(m.width*.09));x<Math.min(m.width,target+Math.round(m.width*.09));x++){
   const value=ink[x]*m.width+Math.abs(x-target);
   if(value<score){score=value;best=x;}
  }
  if(ink[best]>2)throw new Error('No clean separation between views: '+sheet);
  cuts.push(best);
 }
 cuts.push(m.width);
 for(let i=0;i<4;i++){
  const left=cuts[i],width=cuts[i+1]-left;
  const side=Math.max(width,m.height),extra=side-width;
  await sharp(sheet).extract({left,top:0,width,height:m.height})
   .extend({left:Math.floor(extra/2),right:Math.ceil(extra/2),top:0,bottom:side-m.height,background:'#ffffff'})
   .png().toFile(path.join(dest,`jin-${item.folder}-${views[i]}.png`));
 }
 console.log({form:item.folder,sourceDimensions:[m.width,m.height],views:4});
}
