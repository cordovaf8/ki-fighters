# Jin Arashi — overworld sprite pack

Generated with the built-in imagegen tool using `assets/characters/melee/jin-base.png` as the costume and identity reference. The full prompt is in `generation-prompt.txt`; the untouched output is `source-sheet.png`. Atlas packing, transparency cleanup, fixed sizing and GIF export are reproducible with `node build-jin-overworld.mjs` (requires the normal project npm dependencies).

## Included movement

- Eight screen-space directions: south, southwest, west, northwest, north, northeast, east, southeast.
- One relaxed standing pose and six walking poses per direction: 56 transparent frames, 16 animation clips.
- Five original drawn views; northeast, east and southeast are horizontal mirrors of the corresponding left views. The outfit has no side-specific accessories.
- The sheet contains the base form only. Standing is a still pose; it does not claim a separate drawn breathing cycle. Running, jumping, interaction and transformations are outside this movement pack.

Open `preview.html` directly from disk to try WASD, arrow keys and the touch direction pad. The preview uses the same movement controller as the Phaser adapter. Frame cadence follows distance traveled; diagonal speed is normalized. Release input to immediately return to the standing pose facing the last direction. Keyboard focus loss clears movement.

## Asset format

`jin-overworld-atlas.png`: 672 × 1024 px, seven 96 × 128 cells per row, eight rows. Column 0 is idle; columns 1–6 are walk poses. Row order is the direction list above. Foot origin is `(48,120)` in each cell, or normalized origin `(0.5,0.9375)`. No shadow is baked into the art. Render a separate ellipse underneath if desired.

`manifest.json` describes every frame and clip. `frames/` contains all individual PNGs. `walk-*.gif` and `movement-preview.gif` are inspection previews; use the PNGs in game. `contact-sheet.png` shows every pose.

Walk timing defaults to 83 ms/frame (about 12 fps); the supplied controller uses one six-frame cycle per 48 world pixels at default speed 96 px/s. Adjust `speed` and display scale for the map's tile scale. Facing names are screen directions, not logical tile-grid coordinates; project map coordinates into screen coordinates before choosing the animation.

## Phaser integration

The existing game currently has menu and battle scenes; the campaign overworld is not implemented. These assets do not add a campaign scene to the main menu.

```js
import { preloadJinOverworld, JinOverworld } from './overworld/JinOverworld.js';

// In your exploration scene:
preload() { preloadJinOverworld(this); }
create() { this.jin = new JinOverworld(this, 480, 310, {scale:1.5}); }
update(time, delta) {
  // Screen-space axes; e.g. right-left and down-up from keyboard/gamepad.
  this.jin.update(inputX, inputY, delta, mapScreenBounds);
}
```

The adapter anchors at the feet and sorts by ground Y. `registerJinOverworldAnimations(scene)` is also supplied for scenes that drive Phaser animation clips directly instead of using `JinOverworld.update`. Do not run both frame drivers simultaneously. The normal sprite build preserves this atlas's cell dimensions and encodes it losslessly.

Validation: `npm test` covers facing, diagonal speed, cadence, standing and bounds; `node jin-overworld-runtime-check.cjs` checks artwork cells, local preview input and actual Phaser texture loading (Playwright required).
