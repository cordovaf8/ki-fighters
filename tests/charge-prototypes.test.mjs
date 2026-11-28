import test from 'node:test';
import assert from 'node:assert/strict';
import {CHARGE_PROTOTYPES,sampleCharge} from '../src/prototypes/ChargeTimeline.js';

test('Faultslide has a warned front that advances tile by tile',()=>{
 assert.equal(sampleCharge('brakka',1000).warnings.length,3);
 assert.deepEqual(sampleCharge('brakka',1250).active,[{col:3,row:1}]);
 assert.equal(sampleCharge('brakka',1250).frame,5); // Both fists meet the ground.
 assert.ok(sampleCharge('brakka',1400).active.some(t=>t.col===4));
 assert.ok(sampleCharge('brakka',1530).active.some(t=>t.col===5));
 assert.equal(sampleCharge('brakka',1900).rocks.length,0);
});
test('Furnace Breath channels for 600 ms then leaves exactly one second of fire',()=>{
 assert.equal(sampleCharge('kael',1249).phase,'Warning');
 assert.equal(sampleCharge('kael',1250).phase,'Channeling');
 assert.equal(sampleCharge('kael',1849).phase,'Channeling');
 assert.equal(sampleCharge('kael',1850).fire[0].remaining,1000);
 assert.equal(sampleCharge('kael',2849).fire[0].remaining,1);
 assert.equal(sampleCharge('kael',2850).fire.length,0);
 assert.deepEqual(sampleCharge('kael',2000).fire.map(t=>[t.col,t.row]),[[3,1],[4,1]]);
});
test('Dawn Column threatens a fixed column across all three rows',()=>{
 assert.deepEqual(sampleCharge('aurelia',1100).warnings.map(t=>[t.col,t.row]),[[4,0],[4,1],[4,2]]);
 assert.equal(sampleCharge('aurelia',1449).active.length,0);
 assert.equal(sampleCharge('aurelia',1450).active.length,3);
 assert.equal(sampleCharge('aurelia',1700).active.length,0);
});
test('Astral Relay shoots from the old lane after the caster changes rows',()=>{
 const s=sampleCharge('vaelis',1600);assert.equal(s.actorRow,0);assert.equal(s.rune.row,1);assert.equal(s.projectiles.length,1);assert.equal(s.projectiles[0].row,1);
 assert.equal(sampleCharge('vaelis',2250).projectiles.length,1);
 assert.equal(sampleCharge('vaelis',2900).rune,null);
});
test('all prototype states have valid frames and deterministic clock sampling',()=>{
 for(const id of Object.keys(CHARGE_PROTOTYPES))for(let t=0;t<=4000;t+=25){
  const s=sampleCharge(id,t);assert.ok(Number.isInteger(s.frame)&&s.frame>=0&&s.frame<12);assert.deepEqual(s,sampleCharge(id,t));
  for(const tile of [...s.active,...s.warnings])assert.ok(tile.col>=0&&tile.col<6&&tile.row>=0&&tile.row<3);
 }
});
