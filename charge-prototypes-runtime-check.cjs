const {chromium}=require('playwright'),sharp=require('sharp'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
(async()=>{
 const root='assets/prototypes/charged-attacks';fs.mkdirSync('output/charge-prototypes',{recursive:true});
 const manifest=JSON.parse(fs.readFileSync(`${root}/manifest.json`));assert.equal(manifest.characters.length,4);
 for(const character of manifest.characters){assert.equal(character.frames,12);assert.equal(character.uniqueFrames,12);
  for(let i=0;i<12;i++){
   const {data,info}=await sharp(`${root}/${character.id}/frames/${String(i).padStart(2,'0')}.png`).raw().toBuffer({resolveWithObject:true});
   assert.equal(info.width,256);assert.equal(info.height,256);let count=0,edges=0,sole=0;
   for(let y=0;y<256;y++)for(let x=0;x<256;x++)if(data[(y*256+x)*4+3]){count++;sole=y;if(!x||!y||x===255||y===255)edges++;}
   assert.ok(count>1000);assert.equal(edges,0,`${character.id}/${i} clipping`);assert.equal(sole,239);
  }
 }
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1160,height:1080}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('file:///'+path.resolve(`${root}/index.html`).replaceAll('\\','/'));await page.waitForFunction(()=>window.CHARGE_LAB?.loaded);
  for(const [id,t] of [['brakka',1390],['kael',1550],['aurelia',1570],['vaelis',1740]]){
   await page.locator(`[data-id="${id}"]`).click();await page.evaluate(t=>CHARGE_LAB.setTime(t),t);
   assert.equal(await page.evaluate(()=>CHARGE_LAB.state.id),id);
   await page.screenshot({path:`output/charge-prototypes/${id}-preview.png`,fullPage:true});
   const frameHashes=new Set();
   for(const at of [300,1000,t,2200,3200]){
    await page.evaluate(t=>CHARGE_LAB.setTime(t),at);const png=await page.locator('#arena').screenshot();frameHashes.add(require('crypto').createHash('sha256').update(png).digest('hex'));
   }assert.ok(frameHashes.size>=4,`${id} animation did not change`);
   if(process.argv.includes('--gifs')){
    const raw=[];
    for(let frame=0;frame<48;frame++){
     await page.evaluate(t=>CHARGE_LAB.setTime(t),frame*4000/48);
     raw.push(await sharp(await page.locator('#arena').screenshot()).resize(480,270,{kernel:'nearest'}).ensureAlpha().raw().toBuffer());
    }
    await sharp(Buffer.concat(raw),{raw:{width:480,height:270*48,channels:4,pageHeight:270}}).gif({delay:83,loop:0,effort:3}).toFile(`output/charge-prototypes/${id}.gif`);
   }
  }
  await page.evaluate(()=>{CHARGE_LAB.select('kael');CHARGE_LAB.setTime(2200)});
  const before=await page.evaluate(()=>CHARGE_LAB.state.t);await page.waitForTimeout(100);assert.equal(await page.evaluate(()=>CHARGE_LAB.state.t),before);
  await page.locator('#arena').focus();await page.keyboard.press('ArrowUp');assert.equal(await page.evaluate(()=>CHARGE_LAB.target.row),0);
  await page.locator('#warnings').uncheck();await page.locator('#warnings').check();
  assert.deepEqual(errors,[]);console.log(JSON.stringify({characters:4,uniqueCastingFrames:48,transparentEdges:true,feetAligned:true,localPreview:true,animatedEffects:true,pause:true,targetMovement:true,gifs:process.argv.includes('--gifs')}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
