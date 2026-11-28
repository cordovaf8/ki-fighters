# Remaining roster: live charged attacks

All nine kits below run in actual training and arcade battles for players and AI. Together with Brakka, Kael, Aurelia and Vaelis, all 13 playable characters now have unique charges, three form-specific casting sets, and two animated power-up transitions. Hold Attack for 800 ms and release. Costs shown are before a disc catch or successful tether refund.

| Fighter | Base charge | Second form | Final form | Ki costs |
|---|---|---|---|---|
| Jin Arashi | Thunderfall | Storm Echo | Tempest Judgment | 12 / 16 / 22 |
| Master Goro | Turning Palm | Crimson Redirection | Golden Reversal | 12 / 16 / 22 |
| Renzai | Scarlet Pursuit | Crimson Pursuit | Scarlet Dragon Rush | 14 / 18 / 24 |
| Sora Kuren | Crosswind Return | Crimson Crosswind | Dawn Cyclone | 12 / 16 / 22 |
| Selune | Hollow Moon | Lunar Reprise | Eclipse Crown | 14 / 18 / 24 |
| Vorr | Predator Tether | Apex Harpoon | Devourer Tether | 14 / 18 / 24 |
| ZETA-7 | Siege Pattern | Overclock Barrage | Omega Siege | 14 / 18 / 24 |
| Draal | Event Horizon | Unbound Singularity | Calamity Horizon | 16 / 21 / 28 |
| Orun | Briar Bulwark | Emerald Bastion | Guardian Grove | 10 / 14 / 20 |

- Jin: fixed-tile lightning, then rear-tile echoes and a three-strike final pattern. Repeat contacts share a 65/35 or 50/25/25 damage budget.
- Goro: two-column palm fan, one legal shove and finite projectile redirections. Higher forms refund Ki on interception; the final form adds a second gust. Nonreflectable weapons pass through.
- Renzai: one legal forward step, then 40/25/35% opener/elbow/finisher. Only an unblocked opener confirms the sequence; misses, blocks and interruption stop it. Final finisher reaches an adjacent row.
- Sora: outbound disc, 350 ms warning on a return row selected at turnaround, then catch. Move while the disc travels. Higher forms improve movement and speed; catches refund 3/4/6 Ki. Reflection cancels steering and refund. One hit across both legs.
- Selune: four-tile moon ring around an always-safe center. Higher forms add a repeat ring or diagonal outer ring. One damaging contact per cast.
- Vorr: reflectable harpoon, then a 600 ms breakable tether. Change row or hit the caster to escape. Pulls respect territory. Higher forms refund Ki/reduce cooldown; final pull creates a separately warned landing pulse. Reflected tethers belong to the current projectile owner.
- ZETA: staggered L-pattern mortars, then repeat/four-tile patterns. Basics add 6 heat; charges add 40/48/60. Stop attacking to cool at 18 heat/second. Overheat blocks firing for 900 ms without disabling movement or guard.
- Draal: gravity pulls adjacent enemies one legal step toward a locked well, followed by a separate collapse warning. Higher forms add a repeat or cross-shaped collapse; corners remain safe.
- Orun: cover grows on the next open allied tile. Absorbs 1/2/3 normal shots, with 0/1/2 normal-blast reflections. Heavy shots break through at half strength; beams destroy cover. Standard Vanish consumes it for a legal vine escape with normal cost/cooldown/invulnerability.

## Art and integration

The built-in ImageGen tool generated nine 8-column by 6-row transparent source sheets from all 27 existing costume references. Each form supplies 16 unique frames: 0–3 windup, 4–7 action, 8–11 recovery/catch, 12–15 power-up. That adds 432 frames, 27 casting sets and 18 transformation sequences. Motion timing is character-specific in RosterChargeVisuals.js; some recovery poses are shared between charge release and catch/pull sequences.

Each form uses a single fixed art scale. Measured idle silhouette height maps to the ordinary combat sprite's measured body height, including that form's intentional spriteScale. Poses retain their own anatomy and stance; raised hands never cause per-frame scaling. Both sides use the same feet anchor and mirror the same art. Native Phaser graphics supply lightning, gusts, dragon trails, rings, shells, gravity, tethers and vines; the animation sheets contain the actor.

Source sheets, generation-prompt.txt, designs.json, sources.json and manifest.json are kept here. Atlas PNGs, individual frame PNGs and contact sheets are under each character/form directory. The repairs folder contains rejected experimental edge repairs and is not loaded or used by the builder. Minor source-edge cropping is tracked in manifest.json rather than silently distorted by per-frame resizing.

Rebuild assets: node build-roster-charge-assets.mjs. Rebuild the playable local index.html bundle: npm run build. No server or asset fetch is required. Generated lossless WebP atlases and metrics are embedded in src/assets/roster-charge-images.js and roster-charge-metrics.js.

Checks: npm test; node roster-charges-runtime-check.cjs (27 size/feet checks on both sides and 18 power-up sequences); node roster-battles-runtime-check.cjs (actual keyboard charges, 54 form/side casts, AI selection, disc catches, tether pulls and cleanup). Playwright resolves from the bundled runtime via NODE_PATH where necessary. Browser screenshots are saved under output/roster-charges and output/roster-battles.

Broader character passives, unique basic movement and complete attack kits from the combat design plan are separate work; this implementation covers unique charges, their form upgrades and the matching actor/effect animations.
