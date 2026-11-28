import {InhabitantMovement,INHABITANT_DIRECTIONS} from '../../src/overworld/InhabitantMovement.js';
const catalog=window.INHABITANTS,select=document.querySelector('#region'),stage=document.querySelector('#stage'),g=stage.getContext('2d');
let residents=[],region,direction='south',state='walk',paused=false,time=0,last=0,speed=1,loading=false,generation=0;
const palettes={stormbreak:['#263e38','#63745b','#425b4d'], 'titan-canyon':['#503b31','#8f7150','#6d5440'],moonveil:['#203c48','#5a7a7d','#42666c'],inferno:['#3c3032','#795950','#5d4541'],emerald:['#233d32','#6b8054','#435c40'],'scarlet-heights':['#3c3039','#806466','#62454e'],'solar-dominion':['#45413a','#a59b78','#7f795e'],'astral-ridge':['#303448','#696c8d','#494d6c'],foundry:['#29343d','#6b777c','#4c5c65'],'raider-anchorage':['#2b383c','#756861','#4f5557'],'central-relay':['#333348','#79758a','#545267']};
for(const r of catalog.regions){const option=document.createElement('option');option.value=r.id;option.textContent=r.name;select.append(option);}
async function setRegion(id){const token=++generation;loading=true;region=catalog.regions.find(r=>r.id===id);select.value=id;document.querySelector('#title').textContent=region.name;document.querySelector('#theme').textContent=region.theme;
 const cards=document.querySelector('#cards');cards.replaceChildren();const next=[];
 await Promise.all(region.inhabitants.map(async(p,i)=>{
  const article=document.createElement('article');article.className='card';const canvas=document.createElement('canvas');canvas.width=144;canvas.height=180;const h=document.createElement('h3');h.textContent=p.name;const detail=document.createElement('p');detail.textContent='4 directions · 16 frames';const link=document.createElement('a');link.href=p.atlas;link.textContent='Open atlas';article.append(canvas,h,detail,link);cards.append(article);
  const image=new Image();image.src=p.atlas;await image.decode();const col=i%4,row=Math.floor(i/4),x=95+col*300,y=175+row*200;
  next[i]={...p,image,canvas,movement:new InhabitantMovement({x,y,speed:42+i*2}),points:[{x:x+150,y},{x:x+150,y:y+55},{x,y:y+55},{x,y}],point:0,wait:0};
 }));if(token!==generation)return;residents=next;loading=false;
}
function drawSprite(context,p,frame,x,y,scale=1){context.imageSmoothingEnabled=false;context.drawImage(p.image,(frame%4)*96,Math.floor(frame/4)*128,96,128,x-48*scale,y-120*scale,96*scale,128*scale);}
function render(dt){
 const colors=palettes[region?.id]||palettes.stormbreak;g.fillStyle=colors[0];g.fillRect(0,0,1240,460);g.fillStyle=colors[1];g.fillRect(22,75,1196,342);g.strokeStyle=colors[2];g.lineWidth=1;for(let x=22;x<1218;x+=50){g.beginPath();g.moveTo(x,75);g.lineTo(x,417);g.stroke();}for(let y=75;y<418;y+=38){g.beginPath();g.moveTo(22,y);g.lineTo(1218,y);g.stroke();}
 g.fillStyle='#dce7dc';g.font='15px system-ui';g.fillText(loading?'Loading residents…':'MOVEMENT SANDBOX · FOUR DIRECTION PATROLS',28,40);if(loading)return;
 for(const p of residents){if(!paused){if(p.wait>0){p.wait-=dt;p.movement.update(0,0,dt);}else{const target=p.points[p.point],dx=target.x-p.movement.x,dy=target.y-p.movement.y;if(Math.hypot(dx,dy)<=p.movement.speed*dt/1000){p.movement.x=target.x;p.movement.y=target.y;p.point=(p.point+1)%p.points.length;p.wait=650;p.movement.update(0,0,dt);}else p.movement.update(dx,dy,dt);}}
  const frame=INHABITANT_DIRECTIONS.indexOf(direction)*4+(state==='walk'?[1,2,3,2][Math.floor(time/100)%4]:0),ctx=p.canvas.getContext('2d');ctx.clearRect(0,0,p.canvas.width,p.canvas.height);drawSprite(ctx,p,frame,72,174,1.45);
 }
 for(const p of [...residents].sort((a,b)=>a.movement.y-b.movement.y)){g.fillStyle='#00000035';g.beginPath();g.ellipse(p.movement.x,p.movement.y-1,22,7,0,0,Math.PI*2);g.fill();drawSprite(g,p,p.movement.atlasFrame,p.movement.x,p.movement.y,1.1);}
}
function loop(now){const dt=Math.min(60,Math.max(0,now-last))*speed;last=now;if(!paused)time+=dt;render(dt);requestAnimationFrame(loop);}
select.addEventListener('change',()=>setRegion(select.value).catch(showError));document.querySelector('#state').addEventListener('change',e=>{state=e.target.value;});document.querySelectorAll('[data-dir]').forEach(b=>b.addEventListener('click',()=>{direction=b.dataset.dir;document.querySelectorAll('[data-dir]').forEach(p=>p.setAttribute('aria-pressed',String(p===b)));}));document.querySelector('#pause').addEventListener('click',e=>{paused=!paused;e.target.textContent=paused?'Resume':'Pause';});document.querySelector('#speed').addEventListener('change',e=>{speed=Number(e.target.value);});
function showError(e){document.querySelector('#theme').textContent='Could not load an atlas: '+e.message;console.error(e);}
window.INHABITANT_PREVIEW={setRegion,get region(){return region?.id},get residents(){return residents},get ready(){return !loading&&residents.length===7},get paused(){return paused}};
setRegion(catalog.regions[0].id).catch(showError);requestAnimationFrame(loop);
