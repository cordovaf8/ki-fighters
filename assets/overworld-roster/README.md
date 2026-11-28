# Playable character overworld library

All 13 playable characters have base-form overworld movement packs. [Open the roster preview](preview.html) to try any character with WASD, arrows or touch and inspect all direction clips. Jin remains the campaign's exploration player; these additional sheets represent the real characters as NPCs and story actors. Essence transformations still apply only during combat. Campaign map placement and NPC pathfinding are separate work.

## Newly completed characters

| Character | Asset directory | Phaser adapter |
| --- | --- | --- |
| Sora Kuren | ../characters/sora/overworld/ | src/overworld/SoraOverworld.js |
| Brakka | ../characters/brakka/overworld/ | src/overworld/BrakkaOverworld.js |
| Selune | ../characters/selune/overworld/ | src/overworld/SeluneOverworld.js |
| Vorr | ../characters/vorr/overworld/ | src/overworld/VorrOverworld.js |
| ZETA-7 | ../characters/zeta/overworld/ | src/overworld/ZetaOverworld.js |
| Draal | ../characters/draal/overworld/ | src/overworld/DraalOverworld.js |
| Kael Ignis | ../characters/kael/overworld/ | src/overworld/KaelOverworld.js |
| Orun | ../characters/orun/overworld/ | src/overworld/OrunOverworld.js |
| Aurelia Sol | ../characters/aurelia/overworld/ | src/overworld/AureliaOverworld.js |
| Vaelis | ../characters/vaelis/overworld/ | src/overworld/VaelisOverworld.js |

Jin, Master Goro and Renzai retain their existing packs. New work adds 560 frames and 160 clips. The entire roster now has 728 frames and 208 standing/walking clips.

## Animation format

Each character supplies eight screen-space facings: south, southwest, west, northwest, north, northeast, east, southeast. Each facing has one still standing pose and six walking frames. Five views are drawn; three corresponding right-facing views are mirrored, including outfit asymmetries. No combat animations or alternate transformations are included in these exploration packs.

Atlases are 672 × 1024 pixels, with seven columns and eight rows of 96 × 128 cells. First column is standing; the remaining six columns are walking. Feet anchor is (48,120), normalized origin (0.5,0.9375). All poses use one fixed per-character scale, so the body never resizes between frames. Long tails, coat panels and hair are kept inside their frame. Transparent source gutters are measured before extraction; all new frames have clean boundaries and aligned soles.

Individual PNGs, eight directional walking GIFs, an eight-direction movement-preview.gif, contact-sheet.png and manifest.json are supplied in each pack. manifest.js and preview.js allow previews to open directly from disk without a server. Each preview is an isolated test courtyard, not a populated campaign map.

The new art was generated with the built-in ImageGen tool. Each character used their actual base combat artwork for identity and Jin's overworld contact sheet for style and camera. Exact references and identities are recorded in designs.json. All ten final prompts and untouched source sheets are retained as generation-prompt.txt and source-sheet.png in their respective asset directories; source-path.txt records the original generated image path. No API or CLI generation fallback was used.

## Integration

Import individual adapters when only one character is required. The regular sprite build plugin embeds each atlas losslessly and preserves its dimensions for offline use.

```js
import {preloadSoraOverworld, SoraOverworld} from './overworld/SoraOverworld.js';

// scene.preload()
preloadSoraOverworld(this);

// scene.create()
const sora = new SoraOverworld(this, 320, 260, {scale:1.5, facing:'southwest'});

// scene.update(time,delta)
sora.update(xAxis,yAxis,delta,{left:100,right:700,top:180,bottom:420});
```

Input is screen-space, right positive x and down positive y. Diagonal speed is normalized, walking cadence follows traveled distance and releasing input keeps the last facing. Bounds are rectangular; map collision, interaction and patrol routing are supplied by the owning scene. Render depth follows the actor's feet. Call destroy() when removing an actor.

For roster-driven scenes, src/overworld/PlayableOverworldRoster.js maps existing fighter IDs to preload, registerAnimations and Actor. For example, playableOverworldRoster.sparring gives Sora, redhair gives Kael, green gives Orun, gold gives Aurelia, mage gives Vaelis and redgi gives Renzai. Importing the full registry embeds all 13 atlases; prefer individual imports when loading a small scene.

The actor manually drives distance-based frames. registerAnimations is available for scenes using Phaser clips instead; do not drive both systems on the same sprite.

## Rebuild and verification

```text
node build-roster-overworld.mjs
node build-roster-overworld-overview.mjs
npm test
node roster-overworld-runtime-check.cjs
```

build-roster-overworld-designs.mjs prepares generation prompts and the reference overview; it does not regenerate images. The asset build reads the saved source sheets and writes atlases, frames, manifests, adapters and previews. Existing Jin/Goro/Renzai art is not regenerated.

The runtime check requires Playwright and installed Chrome; set NODE_PATH to the bundled runtime node_modules if needed. It checks all 560 new frames for empty/cut-off art and foot placement, exercises all eight directions with real keyboard input in each new preview, loads all 13 atlases through the regular sprite build plugin in Phaser, checks 208 registered clips and verifies the roster gallery on mobile. Screenshots are under output/overworld/roster-checks/. The new roster overview and animated montage are output/overworld/remaining-heroes-overview.png and remaining-heroes-walking.gif.
