import {Data,S} from '../core/data.js';
import {KiSystem} from './KiSystem.js';
export const ROSTER_CHARGE_IDS=new Set(['jin','goro','redgi','sparring','selune','vorr','zeta','draal','green']);
const same=(a,b)=>a.col===b.col&&a.row===b.row;
const cross=(t)=>[[0,-1],[0,1],[-1,0],[1,0]].map(([dc,dr])=>({col:t.col+dc,row:t.row+dr}));

/** Character-specific action rules, sharing the normal combat ownership rules. */
export class RosterChargeActions {
 constructor(system){this.system=system;this.scene=system.scene;this.lastClock=this.scene.clock;}
 legal(tiles){return tiles.filter(t=>this.system.valid(t));}
 activeDisc(f){return this.scene.combat?.projectiles.find(p=>p.alive&&p.disc?.originOwner===f);}
 prepare(f,kit){
  if(!ROSTER_CHARGE_IDS.has(f.id))return null;
  const center={col:f.foe.col,row:f.foe.row},s=this.scene;
  let tiles=[],meta={center};
  if(['jin','draal'].includes(f.id))tiles=[center];
  if(f.id==='goro')tiles=[{col:f.col+f.facing,row:f.row},...[-1,0,1].map(dr=>({col:f.col+f.facing*2,row:f.row+dr}))];
  if(f.id==='redgi'){
   const next=f.col+f.facing,dest=s.grid.canEnter(f,next,f.row)?next:f.col;
   meta.dest={col:dest,row:f.row};tiles=[1,2].map(n=>({col:dest+f.facing*n,row:f.row}));
  }
  if(['sparring','vorr'].includes(f.id))tiles=this.system.ahead(f);
  if(f.id==='selune')tiles=cross(center);
  if(f.id==='zeta'){
   let col=center.col+f.facing;if(s.grid.tile(col,center.row)?.owner!==f.foe.side)col=center.col-f.facing;
   const row=center.row===0?1:center.row-1;tiles=[center,{col,row:center.row},{col,row}];
   if(kit.tier===2)tiles.push({col:center.col,row});
  }
  if(f.id==='green'){const t={col:f.col+f.facing,row:f.row};if(s.grid.canEnter(f,t.col,t.row)&&s.grid.tile(t.col,t.row)?.owner===f.side)tiles=[t];}
  return{tiles:this.legal(tiles),meta};
 }
 canCast(f,kit){
  if(f.id==='sparring'&&this.activeDisc(f)){S.audio.play('deny');return false;}
  if(f.id==='zeta'&&((f.siegeHeat||0)+kit.heat>100||this.scene.clock<(f.siegeOverheatUntil||0))){this.scene.fx.popText(f.pos.x,f.pos.y-150,'COOLING','#ffad76');S.audio.play('deny');return false;}
  return true;
 }
 configure(c,extra){
  if(!extra)return;c.meta=extra.meta;const f=c.owner,k=c.kit,t=c.meta.center,at=c.release;
  const impact=(tiles,time,props={})=>({tiles:this.legal(tiles),at:time,duration:200,visual:260,...props});
  if(f.id==='jin'){
   c.impacts=[impact([t],at,{repeat:true,damageMul:c.tier===2?.5:.65,heavy:false})];
   const echo=[t];if(c.tier===1){const next={col:t.col+f.facing,row:t.row};if(this.scene.grid.tile(next.col,next.row)?.owner===f.foe.side)echo.push(next);}
   if(c.tier===2)echo.push({col:t.col,row:t.row===0?1:t.row-1});
   c.impacts.push(impact(echo,at+450,{repeat:true,damageMul:c.tier===2?.25:.35,heavy:c.tier!==2}));
   if(c.tier===2)c.impacts.push(impact([t],at+900,{repeat:true,damageMul:.25,heavy:true}));
  }
  if(f.id==='goro'){
   c.impacts=[impact(c.tiles,at,{push:true})];if(c.tier===2)c.impacts.push(impact(c.tiles,at+400,{push:true}));c.palmIntercepts=0;
  }
  if(f.id==='redgi'){
   let finish=c.tiles.slice();if(c.tier===2){const far=finish.at(-1);if(far)finish.push({col:far.col,row:f.row===0?1:f.row-1});}
   c.impacts=[impact(c.tiles,at+120,{duration:100,repeat:true,damageMul:.4,heavy:false,opener:true}),impact(c.tiles,at+320,{duration:100,repeat:true,damageMul:.25,heavy:false,requiresConfirm:true}),impact(finish,at+500,{duration:120,repeat:true,damageMul:.35,heavy:true,requiresConfirm:true})];
  }
  if(f.id==='selune'){
   c.impacts=[impact(c.tiles,at)];
   if(c.tier===1)c.impacts.push(impact(c.tiles,at+450));
   if(c.tier===2)c.impacts.push(impact([-1,1].flatMap(dc=>[-1,1].map(dr=>({col:t.col+dc,row:t.row+dr}))),at+600));
  }
  if(f.id==='zeta'){
   c.impacts=c.tiles.map((tile,i)=>impact([tile],at+i*350));if(c.tier===1)c.impacts.push(impact([c.tiles[0]],at+1150));
  }
  if(f.id==='draal'){
   let tiles=[t];if(c.tier===2)tiles.push(...cross(t));
   c.impacts=[impact(tiles,at+k.collapseDelay)];if(c.tier===1)c.impacts.push(impact([t],at+k.collapseDelay+500));
  }
 }
 onCast(c){if(c.id==='zeta')this.addHeat(c.owner,c.kit.heat);}
 addHeat(f,amount){f.siegeHeat=Math.min(100,(f.siegeHeat||0)+amount);f.siegeHeatInputUntil=this.scene.clock+150;if(f.siegeHeat>=100)f.siegeOverheatUntil=this.scene.clock+900;}
 canBasicFire(f){return f.id!=='zeta'||((f.siegeHeat||0)<100&&this.scene.clock>=(f.siegeOverheatUntil||0));}
 onBasicFire(f){if(f.id==='zeta')this.addHeat(f,6);}
 cool(){const now=this.scene.clock,dt=Math.max(0,now-this.lastClock);this.lastClock=now;
  for(const f of this.scene.grid.fighters||[])if(f.id==='zeta'&&!f.chargedCast&&f.chargeStart===null&&now>=(f.siegeHeatInputUntil||0)&&now>=(f.siegeOverheatUntil||0))f.siegeHeat=Math.max(0,(f.siegeHeat||0)-18*dt/1000);
 }
 release(c){
  const f=c.owner,s=this.scene;
  if(c.id==='redgi'){
   const t=c.meta.dest;if(t.col!==f.col&&s.grid.canEnter(f,t.col,t.row)){const from={...f.pos};f.placeAt(t.col,t.row);c.movement={from,to:s.grid.center(f.col,f.row),start:s.clock,duration:100};f.pos.x=from.x;f.pos.y=from.y;}
   else if(t.col!==f.col){const legal=[1,2].map(n=>({col:f.col+f.facing*n,row:f.row}));for(const i of c.impacts)i.tiles=i.tiles.filter(t=>legal.some(p=>same(p,t)));}
  }
  if(c.id==='sparring'){
   const p=s.combat.spawnProjectile(f,{row:f.row,damage:c.damage,heavy:true,big:true,parryable:true,speed:c.kit.discSpeed});p.special='disc';p.chargeTier=c.tier;
   p.disc={originOwner:f,phase:'out',farX:s.grid.center(f.facing>0?s.grid.cols-1:0,f.row).x+f.facing*s.grid.cfg.tileW*.4,hit:false,refund:c.kit.refund,speed:c.kit.discSpeed,expires:s.clock+3500};
   f.discStrideUntil=s.clock+3500;f.discStrideMul=c.kit.stride;
  }
  if(c.id==='vorr'){
   const p=s.combat.spawnProjectile(f,{row:f.row,damage:c.damage*(c.tier===2?.6:1),heavy:true,big:true,parryable:true});p.special='tether';p.chargeTier=c.tier;p.chargeCast=c;
  }
  if(c.id==='draal'){
   const t=c.meta.center,foe=f.foe,dist=Math.abs(foe.col-t.col)+Math.abs(foe.row-t.row);
   if(dist===1&&s.grid.canEnter(foe,t.col,t.row))foe.placeAt(t.col,t.row,80);
  }
  if(c.id==='green'){
   this.system.fields=this.system.fields.filter(x=>x.owner!==f||x.type!=='bulwark');
   this.system.fields.push({type:'bulwark',owner:f,tiles:c.tiles.slice(),tier:c.tier,start:s.clock,until:s.clock+c.kit.lifetime,blocks:c.kit.blocks,reflects:c.kit.reflects});
  }
 }
 updateCast(c){
  if(c.kit.impactSound)for(const i of c.impacts)if(!i.sounded&&this.scene.clock>=i.at&&this.scene.clock<i.at+i.duration&&(!i.requiresConfirm||c.confirmed)){i.sounded=true;S.audio.play(c.kit.impactSound,c.owner);}
  if(c.movement){const k=Math.min(1,(this.scene.clock-c.movement.start)/c.movement.duration);c.owner.pos.x=c.movement.from.x+(c.movement.to.x-c.movement.from.x)*k;c.owner.pos.y=c.movement.from.y+(c.movement.to.y-c.movement.from.y)*k;if(k>=1)c.movement=null;}
  if(c.id==='redgi'&&!c.confirmed&&!c.aborted&&this.scene.clock>c.impacts[0].at+c.impacts[0].duration){c.aborted=true;c.end=Math.min(c.end,this.scene.clock+300);}
 }
 cancel(c){if(c.movement){const p=this.scene.grid.center(c.owner.col,c.owner.row);Object.assign(c.owner.pos,p);c.movement=null;}}
 onImpact(c,impact,blocked,dealt){
  if(impact.opener&&dealt>0&&!blocked){c.confirmed=true;c.confirmedAt=this.scene.clock;for(const [i,p]of c.impacts.entries())if(i)p.at=Math.max(p.at,this.scene.clock+(i===1?200:380));}
  if(impact.push&&dealt>0&&!blocked&&!c.pushed){c.pushed=true;c.owner.foe.shove?.(c.owner.facing);}
 }
 onHit(f,blocked){if(blocked)return;const disc=this.activeDisc(f);if(disc)disc.disc.refund=0;if(f.armor||f.guarded)return;for(const field of this.system.fields.slice())if(field.type==='tether'&&field.owner===f)this.system.removeField(field);}
 onProjectileHit(p,foe){
  if(p.special!=='tether'||p.lastBlocked||!p.owner.alive)return;
  const owner=p.owner,now=this.scene.clock;
  this.system.fields=this.system.fields.filter(x=>x.type!=='tether'||x.owner!==owner);
  const field={type:'tether',owner,target:foe,tiles:[{col:foe.col,row:foe.row}],row:foe.row,tier:p.chargeTier||0,pullAt:now+600,until:now+850,damage:p.damage*(2/3)};
  this.system.fields.push(field);const c=owner.chargedCast;
  if(c&&c.id==='vorr'){c.end=Math.max(c.end,field.pullAt+180);c.effectsEnd=Math.max(c.effectsEnd,c.end);}
 }
 updateField(field){const now=this.scene.clock,s=this.scene;
  if(field.type==='tether'){
   if(!field.target.alive||field.target.row!==field.row){this.system.removeField(field);return true;}
   if(now>=field.pullAt){const target=field.target,dc=Math.sign(field.owner.col-target.col),moved=target.shove?.(dc);field.owner.tetherPullAt=now;this.system.removeField(field);S.audio.play('heavy',field.owner);
    if(moved&&field.tier){KiSystem.restore(field.owner,2);field.owner.chargedReadyAt=Math.max(now+400,(field.owner.chargedReadyAt||0)-300);}
    if(moved&&field.tier===2)this.system.fields.push({type:'pulse',owner:field.owner,tier:2,tiles:[{col:target.col,row:target.row}],at:now+350,until:now+600,damage:field.damage,done:false});
   }return true;
  }
  if(field.type==='pulse'){if(!field.done&&now>=field.at){field.done=true;const foe=field.owner.foe;if(field.tiles.some(t=>same(t,foe)))foe.receive({amount:field.damage,heavy:false,kind:'charged'});}return true;}
  return field.type==='bulwark';
 }
 stopDisc(p){if(p.disc){p.disc.originOwner.discStrideUntil=0;p.disc=null;}}
 reflected(p){this.stopDisc(p);if(p.special==='disc')p.special=null;}
 advanceDisc(p,dt){
  const s=this.scene,d=p.disc,now=s.clock;if(!d)return;
  if(!d.originOwner.alive||now>=d.expires){s.combat.killProjectile(p,false);return;}
  const previous=p.x,owner=d.originOwner;
  if(d.phase==='turn'){
   if(now<d.turnAt)return;
   d.phase='return';p.row=d.returnRow;p.targetY=s.grid.center(owner.col,p.row).y+owner.handY-owner.pos.y;p.y=p.targetY;p.vx=-owner.facing*d.speed;
  }
  p.x+=p.vx*dt/1000;p.spr.setPosition(p.x,p.y).setDepth(15+p.row*10);p.spr.setRotation(now/100);
  if(this.system.projectileObjects(p,previous)||!p.alive||!p.disc)return;
  const foe=p.owner.foe,crosses=(x,r)=>r===p.row&&Math.max(previous,p.x)>=x-32&&Math.min(previous,p.x)<=x+32;
  if(foe.alive&&crosses(foe.pos.x,foe.row)){
   if(now<(foe.mirrorUntil||0)||foe.tryParry(p)){s.combat.reflect(p,foe);return;}
   if(!d.hit&&foe.receive({amount:p.damage,heavy:true,kind:'charged'})>0)d.hit=true;
  }
  if(d.phase==='out'&&(p.x-d.farX)*owner.facing>=0){p.x=d.farX;p.spr.setPosition(p.x,p.y);d.phase='turn';d.returnRow=owner.row;d.turnAt=now+350;p.vx=0;S.audio.play('swing',owner);}
  if(d.phase==='return'&&crosses(owner.pos.x,owner.row)){KiSystem.restore(owner,d.refund);owner.soraCatchAt=now;s.combat.killProjectile(p,false);S.audio.play('capture',owner);return;}
  if(p.x<-40||p.x>Data.config.game.width+40)s.combat.killProjectile(p,false);
 }
 projectileObjects(p,previousX){
  const s=this.scene,now=s.clock;
  const crosses=t=>p.row===t.row&&Math.max(previousX,p.x)>=s.grid.center(t.col,t.row).x-20&&Math.min(previousX,p.x)<=s.grid.center(t.col,t.row).x+20;
  for(const field of this.system.fields.slice())if(field.type==='bulwark'&&field.owner.side!==p.owner.side&&field.tiles.some(crosses)){
   const x=s.grid.center(field.tiles[0].col,field.tiles[0].row).x,foe=p.owner.foe,sign=Math.sign(p.vx)||1;
   if(foe.row===p.row&&(foe.pos.x-x)*sign<0&&(foe.pos.x-previousX)*sign>=0)continue;
   if(p.heavy||p.big){this.system.removeField(field);p.damage*=.5;p.baseDamage*=.5;S.audio.play('guardbreak');return false;}
   field.blocks--;const reflect=field.reflects>0&&p.parryable;if(reflect)field.reflects--;if(field.blocks<=0)this.system.removeField(field);
   if(reflect){s.combat.reflect(p,field.owner);p.x=x+field.owner.facing*24;p.spr.setPosition(p.x,p.y);}else s.combat.killProjectile(p,false);S.audio.play(reflect?'parry':'block');return true;
  }
  for(const c of this.system.casts)if(p.parryable&&c.id==='goro'&&!c.canceled&&c.owner.side!==p.owner.side&&c.palmIntercepts<(c.tier===2?2:1)&&c.impacts.some(i=>now>=i.at&&now<i.at+200&&i.tiles.some(crosses))){
   c.palmIntercepts++;const x=p.x;s.combat.reflect(p,c.owner);p.x=x+c.owner.facing*24;p.spr.setPosition(p.x,p.y);if(c.tier)KiSystem.restore(c.owner,3);S.audio.play('parry',c.owner);return true;
  }
  return false;
 }
 strikeObjects(owner,tiles){for(const field of this.system.fields.slice())if(field.type==='bulwark'&&field.owner.side!==owner.side&&field.tiles.some(t=>tiles.some(p=>same(p,t)))){this.system.removeField(field);S.audio.play('crack');}}
 beamObjects(owner,rows){for(const field of this.system.fields.slice())if(field.type==='bulwark'&&field.owner.side!==owner.side&&field.tiles.some(t=>rows.includes(t.row)&&(t.col-owner.col)*owner.facing>0))this.system.removeField(field);}
 bulwarkStep(f,{free,cost}){const field=this.system.fields.find(x=>x.type==='bulwark'&&x.owner===f),t=field?.tiles[0];if(!t||same(f,t)||!this.scene.grid.canEnter(f,t.col,t.row)||(!free&&!KiSystem.spend(f,cost)))return false;
  this.system.removeField(field);f.chargeStart=null;f.placeAt(t.col,t.row,0);f.teleportReadyAt=this.scene.clock+Data.config.fighter.teleportCooldownMs;f.invulnUntil=Math.max(f.invulnUntil||0,this.scene.clock+Data.config.fighter.teleportInvulnMs);S.audio.play('teleport',f);return true;
 }
 threatAt(side,col,row){const now=this.scene.clock;
  if(this.system.fields.some(f=>f.type==='pulse'&&f.owner.side!==side&&f.tiles.some(t=>same(t,{col,row}))))return true;
  return (this.scene.combat?.projectiles||[]).some(p=>p.disc?.phase==='turn'&&p.owner.side!==side&&p.disc.returnRow===row&&now<p.disc.turnAt);
 }
 canAim(f,kit){
  if(!ROSTER_CHARGE_IDS.has(f.id))return null;
  if(['jin','selune','zeta','draal'].includes(f.id))return f.id!=='zeta'||(f.siegeHeat||0)+kit.heat<=100;
  if(f.id==='goro')return this.prepare(f,kit).tiles.some(t=>same(t,f.foe));
  if(f.id==='green')return !this.system.fields.some(x=>x.type==='bulwark'&&x.owner===f)&&this.prepare(f,kit).tiles.length>0;
  if(f.id==='redgi')return f.row===f.foe.row&&(f.foe.col-f.col)*f.facing>0&&(f.foe.col-f.col)*f.facing<=3;
  if(f.id==='sparring')return f.row===f.foe.row&&!this.activeDisc(f);
  return f.row===f.foe.row;
 }
 status(f){
  const field=this.system.fields.find(x=>x.type==='bulwark'&&x.owner===f);if(field)return `BRIAR ${field.blocks} BLOCK${field.blocks===1?'':'S'}`;
  const tether=this.system.fields.find(x=>x.type==='tether'&&x.target===f);if(tether)return 'TETHERED — CHANGE ROW';
  const disc=this.activeDisc(f);if(disc)return disc.disc.phase==='turn'?'DISC RETURN LOCKED':'DISC IN FLIGHT';
  if(f.id==='zeta'&&(f.siegeHeat||0)>0)return `${this.scene.clock<(f.siegeOverheatUntil||0)?'COOLING':'HEAT'} ${Math.ceil(f.siegeHeat)}%`;
  return '';
 }
}
