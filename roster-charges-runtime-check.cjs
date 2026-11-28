const esbuild=require('esbuild'),{chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
 const {spriteAssets}=await import('./build-sprite-assets.mjs');
 await esbuild.build({plugins:[spriteAssets],stdin:{contents:"import './src/main.js';import {S,Data} from './src/core/data.js';window.__forms={S,Data};",resolveDir:process.cwd()},outfile:'roster-charges-runtime.js',bundle:true,minify:true,alias:{phaser:'./vendor/phaser.esm.min.js'},logLevel:'silent'});
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:900}}),errors=[];page.setDefaultTimeout(20000);page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  fs.writeFileSync('roster-charges-check.html',fs.readFileSync('index.html','utf8').replace(/game\.js\?v=[a-f0-9]+/g,'roster-charges-runtime.js'));await page.goto('file:///C:/Users/GLaptop/Desktop/dbz%20game/roster-charges-check.html');await page.waitForFunction(()=>window.__forms?.S.game?.scene?.isActive('Menu'),null,{timeout:20000});
  fs.mkdirSync('output/roster-charges',{recursive:true});const results=[];
  for(const id of ['jin','goro','redgi','sparring','selune','vorr','zeta','draal','green']){
   console.log('Checking forms:',id);
   await page.evaluate(id=>{const {S,Data}=__forms;S.run.fighterId=id;Data.opponents.training.fighter=id;S.ui.startBattle('training',0)},id);await page.getByRole('button',{name:/Skip/}).click();
   await page.evaluate(()=>{const s=__forms.S.game.scene.getScene('Battle');s.state='paused';s.ai.update=()=>{};s.gauge.update=()=>{};s.player.placeAt(1,1);s.enemy.placeAt(4,1);s.enemy.hp=s.enemy.maxHp=10000;});
   await page.waitForTimeout(800);
   for(const form of [0,1,2]){
    const result=await page.evaluate(form=>{
     const s=__forms.S.game.scene.getScene('Battle'),f=s.player,e=s.enemy;s.combat.stopAll();f.interrupt();f.placeAt(1,1);e.placeAt(4,1);f.locked=false;f.hurtUntil=f.lockUntil=0;f.chargedReadyAt=0;f.siegeHeat=0;f.siegeOverheatUntil=0;f.ki=100;f.setForm(form);f.chargeNeed=800;f.chargeStart=s.clock-161;
     const bounds=frame=>{const cv=document.createElement('canvas');cv.width=frame.width;cv.height=frame.height;const g=cv.getContext('2d');g.drawImage(frame.source.image,frame.cutX,frame.cutY,frame.width,frame.height,0,0,frame.width,frame.height);const d=g.getImageData(0,0,cv.width,cv.height).data;let top=cv.height,bottom=0;for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++)if(d[(y*cv.width+x)*4+3]>=128){top=Math.min(top,y);bottom=Math.max(bottom,y);}return{height:bottom-top+1,bottom};};
     f.render(s.clock);const sprite=s.chargedAttacks.visuals.sprites.get(f),normalFrame=f.sprite.texture.get('idle0'),normal=bounds(normalFrame),charge=bounds(sprite.frame);
     const ratio=charge.height*sprite.scaleY/(normal.height*f.sprite.scaleY),soleError=Math.abs(sprite.y+(charge.bottom+1-sprite.originY*sprite.frame.height)*sprite.scaleY-(f.sprite.y-(normalFrame.height-normal.bottom-1)*f.sprite.scaleY));
     const scales=[sprite.scaleY];for(const t of [250,450,700]){f.chargeStart=s.clock-t;f.render(s.clock);scales.push(sprite.scaleY);}const stable=scales.every(v=>Math.abs(v-scales[0])<1e-8);
     e.setForm(form);e.chargeNeed=800;e.chargeStart=s.clock-161;e.render(s.clock);const enemySprite=s.chargedAttacks.visuals.sprites.get(e),enemyNormal=bounds(e.sprite.texture.get('idle0')),enemyCharge=bounds(enemySprite.frame);const enemyRatio=enemyCharge.height*enemySprite.scaleY/(enemyNormal.height*e.sprite.scaleY),mirrored=enemySprite.flipX;e.chargeStart=null;
     f.chargeStart=null;const ki=f.ki;const ok=f.fireBlast(true),cast=f.chargedCast;s.clock=cast.release+150;s.chargedAttacks.update();f.flashUntil=e.flashUntil=0;f.render(s.clock);e.render(s.clock);s.chargedAttacks.draw();__forms.S.ui.hud.update(f,e,s.gauge);
     return{id:f.id,form,ratio,enemyRatio,mirrored,soleError,stable,ok,cost:ki-f.ki,name:cast.kit.name,frame:sprite.frame.name,texture:sprite.texture.key,impacts:cast.impacts.length,tiles:cast.tiles.length,shots:s.chargedAttacks.relay(f)?.shots};
    },form);
    assert.ok(Math.abs(result.ratio-1)<.015,JSON.stringify(result));assert.ok(result.soleError<2,JSON.stringify(result));assert.ok(Math.abs(result.enemyRatio-1)<.015,JSON.stringify(result));assert.equal(result.mirrored,true);assert.equal(result.stable,true);assert.equal(result.ok,true);assert.equal(result.texture,`charge-cast-${id}${form?'-'+form:''}`);
    await page.screenshot({path:`output/roster-charges/${id}-form-${form}.png`});
    if(id==='mage'&&form===2){const split=await page.evaluate(()=>{const s=__forms.S.game.scene.getScene('Battle'),f=s.player;s.clock+=200;s.chargedAttacks.update();f.placeAt(2,0);f.blastReadyAt=0;s.combat.projectiles.forEach(p=>s.combat.killProjectile(p,false));s.combat.projectiles=[];const ok=f.fireBlast(false),shots=s.combat.projectiles;return{ok,count:shots.length,rows:shots.map(p=>p.row),damage:shots.reduce((n,p)=>n+p.damage,0),budget:__forms.Data.config.fighter.blastDamage*1.5*f.atkMul,uses:s.chargedAttacks.relay(f).shots,owned:shots.every(p=>p.owner===f&&p.parryable)}});assert.equal(split.ok,true);assert.equal(split.count,2);assert.deepEqual(split.rows,[1,0]);assert.ok(Math.abs(split.damage-split.budget)<1e-6);assert.equal(split.uses,3);assert.equal(split.owned,true);result.split=split;}
    results.push(result);
   }
   for(const target of [1,2]){
    await page.evaluate(target=>{const s=__forms.S.game.scene.getScene('Battle'),f=s.player;s.combat.stopAll();f.interrupt();f.chargeStart=null;f.locked=false;f.hurtUntil=f.lockUntil=0;f.setForm(target-1);f.power=100;if(!s.transform.ascend(f,{free:true}))throw Error('Transformation denied');},target);
    const transform=await page.evaluate(()=>{const s=__forms.S.game.scene.getScene('Battle'),f=s.player,start=f.transformVisual.start,frames=[];for(const offset of [0,150,300,450]){s.clock=start+offset;f.render(s.clock);s.chargedAttacks.draw();const a=s.chargedAttacks.visuals.sprites.get(f);frames.push({index:a.frame.name,key:a.texture.key});}s.clock=start+300;f.render(s.clock);return{start,frames};});
    assert.deepEqual(transform.frames.map(x=>x.index),[12,13,14,15]);assert.ok(transform.frames.every(x=>x.key===`charge-cast-${id}-${target}`));
    await page.waitForTimeout(220);await page.screenshot({path:`output/roster-charges/${id}-transform-${target}.png`});
    const final=await page.evaluate(start=>{const s=__forms.S.game.scene.getScene('Battle');s.clock=start+600;s.runTimers();s.player.render(s.clock);return{form:s.player.formIndex,done:s.player.transformVisual===null,normal:s.player.sprite.visible}},transform.start);assert.equal(final.form,target);assert.equal(final.done,true);assert.equal(final.normal,true);
   }
   await page.evaluate(()=>__forms.S.ui.exitBattle());
  }
  assert.deepEqual(errors,[]);console.log(JSON.stringify({measuredForms:results.length,sizeMatched:true,constantScaleDuringCharge:true,transformationSequences:18,results,errors}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
