import {JinMovement, OVERWORLD_DIRECTIONS} from './JinMovement.js';

/** All exploration actors share Jin's tested direction order and foot anchor. */
export function createOverworldCharacter(id, atlas) {
  const key = `${id}-overworld`;
  function preload(scene) {
    scene.load.spritesheet(key, atlas, {frameWidth:96,frameHeight:128});
  }
  function registerAnimations(scene) {
    for (const [row,direction] of OVERWORLD_DIRECTIONS.entries()) {
      for (const [state,frames,frameRate] of [['idle',[row*7],1],['walk',[1,2,3,4,5,6].map(n=>row*7+n),12]]) {
        const clip = `${key}-${state}-${direction}`;
        if (!scene.anims.exists(clip)) scene.anims.create({key:clip,frames:frames.map(frame=>({key,frame})),frameRate,repeat:-1});
      }
    }
  }
  class Actor {
    constructor(scene,x,y,options={}) {
      this.movement = new JinMovement({x,y,...options});
      this.sprite = scene.add.sprite(x,y,key,this.movement.atlasFrame).setOrigin(.5,120/128).setDepth(y);
      this.sprite.setScale(options.scale ?? 1);
    }
    update(x,y,deltaMs,bounds) {
      const pose = this.movement.update(x,y,deltaMs,bounds);
      this.sprite.setPosition(pose.x,pose.y).setFrame(pose.atlasFrame).setDepth(pose.y);
      return pose;
    }
    destroy() { this.sprite.destroy(); }
  }
  return {preload,registerAnimations,Actor};
}
