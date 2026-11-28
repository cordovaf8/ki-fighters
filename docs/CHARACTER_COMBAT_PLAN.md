# Character combat differentiation plan

Combat redesign plan for all 13 roster characters, November 24, 2026. The four charged actions for Brakka, Kael, Aurelia and Vaelis are now integrated into real battles with animations, effects, resources and AI support. Their other proposed kit changes and the remaining nine charged actions are future work. Keep the current 6-column, 3-row tactical arena and familiar controls. Each character should teach a different way to position, attack and defend before a technique card is selected. The charged actions below are detailed in [Unique charged attacks](CHARGED_ATTACKS.md), including their tile patterns, warnings, defenses and limits.

## 1. What changes

Characters gain distinct movement behavior, basic and charged attacks, melee sequences, defensive responses, signature rules, transformations, animation timing, effects and sound. Their strengths create different decisions rather than just different damage numbers.

The current foundations are useful: character-specific sprite sets, projectile artwork, beam themes, form data, opponent arenas and defeat voices. The shared behavior remains concentrated in `Fighter.js`, `MeleeSystem.js`, `CombatSystem.js`, `EnemyAI.js` and `config.json`. Movement currently uses a common cooldown and 55 ms transition; ordinary blasts share their firing path; melee uses the same three-strike sequence and form-dependent reach; final forms broadly converge on charged beams. Those shared action rules are the primary redesign targets.

Keep the input vocabulary: directions, tap/hold attack, melee, block/parry, evade, Ki charge, transformation and selected technique. A button performs the selected character's action. Signature rules belong to the fighter, not to technique cards. Cards remain tactical options; equipping the same deck must still produce visibly and mechanically different fighters.

## 2. Shared battle rules

- All fighters can move, use a basic ranged attack, fight at close range, guard and attempt a timed projectile parry. No character requires access to a particular card to function.
- Ordinary movement resolves one legal tile at a time. Different poses, transition curves, recovery, chaining and interactions create the movement identity. Only explicit evade actions can skip tiles.
- A normal step grants no invulnerability. Evasion has an explicit brief window; invulnerability ends before landing recovery. Animating a leap or hover does not silently bypass attacks or broken panels.
- Existing ownership and tile-entry rules remain authoritative. A dash or strike cannot cross the center line, pass through an occupied tile, or land on an illegal panel unless an explicitly authored technique already permits it. Melee reach can extend across the boundary while feet remain legal.
- All basic ranged attacks are physical energy projectiles that can be reflected. Ground hazards, placed fields and sustained beams have a different outline/icon and cannot be reflected. Each charged attack states its class in the move guide.
- Attacks distinguish startup, active time and recovery. A whiff can be punished. Knockback, hitstun and cancels cannot produce endless combos on a small board.
- One basic attack input can damage the opponent only up to its defined total damage budget, even if it produces several projectiles or passes through twice.
- Telegraphs identify exact affected tiles and impact timing. Color supports shape, motion and sound cues; it never carries the whole warning.
- Every character retains access to universal defense. Defensive specialties reward particular reads without making a matchup impossible.

Initial tuning bands, subject to playtesting: light movement cooldown 110â€“130 ms, middle 130â€“155 ms, heavy 160â€“190 ms; standard full charged attacks roughly 700â€“1100 ms; heavy tile-area attacks at least 350 ms of visible warning. Animation, travel speed and action lock are separate values. Use Jin as the baseline and compare total damage and exposure over equal time, not per-hit damage alone.

## 3. Character kits

### Jin Arashi â€” reactive storm duelist

**Goal:** change lanes, read a projectile, then turn that opening into one decisive attack. He is the approachable all-rounder with a specific counter-to-offense rhythm.

**Movement:** low martial sidesteps with sharp starts and controlled stops. His paid evade is a two-tile storm step along a chosen legal direction, with a visible departure trace and vulnerable landing.

**Attacks:** Storm Bolt is a fast, narrow single projectile. Charged Thunderfall locks one tile for a lightning strike and a delayed echo at the same location, rewarding prediction and forcing deliberate repositioning. Melee is jab â†’ turning elbow â†’ rising palm; all three have different silhouettes. The finisher pushes one tile and ends the chain.

**Signature:** a clean parry grants one Storm Read. The next Thunderfall consumes it for improved echo guard pressure within the same damage budget. Both strikes remain area events with visible warnings, not reflectable projectiles.

**Presentation:** cyan broken lightning strokes, brief white impact core, displaced air and a restrained electrical crack. His body leads the movement; lightning follows rather than hiding the sprite.

**Forms:** Storm Awakened allows a successful Thunderfall counter to cancel into one legal sidestep. Tempest Ascended improves Thunderfall recovery and counter payoff while preserving its two fixed-tile strikes. **Counterplay:** vary shot timing, bait the cast and punish its recovery; spread or delayed threats complicate his read.

### Master Goro â€” patient redirection master

**Goal:** make the opponent commit first. He converts defense into short, controlled punishment rather than racing for damage.

**Movement:** small deliberate shuffles, balanced upper body, planted feet. His evade is a short slip to an adjacent legal tile; it travels less than a teleport and recovers quickly, but cannot cross a two-tile danger strip.

**Attacks:** Focus Disc travels more slowly and stays compact. Charged Turning Palm releases a short fan-shaped gust that pushes a cleanly hit opponent one legal tile and redirects the first reflectable projectile it meets. Melee is open-palm check â†’ low sweep â†’ two-hand push; the sweep has its own low arc and the push creates space rather than launching a long combo.

**Signature:** a successful timed parry or correctly timed melee guard grants one Composure token. His next melee opener becomes a fast palm counter with extra guard damage. It expires after a short window and cannot refresh itself. A whiffed defensive read has the normal recovery penalty.

**Presentation:** restrained golden rings, palm-shaped shock fronts, cloth movement, dry hand slaps and a low resonant bell. Avoid continuous speed trails.

**Forms:** Crimson Focus unlocks the Composure counter's push-versus-damage follow-up. Golden Grandmaster strengthens Turning Palm through Composure while preserving its single interception limit. **Counterplay:** feints, delayed attacks, placed hazards and patient zoning; reflected projectiles follow the common parry rules.

### Renzai â€” relentless close-range combination fighter

**Goal:** earn a close-range opening and keep a finite sequence going through good hit confirms.

**Movement:** springy boxing steps with the shoulders rotating into movement. His evade is a short forward or sideways weave with a conspicuous landing pose; it is useful for approach but poor for long escapes.

**Attacks:** Scarlet Fang is a short-ranged paired burst; each projectile carries part of the total basic-shot damage. Charged Scarlet Pursuit commits to one legal approach step and unlocks its elbow/palm follow-through only if the opener cleanly hits. Melee is body hook â†’ roundhouse â†’ dragon-palm finisher, with a compact approach lunge that does not move his logical tile across the boundary.

**Signature:** two confirmed melee hits unlock the finisher follow-up. One successful hit may cancel recovery into the next strike; blocked or missed hits do not. At most three strikes per chain, followed by forced recovery and a short combo-immunity period for the defender. Moving away or waiting drops the chain.

**Presentation:** red crescent strike arcs, a dragon-jaw silhouette on the finisher, hard body impacts and short cloth snaps. His silhouette should visibly twist and kick, unlike Jin's upright precision.

**Forms:** Crimson Rush adds one hit-confirmed reposition cancel per chain. Scarlet Dragon improves the Scarlet Pursuit finisher while preserving its finite hit-confirmed chain. **Counterplay:** deny approach, interrupt the gap before the second hit, block the finisher and punish; wide attacks catch his short weave.

### Sora Kuren â€” mobile courier skirmisher

**Goal:** attack while changing angles, then leave before a return shot arrives. Her identity is travel and spacing rather than Renzai's sustained melee pressure.

**Movement:** long, light courier strides. A two-step rhythm reduces the recovery of the second legal step; every tile transition remains visible. Her evade is a visibly arcing lane hop to one adjacent row, with no hidden ability to jump over hazards outside its invulnerability window.

**Attacks:** Courier Disc is a returning projectile. It may connect outbound or returning, once per target per throw; only one disc may be active. Charged Crosswind Return announces and locks its return lane using Sora's row at the turnaround, letting her steer it by repositioning. Melee is quick palm â†’ side kick â†’ retreating heel; the last strike offers a backward legal-tile step if space exists.

**Signature:** catching a missed returning disc restores part of its Ki cost; getting hit before it returns forfeits that refund. It cannot be repeatedly reflected back and forth as a returning weapon: reflection cancels its return behavior and original-owner refund.

**Presentation:** curved rose-colored trails, fluttering sash, foot scuffs and cutting disc rushes. **Forms:** Crimson Focus speeds the return; Dawn Wayfarer improves reposition options before the announced return lane locks; the warning remains mandatory. **Counterplay:** cover her landing, pressure while the disc is away and block the return path.

### Brakka â€” grounded heavy bruiser

**Goal:** force an evasive response, then hit where the opponent must settle.

**Movement:** slower planted stomps and weighty acceleration. His evade is a short shoulder surge with brief damage reduction rather than invulnerability; grabs, guard-breaking hits and hazards still punish it. The move guide states this distinction.

**Attacks:** Stone Shot is a slower, large projectile that trades firing frequency for guard pressure. Charged Faultslide erupts rock slabs sequentially down the row ahead; its visible advancing ground front is a hazard, not a projectile. Melee is shoulder check â†’ overhead hammer â†’ ground slam. The slam warns one target tile and its next tile backward in the same row before erupting; it does not hit the whole board.

**Signature:** completing a heavy attack while uninterruptible builds one Resolve. Resolve makes the next heavy startup resist a single light stagger while still taking damage; heavy hits interrupt normally. A landed heavy consumes it and a whiff still has long recovery.

**Presentation:** stone chips, weight settling through the knees, broad dust puffs, compressed bass impacts and gravel. Shake only on confirmed heavy impact. **Forms:** Enraged increases Resolve pressure; Canyon Titan changes the slam pattern into a larger but slower announced eruption. **Counterplay:** bait a commitment, change row, punish his exposed recovery; guard or leave the advancing ground front.

### Selune â€” curved-shot space controller

**Goal:** shape safe and unsafe positions, then catch the opponent's escape route.

**Movement:** smooth sliding steps with a flowing robe and a small hover visual; collision still follows normal tiles. Her evade travels one legal tile through a fading crescent, with a longer end pose than Sora's hop.

**Attacks:** Moon Crescent makes one announced adjacent-row bend at mid-board. Charged Hollow Moon surrounds a locked tile with a delayed four-neighbor pulse while leaving the center safe, punishing an automatic one-tile dodge. Melee is fan-shaped palm â†’ crescent kick â†’ outward pulse, useful for separation.

**Signature:** only one Hollow Moon may be pending. Selune pressures its safe eye with separate basic attacks; the ring itself never damages the eye. It replaces the earlier mark-detonation idea.

**Presentation:** thin crescent edges, broad translucent curves, soft lunar resonance and a crisp pop at actual impact. **Forms:** Lunar Veil permits a manual Hollow Moon detonation after its full warning; Eclipse Sovereign improves setup options while preserving the safe eye. **Counterplay:** approach before setup, read the safe eye and ring boundary and pressure her slower defensive recovery.

### Vorr â€” predatory pursuit fighter

**Goal:** identify a vulnerable opponent and chase them through a predictable escape.

**Movement:** low crouched prowl and sharply extended claw steps. His evade is a directional two-tile pounce with its landing highlighted; it travels along legal territory and never silently crosses the center boundary.

**Attacks:** Plasma Dart is a quick narrow projectile with modest damage. Charged Predator Tether fires a reflectable harpoon; a clean hit threatens a delayed one-tile legal pull that a row change or interruption can break. Melee is claw rake â†’ knee â†’ driving double-claw strike.

**Signature:** a charged hit marks Prey briefly. Vorr's next forward movement toward the marked opponent recovers faster; it gives no free attack, invulnerability or damage increase. A failed pounce clears the mark.

**Presentation:** hooked green trails, aggressive forward spine, claw gashes, short alien growls and tearing air. **Forms:** Apex Predator improves marked pursuit; Star Devourer permits one announced pounce follow-up. **Counterplay:** change direction after commitment, use obstacles and punish the landing; pursuit loses value against an opponent who holds position and guards.

### ZETA-7 â€” heat-managed artillery platform

**Goal:** decide when to sustain fire and when to stop and reposition.

**Movement:** deliberate mechanical steps, torso stabilization and visible recoil. Its evade is a brief one-tile thruster burst that adds heat and has a clear exhaust trail.

**Attacks:** Micro Rocket is a two-projectile salvo with a fixed total damage budget. Charged Siege Pattern locks a three-tile L pattern and drops staggered overhead mortars, trading substantial Heat for delayed coverage. Melee is piston jab â†’ rotary forearm â†’ hydraulic kick, with separated mechanical beats.

**Signature:** firing and thrusting add Heat. Heat cools when not attacking; at maximum, ranged fire locks briefly while movement, block and melee remain usable. Manual Ki charge does not secretly accelerate cooling. The meter warns before lockout.

**Presentation:** rigid recoil, discrete muzzle flash, smoke venting, servo whines, metal clacks and a low rocket motor. **Forms:** Overclock trades higher fire rate for faster Heat gain; Omega Reactor can spend accumulated Heat on a committed vent cannon, after which it must cool. **Counterplay:** survive the burst, advance during cooling and force wasteful shots.

### Draal â€” deliberate gravity dominator

**Goal:** constrain routes and punish a predictable response with a slow, decisive attack.

**Movement:** upright, ominous drifting between tile centers, with a floating visual that grants no normal-move invulnerability. His evade is a costly one-tile void fold with a highly visible destination and substantial end recovery.

**Attacks:** Void Claw is a slow irregular-edged projectile. Charged Event Horizon warns a gravity well, performs one legal pull toward its center, then gives another escape warning before the center collapses. Melee is crushing palm â†’ lifting backhand â†’ downward force crush; the last strike briefly staggers rather than giving a free endless chain.

**Signature:** Event Horizon is the single gravity-well action. Its pull causes no stagger and always allows movement before collapse. Replacing it removes the old well; do not add slow, rooting or repeated pulls.

**Presentation:** inward-moving debris, contracting dark rings, a legible bright boundary, low pressure and a deep tearing impact. Keep hostile effects readable on his own dark arena. **Forms:** Unbound and Calamity expand collapse choices without removing the distinct post-pull escape window. **Counterplay:** close before setup, move during the long startup and bait expensive folds.

### Kael Ignis â€” aggressive fire pressure

**Goal:** make the opponent move, then attack the route that movement exposes. Unlike Brakka, his pressure comes from temporary dangerous ground rather than one huge commitment.

**Movement:** forward-leaning drive steps with short flame jets; regular movement remains a normal tile transition. His evade is a fast lateral flare step, with a vulnerable landing and no permanent trail hazard.

**Attacks:** Fireball is a medium-speed projectile with a compact impact puff. Charged Furnace Breath channels a flamethrower through the next two tiles ahead, then leaves those reached panels burning for exactly one battle-clock second. Melee is flaming backfist â†’ advancing knee â†’ heel drop; the heel adds guard pressure rather than a throw.

**Signature:** one Furnace Breath field covers at most two reached tiles. It burns for one second after channel end, ticks at fixed intervals without hitstun, and cannot stack or gain extra entry damage.

**Presentation:** upward flame tongues, hot white-orange cores, ash, short roaring release and dry crackle. **Forms:** Flame Awakened and Inferno Sovereign may consume remaining fire for one announced follow-up, preserving the two-tile limit and one-second lifetime. **Counterplay:** rotate lanes without panic, stay outside flame range or interrupt the channel and punish spending Ki on empty tiles.

### Orun â€” rooted guardian with reach

**Goal:** establish one useful anchor, defend it and punish approaches at the edge of melee range. He uses living structure rather than Kael's temporary burning damage.

**Movement:** steady rooted steps with shoulders and vines settling after each move. His evade is a short one-tile vine pull toward an existing allied anchor; without one, a plain guarded sidestep remains available. No inaccessible defensive button.

**Attacks:** Emerald Seed is a slow ordinary projectile. Charged Briar Bulwark grows one destructible allied anchor that catches an ordinary projectile or can be consumed for his vine-pull evade; heavy shots and beams can break through it. Melee is extending vine palm â†’ hooked sweep â†’ root thrust, with two-tile maximum reach and a slower recovery at full reach.

**Signature:** one bulwark anchor provides projectile cover or a vine-pull escape. Either consumption removes it; it never blocks actors or grants passive healing. Enemies can destroy it, and beam coverage bypasses its limited protection.

**Presentation:** unfolding leaf and vine shapes, bark fragments, fibrous tension, low wooden knocks and a snapping root impact. **Forms:** Emerald Surge and Verdant Guardian allow spending the same anchor on an announced thorn line instead of keeping cover or escaping; no use can be combined after consumption. **Counterplay:** destroy the anchor, pressure before planting or bait its single use, then close inside his slow reach recovery.

### Aurelia Sol â€” frontal guard-pressure fighter

**Goal:** advance behind a disciplined defense, then punish opponents who rely too heavily on blocking. She differs from Goro by making proactive pressure rather than waiting for counters.

**Movement:** upright measured advances; a short brace step visibly pauses before moving. Her evade is an angled radiant dash to an adjacent tile, followed by a planted stance, with no attack during its invulnerable part.

**Attacks:** Solar Ray is a thin fast projectile with low stagger. Charged Dawn Column targets every row of one locked column, forcing a forward/backward escape or a stamina-costly guard. Melee is straight palm â†’ shoulder-driven strike â†’ radiant overhead, with a guard-breaking finisher only if the defender has already spent sufficient guard stamina.

**Signature:** the first correctly guarded hit after a cooldown builds one Radiance. Spending it adds guard pressure to her next Dawn Column; holding block indefinitely does not keep generating it. It never guarantees guard break from full stamina.

**Presentation:** sharp radial spokes, clean shield wedges, sunburst impacts, firm low percussion and a short brass-like resonance. **Forms:** Radiant Valor adds an offensive brace follow-up; Solar Empress spends Radiance to improve Dawn Column pressure while keeping its fixed single-column warning. **Counterplay:** change lanes instead of holding guard, feint to draw her committed finisher and punish the slow reset.

### Vaelis â€” prepared rune caster

**Goal:** create a simple spell arrangement, protect the setup and choose when to spend it. Selune controls curved paths; Vaelis plans a specific attack origin.

**Movement:** quiet caster steps and robe turns with a brief hovering visual. His evade is a rune swap with one previously placed, valid allied anchor. A normal one-tile blink remains available without an anchor; both have visible end recovery.

**Attacks:** Rune Star is a small ordinary projectile. Charged Astral Relay leaves one destructible rune at his tile for two seconds; his next two basic attacks originate from that rune instead of his body, enabling remote-lane fire without duplicating shots. Melee is short palm burst â†’ circular ward â†’ outward sigil, with limited damage and a useful spacing finisher.

**Signature:** one rune and one placement timer. Choose to spend it on a shot or an evasive swap. It cannot be used for both, cannot occupy an opponent or illegal panel, and vanishes if its tile becomes invalid. No additional simultaneous summon system.

**Presentation:** geometric lines that draw in ordered strokes, floating pieces, clean tile brackets, glassy notes and a controlled resonant detonation. **Forms:** Arcane Resonance permits one announced rotated rune shot; Astral Archmage offers a choice between the rune's remaining basic shots, an announced rotated line, and an escape; spending it removes the other options. **Counterplay:** interrupt the setup, destroy the rune and cover the announced swap destination.

## 4. Animation and effects production

Keep the existing base identities and form designs. Produce a representative base-form kit first; do not generate 39 complete new animation sets before movement and timing are tested.

Each approved base kit needs actual action sequences: two idle poses, forward/back/row-change transitions, evade startup/travel/landing, a unique three-strike melee sequence with startup/contact/recovery for each strike, basic-shot preparation/release/recovery, charge buildup/ready/release, guard raise/hold/release, parry contact/recovery, signature action, light/heavy hurt, guard break and defeat. A pose held during a tween is not a finished movement animation. Reuse neutral recovery frames where they fit; preserve contact silhouettes and distinct body mechanics.

Use a grounded foot anchor and character-specific hand/contact markers. Each animation clip stores frame durations and authored events such as projectile release, hitbox open/close, guard active, movement arrival and cancel window. Target cues precede damage; hitboxes never start because a sprite merely looks close to the opponent. The battle clock controls all events and freezes correctly during hitstop or Focus selection.

Effects need separate departure, travel, release, impact and miss behavior. Give every kit distinctive effect geometry and motion, not just hue. Show block, parry, guard break and clean hit differently. Use one short hitstop and limited shake per confirmed heavy impact; multi-hit attacks must not repeatedly freeze the game. Offer reduced shake/flashes, and cap persistent object and particle counts.

Sound follows the same action split. Commission/render separate release, travel loop where necessary, impact, blocked hit, parry and character exertion assets. Preserve the recent heavier audio mix and music ducking, while adding the family described in each kit. Pitch-shifting the same blast is only a temporary fallback. Keep action cues audible over the music; charge loops must stop on release, interruption, pause and defeat.

## 5. Combat data and implementation structure

Introduce `src/data/combatProfiles.js` keyed by stable roster ID (`sparring` remains Sora, `redgi` remains Renzai). A profile defines movement cooldown and visual motion, evasion type/cost/recovery, normal and charged actions, melee steps and patterns, guard response, signature state limits, form overrides, animation keys and sound/effect references.

Use shared execution code with explicit action types: projectile, melee hit, tile pulse, placed object and beam. Each action defines startup/active/recovery, costs, target acquisition, reach/pattern, parry class, hit budget, interruption/cancel rules and presentation events. Unique rules such as Heat, Composure and rune spending live in small character handlers rather than conditionals scattered throughout the engine.

Refactor `Fighter.move`, `vanish` and `fireBlast` to delegate to the profile while `Fighter` still owns HP, legal placement, Ki and action locks. Refactor `MeleeSystem` to consume each fighter's sequence and range pattern; retire universal three-tile final-form punch reach. Extend `CombatSystem` with ownership-aware projectiles and explicitly managed objects/hazards. Track state on the fighter instance and clear it on defeat, rematch, scene shutdown and form changes when its rule requires it. Two copies of a character must never share meters or anchors.

Retain legacy behavior behind an unconverted profile during rollout so the game remains playable. Keep current projectile/beam names where they fit. Existing art can supply temporary charge poses, but every clip lacking its approved custom action is marked unfinished in the asset manifest.

AI chooses the same legal character actions as a player. Give it a character policy: Goro waits for an exposed attack, Renzai seeks confirmed approach pressure, ZETA budgets Heat, Selune prepares a route and Vaelis protects a rune. Telegraphs reveal intent without granting AI access to future player inputs. Existing difficulty settings change decision quality and reaction delay, not hidden exemptions from cooldowns or resource costs.

## 6. Technique cards and transformations

Character basics supply the full identity. Shared cards keep their advertised effect; do not silently change a familiar card into a different attack because of the selected fighter. Per-character hand origins, animation, sound and limited explicitly documented interactions can reinforce the kit. A card's strength is costed against its character's cancels and resources so utility cards do not bypass a signature cooldown.

Transformations deepen the kit described above. Keep all three forms, but stop making every final charged attack the same long beam and every final melee string a long-range shockwave. Restrict beam clashes to explicit clash-capable actions. Form two adds one interaction; form three offers a recognizable capstone with a meaningful commitment. Existing identity and resource rules stay understandable across forms; no second unrelated stance system for every fighter.

## 7. Build order and review gates

0. **Charged-action prototype: Brakka, Kael, Aurelia and Vaelis.** Validate a moving ground front, one-second ground fire, column coverage and remote-origin shots with temporary effects before broad animation production. See `CHARGED_ATTACKS.md`.
1. **Contrast prototype: Jin, Goro and Renzai.** Implement profile-driven movement, evade, basic/charged attack, melee and one signature each using temporary timing poses. Test the same cardless matchup repeatedly. These three must already demand different decisions before new art production begins.
2. **Three-character finish.** Author their full movement/attack clips, exact attack markers, VFX and audio. Add two transformations per fighter only after base kits work. Preserve current roster access and existing control mapping.
3. **Heavy and ranged stress test: Brakka, Selune and ZETA.** Add committed heavies, curved projectiles, delayed tile pulses, Heat and readable salvos. Establish object limits, reflection ownership and anti-loop protections.
4. **Mobile and pressure kits: Sora, Vorr, Kael and Aurelia.** Validate return projectiles, short pursuit windows, ember ownership and guard pressure. Resolve overlap with Jin and Renzai through match play, not extra particle effects.
5. **Placed-object and boss kits: Orun, Vaelis and Draal.** Build one reusable placed-object lifecycle, then apply their distinct plant/cast/gravity rules. Confirm a legal escape always remains on constrained boards.
6. **Whole-roster pass.** Tune all 78 unordered distinct-character pairings plus 13 mirror matches, first in base form and then around form changes. Update AI, character-select summaries, move illustrations and training demonstrations with actual mechanics.

Each phase ends with a playable review and a short capture showing normal movement, evade, basic/charged attack, melee, signature payoff and the opponent's punish. No character is considered converted when only its VFX or sprite changes.

## 8. Acceptance checks

- A player using the same deck can explain a different opening plan for each completed character after a short training session.
- With names, color tint and portraits hidden, movement silhouette, attack shape and timing identify the fighter. Color alone is insufficient.
- With cards disabled, each fighter has a viable path to damage, a defensive response, a meaningful weakness and one distinctive tactical loop.
- Capture startup, active and recovery timing in frame-by-frame clips; compare visuals against the actual hit and projectile events.
- Verify reflection ownership and capped total damage, multi-hit guard/parry interactions, one-object limits, invalid destinations, simultaneous object destruction, interrupted charge and canceled follow-ups.
- Test Focus pause and hitstop, scene shutdown, rematches and mirror matches. Meters and timers must stop, resume or clear according to the battle clock.
- Simulate combo loops, guard-break chains and hazard placement with few legal tiles. A player must receive a real escape or punish window; no automatic infinite pressure.
- Compare damage over time, damage per opening, guard stamina cost, Ki cost, safe tile coverage and startup exposure. Do not balance by making every attack's final damage number identical.
- Preserve controller and keyboard parity and confirm both sides' flipped sprites use correct attack origins and destination warnings.

After the four charged-action prototypes, the first complete-kit milestone is one playable Jin-versus-Goro-versus-Renzai build with distinct base kits, followed by the same test with shared decks. That contrast will establish the animation and action standard for the remaining roster.
