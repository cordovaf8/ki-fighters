# Ki Legends: The Broken Concord
## Playable campaign blueprint - exploration and grid battles

Proposed campaign canon and build guide, November 23, 2026. These are design
requirements, not features already implemented. Keep the existing one-sitting
arcade ladder as a separate mode.

## 1. What the player does

Play as Jin in a connected sprite-based 2.5D world. Walk through settlements,
roads, mines, forests, temples and industrial facilities. Talk to NPCs, investigate
local trouble, solve simple environmental problems, find techniques and battle
people who have a reason to be there. Confrontations switch to the existing 6x3
tactical grid. The grid represents the same physical location, not entry into a
computer, spirit world or other mandatory alternate realm.

The recurring loop is: explore -> follow a lead -> encounter or puzzle -> learn a
technique -> overcome a local boss -> return to a changed community -> open a route.
Selection pauses, compatible techniques, deck building and readable enemy patterns
provide the battle-system identity. Exploration gives those battles meaning.

First-release scope: Jin as the campaign protagonist; eight chapters plus a short
prologue and epilogue; one main ending with optional-rescue acknowledgments. The
new eleven-region giant-boss plan expands the earlier 6–8-hour scope; revalidate
main-path duration through playtesting. The campaign now includes
[essence bonds and playable companions](ESSENCE_PARTY_SYSTEM.md): Jin physically
resonates with collected character essences only during combat. Exploration always
uses Jin's own sprite and identity. The active
party is Jin plus two equipped essences, with shared resources. Arcade/training
selection remains independent of campaign recruitment. Simultaneous companion
combat remains a later expansion. Essence switching is a design requirement and
has not been implemented yet.

## 2. The story that supports the loop

Thirty years ago Goro severed the Concord network to stop Draal from imposing one
will on its users. This saved worlds but stranded colonies and damaged economies.
Vaelis recently opened a connection he thought was an archive; Draal used it to
regain influence over surviving physical relay infrastructure.

Draal now promises restoration: working gates, reliable power and an end to the
shortages. His agents make communities surrender local control in return. Vorr
supplies stolen cores and forced labor. ZETA-7 guards the reassembly foundry under
stolen command protocols. Compromised relay pylons record guardian combat so Draal
can refine the Engine's control system. Fighting is not a moral failure: the heroes
can disable surveillance and still fight to protect people.

Jin starts by repairing his village's relay. Each lead reveals another community
being exploited through the restoration project. His eventual answer is a network
of locally controlled gates, not another benevolent ruler commanding everyone.

The existing five-boss ladder becomes the arcade retelling. Brakka and Selune are
defensive rivals who become allies; Vorr is an antagonist; ZETA is coerced; Draal
is the final enemy. This is not a tournament where every hero is secretly evil.

The worlds are separate inhabited planets and moons connected by transport gates.
Most of the early campaign uses a regional hub with ordinary roads. Later gates
reach other physical destinations. Gates transport people; they do not create a
special dimension where all fighting must occur.

## 3. Exploration, encounters and persistence

- Fixed-angle exploration uses readable exits, signs, map markers and shortcuts.
- Battles begin through visible hostile patrol contact, accepted duels, scripted
  ambushes or randomized encounters in explicitly dangerous areas.
- Retain the confrontation's physical scenery and context on the battle screen.
- Store the exploration map and return position before battle. On resolution,
  return there, award rewards once, update quests and grant encounter grace.
- Shops, clinics, Goro's courtyard and settled town centers have no hostile random
  encounters. A marked story invasion can temporarily endanger part of a town.
- Generic human foes are knocked out, surrender or flee. Routine victories are
  not described as killing townspeople. Friendly duels are clearly consensual.

Campaign requires persistent saves separate from arcade. Save chapter, quest flags,
map/position, inventory, deck/collection, upgrades, currency, journal and shortcuts.
Autosave at milestones and safe relays; never overwrite the last safe checkpoint
with a boss defeat. Closing the game must not erase the campaign.

Defeat offers a direct boss retry or return to the last safe checkpoint. Restore
the pre-fight loadout/resources on retry. Never lose story items or require a fee
that can block progress. No two-continue campaign limit. Clinics and required boss
checkpoints heal fully. Ordinary resource attrition must not discourage experiments.

Ordinary battles permit fleeing after a brief survival window. Fleeing earns no
victory rewards and returns Jin to a nearby safe position with grace time. Required
duels and bosses give a clear no-flee notice before commitment.

## 4. The connected world

The detailed home-region environment, culture, landmarks, connected map plan and persistent quest changes are defined in [Stormbreak Highlands region guide](STORMBREAK_HIGHLANDS.md).

Stormbreak Village is home: courtyard, clinic, market, technique workbench, Sora's
courier board and damaged relay gate. Its dangerous summit road leads straight to
an abandoned relay yard. Early physical roads and restored crossings connect
Stormbreak, Titan Canyon, Inferno Caldera and Moonveil Basin, in that main-story order.
The sanctuary refuge road branches from the caldera arc. Restored transport gates
later reach the Solar capital and foundry outpost. Players can revisit regions for jobs, dialogue and missed rewards.

The Calamity Rift is a damaged physical relay district with floating debris and
anomalous weather. It appears near the ending; it is not the default combat realm.

## Regional giant finales

Every main region now has a required giant encounter defined in
[Regional giant bosses](REGIONAL_BOSSES.md). These are dedicated oversized enemies
with part hit regions, distinctive movement and counter mechanics, not enlarged
humanoid fighters. Story duels and antagonists remain earlier authored encounters.
Provide a rest/checkpoint between major fights. The final regional giant is Draal
himself in his Engine-bound Calamity phase.

Emerald Sanctuary, Scarlet Dragon Heights and Astral Ridge now receive required
regional arcs between Moonveil and Solar Dominion, each ending with its own giant.
Inferno Caldera remains the third main region. These are design requirements;
giant sprite packs and an executable counter workshop are now available, while
campaign integration, production boss collision and regional maps remain pending.

## 5. Main campaign

### Prologue - Before the Storm

**Place:** Grandmaster Courtyard and Stormbreak market; safe exploration.

Jin and Renzai spar while Goro prepares tea. Sora arrives with an injured courier
and medicine delayed by a failed relay. The clinic's backup battery is running out.

1. Talk to Goro and complete a short training bout: movement, basic/charged blasts,
   block and melee. Teach parry without requiring a perfect parry to progress.
2. Meet medic Mara. Deliver medicine to a nearby home and collect a diagnostic kit.
3. Meet mechanic Tavi at the gate. Inspect its failed regulator and read the route
   board. A replacement remains in the abandoned relay yard.
4. Renzai offers an optional rematch. Declining never blocks the story.

**Result:** Goro ends the lesson without being KO'd. Clinic, workbench and courier
board become services. Required flag: `prologue_complete`.

### Chapter 1 - A Broken Crossing

**Place:** Stormbreak outskirts, switchback road and abandoned relay yard.
**Trouble:** extortionists steal relay parts and sell travelers protection.

1. Tavi marks the yard on the map. Leave by the north path.
2. Fight a scripted Toll Runner tutorial. A second visible patrol can be avoided
   through a side path, introducing exploration choices.
3. Rescue apprentice courier Nemi from a locked maintenance shelter. A nearby
   manual lever opens it; signs and the journal point to the lever.
4. Switch off two jammed ground pylons and collect the regulator from a fixed chest.
5. Fight **Rook Vann**, the crew foreman, at the exit. His hook pulls Jin toward a
   clearly telegraphed heavy punch. A missed hook leaves an attack opening.
6. Rook's damaged grounding rig has agitated **Raigorn, the Stormbell Colossus**,
   blocking the return route. Rest at the cleared shelter, then ground its antler
   discharges through the yard posts to expose its chest. Calm it and clear the road.
7. Return to Tavi, then Mara. Lights return to the clinic and the market changes.

Rook's guaranteed shipping ledger points to a canyon contractor. It is obtained
whether he surrenders or flees; do not require intimidation of a civilian.

**Rewards:** Rapid Barrage, first health upgrade, permanent road shortcut and Nemi's
optional jobs. Main road becomes safe; yard side routes retain optional danger.
**Flags:** `regulator_recovered`, `rook_defeated`, `boss_stormbell_cleared`, `clinic_power_restored`.
**Unlock:** `canyon_route_open`.

### Chapter 2 - The Price of Passage

**Place:** Titan Canyon checkpoint, mine settlement and freight tunnels.
**Trouble:** a contractor working for Vorr uses forged debts to seize workers.

Brakka bars armed outsiders to keep another raid away. He will not leave his people
to investigate the missing wagon that has made his settlement suspicious of Jin.

1. Ask quartermaster Isha about the wagon. Follow three visible cargo markers.
2. Open a freight bypass by aligning a lift brake and collecting its hand crank
   from a fixed workbench. No random item drop controls access.
3. Rescue workers from Debt Collectors. A false order implicates Goro's school.
4. Brakka challenges Jin before opening the relay chamber. Win a nonlethal duel
   teaching guard breaks, close pressure and territory manipulation.
5. Present the ledger and forged order. Expose the contractor and reopen the public
   road. Brakka accepts Jin as someone capable of pursuing the wider operation.
6. After rest and the essence gift, confront **Gravemaw, the Canyon Excavator**,
   driven into the freight route by illegal blasting. Bait its marked ram into
   braced rails, crack its plates and expose the jaw. Brakka protects the workers.

Brakka is a protector, not a hidden slave owner. The duel resolves suspicion and
does not turn him into a villain. Tavi secures the chamber and awakens Jin's armor.

**Rewards:** Meteor Rush, Ground Seize, Brakka's endorsement, permanent **Storm
Awakened** campaign unlock. Actual battle activation still uses the Power Gauge.
**Flags:** `workers_rescued`, `brakka_duel_won`, `boss_gravemaw_cleared`, `canyon_core_secured`.

### Chapter 3 - Ashes and Shelter

**Place:** Inferno Caldera workshops, freight yards and the refuge road toward
Emerald Sanctuary. Inferno Caldera is the third main region visited, after
Stormbreak Highlands and Titan Canyon. Jin meets Kael here before reaching Moonveil.
**Trouble:** Kael intercepts a shipment containing forced workers; Orun needs its
medical cargo for refugees. Vorr's broker has sold the same cargo to both.

The canyon contractor's recovered dispatch ledger identifies the caldera warehouse
holding the workers' next shipment. Sora confirms its route and the restored canyon
crossing opens the journey. This lead requires neither Selune's lenses nor an
observatory visit.

Kael is Goro's former student and an older training-brother figure from Jin's
childhood, not his blood relative. He recognizes Jin immediately but distrusts the
idea that restoring guardian machinery will repair the harm caused by its owners.
See [Kael and Jin](KAEL_AND_JIN.md) for their history and relationship scenes.

1. Find Kael outside the freight yard, where he has stopped a convoy after hearing
   captives inside. He recognizes Jin; a heated reunion becomes an investigation,
   not a mandatory fight between friends. Orun's refuge representative directs Jin
   to Orun at the road's aid station; both conversations stay available afterward.
2. Investigate the broker's warehouse, defeat contractor guards and obtain the
   original manifest. Inspect a fixed transport cell and concealed cargo wall.
   Jin insists on checking the medical containers before Kael destroys the broker's
   routing controller; Kael agrees to help secure the captives first.
3. Free the workers and recover the hidden medicine. Collect the controller's
   damaged isolation capacitor as fixed, nonconsumable evidence. It is separate
   from the medical equipment sent to the refuge. Neither rescue excludes the other.
4. Return medicine to Orun; Kael escorts the workers. During a quiet conversation,
   he explains why he left Goro's school and asks Jin to judge the network by what
   it does to ordinary people. Their disagreement remains honest.
5. Defend the refuge road against **Captain Hesh**, a raider officer with furnace
   attacks. His armored cart remains background set dressing. Kael protects the
   evacuation route while Jin resolves the required grid battle. Afterward Kael
   willingly shares his essence; Orun shares his after the refuge is secured.
6. A rescued worker provides a foundry freight pass and identifies a Solar contract.
   The manifest also traces the broker's relay fittings to Moonveil's submerged
   core. Damaged crossings there block the onward route; Sora marks the basin as
   the next destination. Keep the freight pass for Chapter 5.
7. Before leaving, subdue **Kilnheart, the Walking Furnace**, still chained to the
   overloaded heat exchanger. Use the cooling valves during its inhale to expose
   the furnace heart. A checkpoint separates Hesh from this giant finale.

Kael offers an optional spar and Orun a defensive trial. Neither blocks recruitment
or the story. Kael's gift recognizes Jin's actions without resolving every question
about Goro. Jin remains himself in exploration; the essence activates only in combat.

**Rewards:** Explosive Aura, Mending Breath, Kael's and Orun's essences, foundry
freight pass, isolation-capacitor evidence and a fire/defense technique choice.
That choice affects only the reward, never later access.
**Flags:** `cargo_truth_found`, `captives_freed`, `refuge_defended`,
`kael_essence_bonded`, `orun_essence_bonded`, `isolation_capacitor_recovered`,
`boss_kilnheart_cleared`.

**Unlock:** `moonveil_salvage_lead`, after `boss_kilnheart_cleared`.

### Chapter 4 - What the Lake Remembers

**Place:** Moonveil shore settlement, flooded causeway and memory shrine.
**Trouble:** salvagers damage the submerged core; Selune closes the crossings.

Jin arrives with the caldera manifest. Its source marks match fittings removed from
the shrine, giving Selune a concrete reason to hear his explanation. Kael's criticism
of Goro precedes the historical evidence, letting Jin test it rather than dismiss it.

1. Meet boatkeeper Ena and fix a stalled sluice while keeping relic thieves away.
2. Collect three memory lenses from fixed shrine rooms. Each reflection-switch
   puzzle has a reset lever and readable hint; there is no timing soft-lock.
3. Selune recognizes Jin's armor as a key Draal could exploit. Win her defensive
   duel at the causeway: beams, lane positioning and mirrored projectiles.
   A beam clash is possible but never the only way to damage her.
4. Calm **Mourning Crown, the Mirrorback Sovereign**, at the shrine entrance.
   Redirect its beam with the arena mirrors to break the damaged crown alignment
   and expose its neck. Rest after Selune's duel before this regional finale.
5. Use the lenses together. Records show Goro knowingly stranded outer colonies
   during the severing, and that a recent access signature belongs to Vaelis.
6. Return to Goro. He admits his decision instead of dismissing the record as fake.
   Jin now understands part of Kael's anger without concluding that every choice
   Goro made was malicious. A later optional conversation lets Jin tell Kael directly.
7. At Selune's request, meet Vaelis at Moonveil's shore relay house. He claims the
   signature came from a repair experiment. He examines Chapter 3's recovered
   isolation capacitor, so no new caldera fetch trip is required. Completing the
   trace needs sanctuary insulation, a working mountain signal route and the
   observatory apparatus. His full confession still occurs in Chapter 6.

All shrine fights occur on real walkways, shores and bridges. Selune becomes an ally
and shares her essence after the investigation. Vaelis offers his at the shore meeting,
without exposing his private memories or bypassing his later confession.

**Rewards:** Energy Wave, Mirror Ward, Selune's and Vaelis's essences, safe Moonveil
passage and the next isolation-work lead. The Chapter 3 freight pass remains valid.
**Flags:** `lenses_found`, `selune_duel_won`, `boss_mirrorback_cleared`, `goro_truth_heard`.
**Unlocks:** `observatory_invitation`, `sanctuary_isolation_lead`.

### Chapter 4A - The Roots Beneath the Refuge

**Place:** the inner Emerald Sanctuary, beyond the aid station visited in Chapter 3.
Orun needs the grove's living isolation resin for the relay repairs. Find the
contaminated irrigation branch, relocate residents and redirect clean water through
visible channels. This is a full regional visit with its own hub and exploration.

Fight **Rootmother Veyra** at the resin grove. Break both feeder roots within their
regrowth interval to open the blossom; lost core HP never regenerates. Orun helps
remove the contamination after the guardian folds its roots. The grove becomes
safe and the resin is a guaranteed, nonconsumable progression reward.

**Flags:** `sanctuary_irrigation_restored`, `boss_rootmother_cleared`,
`isolation_resin_secured`. **Unlock:** `scarlet_signal_route`.

### Chapter 4B - The Bells Above the Clouds

**Place:** Scarlet Dragon Heights' temple settlement, bell paths and ridge perches.
The mountain signal route is failing because contaminated incense has jammed its
old bell mechanisms. Help the bell keepers clear two stations and reopen a visible
service bridge. Renzai contributes route and school-history dialogue, not a new
required duel. The repaired signals are needed to reach and synchronize the ridge
observatory apparatus, with physical travel along the opened path.

Fight **Azhren, the Bellstep Wyrm** at the final station. Its huge body moves too
quickly to chase; activate both anchor bells during its leap preparation to earn
a grounded stun and throat-damage window. Remove the remaining contamination,
restore the courier signal and receive the observatory access route.

**Flags:** `temple_bells_repaired`, `boss_bellstep_cleared`, `ridge_route_open`.

### Chapter 4C - A Sky That Holds Its Shape

**Place:** Astral Ridge's physical settlement, crystal paths and outer observatory.
Bring the resin and repaired signal connection to Vaelis. Calibrate two fixed
instruments, help evacuate the exposed platform and trace the loose anchor stones
disturbing the apparatus. These are real machinery and crystal fauna, not a realm
that exists only during battles.

Fight **Orryx, the Falling Observatory**. Break two reachable anchor tethers to
force a landing and expose its underside. After it settles away from the buildings,
Vaelis completes the caldera-controller trace with the recovered capacitor. This
authenticates the Solar contract; the existing freight pass opens the next route.
His assistance still does not replace Chapter 6's mandatory confession.

**Flags:** `boss_orryx_cleared`, `observatory_stabilized`,
`solar_contract_authenticated`. **Unlock:** `solar_route_open`.

### Chapter 5 - The Golden Promise

**Place:** Solar capital, outer housing district and palace service archive.
**Trouble:** Aurelia's restoration project uses foundry equipment; her council
hides its relationship to Vorr. Immediate shutdown would also cut hospital power.

1. Enter with the freight pass; meet archivist Nara in the outer district.
2. Reconnect a neighborhood pump. Its residents sponsor an official petition for
   a meeting with Aurelia; do not assault innocent guards to gain an audience.
3. Aurelia allows conditional archive access. Recover three fixed contracts while
   rogue council security tries to destroy the evidence.
4. Defeat corrupt security chief **Marshal Oren** in the service courtyard.
   Regular royal guards remain neutral; only Oren's private unit attacks.
5. Win Aurelia's formal guardian duel. Her solar attacks teach timing against wide
   danger zones. This earns her trust with the guardian seal.
6. Present the contracts. Aurelia arrests Oren and separates military control while
   keeping hospitals and water systems supplied by a local reserve.
7. Oren's forged orders have left **Aurum Bastion, the Procession Titan**, trapped
   in a civic defense routine. After rest, shift its shield between lanes and break
   unprotected leg locks to lower its chest. Aurelia authorizes safe shutdown of the
   exposed command seal. This giant, rather than another duel, is the regional finale.

Aurelia must confront who paid for her city's comfort. She joins as the person
able to authorize safe isolation, not a ruler whose government vanishes when beaten.

Vaelis decodes the recovered service diagrams and identifies the foundry's binding
receiver. This supplies the technical plan for the next chapter's rescue.

**Rewards:** Piercing Lance, Solar authorization and foundry service diagrams.
**Flags:** `outer_pump_repaired`, `contracts_secured`, `oren_defeated`,
`aurelia_duel_won`, `boss_aurum_cleared`, `solar_seal_received`.

### Chapter 6 - No More Orders

**Place:** ZETA foundry, worker dormitories and coolant galleries.
**Trouble:** ZETA obeys command protocols controlled by Vorr's overseer. Sora learns
some workers may be survivors of her lost convoy.

1. Sora guides Jin through the freight entrance. The pass opens it; an elaborate
   stealth system is not needed to make the chapter playable.
2. Meet technician Pell and evacuate a fixed worker group. One recognizes Sora;
   other convoy members remain missing for optional follow-up jobs.
3. Find override keys in the supervisor office, coolant station and shipping cage.
   All have guaranteed locations and explicit journal hints.
4. Vaelis disables the binding receiver while Pell reroutes coolant. Protect them
   through one officer encounter; then a cutscene completes the receiver change.
5. ZETA follows its last combat order. Win a boss fight with tracking rockets,
   controlled area warnings and openings after heavy attacks.
6. Jin lowers his guard. With the receiver disabled, ZETA rejects Vorr's command
   and opens the worker exit. Freedom follows removal of coercion and a decision;
   beating a machine is not portrayed as magically granting it personhood.
7. Rest with the freed workers, then stop **MAW-09, the Assembly Devourer**, before
   it recycles their exit facility. ZETA identifies the emergency routine; lure the
   tall crawler beneath its own press and break its legs to lower its furnace.
   Recover the output regulator only once the machine is safely disabled.

Vaelis admits to Jin and Selune that he opened Draal's connection. This confession
is mandatory story dialogue, not a hidden optional lore item.

**Rewards:** Tracking Volley, Nova Sphere and ZETA's route records. Bring the foundry
output regulator to Tavi to complete **Tempest Ascended**. Offer safe rest and a
training prompt before the next chapter. The home invasion triggers only after
the player finishes that repair/rest sequence and speaks to Goro; it cannot lock
out the required armor repair or immediately ambush a returning low-health player.
**Flags:** `workers_evacuated`, `overrides_found`, `receiver_disabled`,
`zeta_defeated`, `zeta_freed`, `boss_maw09_cleared`, `vaelis_confessed`, `final_armor_unlocked`.

### Chapter 7 - The Road You Leave Behind

**Place:** Stormbreak, summit relay and Vorr's physical anchorage.
**Trouble:** Draal offers Renzai recognition and a chance to help abandoned colonies.
Renzai fears Jin will repeat Goro's severing. Vorr exploits the dispute to raid home.

1. Return to a localized attack. Rescue Mara's patients and clear two required
   roadblocks. The market becomes safe as soon as these fights end.
2. Follow Renzai to the summit relay. He will not release its guardian link until
   Jin proves he will protect people outside his own home.
3. Win Renzai's required duel, built around melee and parry. In the conversation
   afterward, Jin shares the plan for locally controlled gates. Renzai joins freely;
   do not make him mind-controlled to excuse their disagreement.
4. ZETA's records and Sora's chart lead through a transport gate to Vorr's real
   anchorage. Free detained navigators and recover the stolen regulator.
5. Defeat Vorr, whose stolen-core attacks pressure territory and punish stationary
   play. Rescued navigators close his escape route. Capture him without requiring
   an execution or a cruel dialogue option.
6. Vorr's automated harness releases **Gallowwake, the Dock-Eater**, toward the
   escape berth. After a checkpoint, bait its hooks into empty bollards and jam
   the winches to pin the fast leviathan. The freed navigators dismantle the rig.
7. Recover Draal's control key and open the central relay route.

**Rewards:** Renzai's Afterimage technique, final deck-capacity upgrade, control key.
Optional jobs can locate more of Sora's convoy.
**Flags:** `stormbreak_safe_again`, `renzai_reconciled`, `navigators_freed`,
`vorr_defeated`, `boss_gallowwake_cleared`, `control_key_secured`.

### Chapter 8 - A World That Can Say No

**Place:** damaged central relay streets, maintenance halls and Engine chamber.
**Trouble:** Draal begins compulsory reconnection. He cites every shortage and
betrayal Jin has witnessed as evidence that freedom cannot be trusted.

1. Enter using three mandatory main-path capabilities: Aurelia's authorization,
   ZETA's route records and Selune/Vaelis's isolation method.
2. Cross a short final dungeon with loyalist officers and autonomous custodians.
   Ordinary families have evacuated. Rift weather distorts this physical district.
3. Goro confronts Draal in dialogue and accepts responsibility for the old severing.
   Companions then work at separate physical control stations.
4. Defeat **Guardian Echo**, a material security construct using recorded techniques.
   Its defeat disables the recording uplink. The final battle cannot continue
   feeding Draal new combat data. This is not a journey into Jin's mind.
5. Defeat Draal in three phases with checkpoints: sealed armor and precise
   counters; Unbound with territory pressure; then **Draal, the Concord Colossus**.
   His final Calamity pattern expands through the physical Engine chassis. Break
   exposed command nodes to interrupt lane locks and open the huge crystal heart.
   This is the final regional giant and final enemy, with dedicated boss anatomy
   rather than another humanoid recolor.
6. Jin prevents destructive shutdown while the companions remove the compulsory
   command link. Communities regain local gate control. No optional collectible,
   perfect-parry challenge or side job is required for the main ending.

Draal loses to cooperation, evidence and independent control. Jin does not inherit
the command system as its supposedly kinder ruler. The grid victory remains earned.
**Flags:** `recording_uplink_disabled`, `boss_concord_colossus_cleared`, `draal_defeated`,
`local_control_restored`.

### Epilogue - The Next Crossing

Goro's school reopens, Renzai helps teach, and Sora prepares a supply convoy. Aurelia
accepts local oversight. Selune and Vaelis begin rebuilding trust. ZETA volunteers
for rescue work without accepting an owner. Brakka, Kael and Orun each describe a
concrete improvement in their community. Optional rescues alter these conversations.

Postgame supports unfinished jobs, rare encounters and supervised courtyard boss
simulations. Draal does not simply respawn as the overworld's ruler.

## 6. Regional creatures and authored faction encounters

Each of the 11 main regions now has three exclusive non-human random-enemy types (33 total), described in [REGIONAL_ENEMIES.md](REGIONAL_ENEMIES.md). Sora’s Wayfarer Relays are safe travel hubs using nearby regional populations. The human faction enemies below remain available for authored story confrontations and contracts, not as the default random population.

All of these enemies use enemy-only action state machines, custom animation sets and
authored attack patterns. They do not draw technique cards, refill hands, use
school combinations or copy Jin's full moveset. The detailed action timelines,
animation requirements and AI rules are in [ENEMY_COMBAT.md](ENEMY_COMBAT.md).

Ordinary encounters draw from the area's population and current story state. Do
not randomly spawn named heroes as inexplicable bandits. New enemy NPCs need
distinct costumes, silhouettes, readable tells and nonlethal defeat treatments.

| Enemy NPC | Motive | Battle pattern | Physical location |
| --- | --- | --- | --- |
| Toll Runner | Scouts for the extortion crew | Sling stones, side hops, vulnerable pouch reload | Summit road |
| Bridge Enforcer | Holds stolen supply crossings | Scrap shield, baton sweep, committed shield drive | Relay yard |
| Debt Collector | Enforces forged labor contracts | Destructible chain hook, recoverable pull, shoulder shove | Canyon tunnels |
| Quarry Bruiser | Contractor's hired muscle | Two-handed hammer waves, lobbed rubble, stuck-hammer recovery | Canyon freight routes |
| Relic Scavenger | Steals live guardian components | Fused capacitor bombs, pack discharge, retreat | Shrine approaches, abandoned yards |
| Lens Smuggler | Moves stolen shrine fittings | Directional mirror catch, stored ray, disc jab | Moonveil causeway |
| Furnace Hired Blade | Protects the broker's warehouses | Heated cutter dashes, ground scorch, forced venting | Caldera loading district |
| Thorn Poacher | Harvests living sanctuary armor | Seed snares, net launcher, limited trap placements | Sanctuary outer forest |
| Rogue Sun Warden | Oren's private security | Spear thrust, buckler-focused lance, stance changes | Capital service district |
| Foundry Overseer | Keeps forced workers confined | Deployed rotary cannon, row sequence, mortar and reload | Factory corridors |
| Raider Navigator | Vorr loyalist controlling exits | Beacon feint, blade crosscut, returning physical disc | Anchorage and raid routes |
| Concord Custodian | Physical construct following false orders | Tripod locomotion, scanning pattern, exposed-core vent | Central relay |

Start with three complete custom combatants: Toll Runner, Bridge Enforcer and
Debt Collector. Each requires its own locomotion, windups, attacks, recovery and
defeat clips. Do not share Jin's body drawings or use recolors as the enemy system.
Named main characters appear only in authored confrontations or accepted spars.

### Random encounter rules

- Visible patrols establish danger. Random ambushes supplement them on marked
  dangerous routes; they do not interrupt shopping or conversations.
- Starting tuning: wait 18 seconds of active dangerous-zone movement before the
  first check. Check every 8 seconds at a 20% chance; guarantee a battle after 50
  seconds of eligible movement. Freeze the counter in menus, dialogue or while
  stationary. Adjust after playtesting map sizes and average battle length.
- Victory and escape reset the counter and grant 12 seconds of grace. Entering a
  safe area resets it. Escaping must not immediately trigger another encounter.
- Defeated visible patrols stay cleared until rest or a meaningful region departure.
  Quest guards stay cleared permanently once their saved quest flag is set.
- Restoring a region removes coercive factions from settled routes. Keep repeatable
  danger in marked side routes and contracts. Let the world visibly improve.
- Repaired shortcuts and transport make backtracking manageable without consumables.
- A major roster boss can retain its opponent-themed background because its duel
  happens in that matching location. Generic encounter records explicitly select
  the physical region's arena palette and props. Sharing combat code must never
  send a canyon collector to an unrelated void realm.

### Regional random encounter tables

Weights apply after a dangerous-zone encounter triggers. Safe towns, relays, clinics and resolved quest sites override these tables. Named bosses and human quest guards are authored encounters, not random rolls. Individual species appear only in their home region. A rare postgame migration must be an explicitly authored exception.

| Region | Exclusive enemies and weights |
| --- | --- |
| Stormbreak Highlands | Coilwing 45%; Cragback Ram 20%; Relay Mite 35% |
| Titan Canyon | Dustspitter 45%; Ballast Crab 35%; Shalejaw 20% |
| Moonveil Basin | Mirrorfin 45%; Reedwidow 35%; Moonbell Snail 20% |
| Inferno Caldera | Cinder Newt 45%; Bellows Beetle 35%; Slagback 20% |
| Emerald Sanctuary | Briarhopper 45%; Lanterncap 35%; Rootmaw 20% |
| Scarlet Dragon Heights | Ribbon Serpent 45%; Bellback Gecko 20%; Incense Moth 35% |
| Solar Dominion | Prism Strider 45%; Sunscarab 35%; Brassmane 20% |
| Astral Ridge | Orbit Jelly 35%; Glass Skater 45%; Starquill 20% |
| Foundry District | Rivet Weevil 45%; Slag Roller 35%; Clampjaw 20% |
| Star Raider Anchorage | Scrapgull 45%; Tank Tick 20%; Beacon Ray 35% |
| Central Relay and Calamity Rift | Rift Snail 35%; Phasehound 45%; Concord Sentinel 20% |

These are physical wildlife and constructs affected by local disturbance, habitat pressure or broken controls. Winning repels, stuns or disables them; it does not require killing wildlife. Story repairs reduce random pressure on settled routes. Loot and XP must not create a requirement to repeatedly clear a nesting site.

Later, add complementary enemy pairs as a separate milestone with targeting,
occupancy, AI and projectile-collision support. Do not assume the current one-foe
BattleScene can handle a group simply by placing more sprites on screen.

## 7. Recurring friendly NPCs and optional fights

| NPC | Recurring function | Optional content |
| --- | --- | --- |
| Mara, medic | Clinic, checkpoint, visible proof of restored services | Recover a supply pack from raiders; never fight Mara |
| Tavi, mechanic | Armor, relay and shortcut repairs | Clear a salvage worksite for optional materials |
| Nemi, apprentice courier | Courier board, route hints | Delivery challenge with an untimed completion option |
| Isha, quartermaster | Canyon supplies and worker testimony | Recover a fixed freight crate from a contractor |
| Ena, boatkeeper | Transport and environmental hints | Protect a repair crew from shrine salvagers |
| Nara, archivist | Contracts and history | Find optional records exposing more council misconduct |
| Pell, technician | ZETA receiver and worker exits | Postgame construct-repair contracts |
| Sora Kuren | Refugee routes and convoy search | Prepare a convoy; accepted courier-style spar |
| Goro | Tutorials, safe rematches, technique trials | Rank tests with free retries |
| Renzai | Friend, rival and companion | Opt-in rematches outside chapter 7's required duel |

Friendly spars heal both fighters afterward and use a practice result. They grant
training rewards without putting a death grunt over an injured friend. Ordinary
civilians remain noncombatants. Side jobs combine a specific place, objective and
consequence instead of asking players to kill ten people.

Optional jobs reward technique copies, currency, biographies and nonessential
upgrades. Required gate access, transformations and the main ending stay on the
main path. An optional rescue can improve epilogue dialogue without determining
whether the player receives a coherent ending.

## 8. Progression and technique economy

Use chapter progress, not grinding, to establish required power. Tune bosses for
the minimum rewards guaranteed by the main story. Ordinary encounters add choices
and resources, not mandatory levels before the player is allowed to continue.

Player technique drops are rewards or adaptations learned from enemy behavior.
They do not imply the enemy uses a card deck or executes the player's technique.

Keep the current technique collection, deck and same-school combination rules.
Goro teaches the five-card hand and compatibility limits. Introduce shots and guard
first, rush and territory in the canyon, fire/support around the caldera and refuge,
beams and deflection at Moonveil, then tracking and ultimates at the foundry.

Ordinary victory gives small guaranteed currency plus an archetype-specific drop
chance. Better execution can improve optional payout. Give the first story-critical
technique through an authored encounter or quest. Purchases and duplicate exchanges
prevent unlucky drops from blocking a desired build. No boss requires an optional
random drop to be beatable.

Jin's permanent campaign form unlocks:
1. Base at start.
2. Storm Awakened after chapter 2's restored canyon core.
3. Tempest Ascended after chapter 6's foundry regulator repair.

The Power Gauge still activates forms in battle. These repairs also unlock the
corresponding resonance tiers for collected essences. Battle tier and resources
are shared across the equipped party, so switching supplies no free transformation
or heal. Campaign unlock flags replace arcade win-count rules only in campaign
mode. Keep arcade/training behavior separate.

Do not require flight, swimming, platform jumping or field teleport systems to make
the story function. Readable bridges, lifts, switches, permissions and transport
gates provide manageable progression gates for the first release.

## 9. Implementation contract

Suggested new system boundaries, not claims about existing modules:
- CampaignState: persistent flags, chapter, inventory, upgrades and save migration.
- EssenceSystem: bond events, collection, equipped identities, selected battle lead,
  battle-entry resonance and Focus swaps; preserve shared resources and released
  attack ownership, and always return to Jin before exploration resumes.
- OverworldScene: maps, collision, interactions, exits and stored return positions.
- QuestSystem: objective checks, journal hints, fixed item sources, one-time rewards.
- EncounterSystem: patrols, movement-based random checks, escape and grace periods.
- EnemyActor/EnemyController: enemy-specific animations, action phases, targeting,
  defenses and recovery. No deck or Focus hand; see ENEMY_COMBAT.md. Reuse low-level
  projectile/hazard code without routing every enemy through player techniques.
- CampaignBattleAdapter: prepares BattleScene setup, receives results and returns to
  exploration without advancing the arcade RunSystem ladder.
- DialogueSystem: actor, conditions, text, choices and effects. Required evidence
  appears in main dialogue and remains available through recap interactions.

A quest needs an ID, prerequisites, ordered or parallel objectives, completion
conditions, start/return NPC, markers, guaranteed item sources, one-time rewards,
failure policy and world-state effects. Reentering maps reconstructs NPCs and
patrols from saved flags. Never key progress to a dialogue line number.

Example proposed quest record (not currently loaded by the game):

```json
{
  "id": "c01_restore_clinic",
  "prerequisites": ["prologue_complete"],
  "objectives": [
    {"id": "reach_yard", "type": "enter_map", "target": "relay_yard"},
    {"id": "rescue_nemi", "type": "flag", "target": "nemi_rescued"},
    {"id": "take_regulator", "type": "fixed_item", "target": "clinic_regulator"},
    {"id": "defeat_rook", "type": "battle_win", "target": "boss_rook"},
    {"id": "calm_stormbell", "type": "battle_win", "target": "boss_stormbell"},
    {"id": "return_tavi", "type": "dialogue", "target": "tavi_install_regulator"}
  ],
  "sets": ["clinic_power_restored", "canyon_route_open"],
  "rewards": {"technique": "rapid_barrage", "health_upgrade": 1},
  "rewardOnce": true,
  "defeatPolicy": "retry_or_checkpoint",
  "worldChanges": ["clinic_lights_on", "market_dialogue_updated", "main_road_safe"]
}
```

Every branch must reconnect to the required quest state. Essential items have
guaranteed sources and cannot be sold, discarded or consumed for optional crafting.

## 10. Build order and acceptance criteria

### Milestone A: a complete vertical slice

Build the prologue and chapter 1 before the remaining world. Use five small connected
maps: courtyard, village square, switchback road, relay yard and clinic interior.
Create Goro's tutorial, Tavi/Mara/Nemi dialogue, two ordinary enemy archetypes,
Rook's battle, Raigorn's giant finale in the yard, one fixed item, a switch puzzle,
return travel and persistent saves. Raigorn also proves the separate multi-part
boss body, basic-shot mechanisms and checkpoint/retry contract.
Reuse grid dimensions and the current combat rules.

Done means a fresh player can:
1. Start, explore and understand the first objective.
2. Trigger a physical-world encounter, win or flee, and return to the correct place.
3. Accept a friendly spar without turning that NPC into a random hostile.
4. Lose and retry without losing story progress or essential items.
5. Rescue Nemi, recover the regulator, defeat Rook and calm Raigorn through its
   grounding mechanic without a required rare card or essence.
6. Restore the clinic, see its lights and dialogue change, and open the canyon route.
7. Close and reopen the game with all those changes preserved.
8. Finish without grinding or obtaining a random drop.

### Milestone B: regional progression

Add canyon, then the caldera/refuge arc with Kael and Orun, the first transformation,
technique economy, shortcuts and chapter-aware encounter tables. Check that clearing trouble makes settlements
safer and that backtracking is enjoyable before multiplying regions.

### Milestone C: alliances and the foundry

Add Moonveil, the inner sanctuary, Scarlet Heights and the observatory, each with
its regional giant, then Solar capital and the ZETA rescue. Introduce
Selune, Vaelis, Aurelia and ZETA through their playable roles. Clearly distinguish optional friendly
duels from required confrontations in markers and the journal.

### Milestone D: resolution

Add the home invasion, Renzai, Vorr, central relay, Draal and flag-aware epilogue.
Only then expand to paired enemies and rare variants. Essence recruitment and
switching begin in the opening slice with Goro, then extend alongside each ally's
chapter; they are part of the campaign design rather than a postgame-only system.

## 11. Writing and scope guardrails

- Give each route workers, supplies, maintenance and something worth protecting.
- Never confine battles to a separate realm: roads, mines, shrines, workshops,
  forests and occupied settlements host physical confrontations.
- Named friends do not become unexplained random bandits.
- Essential progress cannot be hidden behind repeatable side contracts.
- Each major local victory improves at least one NPC's ordinary life.
- Preserve moral differences: Goro guilty but caring; Selune protective; Brakka a
  defender; Aurelia responsible but compromised; ZETA coerced; Vorr exploitative;
  Draal deliberately authoritarian. Species does not determine allegiance.
- Finish with local agency and cooperation, not Jin inheriting Draal's control.
