import {CHARGE_PROTOTYPES,sampleCharge} from '../../../src/prototypes/ChargeTimeline.js';
import {CHARGE_ART} from './charge-art.js';
const canvas=document.querySelector('#arena'),g=canvas.getContext('2d');
const images={},dummy=new Image();dummy.src=CHARGE_ART.target;
for(const [id,url] of Object.entries(CHARGE_ART.atlases)){images[id]=new Image();images[id].src=url;}
let id='brakka',time=0,playing=true,speed=1,previous=0,target={col:4,row:1},warnings=true;
const X=120,Y=300,W=120,H=58;
const center=(c,r)=>({x:X+c*W+W/2,y:Y+r*H+36});
const noise=n=>{const a=Math.sin(n*12.9898+78.233)*43758.5453;return a-Math.floor(a);};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
function line(points,color,width=2){g.strokeStyle=color;g.lineWidth=width;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();}
function poly(points,fill,stroke){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=2;g.stroke();}}
function ellipse(x,y,rx,ry,color){g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();}
function tile(c,r,fill,stroke){g.fillStyle=fill;g.strokeStyle=stroke;g.lineWidth=2;g.beginPath();g.roundRect(X+c*W+5,Y+r*H+5,W-10,H-10,5);g.fill();g.stroke();}
function glow(x,y,r,color){const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,color);a.addColorStop(1,'#00000000');g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2);}
function backdrop(){
 const colors={brakka:['#332c30','#806a54'],kael:['#38252c','#795346'],aurelia:['#28333e','#7e8170'],vaelis:['#202d40','#4a6474']}[id];
 const sky=g.createLinearGradient(0,0,0,340);sky.addColorStop(0,colors[0]);sky.addColorStop(1,colors[1]);g.fillStyle=sky;g.fillRect(0,0,960,540);
 glow(755,125,160,id==='aurelia'?'#ffe49b45':'#a6c7d916');
 poly([[0,230],[95,160],[175,212],[295,120],[397,213],[506,161],[650,216],[790,147],[960,207],[960,330],[0,330]],'#17212e77');
 poly([[0,270],[187,230],[321,266],[480,219],[640,270],[805,230],[960,260],[960,350],[0,350]],'#17212e99');
 g.fillStyle='#151f2c';g.fillRect(0,295,960,245);
 for(let c=0;c<6;c++)for(let r=0;r<3;r++){
  g.fillStyle=c<3?'#19374e':'#4e2b34';g.fillRect(X+c*W+3,Y+r*H+3,W-6,H-6);
  line([[X+c*W+5,Y+r*H+5],[X+(c+1)*W-5,Y+r*H+5]],c<3?'#45738e':'#945861');
  g.fillStyle=c<3?'#122b3f':'#38212a';g.fillRect(X+c*W+5,Y+(r+1)*H-12,W-10,7);
 }
 line([[X+3*W,Y+4],[X+3*W,Y+3*H-3]],'#d4bf9980',2);
 g.fillStyle='#0b1522';g.fillRect(X+3,Y+3*H,6*W-6,10);
 for(let r=0;r<3;r++){g.fillStyle='#7793aa';g.font='10px system-ui';g.fillText(['A','B','C'][r],X-23,Y+r*H+34);}
}
function castSprite(s){
 const p=center(s.actorCol,s.actorRow),scale=.83,img=images[id];
 ellipse(p.x,p.y,38,9,'#030c1680');g.imageSmoothingEnabled=false;
 if(img.complete)g.drawImage(img,(s.frame%4)*256,Math.floor(s.frame/4)*256,256,256,Math.round(p.x-128*scale),Math.round(p.y-240*scale),256*scale,256*scale);
 if(s.phase==='Charging'||s.phase==='Warning'){
  const color=CHARGE_PROTOTYPES[id].accent;g.save();g.globalAlpha=.24+.12*Math.sin(s.t/90);glow(p.x,p.y-75,65,color+'88');g.restore();
  for(let i=0;i<9;i++){const a=i*2.4+s.t/470,r=30+noise(i)*30;ellipse(p.x+Math.cos(a)*r,p.y-45-Math.sin(a)*50,1.5,1.5,color);}
 }
}
function targetSprite(s){
 const p=center(target.col,target.row),scale=.48;
 ellipse(p.x,p.y,28,7,'#030c1680');g.imageSmoothingEnabled=false;
 if(dummy.complete)g.drawImage(dummy,p.x-dummy.width*scale/2,p.y-dummy.height*scale,dummy.width*scale,dummy.height*scale);
 const contact=s.active.some(t=>t.col===target.col&&t.row===target.row);
 if(contact){g.save();g.globalAlpha=.65+.2*Math.sin(s.t/30);ellipse(p.x,p.y-60,24,35,'#ffdabb66');g.restore();line([[p.x-30,p.y-90],[p.x+30,p.y-30]],'#ffdfad',3);line([[p.x+30,p.y-90],[p.x-30,p.y-30]],'#ffdfad',3);}
 g.fillStyle=contact?'#ffbd8f':'#a9bfd0';g.font='11px system-ui';g.textAlign='center';g.fillText(contact?'CONTACT':'JIN / TARGET',p.x,p.y+23);g.textAlign='left';
}
function warningTiles(s){if(!warnings)return;for(const t of s.warnings){
 tile(t.col,t.row,'#e6aa3820',`rgba(255,202,111,${.4+.5*t.progress})`);
 const p=center(t.col,t.row);g.strokeStyle='#ffcf8a';g.lineWidth=2;g.beginPath();g.ellipse(p.x,p.y-8,16,9,0,-Math.PI/2,-Math.PI/2+Math.PI*2*t.progress);g.stroke();
}}
function rock(c,r,age,seed=0){
 const p=center(c,r),u=age/330,lift=Math.sin(Math.PI*clamp(u*1.05))*65;
 ellipse(p.x,p.y,43,10,'#00000055');
 line([[p.x-44,p.y-9],[p.x-20,p.y-6],[p.x-5,p.y-12],[p.x+10,p.y-4],[p.x+43,p.y-10]],'#e4a36b',3);
 for(let k=0;k<4;k++){
  const x=p.x-28+k*19,base=p.y-9,y=base-lift*(.75+noise(k+seed)*.25),a=10+noise(k+4)*9;
  poly([[x-a,base],[x-a*.6,y-a*.25],[x+a*.4,y-a*.45],[x+a,y+lift*.4],[x+a*.6,base]],'#70665d','#b9a28a');
  poly([[x-a*.6,y-a*.25],[x+a*.4,y-a*.45],[x+a,y+lift*.4],[x,y+lift*.28]],'#ac9680');
  line([[x,y],[x-4,y+lift*.55],[x+2,base]],'#3c3938',2);
 }
 for(let i=0;i<11;i++){const a=noise(i+seed)*Math.PI*2,spread=20+u*48;ellipse(p.x+Math.cos(a)*spread,p.y-8-Math.sin(a)*u*25,4+u*7,2+u*3,`rgba(177,150,122,${(1-u)*.42})`);}
}
function fireTongues(c,r,t,intensity=1){
 const p=center(c,r);tile(c,r,'#ff6d222c','#e2965044');
 for(let i=0;i<9;i++){
  const x=p.x-46+i*11,h=(16+noise(i+c*7)*18)*( .7+.3*Math.sin(t/62+i*2))*intensity,y=p.y-10;
  poly([[x-7,y],[x-8,y-h*.4],[x+3*Math.sin(t/90+i),y-h],[x+6,y-h*.35],[x+7,y]],'#ef6c2b');
  poly([[x-3,y],[x,y-h*.65],[x+4,y]],'#ffe3a2');
 }glow(p.x,p.y-12,65,'#ff69252a');
}
function flame(s){
 if(s.phase!=='Channeling')return;
 const p=center(2,1),start={x:p.x+34,y:p.y-123},endX=X+5*W-12;
 const reach=clamp((s.t-s.release)/100),len=(endX-start.x)*reach;
 for(let layer=0;layer<3;layer++){
  const width=[41,27,13][layer],points=[[start.x,start.y]];
  for(let i=1;i<=24;i++){const u=i/24;points.push([start.x+u*len,start.y-width*u*(.8+.2*Math.sin(i*2+s.t/35))]);}
  for(let i=24;i>=1;i--){const u=i/24;points.push([start.x+u*len,start.y+width*u*(.7+.3*Math.cos(i*2+s.t/40))]);}
  poly(points,['#d84b27bb','#ff9638','#fff0b8'][layer]);
 }
 for(const c of [3,4])fireTongues(c,1,s.t,.5);
}
function sunlight(s){
 if(s.phase!=='Sunlight impact')return;
 const x=X+4*W+7,w=W-14,alpha=Math.sin(Math.PI*s.column);
 glow(x+w/2,Y+65,190,`rgba(255,216,120,${alpha*.35})`);
 const beam=g.createLinearGradient(x,0,x+w,0);beam.addColorStop(0,'#ffe09100');beam.addColorStop(.25,`rgba(255,220,127,${alpha*.6})`);beam.addColorStop(.5,`rgba(255,251,218,${alpha*.92})`);beam.addColorStop(.75,`rgba(255,220,127,${alpha*.6})`);beam.addColorStop(1,'#ffe09100');g.fillStyle=beam;g.fillRect(x,20,w,455);
 for(let row=0;row<3;row++){const p=center(4,row);tile(4,row,`rgba(255,234,161,${alpha*.5})`,'#fff2bd');g.save();g.globalAlpha=alpha;for(let k=0;k<8;k++){const a=k*Math.PI/4;line([[p.x+Math.cos(a)*14,p.y-6+Math.sin(a)*6],[p.x+Math.cos(a)*48,p.y-6+Math.sin(a)*22]],'#fff1bc',3);}g.restore();}
}
function relay(s){
 if(!s.rune)return;const p=center(2,1),caster=center(s.actorCol,s.actorRow);
 ellipse(p.x,p.y-5,37,15,'#79e1ed22');
 for(let k=0;k<2;k++){
  const points=[];for(let i=0;i<=6;i++){const a=i*Math.PI/3+(k?s.t/900:-s.t/1200);points.push([p.x+Math.cos(a)*(k?25:36),p.y-6+Math.sin(a)*(k?10:15)]);}line(points,k?'#d3fbff':'#67c1d4',2);
 }
 if(s.actorRow<.9){g.save();g.setLineDash([4,6]);line([[caster.x+20,caster.y-85],[p.x,p.y-35]],'#8acddd77',1.5);g.restore();}
 const recent=s.projectiles.some(p=>p.age<140);if(recent){glow(p.x,p.y-48,55,'#a4f0ff77');line([[p.x-16,p.y-49],[p.x+17,p.y-49]],'#d6ffff',3);}
}
function shots(s){for(const shot of s.projectiles){
 const p=center(shot.col,shot.row),x=p.x,y=p.y-63;
 if(x>875)continue;line([[x-38,y],[x,y]],'#84cfd799',5);glow(x,y,27,'#74cfe95a');
 poly([[x-10,y],[x,y-10],[x+13,y],[x,y+10]],'#b7f5ff','#f0ffff');
}}
function render(){
 const s=sampleCharge(id,time),def=CHARGE_PROTOTYPES[id];backdrop();warningTiles(s);
 if(s.rune)relay(s);
 castSprite(s);targetSprite(s);
 for(const r of s.rocks)rock(r.col,r.row,r.age,r.col*12);
 for(const f of s.fire)fireTongues(f.col,f.row,s.t,Math.min(1,f.remaining/180));
 flame(s);sunlight(s);shots(s);
 g.fillStyle='#a9bdcf';g.font='11px system-ui';g.fillText('BLUE / CASTER',122,510);g.fillText('RED / TARGET TERRITORY',610,510);
 if(s.fire.length){g.fillStyle='#ffc38b';g.fillText(`GROUND FIRE  ${(s.fire[0].remaining/1000).toFixed(2)}s`,122,532);}
 if(s.rune){g.fillStyle='#a7e8ef';g.fillText(`RELAY  ${(s.rune.remaining/1000).toFixed(2)}s · shots originate from row B`,122,532);}
 document.querySelector('#phase').textContent=`${s.phase} · frame ${String(s.frame+1).padStart(2,'0')}/12`;
 document.querySelector('#clock').textContent=(time/1000).toFixed(2)+'s';document.querySelector('#scrub').value=time;
 return s;
}
function select(next){id=next;time=0;target={col:4,row:1};const d=CHARGE_PROTOTYPES[id];document.documentElement.style.setProperty('--accent',d.accent);document.querySelector('#attack').textContent=d.attack;document.querySelector('#summary').textContent=d.summary;document.querySelector('#response').textContent=d.response;for(const button of document.querySelectorAll('.tab'))button.classList.toggle('selected',button.dataset.id===id);render();}
function setPlaying(value){playing=value;document.querySelector('#play').textContent=playing?'Pause':'Play';}
for(const [key,def] of Object.entries(CHARGE_PROTOTYPES)){
 const b=document.createElement('button');b.className='tab';b.dataset.id=key;b.innerHTML=`<strong>${def.name}</strong><small>${def.attack}</small>`;b.onclick=()=>select(key);document.querySelector('#tabs').append(b);
}
document.querySelector('#play').onclick=()=>setPlaying(!playing);document.querySelector('#replay').onclick=()=>{time=0;setPlaying(true);};
document.querySelector('#speed').onchange=e=>speed=Number(e.target.value);
document.querySelector('#scrub').oninput=e=>{time=Number(e.target.value);setPlaying(false);render();};
document.querySelector('#warnings').onchange=e=>{warnings=e.target.checked;render();};
canvas.onclick=()=>canvas.focus();
window.addEventListener('keydown',e=>{
 if(e.target.matches('input,select,button'))return;
 if(e.code==='Space'){e.preventDefault();setPlaying(!playing);return;}
 const move={ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1]}[e.code];
 if(move){e.preventDefault();target.col=clamp(target.col+move[0],3,5);target.row=clamp(target.row+move[1],0,2);render();}
});
window.CHARGE_LAB={select,setTime(t){time=clamp(t,0,4000);setPlaying(false);return render();},get state(){return sampleCharge(id,time);},get target(){return target;},get loaded(){return dummy.complete&&Object.values(images).every(i=>i.complete&&i.naturalWidth>0);}};
function tick(now){if(previous&&playing){time+=Math.min(now-previous,60)*speed;if(time>4000){if(document.querySelector('#loop').checked)time%=4000;else{time=4000;setPlaying(false);}}}previous=now;render();requestAnimationFrame(tick);}
select('brakka');requestAnimationFrame(tick);
