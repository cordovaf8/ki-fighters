const fs=require('node:fs'),assert=require('node:assert/strict'),{build}=require('esbuild'),{chromium}=require('playwright');
(async()=>{
 const {spriteAssets}=await import('./build-sprite-assets.mjs');
 fs.mkdirSync('tmp',{recursive:true});fs.mkdirSync('output/charge-ready',{recursive:true});
 await build({plugins:[spriteAssets],stdin:{contents:"import './src/main.js';import {S,Data} from './src/core/data.js';window.__ready={S,Data};",resolveDir:process.cwd()},outfile:'tmp/charge-ready-runtime.js',bundle:true,minify:true,alias:{phaser:'./vendor/phaser.esm.min.js'},logLevel:'silent'});
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  fs.writeFileSync('charge-ready-check.html',fs.readFileSync('index.html','utf8').replace(/game\.js\?v=[a-f0-9]+/g,'tmp/charge-ready-runtime.js'));
  await page.goto('file:///C:/Users/GLaptop/Desktop/dbz%20game/charge-ready-check.html');await page.waitForFunction(()=>window.__ready?.S.game?.scene?.isActive('Menu'));
  const ids=['jin','goro','redgi','sparring','selune','vorr','zeta','draal','green','brakka','redhair','gold','mage'];let checked=0;
  for(const id of ids){
   await page.evaluate(id=>{const {S,Data}=__ready;S.run.fighterId=id;Data.opponents.training.fighter=id;S.ui.startBattle('training',0);},id);await page.getByRole('button',{name:/Skip/}).click();
   await page.evaluate(()=>{const s=__ready.S.game.scene.getScene('Battle');s.state='paused';s.ai.update=()=>{};s.gauge.update=()=>{};});
   const results=await page.evaluate(()=>{
    const s=__ready.S.game.scene.getScene('Battle'),out=[];
    for(const form of [0,1,2])for(const f of [s.player,s.enemy]){
     s.clock=10000;f.interrupt();f.transformVisual=null;f.setForm(form);f.alive=true;f.chargeNeed=1200;f.chargeStart=s.clock-1199;f.render(s.clock);
     const pre=f.chargeReadyAura.active;f.chargeStart=s.clock-1200;f.render(s.clock);
     const body=s.chargedAttacks.visuals.sprites.get(f),a=f.chargeReadyAura,expectedOrb=['vorr','zeta'].includes(f.id);
     const exact=a.active,orb=f.orb.visible,alpha=a.layers[8]?.alpha;
     const matches=a.layers.every(l=>l.texture.key===body.texture.key&&l.frame.name===body.frame.name&&l.scaleX===body.scaleX&&l.scaleY===body.scaleY&&l.flipX===body.flipX&&l.originY===body.originY&&l.depth<body.depth);
     s.clock+=100;f.render(s.clock);const pulses=expectedOrb||Math.abs(alpha-a.layers[8].alpha)>.01;
     f.chargeStart=null;f.render(s.clock);const cleared=!a.active&&a.layers.every(l=>!l.visible)&&!f.orb.visible;
     out.push({id:f.id,form,side:f.side,pre,exact,orb,expectedOrb,matches,pulses,cleared});
    }
    // Leave the final form charged for visual inspection.
    const f=s.player;f.chargeStart=s.clock-f.chargeNeed;f.render(s.clock);
    return out;
   });
   for(const r of results){assert.equal(r.pre,false);assert.equal(r.exact,!r.expectedOrb,JSON.stringify(r));assert.equal(r.orb,r.expectedOrb);assert.ok(r.matches);assert.ok(r.pulses);assert.ok(r.cleared);checked++;}
   if(['jin','sparring','brakka','redhair','goro','vorr'].includes(id))await page.screenshot({path:`output/charge-ready/${id}.png`});
   await page.evaluate(()=>{const s=__ready.S.game.scene.getScene('Battle');s.player.ko();});
   assert.equal(await page.evaluate(()=>__ready.S.game.scene.getScene('Battle').player.chargeReadyAura.active),false);
  }
  assert.deepEqual(errors,[]);console.log(JSON.stringify({characterFormsAndSides:checked,exactThreshold:true,pulsing:true,castingSilhouetteMatched:true,noBodyScaling:true,clearsOnReleaseAndDefeat:true,errors}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
