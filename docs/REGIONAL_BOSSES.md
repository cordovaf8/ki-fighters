# Regional giant bosses

All eleven bosses now use repainted high-detail art: six eight-pose source sheets per boss, 768 × 640 texture cells and lossless atlases. Their logical display size and move timing are unchanged. See the [same-size before/after comparison](../output/bosses/stormbell-detail-before-after.png) and [full-color animated overview](../output/bosses/regional-boss-animations.webp).

Every main region has a required giant boss with a distinctive body, movement pattern and counter mechanic. These encounters are separate from ordinary enemies and playable-character duels. Their size changes what can reach them, which parts can be moved and when damage is effective. They need dedicated boss actors, hit regions, animations and AI; scaling up a normal fighter is insufficient.

The [boss sprite and moveset library](../assets/bosses/README.md) now provides 528 body poses, 132 animation clips, 33 timed attacks and an executable eleven-counter workshop. The workshop uses a separate simplified encounter runner; it is not wired into ordinary training/arcade battles or the campaign. Production multipart collision, complete arena effects, campaign maps and the dedicated battle adapter remain to be implemented.

## Campaign placement

Keep Inferno Caldera as the third main region. The first visits proceed through Stormbreak Highlands, Titan Canyon, Inferno Caldera and Moonveil Basin. Chapter 4 then expands into three short regional arcs: the inner Emerald Sanctuary, Scarlet Dragon Heights and Astral Ridge. Solar Dominion, Foundry District, Star Raider Anchorage and the Central Relay follow. The earlier refuge road is an aid station on the caldera approach, rather than a completed visit to the inner sanctuary.

| Region | Giant boss | Encounter identity | Campaign placement |
| --- | --- | --- | --- |
| Stormbreak Highlands | Raigorn, the Stormbell Colossus | Lightning-storing mountain stag | Chapter 1, after Rook's exit confrontation |
| Titan Canyon | Gravemaw, the Canyon Excavator | Burrowing armored quarry beast | Chapter 2, after Brakka's duel and the contractor exposure |
| Inferno Caldera | Kilnheart, the Walking Furnace | Slow living furnace with cooling vents | Chapter 3, after Hesh and the refuge rescue |
| Moonveil Basin | Mourning Crown, the Mirrorback Sovereign | Stationary mirrored lake turtle | Chapter 4, before the memory records are fully accessible |
| Emerald Sanctuary | Rootmother Veyra | Rooted plant giant with renewing armor | Chapter 4A, the inner sanctuary restoration arc |
| Scarlet Dragon Heights | Azhren, the Bellstep Wyrm | Enormous fast-moving bell-dragon | Chapter 4B, repair the mountain signal route |
| Astral Ridge | Orryx, the Falling Observatory | Hovering crystal ray carrying broken instruments | Chapter 4C, secure the observatory and isolation apparatus |
| Solar Dominion | Aurum Bastion, the Procession Titan | Walking civic fortress with directional shields | Chapter 5, after Oren and Aurelia's alliance |
| Foundry District | MAW-09, the Assembly Devourer | Tall industrial crawler above a conveyor floor | Chapter 6, after freeing ZETA |
| Star Raider Anchorage | Gallowwake, the Dock-Eater | Fast armored salvage leviathan in a raider harness | Chapter 7, after capturing Vorr |
| Central Relay and Calamity Rift | Draal, the Concord Colossus | Draal's gigantic final Calamity embodiment | Chapter 8, final phase of the final confrontation |

Rook, Hesh, Oren and Vorr remain authored antagonists. Brakka, Selune, Aurelia, Renzai and ZETA keep their story confrontations. The new giants become regional finales, with recovery and save opportunities between major fights. The final giant is Draal himself so a new creature does not displace the campaign's final enemy.

## Shared combat rules

### Large bodies on the tactical board

Retain the 6-column by 3-row battle grid. The player uses the usual allied territory. A boss can occupy several enemy panels or stand beyond the enemy edge, with attackable parts extending into clearly marked panels. Its artwork can extend above the grid, but its true hit regions must match visible anatomy. Large sprite dimensions alone never determine damage.

Give every part a readable state: dark plate for armored, bright rim for exposed, a contact shadow for grounded and a height marker for airborne. Warnings show affected tiles, not the creature's entire decorative silhouette. Large attacks leave at least one reachable escape route; overlapping attacks must be checked together.

Each attack event has a damage budget and target ledger. A wide beam or area strike intersecting three pieces of the same torso deals one torso hit, not triple damage. Separate destructible parts may each take their specified part damage, but cannot multiply the core's damage. A single cast never triggers multiple copies of a weak-point bonus.

### What works and what fails

| Boss condition | Combat result |
| --- | --- |
| Intact heavy armor | Direct body damage is reduced to 15–30%, according to the boss. Attackable mechanisms still respond normally. |
| Open core or overturned body | All normal damage families work at full strength unless a specific visible part says otherwise. |
| Airborne body | Ground eruptions, ground fire and ordinary floor-level melee cannot hit the body. Reachable anchors and grounded parts remain valid. |
| Fully underground | Body is untargetable; visible claws, vents or arena mechanisms may still be attacked. |
| Rooted or massive body | Pulls, shoves and ordinary hitstun do not displace it. Heavy contact can build the boss's displayed stagger meter where specified. |
| Exposed small part | It may have its own break meter, interruption rule and limited knockback response. |

Do not invent invisible attack-height differences after launch. The player-facing move description and part feedback must say what the attack can reach. Basic Ki shots can operate every mandatory arena mechanism. Where a low creature or part requires close contact, it exposes a panel reachable by ordinary movement and melee. No boss requires an optional essence, a random card drop, a perfect parry or a rare elemental attack.

An ineffective hit produces a specific cue such as ARMORED, TOO HIGH or ANCHORED, with a brief deflection effect. It should not look like unexplained damage immunity. Element resistance belongs to clearly identified plating, not a permanent lockout of Kael or another identity. Opening a core lets every equipped fighter contribute.

### Stagger and recovery

Boss stagger is separate from normal hurt animation. A huge enemy does not flinch from every basic shot. Its displayed stability pips are removed by the intended counter; losing all pips produces a long, authored vulnerability. Repeated normal shots cannot maintain an infinite stun loop. After recovery, stability resets and a brief visible brace prevents immediate re-staggering.

Fast bosses may require a stagger to expose their core. Their counter objects are available on a deterministic cycle and remain vulnerable long enough for normal movement and several basic shots. Stuns here are earned through readable actions rather than a mandatory stun technique card.

HP figures below are initial base-damage tuning targets, not production balance. They assume the current 8-damage basic and 40-damage base charge before character multipliers. Tune boss defenses, resource regeneration and mechanic damage together. Most fights should take roughly 2–4 minutes once understood; the deliberate endurance boss may reach 4–5. No repeated XP grinding is required.

## Stormbreak Highlands

### Raigorn the Stormbell Colossus

**Body:** a stag the size of a relay house, with slate shoulder plates, rain-dark fur and copper antlers tangled with an old warning bell. Cyan charge runs between the antler prongs. Its forelegs stand in the upper and lower enemy lanes, leaving its chest visible between them. Size is roughly three ordinary fighters tall.

**Movement:** slow weight shifts and deliberate stomps. It lowers its head for a short row charge, then plants itself again. Its body is anchored against ordinary shove and pull.

**Core mechanic:** discharge the antlers into the yard's grounding posts. Two visible post terminals sit ahead of the body in enemy-side panels. Three basic hits or one full charge arms a terminal. Raigorn marks a row, lowers its antlers and releases lightning after 1,000 ms. Arm the post in that row, then leave the marked lane. The discharge grounds through it, ringing the bell and collapsing Raigorn's insulating mantle.

**Attacks:** Antler Discharge strikes the marked row; Forehoof Quake warns one allied column for 850 ms; Rainlash sends two ordinary projectiles along separated rows, which can be blocked or parried. None of the area attacks can be reflected.

**Defense and payoff:** 480 HP. Closed mantle takes 20% body damage. A successful grounding opens the chest for 3 seconds and removes 8% of maximum HP through the overload. Every damage family can hurt the open chest. Only the final hit of a released multi-hit cast receives the normal remaining budget, rather than creating another overload.

**Escalation:** below half HP, Raigorn announces two discharges in succession, each with its own row marker and reachable post. No simultaneous full-board lightning.

**Story:** Rook's damaged grounding rig has agitated it. Jin disables the rig, calms the stag and clears the regulator's return route. It retreats rather than dying. Restoring the clinic remains the chapter's final community payoff.

**Animation needs:** heavy idle, post glance, antler lowering, charge buildup, short thunder rush, forehoof lift/slam, electrical collapse, kneeling recovery, rise and retreat. The bell swings with the body instead of functioning as a floating aura.

## Titan Canyon

### Gravemaw the Canyon Excavator

**Body:** a gigantic six-limbed burrowing beast with layered sandstone plates, ore-black digging claws and a wedge-shaped head. Old freight cables are caught around its back. Its head and shoulder plates fill two columns; its claws can emerge separately in the outer rows.

**Movement:** slow above ground, fast underground. Dust cracks announce where its body will emerge. Burrowing makes the body genuinely unavailable, not merely transparent. The camera and grid remain fixed.

**Core mechanic:** bait a headlong dig into a reinforced freight brace. Two braces occupy visible enemy-side landing panels. Gravemaw follows the player's marked row after a 1,200 ms windup and locks that row before moving. Shoot the brace's exposed catch to hold it upright, leave the lane and let the beast collide with it. The collision breaks a permanent layer of head armor and exposes the jaw.

**Attacks:** Freight Ram crosses one row; Quarry Hands raises a claw in one outer row and sweeps toward the center after a warning; Stone Spit sends a slow blockable boulder. Its stone debris never removes all safe allied panels.

**Defense and payoff:** 1,200 HP, the first endurance boss. Intact plates take 15% body damage, cracked plates 40%, exposed jaw 100%. A brace collision also deals 10% maximum HP and creates 3.5 seconds of jaw exposure. Two armor breaks permanently increase ordinary body damage to 60%, so a late mistake does not erase progress.

**Escalation:** after the first break, it adds a false dust plume before the clearly distinct final emergence marker. After the second, it stops fully burrowing and fights wounded above ground. Claws and dust communicate its real location.

**Story:** illegal blasting has driven it into the reopened freight route. Brakka guards the workers while Jin redirects it out of the settlement. Brakka's earlier duel and essence gift remain separate.

**Animation needs:** breathing plates, burrow entry, underground dust track, individual claw emergence, aiming head shake, committed ram, brace collision, two permanent plate-break states, jaw stagger and retreat.

## Inferno Caldera

### Kilnheart the Walking Furnace

**Body:** a colossal basalt salamander with a furnace cavity beneath its ribs, brass freight restraints and a heavy tail dragging slag. Orange cracks show internal pressure. Its four feet remain grounded, while the protected chest sits above ordinary melee height.

**Movement:** mostly planted. It turns slowly and advances a single heavy step when pressure peaks. That step is a distinct attack with a landing marker, not ordinary fighter movement.

**Core mechanic:** use the cooling station against its pressurized armor. Two valve terminals sit in the front enemy column, clear of the salamander's body. Hitting a lit terminal three times opens its coolant jet. Time that jet for the 1,400 ms inhalation before Furnace Roar. The coolant forces open the chest shutters and interrupts the roar. Using it too early only vents harmlessly; the terminal recovers after 2 seconds, so the attempt is never permanently lost.

**Attacks:** Furnace Roar fills two sequential rows, Tail Rake threatens the nearest allied column, and Slag Breath leaves one brief burning lane with a visible expiry. The coolant interruption prevents the imminent roar, giving a concrete defensive reward.

**Defense and payoff:** 1,040 HP. Shell damage is 20%; fire damage to the shell is 10%. The open furnace heart takes full damage from every element, including Kael's flame. Cooling deals 6% maximum HP and opens a 3-second window. Ground attacks can strike feet and help fill a pressure-break pip; they cannot pretend to reach the elevated protected heart.

**Escalation:** below half HP, alternating valves become usable rather than both together. A bright pipe route shows the active side before the inhale begins. Ki regeneration and cooldown continue normally; solving the valve needs only basics.

**Story:** Hesh's crew chained the creature into an overloaded heat exchanger. Defeating Hesh frees the road; calming Kilnheart makes the workshop and transport machinery safe. Kael's newly shared essence is useful but not required.

**Animation needs:** belly heat pulse, slow turn, valve glance, inhalation, roar, tail scrape/sweep, one-step stomp, coolant shock, chest shutter opening, exhausted collapse and restraints falling away.

## Moonveil Basin

### Mourning Crown the Mirrorback Sovereign

**Body:** an ancient lake turtle carrying a crown of shrine mirrors and reed-covered stonework. Its immense shell occupies the back two enemy columns. Its head rises between movable front flippers; most of its body never changes location.

**Movement:** stationary torso, slow neck extensions and separate flipper sweeps. The shell changes angle rather than sliding around a humanoid tile.

**Core mechanic:** turn its own moonbeam back onto the cracked crown. Two shrine mirrors in the front column are operated by basic hits. Each cycles between an obvious safe deflection and crown-facing orientation. The boss charges a marked mirror for 1,300 ms; orient it toward the crown and leave its marked spill lane. A correct reflection fractures the crown and makes the turtle extend its vulnerable neck. This is an arena reflection, not a required player beam card or perfect parry.

**Attacks:** Crown Ray follows the visible mirror route, Flipper Wash sweeps one outer row, and Reedwake creates a temporary pool on one allied tile. An incorrectly oriented mirror sends the ray into a clearly shown lane after a brief final warning, not an instant surprise hit.

**Defense and payoff:** 960 HP. Closed shell takes 15%. A tilted bright mirror plate reflects ordinary frontal projectiles with a distinct flash; reflected shots have a brief travel grace before reaching the player. Core exposure lasts 3.2 seconds and the crown reflection deals 8% maximum HP. Area attacks cannot hit through an unexposed neck simply because their sprite overlaps the shell.

**Escalation:** the second half uses two rays in sequence, with the second mirror orientation announced during the first recovery. No ray arrives during a camera cut or dialogue box.

**Story:** stolen lenses have damaged the creature's nesting shrine. Selune's duel earns access; restoring the crown's alignment allows the records to be read and the turtle to settle back into the lake.

**Animation needs:** still shell breathing, crown tilt, beam gathering, long neck emergence, flipper sweep, water surge, crown fracture, exposed neck recovery and submerging departure.

## Emerald Sanctuary

### Rootmother Veyra

**Body:** a huge flowering plant guardian with a wooden deerlike skull, hanging moss, a closed blossom chest and roots embedded beneath all three enemy rows. It is a living defensive organism, not an evil resident of Orun's people.

**Movement:** never changes its central position. Independent roots rise into marked panels, pull back and reappear. The head follows the player slowly, while the chest opens only after its support network fails.

**Core mechanic:** sever the two visible feeder roots in one 4-second interval. Each feeder has 24 HP: three base shots or one charge. After one breaks, a clear timer shows when it will regrow. Breaking both opens the blossom for 3.5 seconds. Regrowth restores armor, not lost core HP. Repeated failure never heals the boss or deletes earlier progress.

**Attacks:** Root Spear erupts from a marked tile, Canopy Lash sweeps a warned row and Spore Breath sends slow visible clouds with safe gaps. Spore contact applies a brief movement slowdown, never a movement lock that guarantees the next spear. A broken root cancels its own queued attack.

**Defense and payoff:** 1,280 HP. Closed bark takes 20% body damage; the open blossom takes full damage. Wide attacks may damage both feeders if they actually intersect both, but the core receives only one hit per event. Burning visuals do not create a permanent elemental win condition. Pulls cannot uproot Veyra; attacking feeder anchors is the intended way to topple its guard.

**Escalation:** feeder rows alternate, with both new positions shown before they rise. The interval remains long enough for a base fighter to change rows and fire six basics. Optional essences provide faster solutions rather than the only solutions.

**Story:** the full sanctuary visit follows Moonveil. A contaminated irrigation branch has triggered a defense response. Orun helps evacuate the inner grove; Jin subdues the guardian so the contamination can be removed. The recovered living isolation resin gives the observatory team a physical way to insulate damaged relay apparatus.

**Animation needs:** rooted idle, head tracking, independent root growth and spear, lash, spore exhale, feeder sever/regrow, blossom opening, exhausted root fold and renewed peaceful idle.

## Scarlet Dragon Heights

### Azhren the Bellstep Wyrm

**Body:** an enormous red-and-ivory mountain dragon with a long coiled body, clawed forelegs and bronze bell plates along its spine. It is larger than a house but moves in sudden bursts between the ridge's stone perches.

**Movement:** extremely fast and difficult to hit during transit. It spends a predictable breath on a visible perch before the next leap. Its coil, launch and landing are separate animations with continuous travel; it does not silently teleport behind the player.

**Core mechanic:** ring opposing anchor bells during the displayed leap preparation. Each needs two basic hits. They stay armed for 4 seconds and their pitches are different. Activating both produces a visible resonance wave that knocks Azhren out of its armored coil and stuns it on the ground for 2.8 seconds. Normal stun cards cannot replace or extend this full-body collapse, though they can add a small amount to its bell stability meter.

**Attacks:** Bellstep Dive locks a landing lane after a 1,000 ms warning; Ridge Scythe sweeps the closest allied column; Bronze Shards are three separated parryable projectiles. A missed dive leaves a short extra bell-operating opportunity.

**Defense and payoff:** 720 HP. The open throat takes 150% normal damage during the earned stun. The moving body is too high or too fast for floor attacks, and the closed bell mantle prevents core damage. This boss is won through stuns, not by chasing a huge health bar. Every successful stun also fractures one mantle plate for permanent encounter progress.

**Escalation:** below half HP it makes two shorter leaps before preparing its next long dive. The bells remain available and the final long-dive cue is unmistakable. Its reset grants an ordinary baseline fighter enough time to operate both bells.

**Story:** the mountain signal bells have been jammed with contaminated incense deposits. Repairing the physical bell route calms the wyrm and reopens a stable courier path to Astral Ridge. Renzai can contribute dialogue about the local martial tradition without becoming the regional enemy.

**Animation needs:** high-perch coil, perch glance, fast stretched leap, curling turn, dive, claw landing, spinal bell shake, sonic stagger, fully grounded throat exposure, mantle fracture and retreat into the heights.

## Astral Ridge

### Orryx the Falling Observatory

**Body:** a gigantic translucent crystal ray whose back carries detached telescope rings and relay lenses. Its body is solid mineral, with visible internal faults. Three heavy anchor stones orbit beneath it on physical energy tethers.

**Movement:** drifts above the grid and changes row slowly. Its hanging anchors sweep through reachable enemy panels. When grounded it crashes onto the enemy side and remains still until the next lift cycle.

**Core mechanic:** break two anchor tethers to force a landing. A tether becomes vulnerable when its stone settles in the front enemy column, indicated by a steady outline instead of motion blur. Each requires three basic hits or one charge. Broken tethers stay broken until the full recovery cycle, allowing the player to complete the pair without a simultaneous timing test.

**Attacks:** Lens Fall marks a column for descending shards, Orbit Cut swings one reachable anchor across a row and Gravity Draw announces a one-panel legal pull before a separately warned collapse. Pulls never cross territory or move the player onto a broken tile. A tether break cancels that stone's pending swing.

**Defense and payoff:** 1,120 HP. Ground attacks cannot hit the raised body but can hit grounded anchor stones. Ranged attacks deal 25% to the shielded airborne core. Landing deals 8% maximum HP and exposes the fractured underside for 3 seconds at full damage. Stable anchors and the underside occupy different target layers so a blast cannot damage both through one decorative overlap.

**Escalation:** the last intact tether accelerates its orbit slightly, while settled vulnerability stays at least 1.3 seconds. The player always receives a predictable attack window; an all-fast-orbits stalemate is not possible.

**Story:** arrive from Scarlet Dragon Heights with the sanctuary resin. Vaelis has already been confronted after Moonveil, but needs the outer observatory equipment secured before tracing the caldera controller completely. Stabilizing Orryx makes that apparatus usable and authenticates the Solar contract. This moves completion of the observatory analysis into its own regional arc.

**Animation needs:** floating body undulation, separate three-anchor orbit/settle/swing, lens alignment, pull charge, tether snap, heavy landing, fractured underside, slow lift and peaceful departure.

## Solar Dominion

### Aurum Bastion the Procession Titan

**Body:** a four-legged civic guardian shaped like a gilded lion carrying a monumental sun shield. It once protected public processions and hospitals. Its feet span all enemy rows and its raised chest carries the command seal.

**Movement:** very slow forward bracing and lateral shield turns. Each leg has its own weight transfer. It does not dodge or slide like Aurelia.

**Core mechanic:** force the shield to commit to one row, then break a leg lock from another. The shield visibly reallocates toward the row last struck after a 500 ms windup and stays committed for 1.5 seconds. Two front leg locks remain reachable from different lanes. Each needs four basics or one charge while unshielded. Breaking both drops the chest and its shield for 4 seconds.

**Attacks:** Procession Step threatens the nearest allied column; Decree Ray charges the shielded row for 1,100 ms; Lion's Breath fires slow alternating projectiles in the other rows. The ray and breath schedule leaves time to change lanes rather than trapping the player between compulsory hits.

**Defense and payoff:** 1,840 HP, the main endurance fight. A shielded panel takes no damage and clearly blocks the attack; other armor takes 25%. The lowered chest takes full damage, and each leg-lock cycle deals a further 7% maximum HP. Ground attacks can reach the grounded locks, but cannot bypass the raised chest's height. Heavy displacement never moves the fortress.

**Escalation:** below half HP the shield can cover two adjacent enemy rows, leaving the third reachable. Its committed interval increases to 1.9 seconds so the puzzle is harder spatially without demanding faster reactions. A third leg lock becomes reachable; break any two of the three. All three panels have visible lock indicators for this phase.

**Story:** Oren's falsified quarantine orders have trapped the guardian in an obsolete civic defense routine. Aurelia's duel and public commitment happen first. She authorizes Jin to disable the exposed command seal after the mechanical locks fail, protecting nearby hospitals from a destructive full shutdown.

**Animation needs:** four-foot idle, individual leg brace and lock fracture, shield allocation turn, two-row shield extension, chest ray, slow step, knee collapse, shield drop, command-seal shutdown and safe kneeling pose.

## Foundry District

### MAW-09 the Assembly Devourer

**Body:** a towering six-legged industrial crawler with an assembly furnace suspended above the ground and conveyor belts feeding a grinding mouth. Its long legs look more like moving gantries than humanoid limbs. A scavenger command has made it treat occupied worker facilities as recyclable material.

**Movement:** follows a slow, telegraphed path between assembly stations. It can step across two rows with its body while individual legs remain targetable below. After damage, broken legs permanently change its gait and reduce speed.

**Core mechanic:** redirect it beneath its own stamping press. A front-column noise beacon is activated by two basic hits; MAW commits to that row after a visible 1-second targeting scan. When it reaches the press marker, shoot the press latch once. The descending press is warned on the machine's landing panel, with no allied tile beneath it. A correct hit breaks a leg and dumps the furnace low enough to attack.

**Attacks:** Scrap Intake pulls loose objects and slow projectiles toward its mouth, Conveyor Surge sweeps one allied row with readable gaps, and Gantry Step warns a single nearby column. The intake does not steal the player's entire hand, inventory or required quest objects. Redirected player shots cannot hit their original caster without an explicit reflection cue.

**Defense and payoff:** 1,440 HP. Leg hits work normally against their part meters; the elevated belly ignores floor attacks until lowered. Body armor takes 20%. Each press hit deals 10% maximum HP and provides 3 seconds of belly exposure. After two broken legs, the belly remains within ordinary ranged reach for the rest of the fight; presses continue to produce useful stagger windows.

**Escalation:** the second half adds a conveyor pulse before each scan, but beacon locations and press timing stay deterministic. A missed press resets after 3 seconds; no failed timing consumes an irreplaceable charge.

**Story:** ZETA's liberation comes first. It identifies the emergency press routine and chooses to help evacuate workers while Jin stops MAW. The machine's regulator can then be safely recovered for Jin's final armor repair. Their roles do not require ZETA to return to being an obedient tool.

**Animation needs:** six-leg walk with two broken-gait variants, targeting scan, intake mouth, conveyor discharge, individual leg impact/break, press collision, lowered furnace stagger and final controlled power-down.

## Star Raider Anchorage

### Gallowwake the Dock-Eater

**Body:** an enormous armored marine-like salvage leviathan harnessed into a raider docking rig. Its flattened body carries cargo chains, broad fin-claws and several winches. It moves through the anchorage's open freight trench, with its head rising above the grid edge.

**Movement:** very fast horizontal passes and long recoils away from the docks. It slows visibly to plant a grapnel. The body is airborne during a pass and grounded only when chained against a berth. Every pass has a visible origin and destination.

**Core mechanic:** let its grapnel strike an empty marked berth, then jam the attached winch. The grapnel locks a row after a 1,000 ms warning. Dodge away so it catches the berth's bollard instead of Jin. Its winch then enters a front-column panel for 2 seconds; three basic hits or a charge locks the chain. Two locked chains pin the leviathan and stun it for 3.2 seconds. Chain progress persists until the pin, rather than demanding two perfect consecutive dodges.

**Attacks:** Berth Hook is the counter opportunity, Cargo Sweep throws a warned crate through one lane, and Dock Rush is a fast pass following a 1,100 ms wake marker. A hook hit costs ordinary damage and moves Jin at most one legal tile; it never chains directly into an unavoidable rush.

**Defense and payoff:** 1,000 HP. Passes have no grounded core target; ranged hits against the moving armor deal 20%. The chained throat takes 150% during the earned pin. Each successful pin permanently breaks a harness plate. Player tether techniques cannot pull the giant, but can damage a reachable winch. No required essence-specific grapnel is needed.

**Escalation:** after the first pin it makes two passes between grapnels. The hook opportunity itself keeps the same warning and winch window. Fewer openings create pressure without making the counter unreadable.

**Story:** capturing Vorr is the penultimate authored fight. His automated harness releases Gallowwake to destroy the escape dock. The freed navigators identify the berths and help dismantle its controls after Jin pins it. Its defeat secures the route to the central relay; Vorr stays captured.

**Animation needs:** high-speed full-body pass, visible turn/recoil, grapnel deployment, tethered winch movement, chain tension, grounded pin, throat exposure, plate break and freed departure through the trench.

## Central Relay and Calamity Rift

### Draal the Concord Colossus

**Body:** Draal's final Calamity pattern expands through the physical Engine chassis, becoming a massive draconic torso bound into a broken relay ring. Command cables act as grounded limbs and a crystal heart fills the space behind its sternum. This giant body is a final boss state, not a new playable transformation model or a journey inside Jin's mind.

**Movement:** the ring stays anchored. Draal's torso leans across rows, while cables slam and withdraw independently. In the final third the ring lowers and tilts, changing which heart segment is reachable. It never performs a normal tile dash.

**Core mechanic:** interrupt the compulsory-link sequence by breaking exposed command nodes. Three nodes appear one at a time in reachable enemy rows, each with a clear symbol matching the cable preparing to lock a lane. Three basic hits or one charge breaks the current node, cancels that cable's lock and fills one severance pip. Breaking all three drops the heart armor for 4 seconds. A missed node causes a warned attack and then returns in the next cycle; progress on previously broken nodes remains.

**Attacks:** Command Lance warns a row, Cable Verdict slams a column, and Calamity Exhale announces a two-stage sweep. Lanes are temporarily threatened, not permanently removed. The combined schedule always leaves at least one reachable safe tile. The recording uplink was already disabled before the Draal confrontation; these are authored sequences, not a system secretly continuing to collect the player's combat data.

**Defense and payoff:** 2,000 HP for this final giant phase, tuned separately from the earlier humanoid phases. Ring armor takes 15%; the open heart takes full damage. Each completed severance cycle removes 8% maximum HP as the chassis destabilizes. Ground attacks can break grounded command nodes but cannot reach the high heart until the ring lowers. Pull and knockback never move the Engine.

**Escalation:** below one-third HP, two nodes can be visible but only the one with the steady link symbol is conducting. The other is dim and cannot consume a hit. Telegraphs and symbol shapes remain distinct without relying only on color. The final lowered-ring window lets every character reach the heart.

**Story:** retain Draal's sealed and Unbound fights as earlier phases with checkpoints. The Concord Colossus replaces the previously humanoid final Calamity phase. Victory lets the companions remove the compulsory link while Jin prevents destructive shutdown. Draal remains the final enemy; no extra regional creature appears afterward. His later playable Sealed Echo reproduces the stable humanoid combat record, not the external Engine body.

**Animation needs:** ring-bound idle, torso lean, separate cable rise/slam/retract, node opening, heart seal opening, two-stage breath, ring fracture/tilt/lowering, full stagger and controlled collapse. Camera shake must leave tile warnings readable.

## Regional arc additions and rewards

The inner sanctuary, Scarlet Dragon Heights and Astral Ridge are required playable regional arcs rather than optional scenery. They need compact exploration maps, a local task, a visible repair/change and their giant finale. Their order is sanctuary resin → restored mountain signal route → stable observatory apparatus. That chain completes the isolation method and authenticates the Solar contract before Chapter 5. It does not move Kael out of the third region.

Each giant grants a guaranteed regional trophy/material, a fixed progression reward and an immediate visible improvement: a safe road, calm wildlife, functioning machinery or opened crossing. Named allies still share essences through their own trust events. Killing or capturing the regional creature is not the default recruitment mechanism.

New progression flags are boss_stormbell_cleared, boss_gravemaw_cleared, boss_kilnheart_cleared, boss_mirrorback_cleared, boss_rootmother_cleared, boss_bellstep_cleared, boss_orryx_cleared, boss_aurum_cleared, boss_maw09_cleared, boss_gallowwake_cleared and boss_concord_colossus_cleared. These are independent from rival-duel flags. The final flag is part of Draal's defeat, not an additional post-ending gate.

Allow a direct retry with the pre-fight loadout and resources restored. Save at the approach, and offer an explicit rest before a giant if it follows another boss. Revisit victories should remove the dangerous obstruction permanently; rematches belong to optional simulations. The added regions and giant fights expand the original pacing, so the previous 6–8-hour estimate must be revalidated rather than treated as fixed.

## Required implementation boundaries

BossController owns deterministic phases, warnings, counter windows and recovery. BossBody owns multiple grounded/airborne part hit regions, core HP, armor, damage budgets and stability; it is separate from a humanoid Fighter. ArenaMechanism owns posts, mirrors, bells, valves, presses and winches with basic-shot interaction and readable states. CampaignBattleAdapter handles checkpoint/retry, rewards and one-time world changes.

Boss attacks require authored animations and dedicated effects. Part motion changes collision at the same battle-clock moment as the visible pose; cosmetic lean never moves a hit region secretly. Focus, pause and hitstop freeze parts, warning timers and mechanisms. Accessibility settings may lengthen counter windows and warnings without changing the required solution.

Before shipping any boss, verify a victory using Jin alone and common attacks, a low-Ki recovery path, all equipped character kits against its height and armor rules, no multiplied damage from large hitboxes, no permanent stun loop, no unreachable safe tile, interrupted/paused counter behavior, both successful and missed mechanics, and correct post-fight return/save state. The boss's identity should be visible in its animation and counterplay before the HP bar is read.
