# Renzai — overworld movement

Combat reference: assets/characters/redgi/form-0-idle0.png. Generated using the built-in imagegen tool; full prompt in generation-prompt.txt and untouched source in source-sheet.png. Uses Jin's exploration camera, pixel-art scale and animation layout.

## Included

Eight screen-space directions with one relaxed standing pose and six walking poses each: 56 transparent frames and 16 clips. Five original views (south, southwest, west, northwest, north); three corresponding right-facing views are mirrored. Base form only. Standing is a still pose.

Open preview.html directly from disk. Walk using WASD, arrows or the touch pad; release to stand facing the last direction. Diagonal speed is normalized, cadence follows distance, and focus loss clears input. This is an isolated movement preview; the campaign map is separate work.

## Files and integration

- renzai-overworld-atlas.png: 672 × 1024 px, seven 96 × 128 cells per row, eight rows.
- Columns: idle, walk 0–5. Rows: south, southwest, west, northwest, north, northeast, east, southeast.
- Foot anchor: (48,120), normalized origin (0.5,0.9375). No baked-in shadow.
- manifest.json / manifest.js: frames, clips, timing, source views and movement settings.
- frames/: individual PNGs. walk-*.gif, movement-preview.gif and contact-sheet.png: inspection previews.
- src/overworld/RenzaiOverworld.js: Phaser preload, animation registry and feet-anchored actor.

Call preloadRenzaiOverworld(this) in scene.preload(), then instantiate new RenzaiOverworld(this,x,y,{scale:1.5}). Feed screen-space input to actor.update(xAxis,yAxis,deltaMs,bounds). Default speed is 96 px/s and six walking frames cover 48 px of travel. Call registerRenzaiOverworldAnimations(this) only if driving Phaser clips yourself; do not combine it with the actor's manual frame driver.

Rebuild both packs: node build-goro-renzai-overworld.mjs. Normal npm builds preserve the atlas dimensions and encode it losslessly. Validation: node goro-renzai-overworld-runtime-check.cjs (requires Playwright) and npm test.
