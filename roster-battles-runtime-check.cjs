const esbuild=require('esbuild'),{chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
 const {spriteAssets}=await import('./build-sprite-assets.mjs');
 await esbuild.build({plugins:[spriteAssets],stdin:{contents:"import './src/main.js';import {S,Data} from './src/core/data.js';window.__battleCharge={S,Data};",resolveDir:process.cwd()},outfile:'roster-battles-runtime.js',bundle:true,minify:true,alias:{phaser:'./vendor/phaser.esm.min.js'},logLevel:'silent'});
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:900}}),errors=[];page.setDefaultTimeout(15000);page.on('pageerror',e=>{errors.push(e.message);console.error('Browser:',e.message)});
  fs.writeFileSync('roster-battles-check.html',fs.readFileSync('index.html','utf8').replace(/game\.js\?v=[a-f0-9]+/g,'roster-battles-runtime.js'));
  await page.goto('file:///C:/Users/GLaptop/Desktop/dbz%20game/roster-battles-check.html');await page.waitForFunction(()=>window.__battleCharge?.S.game?.scene?.isActive('Menu'),null,{timeout:15000});console.log('Menu loaded');
  fs.mkdirSync('output/roster-battles',{recursive:true});const results=[];
  for(const id of ['jin','goro','redgi','sparring','selune','vorr','zeta','draal','green']){
   console.log('Testing',id);
   await page.evaluate(id=>{const{S,Data}=__battleCharge;S.run.fighterId=id;Data.opponents.training.fighter=id;S.ui.startBattle('training',0);},id);
   await page.getByRole('button',{name:/Skip/}).click();
   await page.waitForFunction(()=>!__battleCharge.S.game.scene.getScene('Battle').skipInput,null,{timeout:15000});
   await page.evaluate(()=>{const s=__battleCharge.S.game.scene.getScene('Battle');s.ai.originalUpdate=s.ai.update;s.ai.update=()=>{};s.gauge.update=()=>{};s.player.ki=s.player.maxKi=100;s.enemy.hp=s.enemy.maxHp=10000;s.player.placeAt(1,1);s.enemy.placeAt(4,1);});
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
   if(id==='green')assert.equal(result.fields,1);
   await page.screenshot({path:`output/roster-battles/${id}.png`});
   const checks=await page.evaluate(()=>{
    const {S}=__battleCharge,s=S.game.scene.getScene('Battle'),f=s.player,e=s.enemy,out={forms:[],enemy:[]};
    const reset=(actor,form)=>{s.combat.stopAll();for(const a of [f,e]){a.interrupt();a.chargeStart=null;a.ki=a.maxKi=100;a.hp=a.maxHp=10000;a.chargedReadyAt=a.hurtUntil=a.lockUntil=a.invulnUntil=a.blastReadyAt=a.siegeHeat=a.siegeOverheatUntil=0;a.locked=false;a.stopBlock();a.setForm(form);}f.placeAt(1,1);e.placeAt(4,1);if(actor.id==='goro')actor.foe.placeAt(actor.side==='player'?3:2,1);};
    const run=(actor,form)=>{reset(actor,form);const foe=actor.foe,base=foe.hp,ki=actor.ki;if(!actor.fireBlast(true))throw Error('Cast denied '+actor.id+form);const c=actor.chargedCast,start=s.clock;let tether=false,cover=false,disc=false;
     for(let t=start;t<=start+3300;t+=20){s.clock=t;s.time.now=t;s.combat.update(20);s.runTimers();if(actor.id==='selune'&&t>=c.release-40&&foe.col===c.meta.center.col&&foe.row===c.meta.center.row)foe.placeAt(c.meta.center.col,0);if(actor.id==='sparring'&&t>=c.release+100&&actor.row===1)actor.placeAt(actor.col,0);tether ||= s.chargedAttacks.fields.some(x=>x.type==='tether');cover ||= s.chargedAttacks.fields.some(x=>x.type==='bulwark');disc ||= !!s.chargedAttacks.activeDisc(actor);actor.render(t);foe.render(t);s.chargedAttacks.draw();}
     return {form,damage:base-foe.hp,spent:ki-actor.ki,tether,cover,disc,foeCol:foe.col,caught:actor.soraCatchAt>=start,beams:s.combat.beams.length};};
    for(const form of [0,1,2]){out.forms.push(run(f,form));out.enemy.push(run(e,form));}
    reset(f,0);s.ai.nextThink=s.ai.nextBlast=0;s.ai.cfg={...s.ai.cfg,chargeChance:1,dodge:0,blockChance:0,melee:0,techChance:0,aggression:0};e.power=0;if(e.id==='goro')f.placeAt(2,1);const random=Math.random;Math.random=()=>0;try{s.ai.originalUpdate.call(s.ai);}finally{Math.random=random;}s.clock+=800;s.runTimers();out.aiCast=!!e.chargedCast;
    s.combat.stopAll();out.cleanup=!s.chargedAttacks.casts.length&&!s.chargedAttacks.fields.length&&!s.combat.projectiles.length;return out;
   });
   for(const a of [...checks.forms,...checks.enemy]){assert.equal(a.beams,0);if(id==='green')assert.equal(a.cover,true,JSON.stringify(a));else assert.ok(a.damage>0,JSON.stringify({id,...a}));if(id==='vorr')assert.equal(a.tether,true);if(id==='sparring'){assert.equal(a.disc,true);assert.equal(a.caught,true);}}
   assert.equal(checks.aiCast,true,JSON.stringify({id,...checks}));assert.equal(checks.cleanup,true);results.push({...result,...checks});await page.evaluate(()=>__battleCharge.S.ui.exitBattle());
  }
  assert.deepEqual(errors,[]);console.log(JSON.stringify({keyboardChargeRelease:true,characters:results,errors}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
