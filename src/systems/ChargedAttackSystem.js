import {Data,S} from '../core/data.js';
import {KiSystem} from './KiSystem.js';
import {ChargedAttackVisuals} from './ChargedAttackVisuals.js';
import {CHARGED_KITS,chargedKit} from './ChargedAttackForms.js';
import {RosterChargeActions} from './RosterChargeActions.js';
export {CHARGED_KITS,chargedKit} from './ChargedAttackForms.js';
const at=(a,b)=>a.col===b.col&&a.row===b.row;

/** Owns real battle-clock casts and fields. All timers stop with the battle. */
export class ChargedAttackSystem {
 constructor(scene){this.scene=scene;this.casts=[];this.fields=[];this.roster=new RosterChargeActions(this);this.visuals=scene.textures?new ChargedAttackVisuals(scene):null;}
 valid(t){const tile=this.scene.grid.tile(t.col,t.row);return !!tile&&tile.state!=='broken';}
 ahead(f,count=99){const tiles=[];for(let i=1;i<=count;i++){const t={col:f.col+f.facing*i,row:f.row};if(!this.scene.grid.inBounds(t.col,t.row))break;if(this.valid(t))tiles.push(t);}return tiles;}
 relay(f){return this.fields.find(x=>x.type==='relay'&&x.owner===f&&this.scene.clock<x.until&&this.valid(x.tiles[0]));}
 cast(f){
  const kit=chargedKit(f),s=this.scene,now=s.clock;if(!kit||!f.alive||f.blocking||f.action||f.chargedCast||now<(f.chargedReadyAt||0))return false;
  if(!this.roster.canCast(f,kit))return false;
  const extra=this.roster.prepare(f,kit);
  let tiles=f.id==='gold'?Array.from({length:s.grid.rows},(_,row)=>({col:f.foe.col,row})):f.id==='mage'?[{col:f.col,row:f.row}]:this.ahead(f,f.id==='redhair'?(kit.reach||2):99);
  if(f.id==='redhair'&&kit.tier===2&&tiles.length){const end=tiles.at(-1);tiles.push(...[-1,1].map(dr=>({col:end.col,row:end.row+dr})));}
  if(extra)tiles=extra.tiles;
  tiles=tiles.filter(t=>this.valid(t));if(!tiles.length){s.fx.popText(f.pos.x,f.pos.y-150,f.id==='green'?'NEED OPEN ALLIED TILE':'NO VALID TARGET','#ff9d80');S.audio.play('deny');return false;}
  if(!KiSystem.spend(f,kit.cost)){s.fx.popText(f.pos.x,f.pos.y-150,`NEED ${kit.cost} KI`,'#ff9d80');S.audio.play('deny');return false;}
  const cast={owner:f,id:f.id,kit,tier:kit.tier,start:now,release:now+kit.warning,end:now+kit.recovery,tiles,damage:Data.config.fighter.chargedDamage*f.atkMul,hit:new Set(),released:false,impacts:[]};
  cast.remainingDamage=cast.damage;cast.impactHits=new Set();
  if(f.id==='brakka'){
   cast.impacts=tiles.map((t,i)=>({tiles:[t],at:cast.release+i*140,duration:150,visual:330}));
   if(kit.tier===1)cast.impacts.push({tiles:[tiles.at(-1)],at:cast.impacts.at(-1).at+450,duration:150,visual:330,echo:true});
   if(kit.tier===2){const row=f.row===0?1:f.row-1;cast.impacts.push(...tiles.map((t,i)=>({tiles:[{col:t.col,row}],at:cast.release+350+i*140,duration:150,visual:330,echo:true})));}
  }else if(f.id==='gold'){
   cast.impacts=[{tiles:tiles.slice(),at:cast.release,duration:250,visual:250}];
   if(kit.tier){const col=kit.tier===1?f.foe.col:f.foe.col-f.facing;const next=tiles.map(t=>({col,row:t.row})).filter(t=>s.grid.tile(t.col,t.row)?.owner===f.foe.side&&this.valid(t));if(next.length)cast.impacts.push({tiles:next,at:cast.release+500,duration:250,visual:250,echo:true});}
  }
  this.roster.configure(cast,extra);
  cast.effectsEnd=Math.max(cast.end,...cast.impacts.map(x=>x.at+x.visual));
  f.chargeStart=null;f.chargedReadyAt=now+kit.cooldown;f.chargedCast=cast;
  cast.action={cancel:()=>this.cancel(cast)};f.action=cast.action;f.setPose('charge');this.casts.push(cast);
  this.roster.onCast(cast);
  s.fx.popText(f.pos.x,f.pos.y-175,kit.name.toUpperCase(),'#ffe4a9',18);cast.voice=S.audio.play(f.id==='mage'?'technique':'beamcharge',f);
  return true;
 }
 stopVoice(c){if(c.voice&&S.audio.active?.includes(c.voice))S.audio.retire(c.voice);c.voice=null;}
 finish(c){this.stopVoice(c);const f=c.owner;if(f.chargedCast===c)f.chargedCast=null;if(f.action===c.action){f.action=null;f.clearPose();}c.finished=true;}
 cancel(c){
  if(c.finished)return;
  this.roster.cancel(c);
  const now=this.scene.clock;
  // Released rock waves/light columns persist. A channel stops immediately,
  // leaving only already-lit panels for their one-second remaining burn.
  if(c.id==='redhair'&&c.field){c.field.burnStart=now;c.field.until=now+1000;c.field.events=[0,250,500,750].map(dt=>({at:now+dt,mul:.1}));}
  if(!c.released||c.id==='redgi')c.canceled=true;
  this.finish(c);
 }
 onHit(f,blocked){this.roster.onHit(f,blocked);if(!blocked&&!f.armor&&!f.guarded&&f.chargedCast)this.cancel(f.chargedCast);}
 removeField(field){this.fields=this.fields.filter(x=>x!==field);if(field.type==='fire')for(const c of this.casts)if(c.field===field&&!c.finished)this.finish(c);}
 clearOwner(f){for(const c of this.casts)if(c.owner===f){c.canceled=true;this.finish(c);}this.fields=this.fields.filter(x=>x.owner!==f);}
 hit(c,heavy=true,amount=c.damage){
  const foe=c.owner.foe;if(!foe.alive)return 0;
  return foe.receive({amount,heavy,kind:heavy?'charged':'technique'});
 }
 update(){
  const now=this.scene.clock;
  this.roster.cool();
  for(const c of this.casts){
   const f=c.owner;if(!f.alive){this.clearOwner(f);continue;}if(c.canceled)continue;
   if(!c.released&&now>=c.release){
    c.released=true;this.stopVoice(c);f.setPose(c.id==='brakka'?'punch':c.id==='redhair'?'beam':'special');c.voice=S.audio.play(c.kit.releaseSound??(c.id==='brakka'?'heavy':c.id==='redhair'?'beam':c.id==='gold'?'explode':'technique'),f);
    if(c.id==='redhair'){
     this.fields=this.fields.filter(x=>x.owner!==f||x.type!=='fire');
     c.field={type:'fire',tier:c.tier,owner:f,tiles:c.tiles.slice(),start:c.release,burnStart:c.release+600,until:c.release+1600,remaining:c.damage,damage:c.damage,events:[0,200,400,600,850,1100,1350].map((dt,i)=>({at:c.release+dt,mul:i<3?.2:.1}))};this.fields.push(c.field);
    }else if(c.id==='mage'){
     this.fields=this.fields.filter(x=>x.owner!==f||x.type!=='relay');
     this.fields.push({type:'relay',tier:c.tier,owner:f,tiles:c.tiles.slice(),start:now,until:now+c.kit.lifetime,shots:c.kit.shots,pulse:now});
    }
    this.roster.release(c);
   }
   this.roster.updateCast(c);
   const age=now-c.release;
   for(const [index,impact]of c.impacts.entries())if(now>=impact.at&&now<impact.at+impact.duration&&(!impact.requiresConfirm||c.confirmed)){
    const tiles=impact.tiles.filter(t=>this.valid(t));this.strikeObjects(f,tiles);
    const seen=impact.repeat?c.impactHits.has(index):c.hit.has(f.foe);
    if(tiles.some(t=>at(f.foe,t))&&!seen&&c.remainingDamage>0){const blocked=f.foe.blocking,amount=Math.min(c.remainingDamage,c.damage*(impact.damageMul??1)),dealt=this.hit(c,impact.heavy??true,amount);
     if(dealt>0){c.remainingDamage-=amount;if(impact.repeat)c.impactHits.add(index);else c.hit.add(f.foe);this.roster.onImpact(c,impact,blocked,dealt);}
    }
   }
   if(c.id==='redhair'&&c.field&&now>=c.field.burnStart)this.stopVoice(c);
   if(!c.finished&&now>=c.end)this.finish(c);
  }
  this.casts=this.casts.filter(c=>!c.canceled&&this.scene.clock<c.effectsEnd);
  for(const field of this.fields.slice()){
   if(!field.owner.alive||now>=field.until){this.removeField(field);continue;}
   field.tiles=field.tiles.filter(t=>this.valid(t));if(!field.tiles.length){this.removeField(field);continue;}
   if(this.roster.updateField(field,now))continue;
   if(field.type!=='fire')continue;
   // Due events are retired even on a miss: entering late never catches up ticks.
   const due=field.events.filter(e=>e.at<=now);field.events=field.events.filter(e=>e.at>now);
   if(due.length)this.strikeObjects(field.owner,field.tiles);
   const foe=field.owner.foe;
   for(const e of due)if(foe.alive&&field.tiles.some(t=>at(foe,t))&&field.remaining>0){
    const raw=Math.min(field.remaining,field.damage*e.mul);
    if(foe.receive({amount:raw,heavy:false,kind:'technique'})>0)field.remaining-=raw;
   }
  }
 }
 projectileOrigin(f){const rune=this.relay(f);if(!rune)return null;const t=rune.tiles[0];rune.shots--;rune.pulse=this.scene.clock;const origin={...t};if(rune.tier===2&&f.row!==t.row){origin.damageMul=.6;origin.echo={col:f.col,row:f.row,damageMul:.4};}if(!rune.shots)this.removeField(rune);return origin;}
 strikeObjects(owner,tiles){this.roster.strikeObjects(owner,tiles);for(const field of this.fields.slice())if(field.type==='relay'&&field.owner.side!==owner.side&&field.tiles.some(t=>tiles.some(p=>at(p,t)))){this.removeField(field);S.audio.play('crack');}}
 projectileObjects(p,previousX){for(const field of this.fields.slice()){
  if(field.type!=='relay'||field.owner.side===p.owner.side)continue;const t=field.tiles[0],x=this.scene.grid.center(t.col,t.row).x;
  if(p.row===t.row&&Math.max(previousX,p.x)>=x-20&&Math.min(previousX,p.x)<=x+20){this.removeField(field);S.audio.play('crack');}
 }return this.roster.projectileObjects(p,previousX);}
 threatAt(side,col,row){const now=this.scene.clock,t={col,row};
  if(this.roster.threatAt(side,col,row))return true;
  if(this.fields.some(x=>x.type==='fire'&&x.owner.side!==side&&now<x.until&&x.tiles.some(p=>at(p,t))))return true;
  return this.casts.some(c=>!c.canceled&&c.owner.side!==side&&(c.impacts.some(i=>now<i.at+i.duration&&i.tiles.some(p=>at(p,t)))||(c.id==='redhair'&&!c.finished&&c.tiles.some(p=>at(p,t)))));
 }
 canAim(f){const kit=chargedKit(f);if(!kit||f.ki<kit.cost||this.scene.clock<(f.chargedReadyAt||0))return false;
  const aim=this.roster.canAim(f,kit);if(aim!==null)return aim;
  if(f.id==='gold')return true;if(f.id==='mage')return !this.relay(f)&&f.row===f.foe.row;
  return f.row===f.foe.row&&(f.foe.col-f.col)*f.facing>0&&(f.id!=='redhair'||(f.foe.col-f.col)*f.facing<=(kit.reach||2));
 }
 activeDisc(f){return this.roster.activeDisc(f);}
 status(f){return this.roster.status(f);}
 canBasicFire(f){return this.roster.canBasicFire(f);}
 onBasicFire(f){this.roster.onBasicFire(f);}
 bulwarkStep(f,options){return this.roster.bulwarkStep(f,options);}
 advanceDisc(p,dt){this.roster.advanceDisc(p,dt);}
 projectileReflected(p){this.roster.reflected(p);}
 projectileKilled(p){this.roster.stopDisc(p);}
 onProjectileHit(p,foe){this.roster.onProjectileHit(p,foe);}
 beamObjects(owner,rows){this.roster.beamObjects(owner,rows);}
 renderFighter(f){this.visuals?.fighter(f);}
 draw(){
  for(const c of this.casts)if(c.id==='redhair'&&c.field&&!c.finished&&this.scene.clock<c.field.burnStart){
   if(this.scene.state!=='fight'){this.stopVoice(c);c.audioPaused=true;}
   else if(c.audioPaused){c.voice=S.audio.play('beam',c.owner);c.audioPaused=false;}
  }
  this.visuals?.draw(this);
 }
 stopAll(){for(const c of this.casts)this.finish(c);this.casts=[];this.fields=[];this.visuals?.reset();}
 destroy(){this.stopAll();this.visuals?.destroy();}
}
