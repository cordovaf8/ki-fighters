import {ROSTER_CHARGE_IDS} from './RosterChargeActions.js';
export function rosterChargeFrame(f,c,now,system){
 if(!ROSTER_CHARGE_IDS.has(f.id))return null;
 if(!c){if(f.id==='sparring'&&now-(f.soraCatchAt??-Infinity)<280)return 8+Math.min(3,Math.floor((now-f.soraCatchAt)/70));return null;}
 const age=now-c.release;if(age<0)return f.id==='zeta'&&age>-250?4:3;
 if(f.id==='redgi'){if(c.aborted)return 8+Math.min(3,Math.floor((now-c.impacts[0].at-c.impacts[0].duration)/75));return age<120?4:age<320?4:age<500?5:age<700?6:age<800?7:8+Math.min(3,Math.floor((age-800)/75));}
 if(f.id==='sparring')return 4+Math.min(3,Math.floor(age/55));
 if(f.id==='vorr'){
  if(age<150)return 4;const tether=system.fields.find(x=>x.type==='tether'&&x.owner===f);if(tether)return now<tether.pullAt-100?5:6;
  if(now-(f.tetherPullAt??-Infinity)<120)return 6;return age<500?5:8+Math.min(3,Math.floor((age-500)/100));
 }
 if(f.id==='green')return age<120?4:age<240?5:6;
 if(f.id==='draal'){const impact=c.impacts.find(i=>now>=i.at&&now<i.at+i.duration);return impact?6+Math.min(1,Math.floor((now-impact.at)/100)):c.impacts.some(i=>i.at>now)?age<140?4:5:8+Math.min(3,Math.floor((now-c.impacts.at(-1).at-200)/75));}
 const active=c.impacts.find(i=>now>=i.at&&now<i.at+i.duration),next=c.impacts.some(i=>i.at>now);
 if(active)return 4+Math.min(3,Math.floor((now-active.at)/55));
 if(next)return f.id==='zeta'?5:6;
 return 8+Math.min(3,Math.max(0,Math.floor((now-(c.impacts.at(-1)?.at??c.release)-200)/70)));
}

export class RosterChargeVisuals {
 constructor(scene,g){this.scene=scene;this.g=g;}
 poly(points,tint,alpha=1){this.g.fillStyle(tint,alpha).fillPoints(points.map(([x,y])=>({x,y})),true);}
 path(points,tint,width=2,alpha=1){this.g.lineStyle(width,tint,alpha).strokePoints(points.map(([x,y])=>({x,y})));}
 tile(t,tint=0xffc66b,alpha=.18){const grid=this.scene.grid,{tileW:w,tileH:h}=grid.cfg,x=grid.tileX(t.col),y=grid.tileY(t.row);this.g.fillStyle(tint,alpha).fillRoundedRect(x+5,y+5,w-10,h-10,4).lineStyle(2,tint,.9).strokeRoundedRect(x+5,y+5,w-10,h-10,4);}
 ring(p,r,tint,alpha=1){this.g.lineStyle(2,tint,alpha).strokeEllipse(p.x,p.y-7,r*2,r*.7);}
 lightning(t,age,tier){
  const p=this.scene.grid.center(t.col,t.row),a=Math.max(0,1-age/220),pts=[[p.x-12,55]];
  for(let i=1;i<=9;i++){const y=55+(p.y-55)*i/9;pts.push([p.x+Math.sin(i*17+t.col*5+t.row*3)*(i===9?0:16+tier*4),y]);}
  this.path(pts,0x72e4ff,8+tier*2,a*.35);this.path(pts,0xe8ffff,2+tier,a);this.ring(p,25+age*.15,0xa9f2ff,a);
  for(let i=0;i<4+tier*2;i++){const ang=i*Math.PI*2/(4+tier*2);this.path([[p.x,p.y-7],[p.x+Math.cos(ang)*34,p.y-7+Math.sin(ang)*15]],0x88dcff,2,a);}
 }
 palm(c,impact,now){const age=now-impact.at,k=age/200,f=c.owner,x=f.pos.x+f.facing*25,y=f.pos.y-65;
  for(let i=0;i<3+c.tier;i++){const d=(45+i*35+k*65)*f.facing;this.g.lineStyle(3+i%2,c.tier===2?0xfff0b0:0xffcf7b,(1-k)*(.8-i*.1)).strokeEllipse(x+d,y,22+Math.abs(d)*.2,35+Math.abs(d)*.45);}
  this.poly([[x,y-13],[x+f.facing*235,y-65],[x+f.facing*255,y],[x+f.facing*235,y+65],[x,y+13]],0xffdf90,(1-k)*.12);
 }
 dragon(c,now){const f=c.owner,age=now-c.release;if(age<0||age>800)return;const x=f.pos.x+f.facing*45,y=f.pos.y-60,dir=f.facing,a=age>650?(800-age)/150:.7;
  for(let i=0;i<4;i++)this.path([[f.pos.x-dir*(10+i*13),f.pos.y-27-i*8],[f.pos.x-dir*(55+i*10),f.pos.y-22-i*8]],0xff5f7c,3,a*.7);
  if(age>=120&&(!c.aborted||age<300)){const size=age>=500?80:45;this.poly([[x,y],[x+dir*size,y-25],[x+dir*(size-15),y-5],[x+dir*(size+9),y+4],[x+dir*(size-10),y+17],[x+dir*15,y+12]],c.tier===2?0xffbf70:0xf95579,a);this.path([[x+dir*18,y+2],[x+dir*(size-8),y-9]],0xffe3c4,2,a);}
 }
 moon(c,now){const p=this.scene.grid.center(c.meta.center.col,c.meta.center.row),g=this.g;
  this.ring(p,28,0xbfefff,.9);g.fillStyle(0xafe6ff,.7).fillCircle(p.x,p.y-7,3); // Safe-eye glyph: never a hostile fill.
  for(const impact of c.impacts)if(now>=impact.at&&now<impact.at+240){const age=now-impact.at,k=age/240,r=65+k*(impact===c.impacts[0]?100:150);g.lineStyle(6+c.tier,0xceb2ff,1-k).strokeEllipse(p.x,p.y-8,r*2,r*.85);
   for(const t of impact.tiles){const q=this.scene.grid.center(t.col,t.row);g.fillStyle(0xc5a8ff,(1-k)*.4).fillEllipse(q.x,q.y-6,85,32);g.lineStyle(3,0xf3e8ff,1-k).strokeEllipse(q.x,q.y-15,34,40);}
  }
 }
 mortar(c,impact,now){const t=impact.tiles[0];if(!t)return;const p=this.scene.grid.center(t.col,t.row),remaining=impact.at-now;
  if(remaining>0&&remaining<300){const k=1-remaining/300,x=p.x+(1-k)*45,y=p.y-230*(1-k)-12;this.path([[x+14,y-54],[x,y]],0xffa354,4,.8);this.poly([[x-6,y-15],[x+6,y-15],[x+8,y+5],[x,y+15],[x-8,y+5]],c.tier===2?0xf2e0ce:0x7c8b9f);}
  if(remaining<=0&&remaining>-260){const age=-remaining,k=age/260,r=14+k*52;this.g.fillStyle(0xffb367,(1-k)*.4).fillEllipse(p.x,p.y-10,r*2,r*.8);this.ring(p,r,0xffd9ab,1-k);for(let i=0;i<8+c.tier*2;i++){const a=i*2.4;this.poly([[p.x+Math.cos(a)*r,p.y-10+Math.sin(a)*r*.5],[p.x+Math.cos(a)*r+5,p.y-18+Math.sin(a)*r*.5],[p.x+Math.cos(a)*r+8,p.y-8+Math.sin(a)*r*.5]],0xc8b9a7,1-k);}}
 }
 gravity(c,now){const p=this.scene.grid.center(c.meta.center.col,c.meta.center.row),g=this.g,collapse=c.impacts[0].at,k=Math.max(0,Math.min(1,(collapse-now)/(collapse-c.start))),r=22+k*(40+c.tier*10);
  if(now<collapse){g.fillStyle(0x160b28,.75).fillEllipse(p.x,p.y-8,r*2,r*.85);g.lineStyle(3,0xd8a0fc,.9).strokeEllipse(p.x,p.y-8,r*2,r*.85);for(let i=0;i<9+c.tier*3;i++){const a=now/250+i*2.4,d=r*(.6+(i%3)*.2);g.fillStyle(0xcd9de8,.8).fillCircle(p.x+Math.cos(a)*d,p.y-8+Math.sin(a)*d*.4,2+i%2);}
   if(now>=c.release)for(const t of cross(c.meta.center)){if(!this.scene.grid.inBounds(t.col,t.row))continue;const q=this.scene.grid.center(t.col,t.row);this.path([[q.x,q.y-7],[(q.x+p.x)/2,(q.y+p.y)/2-7]],0xc68fe8,2,.45);}
  }
  for(const impact of c.impacts)if(now>=impact.at&&now<impact.at+260){const age=now-impact.at,a=1-age/260;g.fillStyle(0xf3c5ff,a*.5).fillEllipse(p.x,p.y-10,100-age*.25,55-age*.1);this.ring(p,20+age*.25,0xd5a1ff,a);}
 }
 fields(system,now){const g=this.g;
  for(const f of system.fields){
   if(f.type==='tether'){
    const a={x:f.owner.handX,y:f.owner.handY},b={x:f.target.pos.x,y:f.target.pos.y-65},k=Math.max(0,1-(f.pullAt-now)/600);
    this.path([[a.x,a.y],[(a.x+b.x)/2,(a.y+b.y)/2+Math.sin(now/60)*4],[b.x,b.y]],0x9eef68,2+k*2,.85);g.lineStyle(2,0xd7ffbb,.85).strokeCircle(b.x,b.y,9+f.tier*2);
   }
   if(f.type==='pulse'){for(const t of f.tiles){const p=this.scene.grid.center(t.col,t.row);if(now<f.at)this.tile(t,0xb4f57b);else this.ring(p,15+(now-f.at)*.2,0xc6ff94,Math.max(0,1-(now-f.at)/250));}}
   if(f.type==='bulwark'){
    const p=this.scene.grid.center(f.tiles[0].col,f.tiles[0].row),k=Math.min(1,(now-f.start)/220),h=(63+f.tier*13)*k;
    for(let i=0;i<5;i++){const x=p.x-34+i*17;this.path([[p.x,p.y-2],[x,p.y-h*.6],[x+(i%2?6:-6),p.y-h]],0x315536,7);this.path([[p.x,p.y-2],[x,p.y-h*.6],[x+(i%2?6:-6),p.y-h]],f.tier===2?0x9ad767:0x6fc878,3);this.poly([[x,p.y-h*.65],[x-13,p.y-h*.85],[x-6,p.y-h*.45]],0x70b55d);this.poly([[x,p.y-h*.8],[x+15,p.y-h],[x+6,p.y-h*.6]],f.tier===2?0xd8df84:0x9dd17b);}
    g.fillStyle(0x8cbf70,.25).fillEllipse(p.x,p.y-5,94,27);for(let i=0;i<f.blocks;i++)g.fillStyle(f.reflects?0xe5edaa:0x8dd29a,.9).fillRect(p.x-14+i*12,p.y-h-15,8,4);
    g.fillStyle(0x87ca8a,.7).fillRect(p.x-32,p.y+2,64*Math.max(0,(f.until-now)/(f.until-f.start)),3);
   }
  }
 }
 draw(system){const now=this.scene.clock;
  for(const c of system.casts){if(!ROSTER_CHARGE_IDS.has(c.id)||c.canceled)continue;
   for(const impact of c.impacts){if(impact.requiresConfirm&&!c.confirmed)continue;
    for(const t of impact.tiles){if(!system.valid(t))continue;if(now<impact.at)this.tile(t,c.id==='selune'?0xc5a5ff:c.id==='jin'?0x8fe6ff:c.id==='draal'?0xd295f1:0xffc66b);if(c.id==='jin'&&now>=impact.at&&now<impact.at+220)this.lightning(t,now-impact.at,c.tier);}
    if(c.id==='goro'&&now>=impact.at&&now<impact.at+200)this.palm(c,impact,now);
    if(c.id==='zeta')this.mortar(c,impact,now);
   }
   if(c.id==='redgi')this.dragon(c,now);
   if(c.id==='selune')this.moon(c,now);
   if(c.id==='draal')this.gravity(c,now);
  }
  for(const p of this.scene.combat.projectiles){if(!p.disc||!p.alive)continue;const d=p.disc;this.g.lineStyle(2,p.chargeTier===2?0xffe9b2:0xff97b9,.7).strokeCircle(p.x,p.y,18+p.chargeTier*3);
   if(d.phase==='turn')for(let col=0;col<this.scene.grid.cols;col++)if(this.scene.grid.tile(col,d.returnRow)?.owner===p.owner.foe.side)this.tile({col,row:d.returnRow},0xffa6c8,.12);
  }
  this.fields(system,now);
 }
}
const cross=t=>[[0,-1],[0,1],[-1,0],[1,0]].map(([dc,dr])=>({col:t.col+dc,row:t.row+dr}));
