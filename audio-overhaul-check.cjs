const {chromium}=require('playwright'),esbuild=require('esbuild'),assert=require('node:assert/strict'),path=require('path');
(async()=>{
 await esbuild.build({stdin:{contents:"import {AudioSystem} from './src/systems/AudioSystem.js';window.AudioSystem=AudioSystem;",resolveDir:process.cwd()},bundle:true,outfile:'tmp/audio-check.js',format:'iife',logLevel:'silent'});
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('file:///'+path.resolve('assets/audio/preview.html').replaceAll('\\','/'));
  await page.addScriptTag({path:'tmp/audio-check.js'});
  const result=await page.evaluate(async()=>{
   const a=new AudioSystem({sfx:.6,music:.4});a.unlock();a.startMusic();a.stopMusic();await a.ready;
   const canceled=!a.musicLayer;a.startMusic();const first=a.musicLayer;a.startMusic();const duplicatePrevented=a.musicLayer===first;
   const durations=Object.fromEntries(Object.entries(a.buffers).map(([n,b])=>[n,b.duration]));
   const c=new OfflineAudioContext(2,32000*4,32000),b=new AudioSystem({});b.ctx=c;b.sfxBus=c.createGain();const limiter=c.createDynamicsCompressor();limiter.threshold.value=-8;limiter.ratio.value=12;const ceiling=c.createWaveShaper();ceiling.curve=a.ceiling.curve;b.sfxBus.connect(limiter).connect(ceiling).connect(c.destination);b.buffers=a.buffers;
   for(let i=0;i<10;i++){b.lastPlay={};b.play('blast','jin');}b.play('bigblast','draal');b.play('explode');b.play('parry');
   const rendered=await c.startRendering();let peak=0,energy=0;for(const v of rendered.getChannelData(0)){peak=Math.max(peak,Math.abs(v));energy+=v*v;}
   const bounded=b.active.length<=24;a.settings={sfx:0,music:0};a.applySettings();const muted=a.sfxBus.gain.value===0&&a.musicBus.gain.value===0;
   a.stopMusic();await a.ctx.close();return {canceled,duplicatePrevented,durations,peak,energy,bounded,muted};
  });
  assert.equal(errors.length,0,errors.join('\n'));for(const key of ['canceled','duplicatePrevented','bounded','muted'])assert.ok(result[key],key);
  assert.ok(result.durations.music>=76.8&&result.durations.music<77);assert.ok(Object.keys(result.durations).length>=36);assert.ok(result.peak<1&&result.energy>0,JSON.stringify(result));
  await page.goto('file:///'+path.resolve('index.html').replaceAll('\\','/'));await page.waitForTimeout(1500);assert.equal(errors.length,0,errors.join('\n'));
  console.log(JSON.stringify({decodedAssets:Object.keys(result.durations).length,musicSeconds:result.durations.music,overlapPeak:result.peak,localGameNoErrors:true,decodeCancellation:true,mute:true}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});

