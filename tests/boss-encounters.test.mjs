import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {BossEncounter} from '../src/bosses/BossEncounter.js';
import {stepBossDemo} from '../src/bosses/BossDemoPilot.js';
const profiles=JSON.parse(fs.readFileSync('assets/bosses/designs.json'));
const encounter=id=>new BossEncounter(structuredClone(profiles.find(p=>p.id===id)));
const advance=(e,ms)=>{for(let t=0;t<ms;t+=50)e.update(Math.min(50,ms-t));};
const hits=(e,row,n)=>{for(let i=0;i<n;i++)e.hitNode(row,8);};
test('eleven regional boss profiles each provide three timed attacks and twelve animation clips',()=>{
 assert.equal(profiles.length,11);assert.equal(new Set(profiles.map(p=>p.regionId)).size,11);for(const p of profiles){assert.equal(p.attacks.length,3);assert.equal(Object.keys(p.clips).length,12);assert.ok(p.attacks.every(a=>a.telegraphMs>=700&&a.activeMs>0&&a.recoveryMs>0));assert.deepEqual(Object.values(p.clips).flatMap(c=>c.frames),Array.from({length:48},(_,i)=>i));}
});
test('Raigorn grounding cancels the targeted discharge and gives one finite opening',()=>{
 const e=encounter('stormbell');e.player.row=0;e.startAttack();hits(e,0,3);e.move(0,1);advance(e,1000);assert.equal(e.phase,'counter');assert.equal(e.player.hp,300);assert.equal(e.breaks,1);const hp=e.hp;e.open();assert.equal(e.hp,hp);advance(e,400);assert.equal(e.exposed,true);advance(e,3000);assert.equal(e.exposed,false);
});
test('Gravemaw cannot be hit underground and brace breaks permanently improve damage',()=>{
 const e=encounter('gravemaw');e.player.row=0;e.startAttack();assert.equal(e.underground,true);assert.equal(e.applyAttack({id:'buried',damage:40,rows:[1]}),0);hits(e,0,1);e.move(0,1);advance(e,1200);assert.equal(e.phase,'counter');assert.equal(e.underground,false);e.breaks=2;e.phase='idle';assert.equal(e.applyAttack({id:'cracked',damage:40,rows:[1]}),24);
});
test('Kilnheart coolant works during the inhale; fire still damages the exposed heart fully',()=>{
 const e=encounter('kilnheart');assert.equal(e.hitNode(0,24),false);e.startAttack();assert.equal(e.hitNode(0,24),true);assert.equal(e.phase,'counter');advance(e,400);const hp=e.hp;e.applyAttack({id:'flame',damage:40,rows:[1],element:'fire'});assert.equal(hp-e.hp,40);e.phase='idle';assert.equal(e.applyAttack({id:'shellfire',damage:40,rows:[1],element:'fire'}),4);
 const half=encounter('kilnheart');half.hp*=.4;half.breaks=1;half.startAttack();assert.equal(half.nodeAvailable(half.nodes[0]),false);assert.equal(half.nodeAvailable(half.nodes[1]),true);
});
test('Moonveil mirrors toggle and body reflections grant time to leave the row',()=>{
 const e=encounter('mirrorback');e.player.row=0;e.startAttack();e.hitNode(0,8);assert.equal(e.nodes[0].armed,true);e.move(0,1);advance(e,1300);assert.equal(e.phase,'counter');
 const x=encounter('mirrorback');x.startAttack();x.applyAttack({id:'reflected',damage:40,rows:[1]});assert.equal(x.player.hp,300);x.move(0,1);advance(x,450);assert.equal(x.player.hp,300);
});
test('Rootmother feeders have a finite regrowth timer and do not heal lost core HP',()=>{
 const e=encounter('rootmother');e.hp-=100;hits(e,0,3);assert.equal(e.nodes[0].broken,true);advance(e,4000);assert.equal(e.nodes[0].broken,false);assert.equal(e.hp,e.profile.hp-100);hits(e,0,3);hits(e,2,3);assert.equal(e.phase,'counter');
});
test('Azhren requires the bell stun and its exposed throat rewards the counter',()=>{
 const e=encounter('bellstep');assert.equal(e.applyAttack({id:'closed',damage:40,rows:[1]}),0);e.startAttack();hits(e,0,2);hits(e,2,2);advance(e,400);assert.equal(e.exposed,true);assert.equal(e.applyAttack({id:'throat',damage:40,rows:[1]}),60);
});
test('Orryx alternates reachable anchors, remembers breaks and rejects floor hits while airborne',()=>{
 const e=encounter('orryx');assert.equal(e.applyAttack({id:'floor',damage:40,rows:[1],family:'ground'}),0);hits(e,0,3);advance(e,1300);assert.equal(e.nodes[0].broken,true);hits(e,2,3);assert.equal(e.phase,'counter');advance(e,400);assert.equal(e.applyAttack({id:'landed',damage:40,rows:[1],family:'ground'}),40);
});
test('Aurum locks respect shield allocation and the low-health phase retains one unshielded lane',()=>{
 const e=encounter('aurum');e.hitNode(0,8);advance(e,500);assert.equal(e.shieldRow,0);const hp=e.nodes.find(n=>n.row===0).value;e.hitNode(0,8);assert.equal(e.nodes.find(n=>n.row===0).value,hp);e.hitNode(2,40);assert.equal(e.nodes.find(n=>n.row===2).broken,true);e.hp=e.profile.hp*.4;assert.equal([0,1,2].filter(row=>!e.shielded(row)).length,1);
});
test('MAW beacon and press are two separate inputs with an announced latch window',()=>{
 const e=encounter('maw09');hits(e,0,2);assert.equal(e.breaks,0);e.startAttack();advance(e,1400);assert.equal(e.phase,'active');assert.ok(e.nodes[0].availableUntil>e.clock);e.hitNode(0,8);assert.equal(e.phase,'counter');assert.equal(e.breaks,1);
});
test('Gallowwake grapnels must miss before the winch becomes reachable and two chains earn a pin',()=>{
 const e=encounter('gallowwake');assert.equal(e.hitNode(0,24),false);e.player.row=0;e.startAttack();e.move(0,1);advance(e,1000);hits(e,0,3);assert.equal(e.nodes[0].broken,true);assert.equal(e.breaks,0);e.attackIndex=-1;e.player.row=2;e.startAttack();e.move(0,-1);advance(e,1000);hits(e,2,3);assert.equal(e.phase,'counter');
});
test('Draal conducting nodes advance sequentially and one wide cast cannot break future nodes',()=>{
 const e=encounter('concord-colossus');e.applyAttack({id:'wide',damage:40,rows:[0,1,2]});assert.equal(e.commandIndex,1);assert.equal(e.nodes.filter(n=>n.broken).length,1);e.hitNode(1,24);e.hitNode(2,24);assert.equal(e.phase,'counter');
});
test('wide hits and duplicated attack events cannot multiply core damage',()=>{
 const e=encounter('stormbell');e.open();advance(e,400);const hp=e.hp;assert.equal(e.applyAttack({id:'one-wave',damage:40,rows:[0,1,2]}),40);assert.equal(e.applyAttack({id:'one-wave',damage:40,rows:[1]}),0);assert.equal(hp-e.hp,40);
});
test('replayed attack IDs cannot damage a second mechanism after the first node changes',()=>{
 const e=encounter('concord-colossus');e.applyAttack({id:'same-cast',damage:40,rows:[0,1,2]});const index=e.commandIndex;e.applyAttack({id:'same-cast',damage:40,rows:[0,1,2]});assert.equal(e.commandIndex,index);assert.equal(e.nodes.filter(n=>n.broken).length,1);
});
test('boss warnings, counters, Ki and resource cooldowns freeze on pause',()=>{
 const e=encounter('rootmother');hits(e,0,3);e.player.ki=0;e.paused=true;advance(e,5000);assert.equal(e.clock,0);assert.equal(e.player.ki,0);assert.equal(e.nodes[0].broken,true);assert.equal(e.shoot(),false);assert.equal(e.hitNode(2,24),false);
});
test('sequential sweeps and burn ticks use separate moments instead of one simultaneous hit',()=>{
 const e=encounter('kilnheart');e.startAttack();e.player.row=1;advance(e,1400);const hp=e.player.hp;assert.ok(hp<300);e.move(0,-1);advance(e,350);assert.equal(e.player.hp,hp);
 const burn=encounter('kilnheart');burn.attackIndex=1;burn.player.row=1;burn.startAttack();advance(burn,900);const first=burn.player.hp;advance(burn,250);assert.equal(burn.player.hp,first-10);burn.move(0,1);const escaped=burn.player.hp;advance(burn,500);assert.equal(burn.player.hp,escaped);
});
test('gravity pull gives a separate collapse escape window',()=>{
 const e=encounter('orryx');e.attackIndex=1;e.player.row=1;e.startAttack();e.player.row=0;advance(e,1100);assert.equal(e.player.row,1);assert.equal(e.player.hp,300);e.move(0,-1);advance(e,350);assert.equal(e.player.hp,300);
});
test('defeat animation advances and clearing emits exactly one completion flag',()=>{
 const e=encounter('stormbell');e.hp=1;e.phase='exposed';e.until=5000;e.applyAttack({id:'last',damage:40,rows:[1]});assert.equal(e.completed,true);advance(e,900);assert.equal(e.pose().frame,39);assert.equal(e.events.filter(x=>x.type==='victory').length,1);assert.equal(e.shoot(),false);
});
test('every telegraph leaves a reachable allied safe tile and all poses remain inside the atlas',()=>{
 for(const p of profiles){const e=new BossEncounter(p);for(let i=0;i<3;i++){e.startAttack();assert.ok(e.warnings.every(t=>t.col>=0&&t.col<3&&t.row>=0&&t.row<3));assert.ok(e.warnings.length<9);const pose=e.pose();assert.ok(pose.frame>=0&&pose.frame<48);}}
});
test('every boss can be cleared with baseline movement and basic shots, without cards or essence charges',()=>{
 for(const p of profiles){const e=new BossEncounter(p);for(let i=0;i<16000&&e.alive&&e.player.hp>0;i++){stepBossDemo(e);e.update(50);}assert.equal(e.completed,true,JSON.stringify({id:p.id,hp:e.hp,player:e.player.hp,clock:e.clock,phase:e.phase,nodes:e.nodes}));assert.ok(e.breaks>0,p.id);assert.equal(e.player.ki,100);}
});
