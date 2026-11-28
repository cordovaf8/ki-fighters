const {chromium}=require('playwright'),esbuild=require('esbuild'),fs=require('fs'),assert=require('node:assert/strict'),path=require('path'),sharp=require('sharp');
(async()=>{
 const root='assets/characters/jin/overworld',manifest=JSON.parse(fs.readFileSync(`${root}/manifest.json`));
 assert.equal(manifest.frames.length,56);assert.equal(manifest.uniqueFrames,56);assert.equal(Object.keys(manifest.animations).length,16);
 for(const f of manifest.frames){
  const {data,info}=await sharp(`${root}/frames/${f.name}.png`).raw().toBuffer({resolveWithObject:true});let solid=0,edges=0,bottom=-1;
  assert.equal(info.width,96);assert.equal(info.height,128);
  for(let y=0;y<128;y++)for(let x=0;x<96;x++)if(data[(y*96+x)*4+3]){solid++;bottom=y;if(x===0||x===95||y===0||y===127)edges++;}
  assert.ok(solid>1000,f.name);assert.equal(edges,0,f.name);assert.equal(bottom,119,`${f.name} feet baseline`);
 }
 const {spriteAssets}=await import('./build-sprite-assets.mjs');
 await esbuild.build({stdin:{contents:`import Phaser from 'phaser';import {preloadJinOverworld,JinOverworld,registerJinOverworldAnimations} from './src/overworld/JinOverworld.js';class Check extends Phaser.Scene{preload(){preloadJinOverworld(this)}create(){registerJinOverworldAnimations(this);const jin=new JinOverworld(this,160,180);jin.update(1,-1,16);window.PHASER_JIN_RESULT={frames:this.textures.get('jin-overworld').frameTotal,atlasWidth:this.textures.get('jin-overworld').getSourceImage().width,frame:jin.sprite.frame.name,originY:jin.sprite.originY,clips:this.anims.anims.size};}}new Phaser.Game({type:Phaser.CANVAS,width:320,height:240,audio:{noAudio:true},scene:[Check]});`,resolveDir:process.cwd()},bundle:true,outfile:'tmp/jin-overworld-phaser.js',format:'iife',alias:{phaser:'./vendor/phaser.esm.min.js'},plugins:[spriteAssets],logLevel:'silent',logOverride:{'duplicate-object-key':'silent'}});
 const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const p=await b.newPage({viewport:{width:1160,height:1000}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto('file:///'+path.resolve(`${root}/preview.html`).replaceAll('\\','/'));await p.waitForFunction(()=>!!window.JIN_PREVIEW);
  await p.locator('#world').focus();
  for(const [keys,dir] of [[['ArrowDown'],'south'],[['ArrowLeft','ArrowDown'],'southwest'],[['ArrowLeft'],'west'],[['ArrowUp','ArrowLeft'],'northwest'],[['ArrowUp'],'north'],[['ArrowRight','ArrowUp'],'northeast'],[['ArrowRight'],'east'],[['ArrowRight','ArrowDown'],'southeast']]){
   for(const key of keys)await p.keyboard.down(key);await p.waitForFunction(dir=>JIN_PREVIEW.actor.moving&&JIN_PREVIEW.actor.facing===dir,dir);
   assert.equal(await p.evaluate(()=>JIN_PREVIEW.actor.facing),dir);
   assert.ok(await p.evaluate(()=>JIN_PREVIEW.actor.moving),JSON.stringify(await p.evaluate(()=>JIN_PREVIEW.actor)));
   for(const key of keys)await p.keyboard.up(key);await p.waitForFunction(()=>JIN_PREVIEW.actor.frame===0);
   assert.equal(await p.evaluate(()=>JIN_PREVIEW.actor.frame),0);
  }
  await p.screenshot({path:'output/jin-overworld-preview.png',fullPage:true});
  await p.goto('about:blank');await p.addScriptTag({path:'tmp/jin-overworld-phaser.js'});await p.waitForFunction(()=>!!window.PHASER_JIN_RESULT);
  const result=await p.evaluate(()=>window.PHASER_JIN_RESULT);assert.equal(result.atlasWidth,672);assert.equal(result.frames,57);assert.equal(result.clips,16);assert.equal(result.originY,120/128);assert.ok(result.frame>=35&&result.frame<=41);
  assert.deepEqual(errors,[]);console.log(JSON.stringify({frames:56,clips:16,feetAligned:true,transparentEdges:true,localPreview:true,keyboardDirections:8,phaser:result}));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1)});

