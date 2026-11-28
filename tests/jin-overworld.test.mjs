import test from 'node:test';
import assert from 'node:assert/strict';
import {JinMovement, movementDirection} from '../src/overworld/JinMovement.js';

test('Jin faces all eight screen-space directions',()=>{
  for(const [x,y,dir] of [[0,1,'south'],[-1,1,'southwest'],[-1,0,'west'],[-1,-1,'northwest'],[0,-1,'north'],[1,-1,'northeast'],[1,0,'east'],[1,1,'southeast']])assert.equal(movementDirection(x,y),dir);
});
test('diagonal travel has the same speed and cadence as cardinal travel',()=>{
  const cardinal=new JinMovement(),diagonal=new JinMovement();
  for(let i=0;i<30;i++){cardinal.update(1,0,16);diagonal.update(1,1,16);}
  assert.ok(Math.abs(Math.hypot(diagonal.x,diagonal.y)-cardinal.x)<1e-8);
  assert.equal(diagonal.frame,cardinal.frame);
});
test('stopping retains facing and returns to the standing frame; walls stop walking',()=>{
  const actor=new JinMovement();actor.update(-1,-1,40);actor.update(0,0,16);
  assert.equal(actor.facing,'northwest');assert.equal(actor.frame,0);
  actor.x=10;actor.y=10;actor.update(1,0,16,{left:0,right:10,top:0,bottom:10});
  assert.equal(actor.moving,false);assert.equal(actor.frame,0);assert.equal(actor.facing,'east');
});
