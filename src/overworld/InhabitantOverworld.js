import catalog from '../../assets/inhabitants/catalog.json';
import {InhabitantMovement} from './InhabitantMovement.js';
import {inhabitantImages} from '../assets/inhabitant-images.js';
export const inhabitantCatalog=catalog;
export function findInhabitant(id){return catalog.regions.flatMap(r=>r.inhabitants).find(p=>p.id===id);}
export function preloadInhabitants(scene,{regionId,assetBase}={}){
 const base=assetBase?(assetBase.endsWith('/')?assetBase:assetBase+'/'):null;
 for(const region of catalog.regions)if(!regionId||region.id===regionId)for(const p of region.inhabitants){const key=`inhabitant-${p.id}`;if(!scene.textures.exists(key))scene.load.spritesheet(key,base?base+p.atlas:inhabitantImages[p.id],{frameWidth:96,frameHeight:128});}
}
export function registerInhabitantAnimations(scene,id){const p=findInhabitant(id);if(!p)throw Error(`Unknown inhabitant ${id}`);const key=`inhabitant-${id}`;
 for(const[name,clip]of Object.entries(p.clips))if(!scene.anims.exists(`${key}-${name}`))scene.anims.create({key:`${key}-${name}`,frames:clip.frames.map(frame=>({key,frame})),frameRate:clip.frameRate,repeat:-1});
}
/** Population actor: manual input or authored patrol, optional map collision callback. */
export class InhabitantOverworld {
 constructor(scene,id,x,y,options={}){
  const definition=findInhabitant(id);if(!definition)throw Error(`Unknown inhabitant ${id}`);
  this.scene=scene;this.definition=definition;this.options=options;this.movement=new InhabitantMovement({speed:definition.speed,stepDistance:definition.stepDistance,...options,x,y});
  this.sprite=scene.add.sprite(x,y,`inhabitant-${id}`,this.movement.atlasFrame).setOrigin(.5,120/128).setScale(options.scale??1);this.sprite.setDepth(y);this.patrol=[];this.patrolIndex=0;this.waitMs=0;this.paused=false;
 }
 setPatrol(points){this.patrol=points.map(p=>({...p}));this.patrolIndex=0;this.waitMs=0;}
 faceToward(x,y){this.movement.face(x-this.movement.x,y-this.movement.y);this.movement.walking=false;this.sprite.setFrame(this.movement.atlasFrame);}
 update(deltaMs,input){
  const dt=Math.max(0,Math.min(100,deltaMs));let x=input?.x||0,y=input?.y||0;
  if(!this.paused&&!input&&this.patrol.length){
   if(this.waitMs>0)this.waitMs=Math.max(0,this.waitMs-dt);
   else{const p=this.patrol[this.patrolIndex],dx=p.x-this.movement.x,dy=p.y-this.movement.y,distance=Math.hypot(dx,dy),b=this.options.bounds,inBounds=!b||(p.x>=b.minX&&p.x<=b.maxX&&p.y>=b.minY&&p.y<=b.maxY);if(distance<=this.movement.speed*dt/1000){if(inBounds&&(!this.options.canMove||this.options.canMove(p.x,p.y))){this.movement.distance+=distance;this.movement.x=p.x;this.movement.y=p.y;this.waitMs=p.waitMs??700;this.patrolIndex=(this.patrolIndex+1)%this.patrol.length;}}else{x=dx;y=dy;}}
  }
  const pose=this.movement.update(this.paused?0:x,this.paused?0:y,dt,this.options);this.sprite.setPosition(pose.x,pose.y).setFrame(pose.frame).setDepth(pose.y);return pose;
 }
 destroy(){this.sprite.destroy();}
}
