# Regional boss sprites and movesets

Open [the interactive workshop](preview.html) directly in Chrome. Select one of eleven bosses, fight its counter mechanic, inspect all animation clips, or choose Watch basic-shot solution. Arrow/WASD movement, J basic hit, K charged test hit, B guard, P pause and R retry are supported; buttons support mouse/touch. Attack-class selection tests ranged, ground and close-melee reach.

The workshop is an isolated, silent encounter prototype. Bosses are not spawned in normal training/arcade battles or campaign maps. It does not replace CombatSystem, implement every playable character's full kit, or claim production pixel-level multipart collision. It provides the body art, deterministic move timing and executable counter rules needed for that integration.

## Contents

- 11 custom nonhuman giant designs, with 48 transparent poses each: 528 frames total.
- 12 clips per boss: idle, move, attackA, attackB, attackC, counter, exposed, recover, break, defeat, damagedMoveA, damagedMoveB. Four body poses per clip; 132 clips total.
- Three timed attacks per boss, with warnings, active durations, recovery, tile patterns, damage and projectile-parry flags: 33 attacks total.
- Eleven counter types: grounding, freight braces, coolant, mirrors, feeder roots, anchor bells, orbit anchors, directional leg locks, stamping press, grapnel winches and conducting command nodes.
- Normal and lower-health attack sequences, armor/exposure modifiers, basic-shot arena interactions and permanent armor-break cycle counts.
- PNG and lossless WebP atlases, individual PNG frames, contact sheets, animated GIFs, manifests, standalone moveset.json, untouched source sheets and generation prompts.

## Sprite format

The active high-detail atlas is 6144 × 3840: eight columns by six rows of 768 × 640 frames. Root anchor is (384,588), origin (0.5,0.91875). Logical frame size remains 384 × 320; the Phaser adapter divides display scale by assetScale (2), preserving the original boss size. Bosses face left canonically. Every four consecutive frame numbers make one clip in the order listed above. Grounded silhouettes share their actual lower opaque pixel at y587. Airborne offsets and underground hiding are performed by the renderer, not by stretching the body.

Each boss was repainted in six eight-pose source sheets, giving the body substantially more native drawing detail than the original 48-pose source. The HD builder identifies eight connected silhouettes per sheet, calibrates each group against the original logical body size, and preserves pose extension and foot placement. All source silhouettes avoid the image boundary, and all 528 packed frames avoid atlas-cell edges. Broken-state movement clips are supplied, while complete independent-part animation and collision still belong to the production boss renderer.

HD assets live in each boss's hd/ folder: six source PNGs, individual 768 × 640 frames, atlas.png / atlas.webp, contact-sheet.png, twelve lossless animated WebP clips, and measured source rectangles in manifest.json. Root-folder GIF clips are refreshed at 576 × 480 for compatibility. The original source-sheet.png, original frames and atlases, and manifest-v1.json remain available for comparison.

Artwork was generated with the built-in ImageGen tool. Exact HD prompts and reference paths are retained in hd/final-prompt-*.txt and hd/provenance.json. No CLI/API image-generation fallback was used. Repacking uses Sharp; this is newly drawn detail, not just a larger export of the original pixels. The workshop uses a HiDPI canvas and smooth sampling for bosses; the ordinary fighter keeps its pixel-art sampling. Boss atlas imports also bypass portrait downsampling.

## Executable movesets

[Full attack tables](MOVESETS.md) list every move and its timing. designs.json is the current tuning source; each folder's moveset.json is its standalone copy. Initial HP assumes an 8-damage basic and 40-damage base charge before multipliers. This is prototype tuning, not campaign balance validation.

BossEncounter uses a battle clock for telegraph, active, recovery, counter, exposed and defeat states. Sequential sweeps, individual projectiles and burn ticks have separate damage moments. A gravity pull leaves a separate escape window. Pausing freezes timers, resource regeneration and counter progress. Large body hits are deduplicated by attack ID; a multi-row cast cannot triple core damage or break newly conducting future nodes in the same event.

Closed armor reduces damage; airborne bodies reject ground/melee hits while reachable mechanisms remain usable. Buried Gravemaw has no body target. Shielded Aurum panels block hits. The turtle's reflective state announces a reflected shot with travel grace. All exposed cores accept ordinary damage, including fire against Kilnheart. Melee needs the player's front column.

The workshop keeps one 300-HP, 100-Ki player, basic shot cooldown 260 ms, charged test hit 40 damage/12 Ki, and normal movement/guard. It intentionally omits campaign equipment, full technique decks, multi-actor party logic, complete stamina and boss audio. The charge button is a test attack, not a substitute for the roster's actual character-specific charges.

BossDemoPilot uses the same move and basic-shot interfaces as manual control. Automated checks clear every boss with baseline movement and basic shots, without cards or essence charges. That demonstrates counter accessibility within this prototype; final integration must be retested with the real roster, collision and combat timings.

## Phaser integration

Import preloadBossSprites, registerBossAnimations and BossAnimationActor from src/bosses/BossSprites.js. src/assets/boss-images.js lists lossless atlas paths; only requested atlases are loaded, using HTMLImageElement so local file URLs work without XHR. The default asset base is assets/bosses/ relative to the game page. Pages elsewhere can pass {assetBase: new URL('../assets/bosses/', document.baseURI).href} as the third preload argument. Boss atlas PNG imports also preserve their full dimensions instead of using the portrait-resize path.

```js
import {preloadBossSprites, registerBossAnimations, BossAnimationActor}
  from './bosses/BossSprites.js';
import {getBossMoveset} from './bosses/BossMovesets.js';
import {BossEncounter} from './bosses/BossEncounter.js';

// preload()
preloadBossSprites(this, ['stormbell']);

// create()
registerBossAnimations(this, 'stormbell');
const state = new BossEncounter(getBossMoveset('stormbell'));
const body = new BossAnimationActor(this, 'stormbell', 770, 430);

// update(time, delta)
state.update(delta);
body.renderEncounter(state);
```

BossAnimationActor handles body frames only. Scene code owns grid projection, mechanism objects, hit regions, dust while underground and attack effects. Do not run this workshop player-damage simulation alongside CombatSystem and apply both damage results. Campaign integration needs an explicit boss adapter, original attack-owner snapshots and shared party-resource handling.

## Rebuild and checks

Run node build-boss-assets.mjs to repack the saved HD artwork and rebuild the runtime (once all six sheets per boss exist). --legacy explicitly restores the original art. Run node build-boss-hd-previews.mjs to refresh lossless animated WebP clips and compatibility GIFs. Run node build-boss-runtime.mjs for timing/profile/code changes without repacking images. Run node build-boss-overview.mjs for the static PNG and full-color animated WebP montage. build-boss-designs.mjs prepares prompts/profiles only; it does not generate or overwrite artwork.

Verification: npm test and node bosses-runtime-check.cjs --require-hd. The browser check requires Playwright, installed Chrome and, where needed, NODE_PATH pointing to the bundled runtime node_modules. Checks cover 528 opaque/uncut/root-aligned HD frames, all animation controls, a real keyboard grounding counter and core hit, pause, basic-shot demonstration, mobile layout and all eleven embedded atlases/132 clips in Phaser at unchanged logical size. Screenshots and montages are in output/bosses/.

Production integration still needs the complete multipart BossBody, authoritative attack-height tags on actual techniques, arena art/effects, separate part animation/collision, boss sound and music, campaign flags/rewards/checkpoints and playtesting with every essence. Current ordinary battles are unchanged.
