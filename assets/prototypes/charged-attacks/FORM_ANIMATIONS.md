# Charge and transformation animations

The four live demo fighters now have charge sequences in all three forms and power-up sequences for both transformations. There are 48 original base casting frames plus 128 new transformed frames: 12 cast poses and 4 power-up poses in each of eight form atlases.

Images were generated with the built-in imagegen tool, using the current form-1/form-2 idle artwork as identity references and the original base charge sheet as a pose/style reference. Originals are preserved in each character's `forms/` folder. Vaelis uses the repaired `source-sheet-v2.png` with complete bottom-row boots. Kael's final form uses `source-form-2.png` because the first combined sheet omitted one row. Packing detects actual transparent row gutters rather than assuming the image generator honored exact row spacing.

Rebuild in order:

```
node build-charge-prototypes.mjs
node build-charge-form-assets.mjs
npm run build
```

`form-manifest.json` lists the eight form atlases. Cells are 256 × 256, in a 4 × 4 grid. Frames 0–3 wind up, 4–7 perform the action, 8–11 recover, and 12–15 animate the power-up. Each form has a contact sheet and 16 individual PNGs. The main game embeds exact-size lossless copies through `src/assets/charge-form-images.js`.

## Consistent body scale

The previous hardcoded 0.8 charge scale made the figures grow. The renderer now measures each charge atlas's neutral idle silhouette, matches it to the normal combat texture's idle height at that form's regular scale, and uses that ONE scale for every frame. A raised hand can extend above the head and a crouch can lower it; neither changes the body's scale. Feet match the combat sprite's sole and hover position. Metrics are generated in `src/assets/charge-body-metrics.js`. Browser checks measure actual texture pixels on both sides of the arena.

## Form mechanics

| Fighter | Base | First transformation | Final transformation |
| --- | --- | --- | --- |
| Brakka | Faultslide, 12 Ki | Magma Faultslide, 16 Ki: delayed final-tile magma eruption | Titan Faultline, 22 Ki: second row erupts 350 ms behind the first |
| Kael | Furnace Breath, 14 Ki: two forward tiles | Blazing Furnace, 18 Ki: three forward tiles | Sovereign Inferno, 24 Ki: three forward tiles plus adjacent rows at the far tip |
| Aurelia | Dawn Column, 14 Ki | Radiant Judgment, 18 Ki: second flash of the same column after 500 ms | Solar Procession, 24 Ki: second flash advances one legal enemy column toward her after 500 ms |
| Vaelis | Astral Relay, 10 Ki: two uses / two seconds | Resonant Relay, 14 Ki: three uses / 2.5 seconds | Archmage Convergence, 20 Ki: four uses / three seconds; one basic input splits 60/40 between rune and caster lanes when they differ |

Rock and sunlight secondary events improve timing/coverage and share the cast's one-contact damage limit. All extra target tiles are warned. Kael's ground fire remains exactly one second after the channel ends, in all forms. Vaelis's split rays preserve one basic attack's total damage budget; they remain individually reflectable and consume one relay use together. State is snapshotted when the charge is released, so old fields do not silently upgrade when a fighter transforms.

## Prompt set

Common generation prompt: "Technical transparent pixel-art animation sprite sheet of two transformed versions of the same fighter. Reference 1 is exact form-1 identity/costume; reference 2 is exact form-2 identity/costume; reference 3 is base-form pose sequence/style only. Four columns by eight rows, 32 full-body sprites, top four rows form 1, bottom four rows form 2. Same body proportions and stable feet throughout each form; no stretching torso or legs when raising hands. Neutral idle is first and last casting frame. Wide transparent gutters; no text, labels, grid, background, aura, particles, floor, shadows, runes or flames. Crisp outlined anime RPG pixel art. Genuine alpha transparency."

Per-form pose sequence:

- Brakka: idle, bend knees drawing fists back, deep crouch lifting arms, fists overhead; swing down, fists contact ground, hold slam, low recoil; lift hands, rise on one knee, return guard, idle; power-up crouch, stand with elbows raised, arms-spread roar, transformed guard. Enraged retains red arm cracks/torn tank; Canyon Titan retains magma-cracked rock plates and olive trousers.
- Kael: idle, brace, inhale hands near mouth, coil; four open-mouth braced exhale/recoil poses with moving scarf; stop exhale, lower hands, guard, idle; fists-at-waist crouch, lift chest and hair, open-arm shout, guard. Flame Awakened retains fiery arm markings/black top; Inferno Sovereign retains long orange-gold hair and ornate red/gold armor.
- Aurelia: idle, open hand, raise arm to shoulder, overhead palm; hold overhead, sweep down, commanding palm while other hand braces wrist, hold; withdraw, relax shoulders, guard, idle; hands together, open hands at shoulders, controlled arms-spread release, guard. Radiant Valor retains golden ponytail/silver-gold armor; Solar Empress retains ivory-gold hair, crown and ornate white/gold armor.
- Vaelis: idle, extend fingers, first stroke, circular gesture; press palm toward panel, settle rune, point remotely, snap forward; recoil, gather hands, guard, idle; cupped hands/head lowered, lift hands, outward release with coat flaring, guard. Arcane Resonance retains ice-blue hair and runic white coat; Astral Archmage retains long silver-blue hair, crest, chest gem and ornate coat.

Kael's correction prompt requests exactly sixteen Inferno Sovereign sprites in four columns/four rows, preserving the recovery row explicitly. Vaelis's repair prompt extends the transparent bottom margin and restores complete boots/coat tips while preserving the 32 poses, designs, positions and proportions.

Verify with `npm test`, `node charged-battles-runtime-check.cjs`, and `node charge-forms-runtime-check.cjs` (Playwright required). The latter records 12 charge screenshots and eight power-up screenshots under `output/charge-forms/` and checks body scale, foot positions, mirrored form textures, constant scale, all four power-up frames and final-state restoration.
