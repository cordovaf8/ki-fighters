import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root=process.argv[2] || 'assets/enemies';
const designs=JSON.parse(fs.readFileSync(`${root}/designs.json`,'utf8'));
const sources=JSON.parse(fs.readFileSync(`${root}/sources.json`,'utf8'));
const names=['idle-0','idle-1','move-0','move-1','move-2','move-3',
  'a-windup-0','a-windup-1','a-active-0','a-active-1','a-recovery-0','a-recovery-1',
  'b-windup-0','b-windup-1','b-active-0','b-active-1','b-recovery-0','b-recovery-1',
  'hurt','heavy-hurt','stagger-0','stagger-1','defeat-0','defeat-1'];
const timings={
  'toll-runner':[450,160,550,650,220,650],
  'bridge-enforcer':[750,180,900,850,250,1000],
  'debt-collector':[700,240,950,500,150,700],
  'quarry-bruiser':[900,200,1100,1000,200,900],
  'relic-scavenger':[650,200,700,700,220,1200],
  'lens-smuggler':[900,220,900,450,150,650],
  'furnace-hired-blade':[700,220,850,950,200,1300],
  'thorn-poacher':[700,180,800,850,180,950],
  'rogue-sun-warden':[650,160,600,1000,200,1100],
  'foundry-overseer':[800,450,1200,1100,250,1200],
  'raider-navigator':[700,250,800,650,250,1200],
  'concord-custodian':[1200,300,1200,900,250,1200],
};
const result=[];
const clip=(frames,durations,loop=false)=>({frames,durations,loop});
for(const d of designs){
  if(!sources[d.id])continue;
  const dir=`${root}/${d.id}`;fs.mkdirSync(`${dir}/frames`,{recursive:true});
  const source=`${dir}/source-sheet.png`;
  if(path.resolve(sources[d.id])!==path.resolve(source))fs.copyFileSync(sources[d.id],source);
  const meta=await sharp(source).metadata();
  const sourceRaw=await sharp(source).ensureAlpha().raw().toBuffer();
  const rowCuts=[];
  for(let row=0;row<4;row++){
    const top=Math.round(row*meta.height/4),bottom=Math.round((row+1)*meta.height/4);
    const cuts=[0];
    for(let col=1;col<6;col++){
      const target=Math.round(col*meta.width/6);let best=target,score=Infinity;
      for(let x=target-32;x<=target+32;x++){
        let ink=0;for(let y=top;y<bottom;y++)if(sourceRaw[(y*meta.width+x)*4+3]>200)ink++;
        const v=ink*1000+Math.abs(x-target);if(v<score){score=v;best=x;}
      }
      cuts.push(best);
    }
    cuts.push(meta.width);rowCuts.push(cuts);
  }
  const layers=[],frameInfo=[],hashes=new Set();
  for(let i=0;i<24;i++){
    const col=i%6,row=Math.floor(i/6),left=rowCuts[row][col],top=Math.round(row*meta.height/4);
    const w=rowCuts[row][col+1]-left,h=Math.round((row+1)*meta.height/4)-top;
    const img=sharp(source).extract({left,top,width:w,height:h});
    const {data,info}=await img.clone().ensureAlpha().raw().toBuffer({resolveWithObject:true});
    let solid=0,edges=0;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>200){solid++;if(!x||!y||x===w-1||y===h-1)edges++;}
    if(solid<50)throw new Error(`${d.id} empty frame ${i}`);
    const scale=256/Math.max(meta.width/6,meta.height/4);
    const crop=await img.resize(Math.round(w*scale),Math.round(h*scale),{kernel:'nearest'}).png().toBuffer();
    const normalized=await sharp({create:{width:320,height:320,channels:4,background:'#00000000'}}).composite([{input:crop,left:32+Math.round((left-col*meta.width/6)*scale),top:32}]).png().toBuffer();
    fs.writeFileSync(`${dir}/frames/${names[i]}.png`,normalized);
    layers.push({input:normalized,left:col*320,top:row*320});
    frameInfo.push({name:names[i],index:i,x:col*320,y:row*320,width:320,height:320,solidPixels:solid,sourceEdgePixels:edges});
    hashes.add(normalized.toString('base64'));
  }
  await sharp({create:{width:1920,height:1280,channels:4,background:'#00000000'}}).composite(layers).png().toFile(`${dir}/atlas.png`);
  const [aw,aa,ar,bw,ba,br]=d.timings || timings[d.id];
  const anims={idle:clip([0,1],[360,360],true),move:clip([2,3,4,5],[130,130,130,130],true),
    attackA:clip([6,7,8,9,10,11],[aw/2,aw/2,aa/2,aa/2,ar/2,ar/2]),
    attackB:clip([12,13,14,15,16,17],[bw/2,bw/2,ba/2,ba/2,br/2,br/2]),
    windupA:clip([6,7],[aw/2,aw/2]),activeA:clip([8,9],[aa/2,aa/2]),recoveryA:clip([10,11],[ar/2,ar/2]),
    windupB:clip([12,13],[bw/2,bw/2]),activeB:clip([14,15],[ba/2,ba/2]),recoveryB:clip([16,17],[br/2,br/2]),
    hurt:clip([18],[170]),heavyHurt:clip([19],[250]),stagger:clip([20,21],[250,250]),defeat:clip([22,23],[320,600])};
  const item={id:d.id,name:d.name,region:d.region,regionName:d.regionName,nonHuman:d.nonHuman,role:d.role,counter:d.counter,atlas:`${d.id}/atlas.png`,source:`${d.id}/source-sheet.png`,frameWidth:320,frameHeight:320,columns:6,rows:4,facing:'right',animations:anims,frames:frameInfo,
    actions:d.actions.map((a,i)=>({...a,clip:i?'attackB':'attackA',events:[{atMs:i?bw:aw,name:'activeStart'},{atMs:(i?bw+ba:aw+aa),name:'activeEnd'}]})),
    uniqueFrames:hashes.size};
  result.push(item);
  console.log(`${d.id}: ${hashes.size}/24 unique frames; border contacts ${frameInfo.filter(f=>f.sourceEdgePixels).map(f=>f.index).join(',')||'none'}`);
}
const manifest={version:1,scope:'Animation art library; no campaign enemy AI integration yet.',enemies:result};
fs.writeFileSync(`${root}/manifest.json`,JSON.stringify(manifest,null,2)+'\n');
fs.writeFileSync(`${root}/manifest.js`,'window.ENEMY_ANIMATIONS='+JSON.stringify(manifest)+';\n');
console.log(`Prepared ${result.length} enemy atlases / ${result.length*24} animation frames.`);
