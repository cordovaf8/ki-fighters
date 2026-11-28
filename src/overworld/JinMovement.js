/** Screen-space directions for the fixed, slightly elevated exploration camera. */
export const OVERWORLD_DIRECTIONS = ['south','southwest','west','northwest','north','northeast','east','southeast'];

export function movementDirection(x, y) {
  if (!x && !y) return null;
  // Zero degrees points down, then rotates clockwise toward screen-left.
  const octant = Math.round(Math.atan2(-x, y) / (Math.PI / 4));
  return OVERWORLD_DIRECTIONS[(octant + 8) % 8];
}

/** Renderer-independent movement, shared by the preview and Phaser adapter. */
export class JinMovement {
  constructor({x=0, y=0, speed=96, facing='south'}={}) {
    Object.assign(this, {x, y, speed, facing, moving:false, cycleDistance:0, frame:0});
  }

  update(inputX, inputY, deltaMs, bounds) {
    const magnitude = Math.hypot(inputX, inputY);
    const direction = movementDirection(inputX, inputY);
    const wasMoving = this.moving;
    const oldX = this.x, oldY = this.y;
    if (direction) {
      this.facing = direction;
      // Clamp long background-tab deltas and normalize diagonals/analog input.
      const travel = this.speed * Math.min(Math.max(deltaMs, 0), 50) / 1000;
      const intensity = Math.min(1, magnitude);
      this.x += inputX / magnitude * travel * intensity;
      this.y += inputY / magnitude * travel * intensity;
    }
    if (bounds) {
      this.x = Math.max(bounds.left, Math.min(bounds.right, this.x));
      this.y = Math.max(bounds.top, Math.min(bounds.bottom, this.y));
    }
    const distance = Math.hypot(this.x-oldX, this.y-oldY);
    this.moving = distance > .001;
    if (this.moving) {
      if (!wasMoving) this.cycleDistance = 0;
      this.cycleDistance = (this.cycleDistance + distance) % 48;
      this.frame = 1 + Math.floor(this.cycleDistance / 8);
    } else {
      this.frame = 0;
      this.cycleDistance = 0;
    }
    return this;
  }

  get atlasFrame() {
    return OVERWORLD_DIRECTIONS.indexOf(this.facing) * 7 + this.frame;
  }
}
