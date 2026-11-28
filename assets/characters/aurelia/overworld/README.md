# Aurelia Sol overworld movement

Base-form exploration art matched to assets/characters/gold/form-0-idle0.png. Generated using the built-in ImageGen tool; untouched source-sheet.png, generation-prompt.txt and source-path.txt are retained here.

Eight directions, 56 transparent frames and 16 standing/walking clips. One still standing pose and six walking poses per direction. Five drawn views (south, southwest, west, northwest, north); northeast, east and southeast are mirrored. The atlas is 672 × 1024 with 96 × 128 cells, seven columns and eight rows. Feet anchor (48,120), origin (0.5,0.9375).

Open preview.html directly from disk. Use arrows/WASD or touch to walk; release to stand. Frames follow distance; diagonal speed is normalized. GIFs, individual PNG frames, contact sheet and manifest are included.

Import preloadAureliaOverworld, registerAureliaOverworldAnimations and AureliaOverworld from src/overworld/AureliaOverworld.js. Preload the atlas, then instantiate an actor and call actor.update(xAxis,yAxis,deltaMs,bounds). Bounds use left/top/right/bottom. The actor drives frames itself; use registered Phaser clips only for a separate animation-manager implementation.

These sprites represent the actual character's story appearances. Jin remains the overworld player; essence forms apply only during combat. Map spawning, dialogue and NPC pathfinding are separate work.

Rebuild: node build-roster-overworld.mjs. Verify: node roster-overworld-runtime-check.cjs and npm test.
