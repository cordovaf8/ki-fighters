const fs=require('node:fs'),assert=require('node:assert/strict'),sharp=require('sharp'),{build}=require('esbuild'),{chromium}=require('playwright');
(async()=>{
 const {spriteAssets}=await import('./build-sprite-assets.mjs');
 fs.mkdirSync('output/charge-fidelity',{recursive:true});
 await build({plugins:[spriteAssets],stdin:{contents:"import './src/main.js';import {S,Data} from './src/core/data.js';import {chargeFidelity} from './src/assets/charge-fidelity.js';window.__fidelity={S,Data,chargeFidelity};",resolveDir:process.cwd()},outfile:'tmp/charge-fidelity-runtime.js',bundle:true,minify:true,alias:{phaser:'./vendor/phaser.esm.min.js'},logLevel:'silent'});
 const jobs=JSON.parse(fs.readFileSync('assets/characters/charge-fidelity/jobs.json')),manifest=JSON.parse(fs.readFileSync('assets/characters/charge-fidelity/manifest.json'));
 if(process.argv.includes('--all'))assert.equal(manifest.characters.length,39);
 let frames=0;
 for(const c of manifest.characters){
  for(let n=0;n<16;n++){
   const {data,info}=await sharp(`assets/characters/charge-fidelity/${c.key}/frames/${String(n).padStart(2,'0')}.png`).ensureAlpha().raw().toBuffer({resolveWithObject:true});assert.equal(info.width,320);assert.equal(info.height,320);
   let bottom=-1,edge=0,pixels=0;for(let y=0;y<320;y++)for(let x=0;x<320;x++)if(data[(y*320+x)*4+3]>=128){pixels++;bottom=Math.max(bottom,y);if(!x||!y||x===319||y===319)edge++;}
   assert.ok(pixels>1000);assert.equal(bottom,299,`${c.key}/${n}: sole`);assert.equal(edge,0,`${c.key}/${n}: clipping`);frames++;
  }
 }
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:900}}),errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error('Browser:',e.message);});
  fs.writeFileSync('charge-fidelity-check.html',fs.readFileSync('index.html','utf8').replace(/game\.js\?v=[a-f0-9]+/g,'tmp/charge-fidelity-runtime.js'));await page.goto('file:///C:/Users/GLaptop/Desktop/dbz%20game/charge-fidelity-check.html');await page.waitForFunction(()=>window.__fidelity?.S.game?.scene?.isActive('Menu'),null,{timeout:60000});
  const audits=[];
  for(const id of [...new Set(manifest.characters.map(c=>c.id))]){
   console.log('Checking idle/charge fidelity:',id);
   await page.evaluate(id=>{const {S,Data}=__fidelity;S.run.fighterId=id;Data.opponents.training.fighter=id;S.ui.startBattle('training',0);},id);await page.getByRole('button',{name:/Skip/}).click();
   await page.evaluate(()=>{const s=__fidelity.S.game.scene.getScene('Battle');s.state='paused';s.ai.update=()=>{};s.gauge.update=()=>{};});
   for(const form of manifest.characters.filter(c=>c.id===id).map(c=>c.form)){
    const result=await page.evaluate(form=>{
     const {S,Data,chargeFidelity}=__fidelity,s=S.game.scene.getScene('Battle'),rows=[];
     const bounds=frame=>{const cv=document.createElement('canvas');cv.width=frame.width;cv.height=frame.height;const g=cv.getContext('2d');g.drawImage(frame.source.image,frame.cutX,frame.cutY,frame.width,frame.height,0,0,frame.width,frame.height);const d=g.getImageData(0,0,cv.width,cv.height).data;let l=cv.width,t=cv.height,r=0,b=0;for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++)if(d[(y*cv.width+x)*4+3]>=128){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);}return{width:r-l+1,height:b-t+1,bottom:b};};
     for(const f of [s.player,s.enemy]){
      f.interrupt();f.alive=true;f.transformVisual=null;f.setForm(form);f.chargeNeed=800;f.chargeStart=s.clock-161;f.render(s.clock);
      const sprite=s.chargedAttacks.visuals.sprites.get(f),meta=chargeFidelity[`${f.id}${form?'-'+form:''}`],normalFrame=f.sprite.texture.get('idle0'),normal=bounds(normalFrame),charge=bounds(sprite.frame),scale=sprite.scaleY;
      const heightError=Math.abs(charge.height*scale-normal.height*f.sprite.scaleY),widthError=Math.abs(charge.width*scale-normal.width*f.sprite.scaleX),soleError=Math.abs(sprite.y+(charge.bottom+1-meta.feetY)*scale-(f.sprite.y-(normalFrame.height-normal.bottom-1)*f.sprite.scaleY));
      const scales=[];for(const age of [161,300,500,800,1600]){f.chargeStart=s.clock-age;f.render(s.clock);scales.push(sprite.scaleY);}
      f.chargeStart=null;for(let n=0;n<4;n++){f.transformVisual={target:form,start:s.clock-n*100,end:s.clock+(4-n)*100};f.render(s.clock);scales.push(sprite.scaleY);}f.transformVisual=null;
      rows.push({id:f.id,form,side:f.side,heightError,widthError,soleError,stable:scales.every(v=>v===scale),mirrored:sprite.flipX,cellWidth:sprite.frame.width});
      if(f.side==='player'){
       const cv=document.createElement('canvas');cv.width=1100;cv.height=220;const g=cv.getContext('2d');g.fillStyle='#20303e';g.fillRect(0,0,1100,220);g.fillStyle='white';g.font='16px sans-serif';g.fillText(`${f.name} · form ${form}`,8,20);g.strokeStyle='#496779';g.beginPath();g.moveTo(0,198);g.lineTo(1100,198);g.stroke();
       for(const [col,n]of [-1,0,3,6,14].entries()){
        const frame=n<0?normalFrame:sprite.texture.get(n),sc=n<0?f.sprite.scaleY:scale,origin=n<0?320:meta.feetY;
        g.imageSmoothingEnabled=false;g.drawImage(frame.source.image,frame.cutX,frame.cutY,frame.width,frame.height,col*220+110-frame.width*sc/2,198-(origin-(n<0?3:0))*sc,frame.width*sc,frame.height*sc);g.fillStyle='#bacee0';g.fillText(n<0?'Idle':n===0?'Charge entry':n===3?'Full charge':n===6?'Release':'Power-up',col*220+8,216);
       }
       rows.at(-1).image=cv.toDataURL('image/png');
      }
      f.interrupt();f.render(s.clock);
     }
     return rows;
    },form);
    for(const row of result){assert.ok(row.heightError<2,JSON.stringify(row));assert.ok(row.widthError<3,JSON.stringify({...row,image:undefined}));assert.ok(row.soleError<1);assert.ok(row.stable);assert.equal(row.cellWidth,320);assert.equal(row.mirrored,row.side==='enemy');if(row.image){fs.writeFileSync(`output/charge-fidelity/${id}-${form}.png`,Buffer.from(row.image.split(',')[1],'base64'));delete row.image;}audits.push(row);}
   }
  }
  for(const form of [0,1,2]){
   const selected=manifest.characters.filter(c=>c.form===form),layers=[];for(const [i,c]of selected.entries())layers.push({input:`output/charge-fidelity/${c.id}-${form}.png`,left:0,top:i*220});
   if(layers.length)await sharp({create:{width:1100,height:220*layers.length,channels:4,background:'#20303e'}}).composite(layers).png().toFile(`output/charge-fidelity/all-form-${form}.png`);
  }
  assert.deepEqual(errors,[]);fs.writeFileSync('output/charge-fidelity/audit.json',JSON.stringify({frames,audits,errors},null,2));console.log(JSON.stringify({forms:manifest.characters.length,frames,sides:audits.length,idleSizeMatched:true,feetAligned:true,constantAnimationScale:true,errors}));
 }finally{await browser.close();if(fs.existsSync('charge-fidelity-check.html'))fs.unlinkSync('charge-fidelity-check.html');}
})().catch(e=>{console.error(e);process.exit(1);});
