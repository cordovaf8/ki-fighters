import atlas from '../../assets/characters/jin/overworld/jin-overworld-atlas.png';
import { JinMovement, OVERWORLD_DIRECTIONS } from './JinMovement.js';

/** Call from a scene's preload; the PNG is embedded by the normal game build. */
export function preloadJinOverworld(scene) {
  scene.load.spritesheet('jin-overworld', atlas, {frameWidth:96, frameHeight:128});
}

/** Optional Phaser animation registry for scenes that drive their own movement. */
export function registerJinOverworldAnimations(scene) {
  for (const [row, direction] of OVERWORLD_DIRECTIONS.entries()) {
    for (const [state, frames, frameRate] of [['idle',[row*7],1],['walk',[1,2,3,4,5,6].map(n=>row*7+n),12]]) {
      const key = `jin-overworld-${state}-${direction}`;
      if (!scene.anims.exists(key)) scene.anims.create({key,frames:frames.map(frame=>({key:'jin-overworld',frame})),frameRate,repeat:-1});
    }
  }
}

/** Feet-anchored actor. Screen-space input: right=+x, down=+y; delta in ms. */
export class JinOverworld {
  constructor(scene, x, y, options={}) {
    this.movement = new JinMovement({x,y,...options});
    this.sprite = scene.add.sprite(x,y,'jin-overworld',this.movement.atlasFrame).setOrigin(.5,120/128).setDepth(y);
    this.sprite.setScale(options.scale ?? 1);
  }

  update(x, y, deltaMs, bounds) {
    const pose = this.movement.update(x,y,deltaMs,bounds);
    this.sprite.setPosition(pose.x,pose.y).setFrame(pose.atlasFrame);
    this.sprite.setDepth(pose.y);
    return pose;
  }

  destroy() { this.sprite.destroy(); }
}
