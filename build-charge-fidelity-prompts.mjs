import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
const roster=JSON.parse(fs.readFileSync('assets/prototypes/roster-charges/designs.json'));
const extra={brakka:['brakka','Brace fists, lower stance, draw fists up, ready fists at chest; stamp and thrust down, heave both arms forward, hold driving fists, recoil; withdraw arms, settle shoulders, return guard, idle; crouch powering up, raise fists beside chest, spread arms in a shout, settle guard'],redhair:['kael','Idle, lower stance, draw shoulders back inhaling, tense ready to exhale; lean forward exhaling, sustain exhalation, sweep head slightly, recover breath; lower shoulders, withdraw arms, return guard, idle; crouch powering up, raise fists beside chest, spread arms in a shout, settle guard'],gold:['aurelia','Idle, draw hand inward, raise palm upward, hold commanding palm overhead; point skyward, draw light down with palm, hold palm down, recoil; lower arm, settle shoulders, return guard, idle; crouch powering up, rise with elbows raised, open arms in a shout, settle guard'],mage:['vaelis','Idle, draw fingers inward, gather hands at chest, ready one rune-casting palm; extend rune-casting palm, turn wrist, point fingers forward, recoil; withdraw hand, settle shoulders, return guard, idle; crouch powering up, rise with elbows raised, spread arms in a shout, settle guard']};
const fighters=JSON.parse(fs.readFileSync('src/data/fighters.json')),entries=[];
for(const [id,f] of Object.entries(fighters).filter(([,f])=>f.playable))for(let form=0;form<3;form++){
 const design=roster.find(d=>d.id===id),folder=extra[id]?.[0];
 const idle=design?`assets/characters/${design.references[form]}`:`assets/characters/${id}/${id==='brakka'&&!form?'base':`form-${form}`}-idle0.png`;
 const old=design?`assets/prototypes/roster-charges/${id}/form-${form}/atlas.png`:`assets/prototypes/charged-attacks/${folder}/${form?`forms/form-${form}/`:''}atlas.png`;
 if(!fs.existsSync(idle)||!fs.existsSync(old))throw Error(`Missing reference ${idle} / ${old}`);
 const key=`${id}${form?'-'+form:''}`,dir=`assets/characters/charge-fidelity/${key}`;fs.mkdirSync(dir,{recursive:true});
 const prompt=`Edit the supplied game sprites into ONE clean transparent animation spritesheet for ${f.name}, form ${form}. Reference 1 is the AUTHORITATIVE actual idle sprite: copy its exact anatomy, face, head-to-body ratio, adult/child proportions, muscles, height, width, outfit, hair, palette, crisp outlines, and rendering fidelity. Reference 2 is the OLD charge animation atlas, provided ONLY for pose sequence, NOT proportions or style. The old art made heads/bodies look too chibi, squat, chunky and fuzzy; fix those mismatches to match reference 1 precisely. Do not redesign this character or make a more realistic painted illustration. Match the clear high-resolution 2D anime game sprite treatment of reference 1. Fine readable facial and clothing detail, crisp edges, no blur, no chunky enlargement artifacts.\nExactly 16 complete full-body sprites in a regular 4-column by 4-row grid, read left-to-right then top-to-bottom. All face RIGHT in the same three-quarter battle camera as reference 1. Use four equally sized columns and four equally sized rows with generous transparent margins around EVERY pose; no body, hair, hands, feet, tail, or cape may cross a cell boundary. No text, numbers, UI, background, aura, floor, cast shadow, spell effects or detached objects. Every cell contains one connected intact character. Maintain IDENTICAL anatomical size, head size and leg length across all poses; only the pose changes. No zoom or resizing between frames. Feet on the same baseline in each row.\nPose sequence: ${design?.motion||extra[id][1]}. Frame 0 and frame 11 must match the reference 1 NEUTRAL idle stance and body proportions exactly; they are calibration poses. Frames 12-15 are the four power-up TRANSITION poses in the SAME form ${form} outfit. Honor the sequence while retaining the exact idle-reference identity. Preserve any tail, long hair, armor, mechanical limbs or cape shown in reference 1. Output a large detailed 4x4 transparent sheet.`;
 fs.writeFileSync(`${dir}/prompt.txt`,prompt);entries.push({id,form,key,name:f.name,idle,old,dir,prompt});
}
fs.writeFileSync('assets/characters/charge-fidelity/jobs.json',JSON.stringify(entries,null,2));
for(let form=0;form<3;form++){
 const list=entries.filter(e=>e.form===form),layers=[];let svg='<svg width="1400" height="2340">';
 for(const [row,e]of list.entries()){
  svg+=`<text x="8" y="${row*180+20}" fill="white" font-size="16">${e.name}</text>`;
  layers.push({input:await sharp(e.idle).resize(180,160,{fit:'inside'}).png().toBuffer(),left:10,top:row*180+20});
  const meta=await sharp(e.old).metadata(),cell=meta.width/4;
  for(const [col,n]of [0,3,6,11,14].entries()){if((Math.floor(n/4)+1)*cell>meta.height)continue;layers.push({input:await sharp(e.old).extract({left:n%4*cell,top:Math.floor(n/4)*cell,width:cell,height:cell}).resize(190,160,{fit:'inside'}).png().toBuffer(),left:230+col*230,top:row*180+20});}
 }
 svg+='</svg>';await sharp({create:{width:1400,height:2340,channels:4,background:'#20303e'}}).composite([...layers,{input:Buffer.from(svg),left:0,top:0}]).png().toFile(`output/charge-ready/fidelity-before-form-${form}.png`);
}
console.log('Prepared 39 exact-idle-referenced charge repaints.');
