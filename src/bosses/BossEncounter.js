/** Executable boss timelines and counters, independent of a renderer.
 * Used by the boss workshop. Campaign wiring requires the dedicated boss adapter.
 */
export class BossEncounter {
 constructor(profile){this.profile=profile;this.reset();}
 reset(){
  this.clock=0;this.hp=this.profile.hp;this.player={col:1,row:1,hp:300,ki:100,blocking:false,blockAt:-Infinity};this.paused=false;this.phase='idle';this.phaseStart=0;this.until=650;this.attackIndex=-1;this.attackCount=0;this.attack=null;this.underground=false;this.reflections=[];this.warnings=[];this.breaks=0;this.counterDeadline=0;this.commandIndex=0;this.shieldRow=1;this.pendingShield=null;this.nextShot=0;this.nextMove=0;this.serial=0;this.coreHits=new Set();this.events=[];this.message='Read the boss and its mechanism.';this.nodes=this.profile.counter.nodes.map(row=>({row,value:0,broken:false,armed:false,availableUntil:0,cooldownUntil:0}));
 }
 emit(type,data={}){this.events.push({type,at:this.clock,...data});if(this.events.length>80)this.events.shift();}
 say(text){this.message=text;this.emit('message',{text});}
 get exposed(){return this.phase==='exposed';}
 get alive(){return this.hp>0;}
 get completed(){return this.phase==='defeat';}
 get type(){return this.profile.counter.type;}
 move(dc,dr){if(this.paused||!this.alive||this.player.hp<=0||this.clock<this.nextMove)return false;const col=Math.max(0,Math.min(2,this.player.col+dc)),row=Math.max(0,Math.min(2,this.player.row+dr));if(col===this.player.col&&row===this.player.row)return false;this.player.col=col;this.player.row=row;this.nextMove=this.clock+(this.clock<(this.player.slowUntil||0)?230:130);this.emit('move',{col,row});return true;}
 block(on){if(on&&!this.player.blocking)this.player.blockAt=this.clock;this.player.blocking=on;}
 setPhase(phase,duration){this.phase=phase;this.phaseStart=this.clock;this.until=this.clock+duration;}
 startAttack(){
  this.attackIndex=this.hp<this.profile.hp*.5&&this.profile.lateSequence?this.profile.lateSequence[this.attackCount%this.profile.lateSequence.length]:(this.attackIndex+1)%this.profile.attacks.length;const spec=this.profile.attacks[this.attackIndex];let row=this.player.row;
  if(spec.pattern==='outer-row')row=this.player.row===2?2:0;
  if(spec.id==='discharge'||spec.id==='ray')row=Math.floor(this.attackCount/3)%2?2:0;
  if(this.type==='press'&&spec.id==='scan'){const bait=this.nodes.find(n=>n.armed);if(bait)row=bait.row;}
  this.attackCount++;this.underground=this.profile.id==='gravemaw'&&this.attackIndex===0&&this.breaks<2;this.attack={...spec,row,col:this.player.col,pulses:[]};this.warnings=this.patternTiles(this.attack);this.setPhase('telegraph',spec.telegraphMs);this.emit('telegraph',{attack:spec.id,tiles:this.warnings});
 }
 patternTiles(a){
  if(a.pattern==='column'||a.pattern==='front-column')return[0,1,2].map(row=>({col:a.pattern==='front-column'?2:a.col,row}));
  if(a.pattern==='tile')return[{col:a.col,row:a.row}];
  const rows=a.pattern==='outer-projectiles'?[0,2]:a.pattern==='sequential-rows'?[a.row,(a.row+1)%3]:[a.row];return rows.flatMap(row=>[0,1,2].map(col=>({col,row})));
 }
 shielded(row){if(this.type!=='locks')return false;return row===this.shieldRow||(this.hp<this.profile.hp*.5&&row===(this.shieldRow+1)%3);}
 nodeAvailable(n){
  if(!n||n.broken||this.exposed||['counter','defeat'].includes(this.phase)||this.clock<n.cooldownUntil)return false;
  switch(this.type){
   case'coolant':return this.phase==='telegraph'&&this.attackIndex===0&&(this.hp>=this.profile.hp*.5||n.row===(this.breaks%2?2:0));
   case'bells':return this.phase==='telegraph'&&this.attackIndex===0;
   case'anchors':return n.row===(Math.floor(this.clock/1300)%2?2:0);
   case'locks':return !(this.hp>=this.profile.hp*.5&&n.row===1);
   case'winches':return this.clock<n.availableUntil;
   case'commands':return n.row===this.nodes[this.commandIndex]?.row;
   default:return true;
  }
 }
 hitNode(row,damage=8){
  if(this.paused||!this.alive||this.player.hp<=0)return false;
  const n=this.nodes.find(n=>n.row===row);if(!this.nodeAvailable(n))return false;
  if(this.type==='locks'){
   const covered=this.shielded(row);if(this.pendingShield?.row!==row)this.pendingShield={row,at:this.clock+500};if(covered){this.say('SHIELDED — CHANGE ROW');return true;}
  }
  if(this.type==='mirror'){n.armed=!n.armed;this.say(n.armed?'MIRROR AIMED AT CROWN':'MIRROR AIMED SAFELY');return true;}
  if(['ground','brace'].includes(this.type)&&n.armed)return false;
  if(this.type==='press'&&n.armed){
   if(this.clock<n.availableUntil){this.open();return true;}
   this.say('BEACON SET — WAIT FOR THE SCAN');return true;
  }
  n.value+=damage;this.emit('mechanism-hit',{row,damage});if(n.value<this.profile.counter.hp)return true;
  if(['ground','brace'].includes(this.type)){n.armed=true;this.say(this.type==='ground'?'POST ARMED — BAIT LIGHTNING':'BRACE READY — BAIT THE RAM');return true;}
  if(this.type==='press'){n.armed=true;this.say('BEACON SET — SHOOT THE PRESS AT ITS LANDING');return true;}
  if(this.type==='coolant'){this.say('COOLANT INTERRUPT');this.open();return true;}
  n.broken=true;
  if(['roots','bells'].includes(this.type)&&!this.counterDeadline)this.counterDeadline=this.clock+this.profile.counter.windowMs;
  if(this.type==='commands')this.commandIndex++;
  const broken=this.nodes.filter(x=>x.broken).length,required=['commands'].includes(this.type)?3:2;
  if(broken>=required)this.open();else this.say(`${broken}/${required} COUNTER PARTS BROKEN`);
  return true;
 }
 open(){
  if(this.paused||!this.alive||this.exposed||this.phase==='counter')return;
  this.underground=false;if(this.attack)this.attack.pulses=[];this.breaks++;this.hp=Math.max(0,this.hp-this.profile.hp*this.profile.mechanicDamage);this.emit('counter',{breaks:this.breaks});this.warnings=[];this.counterDeadline=0;this.commandIndex=0;this.pendingShield=null;
  for(const n of this.nodes){n.value=0;n.broken=false;n.armed=false;n.availableUntil=0;n.cooldownUntil=this.clock+this.profile.exposureMs+700;}
  this.say('COUNTER! CORE OPEN IN THE CENTER ROW');if(!this.hp){this.defeat();return;}this.setPhase('counter',400);
 }
 damagePlayer(amount,projectile=false){
  if(this.player.hp<=0)return;
  if(projectile&&this.player.blocking&&this.clock-this.player.blockAt<=140){this.applyAttack({id:'parry-'+this.serial++,damage:16,rows:[1],family:'ranged'});this.emit('parry');return;}
  this.player.hp=Math.max(0,this.player.hp-amount*(this.player.blocking?.3:1));this.emit('player-hit',{damage:amount});if(!this.player.hp)this.say('DEFEATED — RETRY WITH FULL RESOURCES');
 }
 release(){
  const a=this.attack;if(!a)return;this.underground=false;
  if(['ground','brace','mirror'].includes(this.type)&&this.attackIndex===0){const n=this.nodes.find(n=>n.row===a.row);if(n?.armed){if(this.type==='brace'&&this.player.row===a.row)this.damagePlayer(a.damage*.5);this.open();return;}}
  if(this.type==='press'&&this.attackIndex===0){const n=this.nodes.find(n=>n.row===a.row&&n.armed);if(n){n.availableUntil=this.clock+1300;this.warnings=[];this.setPhase('active',1300);this.say('UNDER THE PRESS — HIT THE LATCH');return;}}
  if(this.type==='winches'&&this.attackIndex===0&&this.player.row!==a.row){const n=this.nodes.find(n=>n.row===a.row);if(n&&!n.broken){n.availableUntil=this.clock+2000;this.say('GRAPNEL CAUGHT — JAM THAT WINCH');}}
  this.setPhase('active',a.activeMs);
  const tilesForRow=row=>[0,1,2].map(col=>({col,row}));
  a.pulses=[{at:this.clock,tiles:this.warnings.slice()}];
  if(a.pattern==='sequential-rows')a.pulses=[{at:this.clock,tiles:tilesForRow(a.row)},{at:this.clock+Math.max(300,a.activeMs*.55),tiles:tilesForRow((a.row+1)%3)}];
  if(a.pattern==='outer-projectiles')a.pulses=[{at:this.clock,tiles:tilesForRow(0)},{at:this.clock+220,tiles:tilesForRow(2)}];
  if(a.id==='shards')a.pulses=[0,180,360].map(ms=>({at:this.clock+ms,tiles:tilesForRow(a.row)}));
  if(a.pattern==='row-burn')a.pulses=[0,250,500,750].map(ms=>({at:this.clock+ms,tiles:tilesForRow(a.row)}));
  if(a.id==='gravity'){if(Math.abs(this.player.col-a.col)+Math.abs(this.player.row-a.row)===1){this.player.col=a.col;this.player.row=a.row;this.emit('pull');}a.pulses=[{at:this.clock+350,tiles:[{col:a.col,row:a.row}]}];}
  this.resolveAttack();
 }
 resolveAttack(){
  const a=this.attack;if(!a)return;for(const pulse of a.pulses||[]){if(pulse.done||this.clock<pulse.at)continue;pulse.done=true;const hit=pulse.tiles.some(t=>t.col===this.player.col&&t.row===this.player.row);if(hit){this.damagePlayer(a.damage,!!a.parryable);if(a.id==='spores')this.player.slowUntil=this.clock+500;if(a.id==='hook')this.player.col=Math.min(2,this.player.col+1);}this.emit('attack',{attack:a.id,tiles:pulse.tiles});}
 }
 applyAttack({id,damage=8,rows=[this.player.row],family='ranged',element='neutral'}){
  if(!this.alive||this.paused||this.player.hp<=0)return 0;
  const key=id+':core';if(this.coreHits.has(key))return 0;this.coreHits.add(key);if(this.coreHits.size>1000)this.coreHits.delete(this.coreHits.values().next().value);
  const uniqueRows=[...new Set(rows)],availableRows=new Set(this.nodes.filter(n=>this.nodeAvailable(n)).map(n=>n.row));let mechanisms=0;
  for(const row of uniqueRows){if(family==='melee'&&this.player.col<2)continue;if(availableRows.has(row)&&this.hitNode(row,damage))mechanisms++;}
  // An attack spent on a front-row mechanism cannot also pass through it.
  if(mechanisms===uniqueRows.length)return 0;
  if(this.underground){this.say('UNDERGROUND — USE THE BRACE');return 0;}
  const exposed=this.exposed&&uniqueRows.includes(1),airborne=['bellstep','orryx','gallowwake'].includes(this.profile.id)&&!this.exposed;
  const elevated=(this.profile.id==='maw09'&&this.breaks<2)||(this.profile.id==='kilnheart'&&!this.exposed)||(this.profile.id==='concord-colossus'&&this.hp>this.profile.hp/3);
  if((family==='ground'||family==='melee')&&(airborne||elevated)){this.say('TOO HIGH — HIT THE REACHABLE MECHANISM');return 0;}
  if(family==='melee'&&this.player.col<2){this.say('TOO FAR — STEP FORWARD');return 0;}
  if(this.type==='mirror'&&!exposed&&family==='ranged'&&this.phase==='telegraph'&&this.attackIndex===0){this.reflections.push({at:this.clock+450,row:uniqueRows[0],damage:damage*.75});this.emit('reflection',{row:uniqueRows[0]});this.say('REFLECTED — MOVE OR GUARD');return 0;}
  let mul=exposed?this.profile.exposureMul:this.profile.armor;if(this.profile.id==='kilnheart'&&!exposed&&element==='fire')mul=.1;
  if(this.profile.id==='gravemaw'&&!exposed&&this.breaks>=2)mul=.6;
  if(this.type==='locks'&&!exposed&&uniqueRows.every(row=>this.shielded(row))){this.say('SHIELDED — CHANGE ROW');return 0;}
  if(this.type==='locks'&&this.pendingShield?.row!==uniqueRows[0])this.pendingShield={row:uniqueRows[0],at:this.clock+500};
  const dealt=Math.min(this.hp,damage*mul);this.hp-=dealt;this.emit('boss-hit',{damage:dealt,exposed,family});if(!dealt)this.say('CORE PROTECTED — EARN A STAGGER');else if(!exposed)this.say('ARMORED — COUNTER FOR FULL DAMAGE');if(!this.hp)this.defeat();return dealt;
 }
 shoot({charged=false,family='ranged',element='neutral'}={}){
  if(this.clock<this.nextShot||this.paused||!this.alive||this.player.hp<=0||this.player.blocking)return false;
  if(charged&&this.player.ki<12){this.say('NEED 12 KI');return false;}
  this.nextShot=this.clock+(charged?800:260);if(charged)this.player.ki-=12;
  this.emit('shot',{row:this.player.row,col:this.player.col,charged,family});this.applyAttack({id:'shot-'+this.serial++,damage:charged?40:8,rows:[this.player.row],family,element});return true;
 }
 defeat(){this.hp=0;this.warnings=[];this.setPhase('defeat',Infinity);this.emit('victory',{flag:this.profile.completionFlag});this.say('REGIONAL BOSS CLEARED');}
 update(deltaMs){
  if(this.paused)return;const dt=Math.max(0,Math.min(100,deltaMs));this.clock+=dt;if(!this.alive||this.player.hp<=0)return;this.player.ki=Math.min(100,this.player.ki+dt*.004);
  for(const r of this.reflections)if(!r.done&&this.clock>=r.at){r.done=true;if(this.player.row===r.row)this.damagePlayer(r.damage,true);}this.reflections=this.reflections.filter(r=>!r.done);
  if(this.phase==='active')this.resolveAttack();
  if(this.pendingShield&&this.clock>=this.pendingShield.at){this.shieldRow=this.pendingShield.row;this.pendingShield=null;}
  if(this.counterDeadline&&this.clock>=this.counterDeadline){for(const n of this.nodes){n.value=0;n.broken=false;}this.counterDeadline=0;this.say('THE COUNTER PARTS RESET — TRY AGAIN');}
  if(this.clock<this.until)return;
  if(this.phase==='idle')this.startAttack();
  else if(this.phase==='telegraph')this.release();
  else if(this.phase==='active'){this.warnings=[];this.setPhase('recover',this.attack.recoveryMs);}
  else if(this.phase==='counter')this.setPhase('exposed',this.profile.exposureMs);
  else if(this.phase==='exposed')this.setPhase('recover',650);
  else if(this.phase==='recover'){this.warnings=[];this.setPhase('idle',350);}
 }
 pose(){
  const age=this.clock-this.phaseStart;let clip='idle',index=0;
  if(this.phase==='telegraph'){clip=['attackA','attackB','attackC'][this.attackIndex];index=age<this.attack.telegraphMs*.5?0:1;}
  else if(this.phase==='active'){clip=['attackA','attackB','attackC'][this.attackIndex];index=2+Math.min(1,Math.floor(age/Math.max(1,(this.until-this.phaseStart)/2)));}
  else if(this.phase==='counter'){clip='counter';index=Math.min(3,Math.floor(age/100));}
  else if(this.phase==='exposed'){clip='exposed';index=Math.floor(age/180)%4;}
  else if(this.phase==='recover'){clip='recover';index=Math.min(3,Math.floor(age/Math.max(1,(this.until-this.phaseStart)/4)));}
  else if(this.phase==='defeat'){clip='defeat';index=Math.min(3,Math.floor(age/220));}
  else{clip=this.breaks>1?'damagedMoveB':this.breaks?'damagedMoveA':'idle';index=Math.floor(this.clock/180)%4;}
  return{clip,index,frame:this.profile.clips[clip].frames[index]};
 }
}
