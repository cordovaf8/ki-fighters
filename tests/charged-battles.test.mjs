import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
const bundle=await build({stdin:{contents:`export {ChargedAttackSystem,CHARGED_KITS} from './src/systems/ChargedAttackSystem.js';export {Data,S,loadData} from './src/core/data.js';`,resolveDir:process.cwd()},bundle:true,write:false,format:'esm',platform:'node'});
const {ChargedAttackSystem,Data,S,loadData}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].text).toString('base64'));loadData();S.audio={play(){}};
function env(id='brakka',side='player'){
 const scene={clock:1000,fx:{popText(){}},grid:{rows:3,cols:6,inBounds(c,r){return c>=0&&c<6&&r>=0&&r<3},tile(c,r){return this.inBounds(c,r)?{state:'normal',owner:c<3?'player':'enemy'}:null},center(c,r){return{x:180+c*120,y:330+r*60}}}};
 const owner={id,side,alive:true,col:side==='player'?2:3,row:1,facing:side==='player'?1:-1,ki:100,atkMul:1,pos:{x:400,y:300},setPose(p){this.pose=p},clearPose(){this.pose=null}};
 const foe={side:side==='player'?'enemy':'player',alive:true,col:side==='player'?4:1,row:1,hits:[],receive(h){this.hits.push(h);return h.amount;}};owner.foe=foe;
 const system=new ChargedAttackSystem(scene);scene.chargedAttacks=system;
 const tick=at=>{scene.clock=at;system.update();};return{scene,owner,foe,system,tick};
}
test('real charged actions spend Ki once, reject re-entry and deny insufficient Ki',()=>{
 const e=env();assert.equal(e.system.cast(e.owner),true);assert.equal(e.owner.ki,88);assert.equal(e.system.cast(e.owner),false);assert.equal(e.owner.ki,88);
 const short=env('gold');short.owner.ki=13;assert.equal(short.system.cast(short.owner),false);assert.equal(short.owner.ki,13);assert.equal(short.system.casts.length,0);
});
test('Faultslide damages a target once, in either arena direction, and can be dodged',()=>{
 for(const side of ['player','enemy']){
  const e=env('brakka',side);e.system.cast(e.owner);assert.equal(e.system.threatAt(e.foe.side,e.foe.col,1),true);
  for(let t=1000;t<2200;t+=20)e.tick(t);
  assert.equal(e.foe.hits.length,1);assert.equal(e.foe.hits[0].amount,40);
 }
 const e=env();e.system.cast(e.owner);e.foe.row=0;for(let t=1000;t<2200;t+=20)e.tick(t);assert.equal(e.foe.hits.length,0);
});
test('Furnace Breath has capped non-stagger damage and exactly one second of ground fire',()=>{
 const e=env('redhair');e.system.cast(e.owner);
 for(let t=1000;t<=1940;t+=10)e.tick(t);
 const field=e.system.fields[0];assert.equal(field.burnStart,1950);assert.equal(field.until,2950);
 for(let t=1950;t<2950;t+=10)e.tick(t);
 assert.equal(e.foe.hits.reduce((n,h)=>n+h.amount,0),40);assert.ok(e.foe.hits.every(h=>h.heavy===false));
 e.tick(2950);assert.equal(e.system.fields.length,0);
});
test('interruption cancels an unreleased cast; a burning channel stops and leaves a finite field',()=>{
 const before=env();before.system.cast(before.owner);before.system.onHit(before.owner,false);before.tick(1800);assert.equal(before.foe.hits.length,0);assert.equal(before.owner.chargedCast,null);
 const e=env('redhair');e.system.cast(e.owner);e.tick(1350);e.scene.clock=1450;e.system.onHit(e.owner,false);
 assert.equal(e.owner.chargedCast,null);assert.equal(e.system.fields[0].burnStart,1450);assert.equal(e.system.fields[0].until,2450);e.tick(2450);assert.equal(e.system.fields.length,0);
});
test('Dawn Column locks the column at release and covers all rows',()=>{
 for(const row of [0,1,2]){const e=env('gold');e.system.cast(e.owner);e.foe.row=row;e.tick(1550);assert.equal(e.foe.hits.length,1);}
 const e=env('gold');e.system.cast(e.owner);e.foe.col=5;e.tick(1550);assert.equal(e.foe.hits.length,0);
});
test('Astral Relay redirects exactly two basic origins and expires or breaks correctly',()=>{
 const e=env('mage');e.system.cast(e.owner);e.tick(1000);e.tick(1200);e.owner.row=0;
 assert.deepEqual(e.system.projectileOrigin(e.owner),{col:2,row:1});assert.deepEqual(e.system.projectileOrigin(e.owner),{col:2,row:1});assert.equal(e.system.projectileOrigin(e.owner),null);
 const x=env('mage');x.system.cast(x.owner);x.tick(1000);x.system.projectileObjects({owner:x.foe,row:1,x:500},300);assert.equal(x.system.relay(x.owner),undefined);
 const y=env('mage');y.system.cast(y.owner);y.tick(1000);y.tick(3000);assert.equal(y.system.fields.length,0);
});
test('broken tiles, paused clocks, defeated owners and scene cleanup cannot retain damaging fields',()=>{
 const e=env('redhair');e.system.cast(e.owner);e.tick(1350);const count=e.foe.hits.length;e.system.update();assert.equal(e.foe.hits.length,count);
 e.scene.grid.tile=()=>({state:'broken'});e.tick(1400);assert.equal(e.system.fields.length,0);
 const x=env('redhair');x.system.cast(x.owner);x.tick(1350);x.owner.alive=false;x.tick(1400);assert.equal(x.system.fields.length,0);
 const y=env('redhair');y.system.cast(y.owner);y.tick(1350);y.system.stopAll();assert.equal(y.system.casts.length,0);assert.equal(y.system.fields.length,0);assert.equal(y.owner.chargedCast,null);
});

test('Brakka transformations add a delayed eruption and a warned second-row branch without repeat hits',()=>{
 const first=env();first.owner.formIndex=1;first.system.cast(first.owner);assert.equal(first.owner.ki,84);assert.equal(first.system.casts[0].impacts.length,4);assert.ok(first.system.casts[0].impacts.at(-1).echo);
 const final=env();final.owner.formIndex=2;final.system.cast(final.owner);const c=final.system.casts[0];assert.equal(new Set(c.impacts.flatMap(i=>i.tiles.map(t=>t.row))).size,2);
 final.foe.row=0;for(let t=1000;t<3000;t+=20)final.tick(t);assert.equal(final.foe.hits.length,1);
});
test('Kael transformations extend reach and spread only the final tip, with the same one-second burn',()=>{
 for(const tier of [0,1,2]){const e=env('redhair');e.owner.formIndex=tier;e.system.cast(e.owner);const c=e.system.casts[0];assert.equal(c.tiles.length,[2,3,5][tier]);e.tick(c.release);assert.equal(e.system.fields[0].until-e.system.fields[0].burnStart,1000);}
});
test('Aurelia transformations warn repeat and advancing columns on both arena sides',()=>{
 for(const side of ['player','enemy'])for(const tier of [1,2]){const e=env('gold',side);e.owner.formIndex=tier;e.system.cast(e.owner);const [a,b]=e.system.casts[0].impacts;assert.equal(b.at-a.at,500);assert.equal(b.tiles[0].col,tier===1?a.tiles[0].col:a.tiles[0].col-e.owner.facing);assert.ok(e.system.threatAt(e.foe.side,b.tiles[0].col,0));}
});
test('Vaelis transformations gain finite relay uses and final-form split-lane shots preserve their damage budget',()=>{
 for(const tier of [0,1,2]){const e=env('mage');e.owner.formIndex=tier;e.system.cast(e.owner);e.tick(1000);const rune=e.system.relay(e.owner);assert.equal(rune.shots,2+tier);assert.equal(rune.until-rune.start,2000+tier*500);e.owner.row=0;const origin=e.system.projectileOrigin(e.owner);if(tier===2){assert.equal(origin.damageMul+origin.echo.damageMul,1);assert.equal(origin.echo.row,0);assert.equal(origin.row,1);}else assert.equal(origin.echo,undefined);}
});

