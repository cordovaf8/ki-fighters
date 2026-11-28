# Faction enemy combat and shared animation rules

The 33 region-exclusive non-human enemies are defined in [REGIONAL_ENEMIES.md](REGIONAL_ENEMIES.md). They now supply the random encounter populations. This earlier 12-enemy human/faction library remains for authored story fights and contracts; its shared fairness and animation rules still apply.

Build specification, November 23, 2026. A first-pass 24-frame sprite sheet and timed
animation library now exists for every archetype in `assets/enemies/preview.html`.
Their AI, hit logic and campaign encounters are not integrated yet. This document governs ordinary campaign enemies;
it does not remove the player's technique cards or rewrite playable-roster duels.

## 1. Core rule

An ordinary enemy is its own combatant, not a player fighter with a different tint.
Each archetype has a characteristic tool/body, locomotion, attack grammar, defensive
behavior, animation set and defeat treatment. Its moves execute through authored
enemy actions and AI states. It has no technique deck, random hand, school
compatibility, Focus Gauge refill or player transformation system.

Enemy individuality comes from decisions the player must make. Bigger health bars,
different damage numbers and renamed versions of Jin's punch/beam do not qualify.
Most enemies specialize in two or three actions instead of knowing everything.

## 2. Battle grammar and fairness

- Common action phases: reposition -> intent -> windup -> target lock -> execute ->
  recovery. Cooldowns begin on resolution; they do not tick through a paused game.
- Windups show the actual body/tool preparing to act. Tile warnings supplement the
  animation, not substitute for it. Sound is a secondary cue, never the only cue.
- Target rows/tiles lock at an authored time. After lock, the enemy cannot silently
  retarget to the player's new position. Tracking projectiles are visibly distinct
  and have explicit limited steering; no perfect homing or input-reading dodges.
- Every committed attack offers a counter: move, interrupt, reflect, block, destroy
  its projectile/object, or punish recovery. Not every counter applies to every move.
- Stronger attacks get clearer/longer tells or longer recovery. Ordinary encounters
  must remain beatable with base shots, movement and guard; no required random card.
- Label attack properties in data: blockable, reflectable, interruptible,
  destructible, terrain effect and target-lock rule. Do not infer these from color.
- Reflection rules are action-specific. Bullets, hooks, melee and explosives must
  not inherit basic Ki-blast reflection merely because they use projectile code.
- Ordinary enemies do not all parry, vanish, charge Ki or transform. Those abilities
  belong only where the archetype supports them and must have dedicated tells.
- Use short encounters: usually enough health for two or three successfully punished
  cycles at the area's minimum player strength. Tune by playtesting, not inflated HP.

## 3. Archetypes

Timings below are initial battle-clock milliseconds, not final balance. Animation
names describe required distinct clips, not existing PNG filenames. Every set also
needs idle, locomotion, hurt, stagger and KO/surrender. Turns or directional variants
must preserve handedness; do not mirror a weapon onto the other hand accidentally.

### 01. Toll Runner - evasive slinger

**Silhouette:** light scavenger, stone sling, hip pouch, long scarf. No martial gi.
**Locomotion:** short sideways hops; prefers back columns and open rows.

- **Sling Snap:** lifts and spins the sling for 450 ms; locks Jin's row at 250 ms;
  releases one fast physical stone; 550 ms pouch-reload recovery. Basic stone is
  blockable and reflectable. A clean reflection staggers the runner.
- **Skipstone:** after two ordinary throws, crouches and shows two stacked stones
  for 650 ms. Releases two shots 220 ms apart down the locked row. Row movement
  avoids both; blocking absorbs chip/stamina cost. Never tracks after release.
- **Defense:** one short hop on a cooldown, with a pre-hop lean. No teleport and no
  immediate reaction to every player input. Reloading leaves the runner exposed.

**Player lesson:** stop standing in the firing row; punish the reload.
**Custom clips:** sling_idle, hop_start, hop_air, hop_land, pouch_draw,
sling_spin, sling_release, double_load, double_release, reflected_stagger.

### 02. Bridge Enforcer - shield-and-baton wall

**Silhouette:** broad worker with a rectangular scrap shield and heavy baton.
**Locomotion:** slow shield-led steps toward the enemy front; cannot fire projectiles.

- **Shield Brace:** visibly plants the shield. High frontal damage reduction, not
  invulnerability. Repeated hits visibly wear down its finite guard meter. Cannot
  block, turn or advance freely while committed to the next attack.
- **Baton Sweep:** raises the baton for 750 ms; marks one threatened row to a two-tile
  reach across the boundary; sweeps horizontally; shield opens for 900 ms afterward.
- **Shield Drive:** stamps, leans forward and locks a row for 850 ms, then commits to
  a short straight rush. Changing row makes it overshoot and stumble. In the first
  one-foe build, movement stays within legal enemy cells; the across-boundary impact
  uses the attack hitbox, not an unimplemented permanent territory transfer.

**Player lesson:** draw out its commitment rather than shooting into the shield.
**Custom clips:** shield_walk, shield_raise, brace_loop, guard_crack,
baton_overhead_windup, baton_sweep, drive_lean, drive_run, overshoot, shield_open.

### 03. Debt Collector - hook and shove

**Silhouette:** long coat, chain reel, hooked capture tool; one mechanically braced arm.
**Locomotion:** aligns rows from mid-range; closes only after a confirmed catch.

- **Chain Cast:** uncoils the reel for 700 ms; target row locks halfway through.
  Hook travels straight, can be knocked away by a basic shot, and cannot be reflected.
  A block stops the pull at a stamina cost. A catch drags Jin one legal tile toward
  the boundary; it never relocates him onto an occupied or broken tile.
- **Collection Shove:** follows a catch with a separate, visible 500 ms shoulder
  windup. The catch does not stun through the entire follow-up: allow a dodge or
  guard after the pull. A missed cast forces 950 ms chain-retrieval recovery.

**Player lesson:** sever or sidestep the hook; a catch is recoverable, not a free combo.
**Custom clips:** reel_idle, chain_uncoil, cast, reel_pull, snag_reaction,
shoulder_load, shoulder_shove, loose_chain_retrieve, recoil.

### 04. Quarry Bruiser - terrain breaker

**Silhouette:** stocky miner with a two-handed quarry hammer, heavy boots and apron.
**Locomotion:** deliberate front-column movement; never uses a Ki firing pose.

- **Fault Line:** raises hammer for 900 ms, locks a row, then sends a ground wave
  along it. The wave is blockable but not reflectable. An early heavy stagger cancels
  the windup; late armor is visibly indicated by planted feet and braced shoulders.
- **Rockfall:** scoops debris for 1,000 ms, locks one player tile 400 ms before impact,
  lobs a rock and cracks that tile briefly. Cannot select the player's last remaining
  safe tile or continuously refresh cracks to force an unavoidable collapse.
- The hammer sticks after a heavy slam, giving a 1,100 ms damage window.

**Player lesson:** leave the marked ground and attack while the hammer is stuck.
**Custom clips:** hammer_drag, overhead_raise, foot_plant, slam,
hammer_stuck, hammer_extract, rubble_scoop, lob, exhausted.

### 05. Relic Scavenger - skittish bomb setter

**Silhouette:** hunched salvage harness, capacitors and dangling hand tools.
**Locomotion:** retreats between deployments; never retreats outside its legal tiles.

- **Capacitor Toss:** winds a device for 650 ms and lobs it onto a locked player tile.
  A visible fuse burns for 1,100 ms after landing. The device is targetable and can
  be destroyed by basic fire before detonation. Explosion covers that tile and its
  vertical neighbors, with explicit warnings and at least one reachable escape.
- **Emergency Discharge:** at low health, braces a pack connector for 700 ms and
  releases a short-range pulse. Sparks and a deflating pack show 1,200 ms recovery.
- Maximum one deployed bomb in the first build. The enemy cannot kite forever:
  deployment and pack recovery force it to stop and expose itself.

**Player lesson:** choose between clearing the device and rushing its owner.
**Custom clips:** scuttle, search_pack, wind_fuse, overhand_toss,
remote_click, pack_vent_windup, pack_discharge, empty_pack_recover.

### 06. Lens Smuggler - directional reflector

**Silhouette:** narrow mirrored disc on an articulated frame, tinted visor and satchel.
**Locomotion:** slow repositioning; fixes its reflector orientation before defending.

- **Lens Catch:** tilts disc into a reflective stance for 900 ms. It reflects one
  ordinary shot in its guarded row, then the disc shutters. Cannot reflect melee,
  explosions or unlimited shots. A visible charge pip indicates availability.
- **Borrowed Ray:** only after a successful catch, spends 650 ms aiming the disc at
  a locked row, then fires a narrow stored ray. A miss leaves 900 ms cooling time.
- **Disc Jab:** if approached at the boundary, a short-range jab has a distinct
  450 ms pullback. It cannot keep reflecting while jabbing.

**Player lesson:** bait the single reflection or change timing and range.
**Custom clips:** disc_carry, lens_rotate, reflective_hold, catch_flash,
shutter_close, ray_aim, ray_release, disc_cool, disc_jab.

### 07. Furnace Hired Blade - committed line attacker

**Silhouette:** heatproof half-coat, insulated gloves and a broad industrial cutter.
**Locomotion:** aggressive row alignment and committed dashes; no free vanish.

- **Cutter Dash:** blade heats during a 700 ms crouched windup, row locks, then a
  straight advancing cut reaches across the boundary. A miss exposes the back of
  the weapon for 850 ms; use a dedicated lunge animation, not instant teleport.
- **Hot Edge:** a slower 950 ms overhead stroke briefly leaves one scorched tile.
  The blade must vent for 1,300 ms afterward. Scorch expires even if the enemy dies.
- After two attacks, overheating forces the vent state. It cannot indefinitely rush.

**Player lesson:** make the charge miss and exploit heat management.
**Custom clips:** cutter_drag, heat_crouch, dash_start, dash_cut,
brake_step, overhead_cut, hot_blade_shake, steam_vent.

### 08. Thorn Poacher - trap planner

**Silhouette:** net launcher, seed canisters, protective hood and pruning hooks.
**Locomotion:** moves behind its chosen firing row; avoids close fighting.

- **Briar Capsule:** loads for 700 ms and marks one tile. After a readable flight
  and 800 ms sprouting delay, it becomes a temporary snare. Movement through an armed
  tile slows briefly rather than fully removing player control. Shoot to destroy.
- **Net Shot:** unfolds the launcher for 850 ms and fires along a locked row. A net
  can be shot down or blocked; catching Jin never enables an unavoidable second hit.
- Maximum two traps; no new trap may close the last traversable route. Every trap
  has a finite lifetime and disappears on encounter cleanup.

**Player lesson:** preserve escape lanes and clear dangerous placements.
**Custom clips:** canister_load, capsule_lob, net_unfold, launcher_aim,
net_fire, retreat_shuffle, empty_launcher_panic; separate trap sprites grow/wither.

### 09. Rogue Sun Warden - stance-reading duelist

**Silhouette:** long sun-spear and compact buckler; ceremonial armor with a rogue mark.
**Locomotion:** measured sidesteps with the spear held visibly toward its attack row.

- **Measured Thrust:** 650 ms spear draw, target lock, two-tile reach. Blockable;
  readable recovery lasts 600 ms. It does not throw the spear as a generic Ki shot.
- **Sunline:** buckler opens a focusing slit during a 1,000 ms stance; emits one
  piercing row lance. Mark it unblockable; moving rows or interrupting early are
  always viable. Buckler overheats for 1,100 ms.
- Guard only while buckler is visibly raised; a thrust or lance opens the defense.

**Player lesson:** recognize stance differences instead of guarding everything.
**Custom clips:** spear_idle, measured_step, buckler_raise, spear_draw,
thrust_extend, thrust_retract, slit_open, lance_release, buckler_overheat.

### 10. Foundry Overseer - anchored gunner

**Silhouette:** heavy backpack, grounded tripod harness and rotary industrial cannon.
**Locomotion:** mobile only while the cannon is folded. Plants before attacking.

- **Sweep Burst:** 800 ms setup; fires three short bursts at top, middle, bottom rows
  in an indicated order. Each row cue appears before its burst, with time to move.
  Bullets are blockable but not reflectable. It does not track input between rounds.
- **Pressure Mortar:** 1,100 ms loading, target lock on one tile, then a delayed shell
  impact. Projectile and landing warning remain readable. Not reflectable.
- Cannot move or turn while deployed. Reload and folding offer a combined 1,200 ms
  exposure window. A small frontal plate reduces damage but never makes it immune.

**Player lesson:** read the firing sequence and punish an immobile target.
**Custom clips:** cannon_folded_walk, tripod_deploy, barrel_spin,
burst_fire, belt_empty, reload_belt, mortar_load, mortar_recoil, tripod_fold.

### 11. Raider Navigator - feint and flank

**Silhouette:** paired short blades, relay beacon on the wrist, light travel coat.
**Locomotion:** fast movement with limited beacon jumps, not constant invulnerability.

- **Beacon Feint:** plants a visible decoy marker for 700 ms, then jumps to a marked
  legal enemy tile. A brief silhouette shows the destination before arrival. The
  decoy is non-damaging and cannot consume attacks as an invisible shield.
- **Crosscut:** separate 550 ms blade-cross windup after landing; strikes the locked
  row and recovers for 800 ms. Player can move before the hit. No instant arrival hit.
- **Beacon Throw:** a spinning physical disc on a straight path, visibly returns
  along the same row. Its return is warned and can be dodged; blockable, not reflectable.
- Beacon depletion limits jumps; the navigator must recharge its wrist device while
  exposed for 1,200 ms. It does not read card selection or dodge during recovery.

**Player lesson:** follow the landing tell and expect a return path.
**Custom clips:** low_run, beacon_plant, decoy_split, jump_depart,
arrival_brace, blades_cross, crosscut, disc_throw, disc_catch, wrist_recharge.

### 12. Concord Custodian - mechanical pattern puzzle

**Silhouette:** squat nonhumanoid three-legged relay machine, rotating eye and shutters.
**Locomotion:** short mechanical steps; does not mimic martial footwork.

- **Survey Sweep:** eye scans three rows in a fixed visible sequence for 1,200 ms.
  It then fires at the first two; the remaining row is safe. No last-second retarget.
- **Anchor Pulse:** legs brace, vents open for 900 ms, then one clearly marked column
  receives a ground pulse. Player territory must retain a reachable safe column.
- Closed shutters reduce damage. Both attacks open its core during 1,200 ms venting.
  Basic shots still deal chip through shutters so a new player cannot become stuck.

**Player lesson:** solve the shown pattern, then punish the exposed core.
**Custom clips:** tripod_step, eye_scan, row_lock, shutters_open,
beam_fire, anchor_brace, pulse_release, core_vent, shutter_close, collapse.

## 4. Animation production requirements

Every archetype needs its own sprite sheet and animation definitions. Share tool
code, hit logic and effect rendering, not Jin's body drawings. Minimum universal
states are idle, move start/loop/end as needed, hurt, stagger, and KO/surrender.
Add each listed action's windup, execution and recovery; do not substitute a single
generic attack pose. Idle and move loops need visibly distinct frames.

Practical initial allocation per enemy: idle 3-4 frames; locomotion 4-6; each windup
3-4; execution 2-4; recovery 3-4; hurt/stagger 2-3; defeat 4-6. These are production
targets, not a reason to pad identical frames. Hold a windup frame to tune timing;
do not speed the entire clip so the attack loses its readable commitment.

Separate assets: weapon/hand attachment anchors, impact effects, projectile travel,
trap deployment/arming/destruction and status cues. Bind gameplay events such as
release, active hitbox and recovery end to the battle clock/action timeline.
Pausing for player selection pauses enemy animation events and timers together.

Early enemies have one form. Elites gain one authored modifier or action with new
tells, not Jin's transformations or every other enemy's toolbox. Recoloring an elite
does not replace the required gameplay and animation changes.

## 5. Enemy-only runtime design

Retain the current player controller, Fighter and technique selection for Jin.
Route ordinary encounters through a separate enemy controller/actor contract.
The existing EnemyAI reads a deck, refills a queue and drives player-style actions;
it is not the intended controller for these archetypes.

EnemyDefinition fields: id, art/animation set, stats, movement policy, actions,
decision priorities, cooldowns, interrupt rules, defense rules, weakness windows,
attachments, drops and defeat mode. Explicitly omit deck, school and card hand.

EnemyAction fields: id, eligibility, target policy, lock time, phase durations,
animation clip/event bindings, hit shape, damage/status, counter properties,
recovery, cooldown and cleanup. An action should still function without an entry
in the player's techniques JSON. Reuse low-level projectile/hazard primitives.

Runtime responsibilities: choose an eligible action from the archetype's pattern;
commit target at lock time; animate its phases; spawn only authored hitboxes;
cancel on legitimate stagger; clean up actions/hazards on KO or scene shutdown.
Keep bounded random variation between valid patterns. Do not randomly choose a
new action every frame or circumvent cooldowns because a target moved.

Player Focus refills only the player's hand. Named martial artists may retain
player-like techniques in authored duels; this exception does not propagate to
ordinary enemies. Player technique drops represent Jin learning a response to an
enemy's behavior, not proof the enemy secretly draws the same card.

## 6. Encounter composition and first build

Build Toll Runner, Bridge Enforcer and Debt Collector first. They test three
different player responses: evade a shot, bait commitment, break or evade a tether.
They are three custom combatants, even though all happen to be human.

The first campaign slice can use solo encounters. Later paired encounters should
combine roles deliberately: Enforcer + Runner, Poacher + Hired Blade, Custodian +
Scavenger. An encounter director must reserve safe cells and avoid overlapping
unavoidable attacks. Shared threat budgets and spacing prevent a trapper from
removing all movement while another enemy guarantees damage.

Acceptance checks for each archetype:
1. Recognizable from silhouette and movement without its nameplate.
2. Distinct from Jin in a ten-second clip with the HUD hidden.
3. Two authored actions with unique tells and at least one punishable recovery.
4. Acts normally when there are no enemy cards, hand, deck or Focus callbacks.
5. Winnable using only base player tools at intended chapter strength.
6. Correct row lock, interrupt behavior, and readable projectile properties.
7. Selection pause freezes hitboxes, animation events, statuses and enemy timers.
8. KO, flee, retry and scene exit remove traps/projectiles and cancel delayed hits.
9. No illegal tile movement, unavoidable tether combo or permanently sealed board.
10. Previewed and verified with its own locomotion, windup, hit and defeat artwork.
