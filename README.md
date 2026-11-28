# Ki Legends

Charge and power-up art now uses an [idle-matched roster pack](assets/characters/charge-fidelity/README.md): all 13 playable characters, all three forms, and 624 frames. The casting renderer keeps a fixed body scale and foot anchor, with exact idle artwork at neutral entry/recovery. Validate with `node charge-fidelity-runtime-check.cjs --all`; comparison sheets are exported to output/charge-fidelity/.

Regional giant bosses now have high-detail repaints across all 528 animation frames. Open [the boss workshop](assets/bosses/preview.html) or view the [same-size art comparison](output/bosses/stormbell-detail-before-after.png). HD asset formats and rebuild instructions are in [the boss guide](assets/bosses/README.md). This remains the isolated boss prototype; campaign integration is separate.

Regional giant bosses: [open the sprite and counter workshop](assets/bosses/preview.html). Eleven bosses now have 528 poses, 132 clips, 33 timed moves and executable counter prototypes. [Asset and moveset guide](assets/bosses/README.md). They are separate from normal battles; campaign integration and production multipart collision remain pending. The campaign gives every main region a giant finale.

Campaign route update: Stormbreak Highlands → Titan Canyon → **Inferno Caldera**, where Jin reunites with Kael in Chapter 3. Moonveil follows in Chapter 4. [Kael and Jin's relationship](docs/KAEL_AND_JIN.md).

Hero overworld sprites: [all 13 characters and interactive movement previews](assets/overworld-roster/preview.html). The ten remaining heroes now join Jin, Goro and Renzai with eight-direction base-form movement. [Asset and integration guide](assets/overworld-roster/README.md). Jin remains the exploration player; essences apply only in combat.

Campaign party design: [Essence bonds and playable companions](docs/ESSENCE_PARTY_SYSTEM.md). Jin collects allied essences and becomes their likeness only during combat. Exploration always uses Jin. Recruitment and combat switching are planned campaign systems, not implemented gameplay yet.

Regional civilian sprites: [77 inhabitants and movement preview](assets/inhabitants/preview.html), seven variations for each of 11 regions. Four-direction standing/walking, transparent atlases and reusable Phaser NPC actors are documented in [the inhabitant asset guide](assets/inhabitants/README.md). Campaign map spawning remains separate work.

An original grid-based battle game: 6x3 arena, Ki blasts, technique cards,
beam clashes and transformations. Built with Phaser 4.

This is the browser battle simulator, played on GitHub Pages or by opening
`index.html`. The full-featured Windows game split off into its own separate
project (the `ki-legends-desktop` repo) on 2026-11-19; changes to one do not
affect the other.

## Play

Double-click **index.html**. It opens in your browser and runs straight from
the folder: no server, no install, and no internet connection needed.

A controller is the main way to play (Xbox, PlayStation and Switch Pro pads
work). Plug it in and press any button. The keyboard works too.

If you hear no sound, click the game or press any key once. Browsers only allow
sound after a click or key press, and controller buttons may not count.

To parry, press and hold block (RB on a controller, L/C on the keyboard)
within 140 ms before a basic or charged blast reaches you. A perfect parry
takes no damage, sends the blast back faster and stronger, and restores 6 Ki.
Holding block longer guards normally. Release and press again for another
attempt; a missed attempt has a short recovery. Special projectiles and beams
cannot be reflected. Run `npm test` for the parry regression checks.

Melee is on **Y** (H/V on the keyboard). In base form it only reaches the tile
directly in front of you, so step up to the front line first. Transformed
punches send a ki shockwave further down your row: two tiles in your second
form and three in your third (`reachByForm` in the `melee` config). Only a hit
on the tile directly in front gets your form's full power; each tile further
out hits as hard as a direct hit one form lower, so a third-form punch at three
tiles does base-form damage.

Punches can be parried too, with the same timing as blasts. If the punch came
from the tile right in front of you, you take no damage and the attacker is
stunned for 1 second (`parryStunMs` in the `melee` config), which ends their
combo. Punches from further away can only be blocked. Iron Body protects the
attacker from the stun. Press up to three times for
two quick punches and an uppercut that knocks the opponent back a tile; a press
during a punch is remembered and fires as soon as it ends. Blocking cuts melee
damage but costs a lot of stamina. Transform moved to **LT** to make room.
Punches hit 50% harder than your basic blast and the uppercut 50% harder than
your charged blast (`damageMul` in the `melee` config), including any perks
that boost those blasts.
Combo timing and damage live in the `melee` section of `src/data/config.json`.

Transforming runs on a **power gauge** (the bar under stamina), not Ki. It
starts empty every fight, fills slowly on its own, and fills faster when you
land blasts, punches and techniques or parry (blocked hits count half). When
it's full, press **LT** (T/F on the keyboard) to rise one form; that empties the
gauge, which then builds toward your next form. Forms last the rest of the
fight. Transformed fighters don't regain Ki on their own, so use Charge Ki (RT).
Fill rates live in the `transform` section of `src/data/config.json`.
The forms' old `kiCost` and `drain` values in `fighters.json` are no longer used.

## Techniques

There are 24 techniques in three schools (Ki, Body, Spirit) plus 6 combos that
fuse when you pick the right pair or trio together. Besides blasts, beams and
rushes there are aimed volleys, unblockable lances, exploding orbs, meteor
traps, stuns, a throw, Ki theft, healing, attack and guard buffs, a ward
that reflects projectiles, and Shadow Step, which makes you invulnerable and
lets you walk onto the opponent's tiles for 4 seconds (you're sent back to your
own ground when it ends). **Grapple** shoots a hook down your row; if it
catches the opponent it reels you both to the front line and you throw your full
three-punch combo automatically. Each opponent teaches its own picks as rewards.
Training gives you one of every technique to try out. All of them are defined
in `src/data/techniques.json`.

## How a run works

Ki Legends is built for one sitting. Choose **Start Run** and fight all five
opponents in a row:

- Every win levels you up and offers three rewards: two techniques for your
  deck, or a stat boost. Pick one.
- Jin's fully armored final transformation unlocks after 2 wins.
- Health is full at the start of every fight. If you lose, spend one of your
  2 continues to retry that fight.
- The run ends when you beat the final fighter or run out of continues, with a
  results screen (and a grade if you finish).

Runs are never saved: every run starts fresh at level 1, and closing the page
ends the run (the browser asks first). Only your settings (volume, screen
shake, vibration) are remembered. Training is free practice with every form
unlocked and no effect on anything.

Run tuning (continues, growth per win, stat boosts) lives in the `run` section
of `src/data/config.json`.

## Edit the game

The playable code is `game.js`, which is built from the files in `src/`.
After changing anything in `src/` (including the JSON data in `src/data/`),
rebuild it:

```bash
npm install
npm run build
```

Or rebuild automatically on every save while you work:

```bash
npm run watch
```

## Files

- `index.html` - the page you open to play
- `game.js` - the built game (generated, do not edit by hand)
- `css/style.css` - menus, HUD and layout
- `src/` - game source: `core/` (input, data), `systems/` (combat, AI, grid...), `scenes/`, `ui/`
- `src/data/` - fighter stats, techniques, opponents and settings (JSON)
- `vendor/phaser.esm.min.js` - the Phaser 4.2.1 engine, bundled into `game.js`
- `build.mjs` - the build script

## Fighter artwork

The 12 individual transparent base sprites are stored in `assets/characters/roster/`, numbered left to right and top to bottom from the reference sheet. `src/assets/roster-images.js` embeds them for offline play. `src/systems/RosterSprites.js` preserves the existing fighter/form assignments, aligns the artwork to the feet, and supplies subtle motion for the single-pose artwork. The original reference sheet remains in `src/assets/fighter-roster.png`.

Attack artwork lives in `assets/characters/attacks/` with matching roster numbers. Basic shots, charging, and beam firing use these open-palm sprites. Projectile and charge-orb origins follow each attack sprite’s palm.
`assets/characters/blocks/` contains matching X-arm guard sprites. Holding block shows this artwork until released or the guard breaks.
`assets/characters/specials/` contains the two-handed special-technique sprites. Special barrages, beams, area/capture moves and rush wind-ups use these poses. The build embeds reduced 512-pixel copies using `build-sprite-assets.mjs`; source PNGs remain full resolution.
Jin powered forms use the approved alien armor sprite set and the separate subtle cyan aura. StormAura.js animates its pulse, rising flecks, and short lightning independently of all combat poses. Returning to base removes the armor and aura.

All 13 fighters and 39 forms have a front punch, rear-hand cross, and front-hand
uppercut. Melee combos cycle through these strikes with recovery between hits.
`node build-roster-melee-combos.mjs` prepares the roster's cross and uppercut
assets, selecting the latest revised cross sheet when available. Run
`node melee-combo-runtime-check.cjs` to verify all 108 rendered strikes, combo
order, and recovery, and regenerate `all-melee-combos-preview.png`.

Jin's first armored form also uses dedicated idle, charge, beam, hurt, and power-up artwork. Run `node jin-animation-audit.cjs` to verify all 36 poses across his three forms, action switching, melee order, and aura alignment.
Combat audio includes charge buildup/ready cues, guard raise/break, melee swings, technique activation, blasts, beams, impacts, parries, movement, teleporting, and transformations. Each fighter has a distinct synthesized retro defeat voice in `src/systems/CharacterVoices.js`. Sounds follow the SFX volume setting. `node audio-runtime-check.cjs` renders the voices and action cues in a browser audio context to check for silence and clipping.

The original ponytailed trainer artwork is now Sora Kuren, the Crimson Wayfarer (internal ID `sparring`). Master Goro is a separate playable elder (ID `goro`) and the training opponent. His three 12-pose sheets live in `assets/characters/goro/`; run `node build-goro-assets.mjs` to prepare them and `node goro-animation-audit.cjs` to audit the rendered poses and combat actions. Both biographies are stored on their fighter definitions, and the illustrated lore PDF includes both characters.

## Campaign enemy sprite library

The 12 enemy archetypes have 24 combat-animation frames each (288 total) in `assets/enemies/`. Open `assets/enemies/preview.html` for the offline animated viewer, or `roster-preview.png` for an overview. Per-enemy folders include a transparent source sheet, 320-pixel-cell atlas, individual PNGs and a GIF. `manifest.json` defines clip timings and action events. These assets are not yet wired into campaign AI, hitboxes or encounter spawning. See `docs/ENEMY_COMBAT.md` for behavior and counters.

## Regional non-human enemies

Each of the 11 main regions has three exclusive non-human enemy types (33 total), with 24 combat animation frames each (792 total), two creature-specific action clips and counterplay notes. Open `assets/region-enemies/preview.html` for the region-filtered viewer. Full designs and encounter context are in `docs/REGIONAL_ENEMIES.md`. The earlier human enemy library remains available for authored faction encounters. These assets and data are not yet integrated into campaign spawning or enemy AI. Rebuild with `node build-regional-enemy-assets.mjs`.

## Jin overworld movement

Jin's combat-matched base-form exploration sprites are in `assets/characters/jin/overworld/`. Open `preview.html` to walk in eight directions with WASD, arrows, or touch controls. The pack includes 56 transparent frames (standing plus six walking poses per direction), an atlas, animation manifest, individual PNGs, animated GIFs, and a contact sheet. Five views are drawn and the three right-facing views are mirrored. `src/overworld/JinOverworld.js` supplies a Phaser adapter; `JinMovement.js` handles normalized diagonals, movement-linked cadence, facing, and stopping. This is an asset library and movement test; the campaign exploration scene remains to be built. See the pack's README for integration. Rebuild with `node build-jin-overworld.mjs`; validate with `node jin-overworld-runtime-check.cjs` and `npm test`.

## Goro and Renzai overworld movement

Matching base-form packs are in `assets/characters/goro/overworld/` and `assets/characters/renzai/overworld/`. Each includes eight directions, one standing pose plus six walking frames per direction, 56 transparent PNG frames, a 96 × 128-cell atlas, manifest, GIFs, contact sheet, generation prompt and an offline interactive `preview.html`. Goro uses his current orange-vest elder design; Renzai matches the red-gi combat character (roster ID `redgi`). Five views are drawn and three right views are mirrored. Phaser adapters are `src/overworld/GoroOverworld.js` and `RenzaiOverworld.js`; both share the tested movement controller with Jin. These are movement assets ready for a future campaign scene. Rebuild with `node build-goro-renzai-overworld.mjs`; validate all 112 frames, local keyboard movement and both Phaser actors with `node goro-renzai-overworld-runtime-check.cjs`. The three packs share `build-overworld-assets.mjs` for consistent layout and foot alignment.

## Charged attack animation prototypes

Open `assets/prototypes/charged-attacks/index.html` to inspect Brakka's Faultslide, Kael's Furnace Breath, Aurelia's Dawn Column and Vaelis's Astral Relay. Each has 12 custom casting frames, animated effects, tile warnings, playback controls, slow motion and timeline scrubbing. Move the target with arrows/WASD. Kael's ground fire lasts exactly one second; Vaelis demonstrates firing from his old row after moving. These are silent visual prototypes separate from main-game combat. Prompts, transparent atlases, individual PNGs and a manifest are included. Rebuild with `node build-charge-prototypes.mjs`; validate with `npm test` and `node charge-prototypes-runtime-check.cjs --gifs`. Designs are in `docs/CHARGED_ATTACKS.md`.

## Unique charged attacks in battles

The four prototyped attacks now work in training and arcade battles for player and AI: Brakka's row rockslide (12 Ki), Kael's two-tile flamethrower and one-second burn (14 Ki), Aurelia's fixed-column sunlight strike (14 Ki), and Vaelis's two-second/two-basic-shot rune relay (10 Ki). Hold Attack and release once charged. The HUD shows the attack, cost, cooldown and remaining relay shots. Areas can be guarded or dodged but cannot be reflected; relay-fired basic projectiles remain reflectable. Released fire and runes have finite battle-clock lifetimes, warnings freeze during Focus/hitstop, channels can be interrupted, runes can be destroyed, and all effects clear on defeat/scene exit. All three forms have custom casting art calibrated to the normal combat body size and feet. Both power-up transitions have four-frame body animations. Transformed attacks add magma aftershocks/branching waves, longer/spreading flame, repeat/advancing columns, and more relay uses with final-form split-lane shots. See `assets/prototypes/charged-attacks/FORM_ANIMATIONS.md` for form costs and rebuild instructions. Logic and browser checks: `npm test` and `node charged-battles-runtime-check.cjs`. Rebuild the game with `npm run build` after source changes.

Validate form size and animations with `node charge-forms-runtime-check.cjs`: all 12 character/form combinations, both arena sides, eight power-up sequences, constant charge scale and final-form relay damage splitting.

### Full playable roster charges

All 13 characters now use their own charged mechanic in actual training and arcade battles for player and AI. Jin, Goro, Renzai, Sora, Selune, Vorr, ZETA, Draal and Orun now join the original four, with 432 additional animation frames, stronger mechanics in both transformed forms, and matched combat body sizes throughout charging. Across the full roster this covers 39 casting sets and 26 four-frame power-up transitions. In-game form notes and help describe each charge; the HUD shows its current name, Ki cost and heat/tether/disc/cover state. Details and asset rebuild commands: assets/prototypes/roster-charges/README.md. Verify with npm test, node roster-battles-runtime-check.cjs and node roster-charges-runtime-check.cjs, then npm run build. Reload local index.html to play the rebuilt browser game.
