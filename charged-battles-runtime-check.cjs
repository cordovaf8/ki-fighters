const esbuild=require('esbuild'),{chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
 const {spriteAssets}=await import('./build-sprite-assets.mjs');
 await esbuild.build({plugins:[spriteAssets],stdin:{contents:"import './src/main.js';import {S,Data} from './src/core/data.js';window.__battleCharge={S,Data};",resolveDir:process.cwd()},outfile:'charged-battles-runtime.js',bundle:true,minify:true,alias:{phaser:'./vendor/phaser.esm.min.js'},logLevel:'silent'});
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:900}}),errors=[];page.setDefaultTimeout(15000);page.on('pageerror',e=>{errors.push(e.message);console.error('Browser:',e.message)});
  await page.route('**/game.js*',r=>r.fulfill({path:'charged-battles-runtime.js',contentType:'application/javascript'}));
  await page.goto('file:///C:/Users/GLaptop/Desktop/dbz%20game/index.html');await page.waitForFunction(()=>window.__battleCharge?.S.game?.scene?.isActive('Menu'),null,{timeout:15000});console.log('Menu loaded');
  fs.mkdirSync('output/charged-battles',{recursive:true});const results=[];
  for(const id of ['brakka','redhair','gold','mage']){
   console.log('Testing',id);
   await page.evaluate(id=>{const{S,Data}=__battleCharge;S.run.fighterId=id;Data.opponents.training.fighter=id;S.ui.startBattle('training',0);},id);
   await page.getByRole('button',{name:/Skip/}).click();
   await page.waitForFunction(()=>!__battleCharge.S.game.scene.getScene('Battle').skipInput,null,{timeout:15000});
   await page.evaluate(()=>{const s=__battleCharge.S.game.scene.getScene('Battle');s.ai.originalUpdate=s.ai.update;s.ai.update=()=>{};s.gauge.update=()=>{};s.player.ki=s.player.maxKi=100;s.enemy.hp=s.enemy.maxHp=10000;s.player.placeAt(2,1);s.enemy.placeAt(4,1);});
   await page.keyboard.down('j');await page.waitForTimeout(1000);
   await page.keyboard.up('j');
   await page.waitForFunction(()=>!!__battleCharge.S.game.scene.getScene('Battle').player.chargedCast,null,{timeout:15000});
   const result=await page.evaluate(()=>{
    const{S}=__battleCharge,s=S.game.scene.getScene('Battle'),f=s.player,e=s.enemy;
    s.scene.pause();const start=s.clock,cast=f.chargedCast,base=e.hp;s.combat.projectiles.forEach(p=>s.combat.killProjectile(p,false));s.combat.projectiles=[];
    const tick=t=>{s.clock=t;s.time.now=t;s.combat.update(10);f.render(t);e.render(t);s.chargedAttacks.draw();};
    const peak=cast.release+(f.id==='brakka'?150:f.id==='gold'?120:f.id==='redhair'?200:100);for(let t=start;t<=peak;t+=10)tick(t);tick(peak);
    const pose=s.chargedAttacks.visuals.sprites.get(f),visible=pose?.visible&&pose.texture.key===`charge-cast-${f.id}`;
    return {id:f.id,costPaid:f.ki<100,visible,damage:base-e.hp,casts:s.chargedAttacks.casts.length,fields:s.chargedAttacks.fields.length,beams:s.combat.beams.length};
   });
   assert.equal(result.costPaid,true);assert.equal(result.visible,true);assert.equal(result.beams,0);
   if(id!=='mage')assert.ok(result.damage>0,JSON.stringify(result));else assert.equal(result.fields,1);
   await page.screenshot({path:`output/charged-battles/${id}.png`});
   const checks=await page.evaluate(()=>{
    const {S}=__battleCharge,s=S.game.scene.getScene('Battle'),f=s.player,e=s.enemy;const out={};
    const reset=()=>{s.combat.stopAll();f.interrupt();e.interrupt();f.ki=e.ki=100;f.chargedReadyAt=e.chargedReadyAt=0;f.hurtUntil=e.hurtUntil=0;f.lockUntil=e.lockUntil=0;f.invulnUntil=e.invulnUntil=0;f.locked=e.locked=false;e.hp=10000;};
    if(f.id==='mage'){
     const rune=s.chargedAttacks.relay(f),origin={...rune.tiles[0]};f.interrupt();f.placeAt(2,0);s.clock+=300;f.fireBlast(false);let p=s.combat.projectiles.at(-1);out.remote=p.row===origin.row&&p.owner===f&&Math.abs(p.x-s.grid.center(origin.col,origin.row).x)<1;
     s.combat.reflect(p,e);out.reflected=p.owner===e;s.clock+=300;f.fireBlast(false);out.twoShots=!s.chargedAttacks.relay(f);
    }
    reset();f.setForm(0);e.placeAt(4,1);f.placeAt(2,1);f.fireBlast(true);const freeze=s.clock;s.state='paused';s.update(100,100);out.pause=s.clock===freeze;s.state='fight';s.hitstopRemaining=200;s.update(200,100);out.hitstop=s.clock===freeze;s.hitstopRemaining=0;
    if(f.id!=='mage'){
     reset();e.startBlock(true);const hp=e.hp,parries=e.parries;f.fireBlast(true);s.clock+=600;s.chargedAttacks.update();out.guarded=e.hp<hp&&e.parries===parries&&e.blocking;reset();
    }
    out.forms=[];for(const form of [1,2]){reset();f.setForm(form);const ok=f.fireBlast(true);s.clock+=600;s.chargedAttacks.update();out.forms.push(ok&&s.combat.beams.length===0&&(s.chargedAttacks.casts.length>0||s.chargedAttacks.fields.length>0));}
    reset();e.setForm(0);e.placeAt(3,1);f.placeAt(1,1);s.ai.nextThink=s.ai.nextBlast=0;s.ai.cfg={...s.ai.cfg,chargeChance:1,dodge:0,blockChance:0,melee:0,techChance:0,aggression:0};e.power=0;
    const saved=Math.random;Math.random=()=>0;try{s.ai.originalUpdate.call(s.ai);}finally{Math.random=saved;}
    s.clock+=800;s.runTimers();out.aiCast=!!e.chargedCast;
    if(e.chargedCast){s.clock=e.chargedCast.release+10;s.chargedAttacks.update();e.render(s.clock);s.chargedAttacks.draw();out.enemyVisible=!!s.chargedAttacks.visuals.sprites.get(e)?.visible;}
    s.combat.stopAll();out.cleanup=s.chargedAttacks.casts.length===0&&s.chargedAttacks.fields.length===0;
    return out;
   });
   assert.ok(checks.forms.every(Boolean));assert.equal(checks.pause,true);assert.equal(checks.hitstop,true);if(id!=='mage')assert.equal(checks.guarded,true);assert.equal(checks.aiCast,true,JSON.stringify(checks));assert.equal(checks.enemyVisible,true);assert.equal(checks.cleanup,true);
   if(id==='mage'){assert.equal(checks.remote,true);assert.equal(checks.reflected,true);assert.equal(checks.twoShots,true);}
   results.push({...result,...checks});await page.evaluate(()=>__battleCharge.S.ui.exitBattle());
  }
  assert.deepEqual(errors,[]);console.log(JSON.stringify({keyboardChargeRelease:true,characters:results,errors}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
