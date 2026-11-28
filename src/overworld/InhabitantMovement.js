export const INHABITANT_DIRECTIONS=['south','west','north','east'];
/** Four drawn facings. Diagonal travel uses the dominant cardinal facing. */
export class InhabitantMovement {
 constructor({x=0,y=0,speed=64,direction='south',stepDistance=10}={}){this.x=x;this.y=y;this.speed=speed;this.direction=direction;this.stepDistance=stepDistance;this.distance=0;this.walking=false;}
 get atlasFrame(){const base=INHABITANT_DIRECTIONS.indexOf(this.direction)*4;return base+(this.walking?[1,2,3,2][Math.floor(this.distance/this.stepDistance)%4]:0);}
 face(x,y){if(!x&&!y)return;if(Math.abs(x)>Math.abs(y))this.direction=x<0?'west':'east';else this.direction=y<0?'north':'south';}
 update(x,y,deltaMs,{bounds,canMove}={}){
  const length=Math.hypot(x,y),dt=Math.max(0,Math.min(100,deltaMs))/1000;this.walking=false;
  if(length&&dt){this.face(x,y);const travel=this.speed*dt,nx=this.x+x/length*travel,ny=this.y+y/length*travel;
   const tx=bounds?Math.max(bounds.minX,Math.min(bounds.maxX,nx)):nx,ty=bounds?Math.max(bounds.minY,Math.min(bounds.maxY,ny)):ny;
   if(!canMove||canMove(tx,ty)){const moved=Math.hypot(tx-this.x,ty-this.y);this.x=tx;this.y=ty;this.distance+=moved;this.walking=moved>1e-5;}
  }
  return{x:this.x,y:this.y,direction:this.direction,walking:this.walking,frame:this.atlasFrame};
 }
}
