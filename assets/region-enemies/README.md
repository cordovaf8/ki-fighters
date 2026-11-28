# Regional non-human animation library

Three creatures per main region, 11 regions, 33 original non-human enemy designs.
Open [preview.html](preview.html) directly in a browser and choose a region. The
viewer can play movement, attacks, reactions and defeat, pause, change speed and
mirror facing. No server or main-game installation is required for this viewer.

Every enemy has its own transparent 24-frame source sheet, 320x320-cell atlas,
individual frame PNGs and animated GIF. Metadata describes region, role, moves,
counterplay, clip timing and action phase events. `regions.json` contains encounter
weights and ecological/story context, not an already-running spawn system.

Layout: row 1 idle x2 and move x4; row 2 action A windup/active/recovery x2 each;
row 3 action B with the same phases; row 4 light/heavy hurt, stagger x2, defeat x2.

These are first-pass combat keyframe animations. Additional in-between frames and
four-direction overworld art can be authored after testing. Campaign AI, hitboxes,
enemy projectiles, traps and encounter spawning are not connected to the game yet.
The creatures use no player technique-card decks. Wildlife can retreat or be
stunned; constructs can be disabled. Town safe zones exclude hostile encounters.

Rebuild from the project root with `node build-regional-enemy-assets.mjs`, then
run `assets/enemies/build-previews.py assets/region-enemies` with Python/Pillow.
Source artwork stays inside the project and is not dependent on generated-image
cache paths. The earlier human/faction enemy library remains in `assets/enemies`.

Full regional moves and counters: [Regional bestiary](../../docs/REGIONAL_ENEMIES.md).
