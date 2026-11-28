# Enemy sprite and animation library

Open [preview.html](preview.html) directly from disk to view all 12 enemies.
Use its global or per-enemy selector to inspect idle, movement, either attack,
hurt, stagger and defeat. Pause, speed and facing controls are available.

Each enemy folder contains a transparent source sheet, a 1920x1280 atlas of 24
320x320 cells, separate frame PNGs, and an animated GIF preview. `manifest.json`
records frame names/rectangles, clip timings and action-phase events in milliseconds.
`manifest.js` exposes the same data to the offline HTML viewer without fetching.

## Frame layout

| Row | Six frames |
| --- | --- |
| 1 | idle 0-1; movement 0-3 |
| 2 | action A: windup 0-1; active 0-1; recovery 0-1 |
| 3 | action B: windup 0-1; active 0-1; recovery 0-1 |
| 4 | hurt; heavy hurt; stagger 0-1; defeat 0-1 |

The source artwork uses a right-facing three-quarter battle view. These are combat
sprites, not a four-direction overworld walking set. Mirroring provides a preview
of left-facing artwork; inspect asymmetric weapons before using mirrored sprites
as final directional art.

## Integration scope

This delivery creates sprite assets and playable animation previews. Campaign
encounters, enemy AI, collision shapes, projectiles, traps and damage events are
not connected to the main game yet. Action events are timing metadata, not damage
logic. No enemy card deck is used.

These are limited-frame keyframe animations for prototype integration and review.
Additional in-between frames, secondary clips and overworld directions can be added
during gameplay tuning. The preview's repeated showcase is not an enemy AI policy.
Non-looping defeat clips hold their last frame in game; the viewer repeats them
only for inspection.

## Rebuild

Run `node build-enemy-animation-assets.mjs` from the project root to recreate the
atlases, frames and manifests from workspace-local source sheets. The builder uses
a common cell scale and adaptive cut boundaries for long weapons. It logs source
boundary contacts for visual inspection; soft source alpha means these do not
automatically indicate clipped anatomy.

Run `build-previews.py` with Python/Pillow to recreate GIFs and the roster image.
The HTML viewer requires no server or install.

Full behavior: [Enemy combat specification](../../docs/ENEMY_COMBAT.md).
