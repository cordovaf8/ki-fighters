import Phaser from 'phaser';
import {CHARGED_KITS} from './ChargedAttackForms.js';
import {hexInt} from './SpriteFactory.js';

// Projectile charges keep their hand orb; body/arena abilities signal readiness
// on the actual casting silhouette, including each transformed form.
export function chargeReadyStyle(f){const kit=CHARGED_KITS[f.id];return kit?(kit.readyCue||'outline'):'orb';}
export class ChargeReadyAura {
 constructor(scene){this.scene=scene;this.layers=[];this.active=false;}
 hide(){this.active=false;for(const sprite of this.layers)sprite.setVisible(false);}
 update(f,body,now){
  const ready=f.alive&&f.chargeStart!==null&&now-f.chargeStart>=f.chargeNeed&&!f.chargedCast&&!f.transformVisual;
  if(!ready||chargeReadyStyle(f)!=='outline'||!body.visible){this.hide();return;}
  const pulse=.5+.5*Math.sin(now*Math.PI*2/640);
  const primary=hexInt(f.form.aura||f.def.look.ki),secondary=f.kiColor;
  if(!this.layers.length)for(let i=0;i<16;i++)this.layers.push(this.scene.add.sprite(0,0,body.texture.key,body.frame.name).setTintMode(Phaser.TintModes.FILL));
  this.active=true;
  for(const [i,sprite]of this.layers.entries()){
   const outer=i<8,angle=(i%8)*Math.PI/4,radius=outer?4+2*pulse:2+1*pulse;
   sprite.setTexture(body.texture.key,body.frame.name).setOrigin(body.originX,body.originY)
    .setPosition(body.x+Math.cos(angle)*radius,body.y+Math.sin(angle)*radius)
    .setScale(body.scaleX,body.scaleY).setRotation(body.rotation).setFlip(body.flipX,body.flipY)
    .setDepth(body.depth-(outer?.02:.01)).setTint(outer?secondary:primary)
    .setAlpha(body.alpha*(outer?.10+.10*pulse:.45+.35*pulse)).setVisible(true);
  }
 }
 destroy(){for(const sprite of this.layers)sprite.destroy();this.layers=[];this.active=false;}
}
