import {bossImages,bossAtlasMeta} from '../assets/boss-images.js';
import {getBossMoveset} from './BossMovesets.js';
export function preloadBossSprites(scene,ids=Object.keys(bossImages),{assetBase=new URL('assets/bosses/',document.baseURI).href}={}){
 const previous=scene.load.imageLoadType;scene.load.imageLoadType='HTMLImageElement';
 try{for(const id of ids){const image=bossImages[id];if(!image)throw Error(`Unknown boss atlas ${id}`);scene.load.spritesheet(`boss-${id}`,new URL(image,assetBase).href,{frameWidth:bossAtlasMeta[id].frameWidth,frameHeight:bossAtlasMeta[id].frameHeight});}}finally{scene.load.imageLoadType=previous;}
}
export function registerBossAnimations(scene,id){const p=getBossMoveset(id);for(const[name,clip]of Object.entries(p.clips)){const key=`boss-${id}-${name}`;if(!scene.anims.exists(key))scene.anims.create({key,frames:clip.frames.map(frame=>({key:`boss-${id}`,frame})),frameRate:1000/clip.frameMs,repeat:clip.loop?-1:0});}}
/** Body animation adapter. Multipart collision/effects belong to the campaign boss renderer. */
export class BossAnimationActor {
 constructor(scene,id,x,y,{scale=1,facing='left'}={}){this.profile=getBossMoveset(id);this.logicalScale=scale;this.assetScale=bossAtlasMeta[id].assetScale||1;this.sprite=scene.add.sprite(x,y,`boss-${id}`,0).setOrigin(.5,294/320).setScale(scale/this.assetScale).setFlipX(facing==='right').setDepth(y);if(this.assetScale>1)this.sprite.texture.setFilter(0);}
 showClip(name,timeMs){const clip=this.profile.clips[name];if(!clip)throw Error(`Unknown boss clip ${name}`);const n=Math.floor(Math.max(0,timeMs)/clip.frameMs),index=clip.loop?n%4:Math.min(3,n);this.sprite.setFrame(clip.frames[index]);return clip.frames[index];}
 renderEncounter(encounter){this.sprite.setFrame(encounter.pose().frame).setVisible(!encounter.underground);return encounter.pose();}
 destroy(){this.sprite.destroy();}
}
