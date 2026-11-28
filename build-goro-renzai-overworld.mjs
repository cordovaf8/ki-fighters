import fs from 'node:fs';
import {buildOverworldPack} from './build-overworld-assets.mjs';
const characters=[{id:'goro',name:'Master Goro',combat:'goro/form-0-idle0.png'},{id:'renzai',name:'Renzai',combat:'redgi/form-0-idle0.png'}];
for(const {id,name,combat} of characters){
 const root=`assets/characters/${id}/overworld`;
 const upper=id.toUpperCase();
 const html=fs.readFileSync('assets/characters/jin/overworld/preview.html','utf8')
  .replaceAll('Jin Arashi',name).replaceAll('Jin movement',`${name} movement`).replaceAll('jin-overworld-atlas.png',`${id}-overworld-atlas.png`);
 fs.writeFileSync(`${root}/preview.html`,html);
 const js=fs.readFileSync('assets/characters/jin/overworld/preview-source.js','utf8')
  .replaceAll('window.JIN_OVERWORLD',`window.${upper}_OVERWORLD`).replaceAll('window.JIN_PREVIEW',`window.${upper}_PREVIEW`).replaceAll('jin-overworld-atlas.png',`${id}-overworld-atlas.png`);
 fs.writeFileSync(`${root}/preview-source.js`,js);
 await buildOverworldPack({id,name});
 const className=id==='goro'?'Goro':'Renzai';
 fs.writeFileSync(`${root}/README.md`,`# ${name} — overworld movement\n\nCombat reference: assets/characters/${combat}. Generated using the built-in imagegen tool; full prompt in generation-prompt.txt and untouched source in source-sheet.png. Uses Jin's exploration camera, pixel-art scale and animation layout.\n\n## Included\n\nEight screen-space directions with one relaxed standing pose and six walking poses each: 56 transparent frames and 16 clips. Five original views (south, southwest, west, northwest, north); three corresponding right-facing views are mirrored. Base form only. Standing is a still pose.\n\nOpen preview.html directly from disk. Walk using WASD, arrows or the touch pad; release to stand facing the last direction. Diagonal speed is normalized, cadence follows distance, and focus loss clears input. This is an isolated movement preview; the campaign map is separate work.\n\n## Files and integration\n\n- ${id}-overworld-atlas.png: 672 × 1024 px, seven 96 × 128 cells per row, eight rows.\n- Columns: idle, walk 0–5. Rows: south, southwest, west, northwest, north, northeast, east, southeast.\n- Foot anchor: (48,120), normalized origin (0.5,0.9375). No baked-in shadow.\n- manifest.json / manifest.js: frames, clips, timing, source views and movement settings.\n- frames/: individual PNGs. walk-*.gif, movement-preview.gif and contact-sheet.png: inspection previews.\n- src/overworld/${className}Overworld.js: Phaser preload, animation registry and feet-anchored actor.\n\nCall preload${className}Overworld(this) in scene.preload(), then instantiate new ${className}Overworld(this,x,y,{scale:1.5}). Feed screen-space input to actor.update(xAxis,yAxis,deltaMs,bounds). Default speed is 96 px/s and six walking frames cover 48 px of travel. Call register${className}OverworldAnimations(this) only if driving Phaser clips yourself; do not combine it with the actor's manual frame driver.\n\nRebuild both packs: node build-goro-renzai-overworld.mjs. Normal npm builds preserve the atlas dimensions and encode it losslessly. Validation: node goro-renzai-overworld-runtime-check.cjs (requires Playwright) and npm test.\n`);
}
