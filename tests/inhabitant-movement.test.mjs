import test from 'node:test';
import assert from 'node:assert/strict';
import {InhabitantMovement} from '../src/overworld/InhabitantMovement.js';

test('civilian diagonal travel keeps the same ground speed as cardinal walking',()=>{
 const a=new InhabitantMovement(),b=new InhabitantMovement();for(let i=0;i<10;i++){a.update(1,0,100);b.update(1,1,100);}assert.ok(Math.abs(a.x-Math.hypot(b.x,b.y))<1e-9);assert.equal(a.direction,'east');assert.equal(b.direction,'south');
});
test('civilian walking cadence stops at obstacles and standing preserves the last facing',()=>{
 const m=new InhabitantMovement();m.update(-1,0,100);const distance=m.distance,x=m.x;m.update(-1,0,100,{canMove:()=>false});assert.equal(m.x,x);assert.equal(m.distance,distance);assert.equal(m.walking,false);assert.equal(m.direction,'west');assert.equal(m.atlasFrame,4);m.update(0,0,100);assert.equal(m.direction,'west');
});
test('civilian bounds prevent leaving the map and a long browser stall cannot teleport an actor',()=>{
 const m=new InhabitantMovement({x:9,y:9,speed:64});m.update(1,1,5000,{bounds:{minX:0,minY:0,maxX:10,maxY:10}});assert.equal(m.x,10);assert.equal(m.y,10);const f=new InhabitantMovement();f.update(1,0,5000);assert.ok(f.x<=6.4);f.update(1,0,0);assert.equal(f.walking,false);
});
test('civilian clips stay in their facing row and include both planted feet and passing steps',()=>{
 const m=new InhabitantMovement({speed:100,stepDistance:10});for(const[x,y,base]of[[0,1,0],[-1,0,4],[0,-1,8],[1,0,12]]){m.distance=0;const frames=[];for(let n=0;n<4;n++)frames.push(m.update(x,y,100).frame);assert.equal(new Set(frames).size,3);assert.ok(frames.every(f=>f>base&&f<base+4));m.update(0,0,16);assert.equal(m.atlasFrame,base);}
});
