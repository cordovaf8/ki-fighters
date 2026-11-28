# Charged attack animation prototypes

Open `index.html` directly from disk. This first batch covers Brakka, Kael Ignis, Aurelia Sol and Vaelis, following the four-action prototype milestone in `docs/CHARGED_ATTACKS.md`.

Each character has 12 custom transparent casting frames: four buildup poses, four action poses and four recovery poses. Character art was generated with the built-in imagegen tool using current base-form combat sprites as identity references. Prompts and untouched source sheets are included per character. Frame slicing, feet alignment and effects rendering are deterministic project code.

## Preview controls

- Character tabs switch attacks and reset the target.
- Pause/Play and Replay control playback; Space toggles playback while the arena is focused.
- Choose 0.25×, 0.5×, 1× or 1.5× speed, or scrub the timeline to inspect a specific frame.
- Tile warnings can be hidden to inspect artwork, but are enabled by default.
- Click the arena and use arrows/WASD to move Jin around red panels. The warnings remain release-locked to the demonstration pattern.

## Prototyped sequences

| Character | Body animation | Effect animation |
| --- | --- | --- |
| Brakka | Raise both fists, drive them down, hold the ground contact, recover | Cracks precede sequential raised rock slabs, falling chips and dust down row B |
| Kael | Brace, inhale, exhale with sustained recoil, recover | Two-panel flamethrower followed by exactly 1000 ms of ground fire |
| Aurelia | Raise an open palm, sweep downward, hold and return to guard | All three cells of column 5 warn, then a vertical sunlight curtain impacts |
| Vaelis | Draw/place rune, reposition to row A, command remote shots | A rune stays on row B, then releases two scripted shots from that original row |

This is an animation prototype, not a main-game combat change. Jin's contact indicator is a visual overlap demonstration with no damage, HP, Ki, guard, interruption or AI. Audio is intentionally absent in this animation lab. Vaelis's two basic shots and his move are scripted so the remote-origin mechanic is visible without more inputs. Target movement is an inspection aid rather than balanced fighter movement.

## Files and timing

- Each character's `atlas.png` uses 256 × 256 cells, four columns and three rows. Full atlas size: 1024 × 768. Feet anchor: (128,240); opaque sole baseline: y=239.
- `frames/00.png` through `11.png` contain individual transparent PNGs.
- `contact-sheet.png` shows every casting frame. `manifest.json` lists clips and action timings.
- `src/prototypes/ChargeTimeline.js` samples phase, body frame, affected panels and effect state from one deterministic millisecond clock. It applies no combat damage.
- `preview-source.js` draws the arena, warning patterns, body animations, rock formations, channel flame, temporary ground fire, column impact and rune projectiles.
- `preview.js` embeds the artwork and runs offline without fetching modules or JSON. `charge-art.js` is the generated artwork module used when bundling.

Normal speed is a 4-second loop. Brakka's first rock appears at 1250 ms, aligned with his fists-down pose. Kael channels from 1250–1850 ms and his fire exists from 1850 up to, but not including, 2850 ms. Aurelia warns from 900–1450 ms and impacts from 1450–1700 ms. Vaelis's rune exists from 900–2900 ms, his move completes by 1400 ms, and his remote shots launch at 1500 and 2150 ms.

## Rebuild and verify

Run `node build-charge-prototypes.mjs` using the normal project npm dependencies. This regenerates the 48 frames, atlases, artwork module, manifest and offline preview from the four source sheets. Run `npm test` for timeline and gameplay checks. Run `node charge-prototypes-runtime-check.cjs` with Playwright available for artwork, browser, pause, target movement and animation checks; add `--gifs` to export 4-second scene GIFs to `output/charge-prototypes/`.

The four actions are now wired into real battles through `src/systems/ChargedAttackSystem.js` and `ChargedAttackVisuals.js`. The lab remains a separate, silent timing reference. The live game uses player input, real targets, damage, Ki costs, cooldowns, interruption and AI instead of the lab's scripted demonstration. `build-charge-prototypes.mjs` also regenerates exact-size lossless atlases in `src/assets/charge-battle-images.js`; run `npm run build` afterward to update the playable game. Verify live battles with `node charged-battles-runtime-check.cjs`.
