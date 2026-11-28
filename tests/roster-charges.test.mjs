import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
const built=await build({stdin:{contents:"export {ChargedAttackSystem,chargedKit} from './src/systems/ChargedAttackSystem.js';export {Data,S,loadData} from './src/core/data.js';",resolveDir:process.cwd()},bundle:true,write:false,format:'esm',platform:'node'});
const {ChargedAttackSystem,chargedKit,Data,S,loadData}=await import('data:text/javascript;base64,'+Buffer.from(built.outputFiles[0].text).toString('base64'));loadData();S.audio={play(){}};
function env(id,tier=0,side='player'){
 const grid={cols:6,rows:3,cfg:{tileW:120,tileH:60},fighters:[],broken:new Set(),inBounds(c,r){return c>=0&&c<6&&r>=0&&r<3},tile(c,r){return this.inBounds(c,r)?{state:this.broken.has(`${c},${r}`)?'broken':'normal',owner:c<3?'player':'enemy'}:null},center(c,r){return{x:180+c*120,y:330+r*60}},canEnter(f,c,r){const t=this.tile(c,r);return t&&t.state!=='broken'&&t.owner===f.side&&!this.fighters.some(a=>a!==f&&a.alive&&a.col===c&&a.row===r)}};
 const scene={clock:1000,grid,fx:{popText(){}}};
 function actor(id,side,col){const f={id,side,col,row:1,facing:side==='player'?1:-1,formIndex:tier,alive:true,ki:100,maxKi:100,atkMul:1,chargeStart:null,chargeNeed:800,invulnUntil:0,hits:[],pos:grid.center(col,1),setPose(p){this.pose=p},clearPose(){this.pose=null},placeAt(c,r){this.col=c;this.row=r;this.pos=grid.center(c,r)},shove(dc){if(!grid.canEnter(this,this.col+dc,this.row))return false;this.placeAt(this.col+dc,this.row);return true},tryParry(){return false},receive(h){this.hits.push(h);scene.chargedAttacks?.onHit(this,this.blocking);return h.amount*(this.blocking?.3:1)}};Object.defineProperties(f,{handX:{get(){return this.pos.x+this.facing*40}},handY:{get(){return this.pos.y-70}}});return f;}
 const owner=actor(id,side,side==='player'?1:4),foe=actor('dummy',side==='player'?'enemy':'player',side==='player'?4:1);owner.foe=foe;foe.foe=owner;grid.fighters=[owner,foe];
 const image=()=>({setPosition(){return this},setDepth(){return this},setRotation(){return this}});
 scene.combat={projectiles:[],spawnProjectile(f,o){const p={owner:f,row:o.row,damage:o.damage,baseDamage:o.damage,heavy:o.heavy,big:o.big,parryable:o.parryable,alive:true,x:f.handX,y:f.handY,vx:f.facing*(o.speed||1500),spr:image(),reflects:0};this.projectiles.push(p);return p},killProjectile(p){p.alive=false;scene.chargedAttacks.projectileKilled(p)},reflect(p,f){scene.chargedAttacks.projectileReflected(p);p.owner=f;p.vx=f.facing*Math.abs(p.vx||1000);p.reflects++;p.damage=p.baseDamage*1.5;}};
 const system=new ChargedAttackSystem(scene);scene.chargedAttacks=system;
 const tick=t=>{scene.clock=t;system.update();};const advance=(end,step=20)=>{for(let t=scene.clock+step;t<=end;t+=step)tick(t);tick(end);};
 return{scene,grid,owner,foe,system,tick,advance,projectile(o={}){return{owner:foe,row:1,damage:8,baseDamage:8,heavy:false,big:false,parryable:true,alive:true,x:400,y:320,vx:-1000,spr:image(),reflects:0,...o}}};
}
test('all thirteen characters have distinct charged kit names in every form',()=>{
 for(const id of Object.keys(Data.fighters)){const names=[0,1,2].map(formIndex=>chargedKit({id,formIndex})?.name);assert.equal(new Set(names).size,3,id);assert.ok(names.every(Boolean));}
});
test('Jin fixed-tile strikes share one damage budget and do not follow a dodging target',()=>{
 const e=env('jin');e.system.cast(e.owner);e.advance(2300);assert.equal(e.foe.hits.length,2);assert.equal(e.foe.hits.reduce((n,h)=>n+h.amount,0),40);
 const dodge=env('jin');dodge.system.cast(dodge.owner);dodge.foe.placeAt(4,0);dodge.advance(2300);assert.equal(dodge.foe.hits.length,0);
 const final=env('jin',2);final.system.cast(final.owner);assert.equal(final.system.casts[0].impacts.length,3);final.advance(2900);assert.equal(final.foe.hits.reduce((n,h)=>n+h.amount,0),40);
});
test('Goro pushes once on a clean hit, never through the arena edge or a block',()=>{
 const e=env('goro');e.owner.placeAt(2,1);e.system.cast(e.owner);e.tick(1350);assert.equal(e.foe.col,5);e.tick(1400);assert.equal(e.foe.col,5);assert.equal(e.foe.hits.length,1);
 const blocked=env('goro');blocked.owner.placeAt(2,1);blocked.foe.blocking=true;blocked.system.cast(blocked.owner);blocked.tick(1350);assert.equal(blocked.foe.col,4);
});
test('Goro intercepts a bounded number of projectiles at the gust rather than teleporting them to his hands',()=>{
 const e=env('goro');e.owner.placeAt(2,1);e.system.cast(e.owner);e.tick(1350);
 const unreflectable=e.projectile({x:650,parryable:false});assert.equal(e.system.projectileObjects(unreflectable,700),false);
 const p=e.projectile({x:650});assert.equal(e.system.projectileObjects(p,700),true);assert.equal(p.owner,e.owner);assert.ok(p.x>e.owner.pos.x+100);
 const next=e.projectile({x:650});assert.equal(e.system.projectileObjects(next,700),false);
});
test('Renzai advances only onto legal territory, confirms a three-hit chain and caps its damage',()=>{
 const e=env('redgi');e.system.cast(e.owner);e.advance(2400);assert.equal(e.owner.col,2);assert.equal(e.foe.hits.length,3);assert.equal(e.foe.hits.reduce((n,h)=>n+h.amount,0),40);
 const front=env('redgi');front.owner.placeAt(2,1);front.system.cast(front.owner);front.tick(1350);assert.equal(front.owner.col,2);
});
test('Renzai stops follow-ups on block or miss and cannot hit an unconfirmed finisher',()=>{
 const e=env('redgi');e.foe.blocking=true;e.system.cast(e.owner);e.advance(2400);assert.equal(e.foe.hits.length,1);
 const miss=env('redgi',2);miss.system.cast(miss.owner);miss.foe.placeAt(4,0);miss.advance(2600);assert.equal(miss.foe.hits.length,0);
});
test('Selune always preserves the safe eye, including both evolved ring patterns',()=>{
 for(const tier of [0,1,2]){const e=env('selune',tier);e.system.cast(e.owner);const c=e.system.casts[0];assert.ok(c.impacts.every(i=>!i.tiles.some(t=>t.col===4&&t.row===1)));e.advance(3000);assert.equal(e.foe.hits.length,0);}
 const e=env('selune');e.system.cast(e.owner);e.foe.placeAt(3,1);e.advance(1900);assert.equal(e.foe.hits.length,1);
});
test('ZETA telegraphs finite staggered patterns and heat blocks additional siege charges',()=>{
 for(const tier of [0,1,2]){const e=env('zeta',tier);e.system.cast(e.owner);const c=e.system.casts[0];assert.equal(c.impacts.length,[3,4,4][tier]);assert.ok(c.impacts.every(i=>i.at>=1500));assert.ok(e.owner.siegeHeat>0);e.advance(4000);assert.ok(e.foe.hits.length<=1);}
 const e=env('zeta');e.owner.siegeHeat=70;assert.equal(e.system.cast(e.owner),false);assert.equal(e.owner.ki,100);e.tick(4000);assert.ok(e.owner.siegeHeat<40);assert.equal(e.system.cast(e.owner),true);
});
test('ZETA overheat never disables movement/guard and cools on the battle clock',()=>{
 const e=env('zeta');e.owner.siegeHeat=96;e.system.onBasicFire(e.owner);assert.equal(e.system.canBasicFire(e.owner),false);assert.equal(e.owner.chargedCast,undefined);e.tick(1500);assert.equal(e.owner.siegeHeat,100);e.tick(2500);assert.ok(e.owner.siegeHeat<100);assert.equal(e.system.canBasicFire(e.owner),true);
});
test('Draal pulls one legal step without damage, then gives a separate collapse escape window',()=>{
 const e=env('draal');e.system.cast(e.owner);e.foe.placeAt(3,1);e.tick(1600);assert.equal(e.foe.col,4);assert.equal(e.foe.hits.length,0);e.foe.placeAt(3,1);e.tick(1950);assert.equal(e.foe.hits.length,0);
 const hit=env('draal');hit.system.cast(hit.owner);hit.advance(2300);assert.equal(hit.foe.hits.length,1);
});
test('final gravity coverage retains corner escape tiles and warns for six hundred ms after the pull',()=>{
 const e=env('draal',2);e.system.cast(e.owner);const c=e.system.casts[0];assert.equal(c.impacts[0].at-c.release,600);assert.ok(!c.impacts[0].tiles.some(t=>t.col===3&&t.row===0));
});
test('Vorr tether breaks on row change or caster interruption, and a successful pull remains legal',()=>{
 const e=env('vorr');e.system.onProjectileHit({special:'tether',owner:e.owner,damage:40,chargeTier:0},e.foe);e.foe.placeAt(4,0);e.tick(1100);assert.equal(e.system.fields.length,0);
 const x=env('vorr');x.system.onProjectileHit({special:'tether',owner:x.owner,damage:40,chargeTier:0},x.foe);x.tick(1600);assert.equal(x.foe.col,3);assert.equal(x.system.fields.length,0);
 const y=env('vorr');y.system.onProjectileHit({special:'tether',owner:y.owner,damage:40,chargeTier:0},y.foe);y.system.onHit(y.owner,false);assert.equal(y.system.fields.length,0);
});
test('blocked harpoons cannot attach; reflected harpoons use their actual current owner',()=>{
 const e=env('vorr');e.system.onProjectileHit({special:'tether',owner:e.owner,damage:40,lastBlocked:true},e.foe);assert.equal(e.system.fields.length,0);
 e.system.onProjectileHit({special:'tether',owner:e.foe,damage:60,chargeTier:2},e.owner);assert.equal(e.system.fields[0].owner,e.foe);assert.equal(e.system.fields[0].target,e.owner);
});
test('final tether creates a separately warned landing pulse after a successful pull',()=>{
 const e=env('vorr',2);e.system.onProjectileHit({special:'tether',owner:e.owner,damage:24,chargeTier:2},e.foe);e.tick(1600);const pulse=e.system.fields.find(f=>f.type==='pulse');assert.equal(pulse.at,1950);assert.equal(pulse.damage,16);e.tick(1950);assert.equal(e.foe.hits.at(-1).amount,16);
});
test('Orun absorbs a normal shot, heavy shots break through at reduced strength, and beams remove cover',()=>{
 const e=env('green');e.system.cast(e.owner);e.tick(1180);const p=e.projectile();assert.equal(e.system.projectileObjects(p,500),true);assert.equal(p.alive,false);assert.equal(e.system.fields.length,0);
 const heavy=env('green');heavy.system.cast(heavy.owner);heavy.tick(1180);const h=heavy.projectile({damage:40,baseDamage:40,big:true,heavy:true});assert.equal(heavy.system.projectileObjects(h,500),false);assert.equal(h.damage,20);assert.equal(h.baseDamage,20);assert.equal(heavy.system.fields.length,0);
 const beam=env('green');beam.system.cast(beam.owner);beam.tick(1180);beam.system.beamObjects(beam.foe,[1]);assert.equal(beam.system.fields.length,0);
});
test('evolved bulwarks have finite reflections and can be consumed for a legal vine escape',()=>{
 const e=env('green',2);e.system.cast(e.owner);e.tick(1180);for(let i=0;i<3;i++){const p=e.projectile();assert.equal(e.system.projectileObjects(p,500),true);assert.equal(i<2?p.owner===e.owner:p.alive===false,true);}assert.equal(e.system.fields.length,0);
 const x=env('green');x.system.cast(x.owner);x.tick(1180);assert.equal(x.system.bulwarkStep(x.owner,{free:false,cost:15}),true);assert.equal(x.owner.col,2);assert.equal(x.owner.ki,75);assert.equal(x.system.fields.length,0);
});
test('cover behind its owner cannot magically intercept a shot that reaches the owner first',()=>{
 const e=env('green');e.system.cast(e.owner);e.tick(1180);e.owner.placeAt(2,0);e.owner.row=1;e.owner.pos=e.grid.center(3,1);const p=e.projectile({x:400});assert.equal(e.system.projectileObjects(p,700),false);assert.equal(e.system.fields.length,1);
});
test('Sora locks the return lane at the turn, catches for a finite refund and cancels steering on reflection',()=>{
 const e=env('sparring',2);e.system.cast(e.owner);e.tick(1180);const p=e.scene.combat.projectiles[0];e.owner.placeAt(1,0);e.scene.clock=1700;e.system.advanceDisc(p,1000);assert.equal(p.disc.phase,'turn');assert.equal(p.disc.returnRow,0);
 e.scene.clock=2050;e.system.advanceDisc(p,400);assert.equal(p.row,0);e.scene.clock=2350;e.system.advanceDisc(p,400);assert.equal(p.alive,false);assert.equal(e.owner.discStrideUntil,0);assert.ok(e.owner.ki<=100);
 const x=env('sparring');x.system.cast(x.owner);x.tick(1180);const shot=x.scene.combat.projectiles[0];x.scene.combat.reflect(shot,x.foe);assert.equal(shot.disc,null);assert.equal(shot.special,null);assert.equal(shot.owner,x.foe);
});
test('Sora cannot hit the same opponent twice over both legs of a single throw',()=>{
 const e=env('sparring');e.system.cast(e.owner);e.tick(1180);const p=e.scene.combat.projectiles[0];for(let i=0;i<50&&p.alive;i++){e.scene.clock+=50;e.system.advanceDisc(p,50);}assert.equal(e.foe.hits.length,1);
});
test('mirrored new kits keep their target panels inside the grid and share normal resource rules',()=>{
 for(const id of ['jin','goro','redgi','sparring','selune','vorr','zeta','draal','green'])for(const tier of [0,1,2])for(const side of ['player','enemy']){
  const e=env(id,tier,side);assert.equal(e.system.cast(e.owner),true,`${id}/${tier}/${side}`);const c=e.system.casts[0];assert.equal(e.owner.ki,100-chargedKit(e.owner).cost);assert.ok(c.tiles.every(t=>e.grid.inBounds(t.col,t.row)));assert.ok(c.impacts.every(i=>i.tiles.every(t=>e.grid.inBounds(t.col,t.row))));
 }
});
