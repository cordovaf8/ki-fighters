const assert=require('node:assert/strict'),{build}=require('esbuild'),{chromium}=require('playwright');
(async()=>{
 const {spriteAssets}=await import('./build-sprite-assets.mjs');
 await build({plugins:[spriteAssets],stdin:{contents:"import './src/main.js';import {S} from './src/core/data.js';import {preloadInhabitants,registerInhabitantAnimations,InhabitantOverworld,inhabitantCatalog} from './src/overworld/InhabitantOverworld.js';window.__population={S,preloadInhabitants,registerInhabitantAnimations,InhabitantOverworld,inhabitantCatalog};",resolveDir:process.cwd()},outfile:'inhabitants-runtime.js',bundle:true,minify:true,alias:{phaser:'./vendor/phaser.esm.min.js'},logLevel:'silent'});
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
  const page=await browser.newPage({viewport:{width:1280,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('**/game.js*',r=>r.fulfill({path:'inhabitants-runtime.js',contentType:'application/javascript'}));await page.goto('file:///'+process.cwd().replaceAll('\\','/')+'/index.html');await page.waitForFunction(()=>window.__population?.S.game?.scene?.isActive('Menu'),null,{timeout:30000});
  await page.evaluate(()=>{const api=__population;api.S.game.scene.stop('Menu');api.S.game.scene.add('PopulationAudit',{
   preload(){api.preloadInhabitants(this);},
   create(){this.cameras.main.setBackgroundColor('#223039');this.actors=[];for(const[r,region]of api.inhabitantCatalog.regions.entries())for(const[c,p]of region.inhabitants.entries()){api.registerInhabitantAnimations(this,p.id);const x=75+c*175,y=62+r*59,a=new api.InhabitantOverworld(this,p.id,x,y,{scale:.48,speed:18});a.setPatrol([{x:x+32,y,waitMs:100},{x,y,waitMs:100}]);this.actors.push(a);}this.ready=true;},
   update(t,dt){for(const a of this.actors||[])a.update(dt);}
  },true);});
  await page.waitForFunction(()=>__population.S.game.scene.getScene('PopulationAudit').ready,null,{timeout:30000});
  const before=await page.evaluate(()=>__population.S.game.scene.getScene('PopulationAudit').actors.map(a=>a.movement.x));await page.waitForTimeout(450);
  const checked=await page.evaluate(before=>{const s=__population.S.game.scene.getScene('PopulationAudit');return{count:s.actors.length,moving:s.actors.filter((a,i)=>a.movement.x!==before[i]).length,textures:s.actors.every(a=>a.sprite.texture.frameTotal===17),origins:s.actors.every(a=>a.sprite.originY===120/128),clips:s.actors.every(a=>s.anims.exists(`inhabitant-${a.definition.id}-walk-north`))};},before);assert.equal(checked.count,77);assert.equal(checked.moving,77);assert.equal(checked.textures,true);assert.equal(checked.origins,true);assert.equal(checked.clips,true);
  await page.screenshot({path:'output/inhabitants/phaser-all-residents.png'});
  const interactions=await page.evaluate(()=>{const s=__population.S.game.scene.getScene('PopulationAudit'),a=s.actors[0];a.paused=true;const x=a.movement.x,y=a.movement.y;a.faceToward(x-100,y);a.update(100);const paused=a.movement.x===x&&a.movement.y===y&&a.movement.direction==='west';a.paused=false;a.options.canMove=()=>false;const before=a.movement.x;a.update(100,{x:1,y:0});const blocked=a.movement.x===before&&!a.movement.walking;return{paused,blocked};});assert.equal(interactions.paused,true);assert.equal(interactions.blocked,true);assert.deepEqual(errors,[]);console.log(JSON.stringify({...checked,...interactions,errors}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
