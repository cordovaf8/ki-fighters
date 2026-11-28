import {Data} from '../core/data.js';
import {fighterTextureKey} from './SpriteFactory.js';
import {chargeBodyMetrics} from '../assets/charge-body-metrics.js';
import {rosterChargeMetrics} from '../assets/roster-charge-metrics.js';
import {chargeFidelity} from '../assets/charge-fidelity.js';
import {ROSTER_CHARGE_IDS} from './RosterChargeActions.js';
import {RosterChargeVisuals,rosterChargeFrame} from './RosterChargeVisuals.js';
const bodyMetrics={...chargeBodyMetrics,...rosterChargeMetrics,...chargeFidelity};
const clamp=v=>Math.max(0,Math.min(1,v));
export class ChargedAttackVisuals {
 constructor(scene){this.scene=scene;this.g=scene.add.graphics().setDepth(65);this.sprites=new Map();this.roster=new RosterChargeVisuals(scene,this.g);}
 fighter(f){
  const now=this.scene.clock,c=f.chargedCast,held=f.chargeStart!==null&&now-f.chargeStart>160,transform=f.transformVisual;
  const form=transform?.target??f.formIndex,keyId=`${f.id}${form?'-'+form:''}`,key=`charge-cast-${keyId}`;let sprite=this.sprites.get(f),frame=null;
  if(f.alive&&this.scene.textures.exists(key)){
   if(transform&&now<transform.end)frame=12+Math.min(3,Math.floor((now-transform.start)/(transform.end-transform.start)*4));
   else if(c){const age=this.scene.clock-c.release;
    if(ROSTER_CHARGE_IDS.has(f.id))frame=rosterChargeFrame(f,c,now,this.scene.chargedAttacks);
    else if(age<0)frame=f.id==='brakka'&&age>-130?4:3;
    else if(f.id==='brakka')frame=age<600?5+Math.min(2,Math.floor(age/200)):8+Math.min(3,Math.floor((age-600)/75));
    else if(f.id==='redhair')frame=age<600?4+Math.floor(age/100)%4:8+Math.min(3,Math.floor((age-600)/40));
    else if(f.id==='gold'){const impact=c.impacts.find(i=>now>=i.at&&now<i.at+250),next=c.impacts.find(i=>i.at>now);frame=impact?4+Math.min(3,Math.floor((now-impact.at)/63)):next?3:8+Math.min(3,Math.floor((now-c.impacts.at(-1).at-250)/70));}
    else frame=age<100?4:5;
   }else if(held)frame=Math.min(3,Math.floor((this.scene.clock-f.chargeStart)/(f.chargeNeed||800)*4));
   else if(f.id==='mage'&&now-(f.relayAnimationStart??-Infinity)<320){const age=now-f.relayAnimationStart;frame=age<160?7:8+Math.min(3,Math.floor((age-160)/40));}
   else frame=rosterChargeFrame(f,null,now,this.scene.chargedAttacks);
  }
  if(frame!==null){
   if(!sprite){sprite=this.scene.add.sprite(0,0,key,0);this.sprites.set(f,sprite);}
   const metrics=bodyMetrics[keyId];sprite.setOrigin(.5,(metrics.feetY||240)/(metrics.frameHeight||256));
   const body=this.scene.textures.get(fighterTextureKey(f.id,form)).bodyMetrics||{height:248,feetGap:3};
   const normalScale=.5*(Data.fighters[f.id].forms[form].spriteScale||1);
   const scale=body.height*normalScale/metrics.idleHeight;
   // One scale per form, measured from idle; raised hands and crouches never rescale the body.
   sprite.setTexture(key,frame).setPosition(f.pos.x,f.sprite.y-body.feetGap*normalScale).setScale(scale).setDepth(f.sprite.depth).setFlipX(f.facing<0).setAlpha(f.sprite.alpha).setVisible(true);
   f.sprite.setVisible(false);f.orb.setVisible(false);
  }else{sprite?.setVisible(false);f.sprite.setVisible(true);}
 }
 tile(t,alpha=.22,stroke=true){const {tileW:w,tileH:h}=this.scene.grid.cfg,x=this.scene.grid.tileX(t.col),y=this.scene.grid.tileY(t.row);this.g.fillStyle(0xffc768,alpha).fillRoundedRect(x+5,y+5,w-10,h-10,4);if(stroke)this.g.lineStyle(2,0xffda91,.9).strokeRoundedRect(x+5,y+5,w-10,h-10,4);}
 polygon(points,tint,alpha=1){this.g.fillStyle(tint,alpha).fillPoints(points.map(([x,y])=>({x,y})),true);}
 fire(field,now){const g=this.g;for(const t of field.tiles){const p=this.scene.grid.center(t.col,t.row);g.fillStyle(0xff691f,.18).fillEllipse(p.x,p.y-9,102,35);
  for(let i=0;i<8+field.tier*2;i++){const x=p.x-43+i*86/(7+field.tier*2),h=(18+i%3*7+field.tier*7)*(.8+.2*Math.sin(now/70+i));this.polygon([[x-7,p.y-6],[x-6,p.y-h*.5],[x+Math.sin(now/80+i)*4,p.y-h],[x+7,p.y-6]],field.tier===2?0xffa62b:0xf66d25);this.polygon([[x-3,p.y-6],[x,p.y-h*.65],[x+4,p.y-6]],field.tier===2?0xffffdc:0xffe8aa);}
 }}
 draw(system){
  const g=this.g,now=this.scene.clock;g.clear();
  const visuals=system.casts.flatMap(c=>c.impacts.length?c.impacts.map(i=>({...c,tiles:i.tiles,release:i.at,echo:i.echo})):[c]);
  for(const c of visuals){if(c.canceled||ROSTER_CHARGE_IDS.has(c.id))continue;const f=c.owner,age=now-c.release;
   for(const [i,t]of c.tiles.entries()){
    if(c.id==='mage'||!system.valid(t))continue;
    const impact=c.release+(c.id==='brakka'?i*140:0);
    if(now<impact)this.tile(t,.12+.09*Math.sin(now/80)**2);
    if(c.id==='brakka'&&age>=i*140&&age<i*140+330){const u=(age-i*140)/330,p=this.scene.grid.center(t.col,t.row),lift=Math.sin(Math.PI*u)*(65+c.tier*18);
     g.fillStyle(0x1c1510,.4).fillEllipse(p.x,p.y,95,20);
     for(let k=0;k<4;k++){const x=p.x-33+k*21,base=p.y-6,top=base-lift*(.7+k%2*.22);this.polygon([[x-12,base],[x-9,top-8],[x+6,top-14],[x+13,top+lift*.35],[x+10,base]],c.tier?0x483d38:0x746355);this.polygon([[x-9,top-8],[x+6,top-14],[x+13,top+lift*.35],[x,top+lift*.25]],c.tier?0x88604a:0xb49b7d);g.lineStyle(c.tier?3:2,c.tier===2?0xffd168:c.tier?0xff713c:0x463c34).lineBetween(x,top,x-3,base);if(c.tier)g.lineStyle(2,0xffbb65).lineBetween(x-8,top+lift*.3,x+8,top+lift*.6);}
     g.lineStyle(2,0xf4ad65,.8).lineBetween(p.x-47,p.y-6,p.x+44,p.y-3);
     if(c.echo)g.lineStyle(3,0xffb85e,1-u).strokeEllipse(p.x,p.y-5,80+u*40,25+u*15);
    }
   }
   if(c.id==='redhair'&&c.field&&now<c.field.burnStart&&!c.finished){
    const p=this.scene.grid.center(c.field.tiles.at(-1)?.col??f.col,f.row),x=f.handX,y=f.handY,reach=clamp(age/100),end=x+(p.x+f.facing*48-x)*reach;
    for(let layer=0;layer<3;layer++){const w=[38,25,11][layer]+c.tier*6,pts=[[x,y]];
     for(let i=1;i<=20;i++){const u=i/20;pts.push([x+(end-x)*u,y-w*u*(.8+.2*Math.sin(i*2+now/35))]);}
     for(let i=20;i>=1;i--){const u=i/20;pts.push([x+(end-x)*u,y+w*u*(.8+.2*Math.cos(i*2+now/40))]);}
     this.polygon(pts,c.tier===2?[0xff7f1f,0xffce5d,0xffffe4][layer]:[0xe75325,0xff9a35,0xfff0bc][layer],layer===0?.8:1);
    }
    if(c.tier===2)for(const t of c.field.tiles.filter(t=>t.row!==f.row)){const tip=this.scene.grid.center(t.col,t.row);this.polygon([[end-f.facing*100,y-12],[tip.x+f.facing*40,tip.y-92],[tip.x+f.facing*40,tip.y-44],[end-f.facing*100,y+12]],0xffce67,.65);}
   }
   if(c.id==='gold'&&age>=0&&age<250){const a=Math.sin(Math.PI*age/250),x=this.scene.grid.tileX(c.tiles[0].col),w=this.scene.grid.cfg.tileW,y=this.scene.grid.tileY(0),bottom=this.scene.grid.tileY(this.scene.grid.rows-1)+this.scene.grid.cfg.tileH;
    g.fillStyle(0xffcd67,a*(.25+c.tier*.08)).fillRect(x,40,w,bottom-40);g.fillStyle(0xffe296,a*.45).fillRect(x+15-c.tier*3,40,w-30+c.tier*6,bottom-40);g.fillStyle(0xfff7d6,a*.8).fillRect(x+w/2-12-c.tier*5,40,24+c.tier*10,bottom-40);
    for(const t of c.tiles){this.tile(t,a*.5);const p=this.scene.grid.center(t.col,t.row);g.lineStyle(3,0xfff0b6,a);for(let i=0;i<8;i++){const ang=i*Math.PI/4;g.lineBetween(p.x+Math.cos(ang)*12,p.y-6+Math.sin(ang)*5,p.x+Math.cos(ang)*48,p.y-6+Math.sin(ang)*22);}}
   }
  }
  for(const field of system.fields){
   if(field.type==='fire')this.fire(field,now);
   else if(field.type==='relay'){const p=this.scene.grid.center(field.tiles[0].col,field.tiles[0].row);g.fillStyle(0x76dae8,.15).fillEllipse(p.x,p.y-5,82,30);
    for(let ring=0;ring<2+field.tier;ring++){const pts=[];for(let i=0;i<=6+field.tier*2;i++){const a=i*Math.PI*2/(6+field.tier*2)+now/((ring%2?1:-1)*(900+ring*130));pts.push({x:p.x+Math.cos(a)*(38-ring*7),y:p.y-6+Math.sin(a)*(15-ring*3)});}g.lineStyle(2,ring?0xccffff:0x71c5d9,.9).strokePoints(pts);}
    if(now-field.pulse<150)g.lineStyle(3,0xcfffff,1-(now-field.pulse)/150).strokeCircle(p.x,p.y-60,22);
   }
  }
  this.roster.draw(system);
 }
 reset(){this.g.clear();for(const [f,s]of this.sprites){s.setVisible(false);f.sprite.setVisible(true);}}
 destroy(){this.reset();for(const s of this.sprites.values())s.destroy();this.sprites.clear();this.g.destroy();}
}
