# Idle-matched charge and transformation art

The active battle charge pack replaces the small prototype drawings with redraws referenced directly to each playable character's actual idle artwork. It covers 13 characters, three forms each, and 16 frames per form: 624 frames across 39 sets.

Frames 0–3 prepare and hold the charge; frames 4–11 release and recover; frames 12–15 animate power-up transitions. Existing move mechanics, frame selection and timing stay in ChargedAttackVisuals and RosterChargeVisuals. The fully charged outline/orb remains active.

Each set uses 320 × 320 texture cells, matching the normal fighter texture canvas, with its feet at (160,300). The new drawings have more native detail than the original crowded prototype sheets. A single scale per form calibrates the whole animation to its idle silhouette; lifting hands or crouching never triggers frame-by-frame resizing. Frames 0, 11 and 15 use the exact original idle artwork, giving neutral entry and recovery the original character's anatomy and face. Other poses retain the custom move animations.

Each folder contains the transparent generated source, exact prompt and source path, 16 packed PNG frames, PNG/lossless WebP atlas, contact sheet and measured manifest. Source silhouettes are extracted as connected bodies instead of blindly cropping a grid through hair, tails or hands. The original prototype sources remain untouched in assets/prototypes/.

Generation used the built-in ImageGen tool, with the idle PNG as the identity/style reference and the old animation atlas as the motion reference. There was no API/CLI fallback. Packing uses Sharp. src/assets/charge-fidelity.js embeds the atlases losslessly so local Chrome WebGL does not reject file-origin textures; they bypass portrait downsampling.

Rebuild with `node build-charge-fidelity-assets.mjs`, then `npm run build`. `--key=jin` repacks a single set. Generation prompts are prepared by build-charge-fidelity-prompts.mjs; that script does not generate artwork. Do not replace the saved source sheets when only rebuilding metadata.

Validate with `npm test`, `node charge-fidelity-runtime-check.cjs --all`, and `node charge-ready-runtime-check.cjs`. Browser checks need Playwright/Chrome and NODE_PATH pointing to the bundled runtime dependencies where applicable. The fidelity audit checks all 624 frames for clipping and foot alignment, all 78 character/form/side combinations for idle size, constant scale across charging and transformations, and correct enemy mirroring. It exports actual game-texture comparison sheets and audit.json in output/charge-fidelity/.
