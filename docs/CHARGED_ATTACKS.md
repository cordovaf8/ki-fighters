# Unique charged attacks

Implemented November 24, 2026: all 13 playable fighters now have a unique charged action in training and arcade battles, for player and AI. All 39 character/form combinations have casting art calibrated to normal combat body size. All 26 power-up transitions have four-frame sequences. Hold Attack for 800 ms, then release; early release retains the basic attack. These actions replace the old charged-shot proposals; broader movement, passive and full-kit ideas in CHARACTER_COMBAT_PLAN.md remain separate work.

The nine newly completed kits, form names, exact costs and rebuild instructions are recorded in [Roster charge assets](../assets/prototypes/roster-charges/README.md). The original four form upgrades are recorded in [Form animations and upgrades](../assets/prototypes/charged-attacks/FORM_ANIMATIONS.md). Runtime profiles in src/systems/ChargedAttackForms.js are authoritative for tuning.

## Shared control and combat rules

Hold Attack to build charge and release to use the selected character's action. A full charge produces the mechanic below. Releasing early retains the ordinary basic attack. The charge-ready pose and sound identify the action before release. No technique card or new button is required.

All timings use the battle clock. Charge buildup is 800 ms, separate from post-release warnings and recovery. Costs and damage remain subject to playtesting; repeated contacts share one charged-damage budget. Each charge has a total damage budget, guard damage, and recovery appropriate to its coverage and utility. Setup actions trade immediate damage for a temporary advantage.

Movement, collision, guard and reflection use explicit attack classes:

- Traveling physical/energy projectiles can be parried and change ownership. Attached status effects belong to the eventual hit's owner. A multi-part projectile has one total damage budget and cannot be reflected repeatedly to duplicate hazards.
- Ground eruptions, strikes from above, radial pulses and columns are warned area attacks. They cannot be reflected. Guard mitigates their direct damage and costs stamina; leaving the affected tiles avoids them.
- Tethers never disable movement. Forced movement respects the defender's own legal territory and stops at occupied, broken or invalid tiles. No extra wall damage, repeated stagger or guaranteed follow-up results from a failed pull/push.
- A placed object is destructible when specified, has a visible lifespan, and cannot block the opponent's only escape. Actors may not place objects on occupied or invalid tiles. Replacement removes the old instance instead of stacking it.
- Ground fire damages through an explicit interval timer, not on every physics frame or tile entry. It causes no repeated hitstun; stepping back and forth cannot bypass its per-target cooldown or multiply its damage budget.
- All attacks show exact threatened tiles and timing. Lock the target at release unless a later aiming event is explicitly announced. No silent tracking. Area attacks allow at least a 350 ms visible warning before the first damaging event.
- Pause, Focus selection and hitstop freeze countdowns. Scene exit removes actions and loops. On interruption, remove unreleased events; any already-created field completes only its defined remaining duration. Do not refresh its lifetime on interruption.

The shared 6-column, 3-row board remains. A row attack pressures lateral lane changes; a column attack pressures forward/back movement. Short-range attacks reward approach. Setup attacks reward changing the origin or timing of the next exchange.

## Jin Arashi — Thunderfall

**Mechanic:** two lightning strikes punish staying on one tile.

At release, lock the opponent's current tile and draw a forked electrical warning there. Lightning strikes after 350 ms, then a visibly announced echo strikes the same tile 450 ms later. It does not follow the opponent after release. The initial strike takes roughly two thirds of the attack's damage budget, the echo the rest; getting hit twice must not exceed the full budget or produce a stun loop.

**Response:** leave the marked tile, then avoid returning before the echo. Jin can use ordinary attacks to influence which route the opponent takes. **Class:** area strike; guardable, not reflectable. **Limit:** one pending Thunderfall sequence; unavailable target means cancel without spending the action's cost.

**Animation and effects:** gather lightning between the hands, drive one palm downward, show a jagged vertical bolt and separate fading echo sparks. Use a sharp crack followed by a distinct quieter second impact. The first strike uses 65% of the damage budget and the echo 35%. The first hit does not stagger.

**Forms:** Storm Echo adds a legal rear tile to the echo (16 Ki). Tempest Judgment delivers three strikes at 50/25/25% of one budget, including an adjacent-row echo (22 Ki).

## Master Goro — Turning Palm

**Mechanic:** repel an approaching fighter and turn aside one incoming projectile.

Goro releases a short, widening palm gust covering the next two columns: the nearest cell directly ahead and the far cell plus its orthogonal row neighbors. Clip all coverage to valid tiles. The gust opens after a 350 ms fan-shaped warning. It can push a struck opponent backward one legal tile and redirect the first reflectable projectile it intersects. That projectile reverses toward its former owner using normal reflection limits; the gust cannot redirect the rest of a volley or reflect beams/ground attacks.

**Response:** leave the fan, bait it with a weak projectile, attack with a delayed second shot, or punish Goro's release recovery. At long range it creates defensive space rather than threatening the whole arena. **Class:** short area pulse plus one projectile interception. The palm pulse is guardable, not reflectable. **Limit:** one interception and one push per cast. A blocked palm does not push.

**Animation and effects:** root the rear foot, turn the waist and extend an open palm; visible expanding air rings bend the intercepted shot. A deep palm thump and brief bell distinguish contact. The intercepted projectile retains its actual board position.

**Forms:** Crimson Redirection refunds 3 Ki on an interception (16 Ki). Golden Reversal adds a second gust and allows at most two interceptions total (22 Ki). One push per cast.

## Renzai — Scarlet Pursuit

**Mechanic:** commit to an approach, then earn the follow-through by landing the opener.

Renzai takes one legal forward step and delivers a shoulder-led dragon strike up to two tiles ahead of his landing tile in the same row. The destination and strike line are shown before movement; one combined warning lasts at least 350 ms. His feet cannot cross the arena boundary, phase through an actor or enter an illegal panel. If the step is blocked, he strikes from his current tile at that range. Only a clean opening hit triggers the follow-up elbow and dragon-palm finish. A block or miss ends the sequence with vulnerable recovery.

**Response:** sidestep the announced row, block the opener or punish the landing. **Class:** contact sequence, guardable; projectile parry does not reflect it. **Limit:** at most three contacts within one damage budget. The three contacts share one damage budget, split 40/25/35%; only the finisher staggers. Interruption cancels remaining contacts.

**Animation and effects:** low coil, driving step, shoulder contact, elbow rotation and finishing palm; a short dragon silhouette travels with the body. Each successful contact has a distinct body impact, with one strong finisher sound. No long beam or free teleport beside the opponent.

**Forms:** Crimson Pursuit shortens recovery (18 Ki). Scarlet Dragon Rush adds one adjacent row to the confirmed finisher (24 Ki). A blocked or missed opener still stops both follow-ups.

## Sora Kuren — Crosswind Return

**Mechanic:** steer a returning attack by changing lanes while it travels.

Throw one large disc along Sora's release row. At the far edge, it announces its return lane using Sora's then-current row, locks that choice, waits 350 ms, and returns along that lane. If Sora has not moved, it returns along the original row. A bright curved route and turnaround sound show the change. The transition between outbound and return lanes is harmless and does not secretly sweep the whole board.

**Response:** respect the outbound row, watch Sora's reposition and move after the return warning. Pressure her while the disc is away. **Class:** reflectable projectile. Reflection cancels steering, return and original-owner refund; it becomes a single ordinary reflected shot. **Limit:** one charged disc, at most one hit per target per cast across both legs. Catching an unreflected disc gives the existing partial Ki refund.

**Animation and effects:** a full-body discus throw, a wind ribbon visibly bending at the turnaround, then an open-hand catch. Distinguish departure, turn and catch sounds.

**Forms:** Crimson Crosswind and Dawn Cyclone improve travel speed and movement cadence while the disc is away; catch refunds rise from 3 to 4 and 6 Ki (costs 12/16/22 Ki). Every form retains the 350 ms return-lane warning.

## Brakka — Faultslide

**Mechanic:** a ground wave advances tile by tile down a row.

Brakka slams both hands into the ground. After a 350 ms cracked-ground warning, rock slabs erupt in sequence along the row in front of him, progressing toward the far edge at roughly 140 ms per tile. Only the currently erupting tile deals damage; trailing rubble is visual and disappears. The front is clearly visible, giving the opponent a moving threat to dodge around. It does not permanently break panels or strike every tile simultaneously.

**Response:** change rows, evade across the front with correct timing, or block and absorb the stamina cost. Punish the long slam recovery. **Class:** ground area sequence; not a reflectable projectile. **Limit:** one damaging contact per target per cast; wave continuation cannot repeatedly hit a pushed or stunned fighter. No extra rubble objects to block exits.

**Animation and effects:** deep crouch, two-hand slam, sequential rock lifts with visible falling faces, dust and a low rumble that travels with the active front. Raise the rocks from panels rather than launching a rock-colored energy ball. Resolve protects only its defined portion of startup, never recovery.

**Forms:** Enraged adds a delayed magma eruption on the last tile (16 Ki). Canyon Titan adds a second-row wave 350 ms behind the first (22 Ki). Extra warnings are visible and the whole cast still deals at most one hit per target.

## Selune — Hollow Moon

**Mechanic:** the center is safe while the surrounding tiles are threatened.

Lock the opponent's tile at release and display a clear hollow moon centered there. After 650 ms, its four orthogonally adjacent tiles pulse; the center and diagonals remain safe. Off-board tiles are simply omitted. The center carries a safe-eye symbol and a visible countdown, never the hostile tile fill used for the ring. Selune can pressure the eye with a separate basic attack, but the charge itself never damages the eye.

**Response:** deliberately stay in the safe eye, move beyond the ring or choose a safe diagonal route. This makes the instinctive single-tile dodge risky. **Class:** area pulse; guardable, not reflectable. **Limit:** one ring, one contact per target; rings replace the earlier Moon Mark explosion mechanic rather than adding a second trap system.

**Animation and effects:** draw a crescent above the hands, open it into an orbit with an empty middle, then contract its edge into a soft sharp pulse. Distinguish the safe center using shape and negative space.

**Forms:** Lunar Reprise repeats the ring after 450 ms (18 Ki). Eclipse Crown adds the diagonal outer ring after 600 ms (24 Ki). The center remains safe.

## Vorr — Predator Tether

**Mechanic:** a landed harpoon threatens a delayed pull that can be escaped.

Launch one barbed plasma projectile. A clean hit creates a visible tether for 600 ms. It then pulls the opponent one legal tile toward Vorr, within the defender's own territory. A successful row change, parry before contact, or damage sufficient to interrupt Vorr breaks it. A block prevents tether attachment. After the pull, the defender gets at least one normal movement opportunity before Vorr can land a follow-up; tune pull recovery and protection accordingly.

**Response:** dodge/parry the harpoon, change rows to snap the tether, or hit Vorr during the tether period. **Class:** reflectable projectile followed by a breakable status. Reflection transfers the attachment's owner; no tether attaches to the original shooter merely because the projectile was reflected. **Limit:** one tether; no rooting, wall bonus, cross-boundary pull or recursive attachment.

**Animation and effects:** claw thrust, hooked plasma head, a tension line and a physical arm-and-shoulder pull. The strained alien buzz cuts off audibly on a successful escape. A clean hit also activates the existing short Prey pursuit window.

**Forms:** Apex Harpoon refunds 2 Ki and reduces cooldown by 300 ms on a successful pull (18 Ki). Devourer Tether splits damage 60/40 between harpoon and a 350 ms warned landing pulse (24 Ki).

## ZETA-7 — Siege Pattern

**Mechanic:** a staggered mortar pattern attacks selected tiles from above.

At release, stamp a three-tile L-shaped targeting pattern around the opponent's locked tile. The other cells are the next cell toward the enemy's rear edge and a neighboring row cell at that rear column; if rear space is unavailable, orient forward instead. Prefer the adjacent row toward board center. Off-board cells are omitted. Show all targets and numbered impact order at once. Mortars fall at 500, 850 and 1200 ms after release. Each cell flashes shortly before its own impact. Normal front-to-back projectile blockers do not intercept the descending rounds; guard still mitigates damage.

**Response:** leave the pattern or step into an already-spent tile. Interrupt ZETA's launch startup before release; completed launches continue their displayed sequence. **Class:** overhead area impacts, not reflectable. **Limit:** three impacts with a shared maximum damage budget and global per-target hit spacing; no stun chain. Adds substantial Heat and cannot fire during ranged lockout.

**Animation and effects:** deploy shoulder launchers, brace against separate launch kicks, draw downward shell trails and timed metal-cased detonations. The three warning chirps communicate order without becoming background music.

**Forms:** Overclock Barrage repeats the first marked tile (18 Ki, 48 heat). Omega Siege marks four tiles (24 Ki, 60 heat). One damaging contact per cast.

## Draal — Event Horizon

**Mechanic:** a gravity field pulls toward its center before collapsing there.

Place one dark well at a locked enemy tile. After a 600 ms warning, a single gravity pulse pulls an opponent on one of its orthogonally adjacent tiles one legal step toward the center, if that destination is free. An opponent already in the center is not moved. Then, after a separate 350 ms collapse warning, only the center takes damage. The pull deals no damage or stagger and cannot guarantee the collapse: movement is available immediately afterward. Outer tiles become safe after the pull.

**Response:** leave the affected area before the pull or move out of the center before collapse. **Class:** field, forced movement and one area impact; not reflectable. **Limit:** one well, one pull pulse, one collapse. It replaces Draal's earlier passive slowing well; do not combine slow, rooting, repeated pulls and collapse on one cast.

**Animation and effects:** slowly close one hand, pull loose debris inward, bend the well boundary, then crush it into a compact dark impact with a bright readable rim. Pressure rises before the pulse and stops on collapse.

**Forms:** Unbound Singularity adds a second marked-tile collapse (21 Ki). Calamity Horizon collapses a cross, with 600 ms to escape after the pull (28 Ki); diagonal corners remain safe.

## Kael Ignis — Furnace Breath

**Mechanic:** a short-range channeled flamethrower leaves temporary ground fire.

Kael braces and projects flame through the next two tiles in front of him in the same row. After a 350 ms warning, the stream lasts 600 ms. He cannot move, turn, guard or start another attack while channeling, but can be interrupted. The reached tiles burn for exactly one battle-clock second after the stream ends, or one second after interruption ends it. Only tiles actually reached by the stream ignite; no flames jump to other rows. Invalid/off-board tiles are omitted.

**Response:** move to another row, fight outside its two-tile range or interrupt Kael. **Class:** sustained area stream plus ground fire; not reflectable. Direct flame is guardable. Ground fire still deals reduced chip through guard and is best escaped. **Limit:** a single field covering at most two tiles; burn ticks every 250 ms with no hitstun. Stream plus burn share an explicit per-cast damage cap. Touching or re-entering the same fire cannot add an extra immediate tick. A new cast replaces the old field.

**Animation and effects:** inhale/coil, flame release, sustained braced recoil, then coughs of residual heat. Animate directional flame tongues and distinct low ground flames. Use a sustained roar that stops on interruption, with quieter crackle for the remaining one-second trap.

**Forms:** Flame Awakened extends the stream to three forward tiles (18 Ki). Inferno Sovereign spreads the far tip into adjacent rows (24 Ki), with those panels included in the warning. Ground fire still lasts exactly one second after the stream ends, and all tiles share the same finite damage budget.

## Orun — Briar Bulwark

**Mechanic:** grow temporary projectile cover and choose whether to preserve or consume it.

Grow one visible destructible briar anchor on an unoccupied valid allied tile immediately ahead; if none exists, do not spend the charged action. The anchor lasts two seconds, allows actor movement through its tile and absorbs one ordinary hostile projectile before withering. A charged heavy projectile destroys it and continues with reduced damage; a beam destroys it immediately and continues. It never grants blanket beam immunity. Its reach is strictly its own tile and row.

**Response:** destroy the cover with a basic shot and follow it, attack another row, use an area attack or pressure during planting recovery. **Class:** allied defensive object, not a traveling attack. **Limit:** one anchor. It replaces the earlier generic planted anchor and is consumed if Orun uses his existing vine-pull evade. No second attack object or automatic destruction burst is added.

**Animation and effects:** one hand plants, roots knot into an upright lattice, then the plant visibly catches a shot and splinters. Use fibrous tension, bark flex and a sharp wooden break. The defense is visible world geometry with a health/remaining-use cue.

**Forms:** Emerald Bastion absorbs two shots and reflects one normal blast over 2.5 seconds (14 Ki). Guardian Grove absorbs three and reflects two over three seconds (20 Ki). Every form can be consumed by Vanish for a vine escape.

## Aurelia Sol — Dawn Column

**Mechanic:** threaten all rows of one column, forcing a change in depth.

Lock the opponent's current column and illuminate all three cells in that column. After a 550 ms warning, a vertical curtain of sunlight flashes across those cells for 250 ms. The impact has high guard pressure, with normal damage on an unguarded hit. It does not sweep to another column or track movement. Guard pressure cannot break full stamina automatically; Radiance provides a bounded increase.

**Response:** move forward or backward into another legal column; moving only up or down will not escape. A full guard remains a costly fallback when a column change is unavailable. **Class:** column area impact, not reflectable. **Limit:** one contact per target per cast, not a tick for each frame of the light curtain. If damaged terrain leaves no legal column change, retain the guard fallback and disallow unavoidable lethal coverage through combined effects.

**Animation and effects:** raise a luminous palm, draw aligned vertical brackets over the target column, then bring a clean sheet of light down with radial spokes at panel contact. Use a brief rising resonance and one strong impact rather than a sustained beam buzz.

**Forms:** Radiant Valor flashes the same column a second time after 500 ms (18 Ki). Solar Empress advances the second flash one legal enemy column toward Aurelia (24 Ki). Both events are warned and share one damaging contact per cast.

## Vaelis — Astral Relay

**Mechanic:** leave a spell origin behind, then attack from another position.

At release, leave one destructible rune at Vaelis's current valid tile for two seconds. He may then change rows. His next two basic attacks originate from that rune's row and position instead of his hands; each press still fires exactly one ordinary basic projectile at the normal cost and cooldown. A visible conduit connects Vaelis's casting motion to the rune, with an origin flash before release. This allows him to occupy one lane while threatening another, without duplicating shots. Creating the relay itself deals no immediate damage.

**Response:** destroy the rune, cover its firing row, pressure the initial placement or wait out the short window. **Class:** allied offensive object; the rune is not reflectable, its emitted basic shots are. **Limit:** one rune, two redirected basic shots or two seconds, whichever ends first. Using the existing rune-swap evade consumes it. Invalidated tiles destroy it. No separate second-charge casting mode from the earlier plan remains.

**Animation and effects:** precise hand drawing, a legible anchored symbol, a traveling energy thread and a star opening at the remote origin. Use different creation, relay-fire and shatter sounds. Damage ownership remains Vaelis's until a projectile is reflected.

**Forms:** Arcane Resonance grants three relay uses over 2.5 seconds (14 Ki). Astral Archmage grants four uses over three seconds (20 Ki). When caster and rune occupy different rows, each final-form basic attack splits its existing damage 60/40 between them; the two rays together consume one relay use and never double the basic damage budget.

## Integration and first prototype

Represent a charged action as a small event sequence: windup, target lock, warning, release, impact(s), recovery and cleanup. Store attack class, total damage budget, legal tile pattern, ownership, per-target hit registry, object cap, cancel rules and battle-clock expiry. Add the ability-specific event handler only where shared projectile/hazard/object execution cannot express the rule.

Link charge animations to exact authored release and impact events. A colored generic shot is not an acceptable finished placeholder for Faultslide, Furnace Breath, Event Horizon or Astral Relay. The move slide-out should illustrate each action's tile pattern, safe response, timing, damage split, guard/parry behavior and object lifetime.

All thirteen charge mechanics and their form upgrades are live. Validate with npm test, node roster-battles-runtime-check.cjs, node roster-charges-runtime-check.cjs and the original four-character runtime checks. The remaining broader kit proposals are separate work.
