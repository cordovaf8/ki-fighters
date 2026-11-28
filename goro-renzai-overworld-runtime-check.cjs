const {chromium}=require('playwright'),esbuild=require('esbuild'),fs=require('fs'),assert=require('node:assert/strict'),path=require('path'),sharp=require('sharp');
(async()=>{
 const ids=['goro','renzai'];
 for(const id of ids){
  const root=`assets/characters/${id}/overworld`,m=JSON.parse(fs.readFileSync(`${root}/manifest.json`));
  assert.equal(m.character,id);assert.equal(m.frames.length,56);assert.equal(m.uniqueFrames,56);assert.equal(Object.keys(m.animations).length,16);
  for(const frame of m.frames){
   const {data,info}=await sharp(`${root}/frames/${frame.name}.png`).raw().toBuffer({resolveWithObject:true});
   assert.equal(info.width,96);assert.equal(info.height,128);
   let solid=0,edges=0,bottom=-1;
   for(let y=0;y<128;y++)for(let x=0;x<96;x++)if(data[(y*96+x)*4+3]){solid++;bottom=y;if(!x||x===95||!y||y===127)edges++;}
   assert.ok(solid>1000,`${id}/${frame.name} empty`);assert.equal(edges,0,`${id}/${frame.name} clipped`);assert.equal(bottom,119,`${id}/${frame.name} feet`);
  }
 }
 const {spriteAssets}=await import('./build-sprite-assets.mjs');
 await esbuild.build({stdin:{contents:`
 import Phaser from 'phaser';
 import {preloadGoroOverworld,registerGoroOverworldAnimations,GoroOverworld} from './src/overworld/GoroOverworld.js';
 import {preloadRenzaiOverworld,registerRenzaiOverworldAnimations,RenzaiOverworld} from './src/overworld/RenzaiOverworld.js';
 class Check extends Phaser.Scene {
  preload(){preloadGoroOverworld(this);preloadRenzaiOverworld(this)}
  create(){registerGoroOverworldAnimations(this);registerRenzaiOverworldAnimations(this);
   const goro=new GoroOverworld(this,130,180),renzai=new RenzaiOverworld(this,280,180,{facing:'north'});
   const initial=renzai.sprite.frame.name;goro.update(1,-1,16);renzai.update(-1,1,16);
   window.OVERWORLD_CHECK={initial,clips:this.anims.anims.size,actors:[goro,renzai].map(a=>({key:a.sprite.texture.key,frames:a.sprite.texture.frameTotal,width:a.sprite.texture.getSourceImage().width,frame:a.sprite.frame.name,originY:a.sprite.originY,depth:a.sprite.depth,y:a.sprite.y}))};
  }
 }
 new Phaser.Game({type:Phaser.CANVAS,width:400,height:240,audio:{noAudio:true},scene:[Check]});
 `,resolveDir:process.cwd()},bundle:true,outfile:'tmp/goro-renzai-overworld-phaser.js',format:'iife',alias:{phaser:'./vendor/phaser.esm.min.js'},plugins:[spriteAssets],logLevel:'silent',logOverride:{'duplicate-object-key':'silent'}});
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1160,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  for(const id of ids){
   const global=id.toUpperCase()+'_PREVIEW';
   await page.goto('file:///'+path.resolve(`assets/characters/${id}/overworld/preview.html`).replaceAll('\\','/'));
   await page.waitForFunction(name=>!!window[name],global);await page.locator('#world').focus();
   for(const [keys,direction] of [[['ArrowDown'],'south'],[['ArrowLeft','ArrowDown'],'southwest'],[['ArrowLeft'],'west'],[['ArrowUp','ArrowLeft'],'northwest'],[['ArrowUp'],'north'],[['ArrowRight','ArrowUp'],'northeast'],[['ArrowRight'],'east'],[['ArrowRight','ArrowDown'],'southeast']]){
    for(const key of keys)await page.keyboard.down(key);
    await page.waitForFunction(({global,direction})=>window[global].actor.moving&&window[global].actor.facing===direction,{global,direction});
    for(const key of keys)await page.keyboard.up(key);
    await page.waitForFunction(global=>window[global].actor.frame===0,global);
   }
   await page.screenshot({path:`output/${id}-overworld-preview.png`,fullPage:true});
  }
  await page.goto('about:blank');await page.addScriptTag({path:'tmp/goro-renzai-overworld-phaser.js'});await page.waitForFunction(()=>!!window.OVERWORLD_CHECK);
  const result=await page.evaluate(()=>window.OVERWORLD_CHECK);assert.equal(result.initial,28);assert.equal(result.clips,32);
  for(const [index,actor] of result.actors.entries()){
   assert.equal(actor.key,`${ids[index]}-overworld`);assert.equal(actor.frames,57);assert.equal(actor.width,672);assert.equal(actor.originY,120/128);assert.equal(actor.depth,actor.y);
  }
  assert.ok(result.actors[0].frame>=35&&result.actors[0].frame<=41);assert.ok(result.actors[1].frame>=7&&result.actors[1].frame<=13);
  assert.deepEqual(errors,[]);console.log(JSON.stringify({characters:ids,frames:112,clips:32,alignedFeet:true,transparentEdges:true,localPreviews:true,directionsPerCharacter:8,phaser:result}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
