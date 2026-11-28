# Regional boss moveset tables

Executable prototype tuning. All times use milliseconds on the battle clock. Attack A/B/C map to four-pose body clips. Counters, exposed states and recovery use separate clips. See README.md for the prototype and integration boundary.

## Raigorn, the Stormbell Colossus

480 HP. Closed armor multiplier 0.2; exposed multiplier 1; exposure 3000 ms after the 400 ms counter reaction. Counter: ground. Mechanism rows: 0, 2 (zero-based). Each mechanism threshold: 24 raw damage. Mechanic HP damage: 8% per successful cycle. 

| Clip | Attack | Warning | Active | Recovery | Damage per hit | Pattern | Parryable |
| --- | --- | --- | --- | --- | --- | --- | --- |
| attackA | Antler Discharge | 1000 | 220 | 900 | 28 | outer-row | No |
| attackB | Forehoof Quake | 850 | 220 | 800 | 24 | column | No |
| attackC | Rainlash | 700 | 420 | 800 | 16 | outer-projectiles | Yes |

Normal sequence: A → B → C. Below half HP: A → A → B → C. Defeat flag: boss_stormbell_cleared.

## Gravemaw, the Canyon Excavator

1200 HP. Closed armor multiplier 0.15; exposed multiplier 1; exposure 3500 ms after the 400 ms counter reaction. Counter: brace. Mechanism rows: 0, 2 (zero-based). Each mechanism threshold: 8 raw damage. Mechanic HP damage: 10% per successful cycle. 

| Clip | Attack | Warning | Active | Recovery | Damage per hit | Pattern | Parryable |
| --- | --- | --- | --- | --- | --- | --- | --- |
| attackA | Freight Ram | 1200 | 300 | 1100 | 32 | aim-row | No |
| attackB | Quarry Hands | 900 | 280 | 800 | 25 | outer-row | No |
| attackC | Stone Spit | 750 | 350 | 900 | 20 | row-projectile | Yes |

Normal sequence: A → B → C. Below half HP: A → B → C. Defeat flag: boss_gravemaw_cleared.

## Kilnheart, the Walking Furnace

1040 HP. Closed armor multiplier 0.2; exposed multiplier 1; exposure 3000 ms after the 400 ms counter reaction. Counter: coolant. Mechanism rows: 0, 2 (zero-based). Each mechanism threshold: 24 raw damage. Mechanic HP damage: 6% per successful cycle. 

| Clip | Attack | Warning | Active | Recovery | Damage per hit | Pattern | Parryable |
| --- | --- | --- | --- | --- | --- | --- | --- |
| attackA | Furnace Roar | 1400 | 380 | 1000 | 30 | sequential-rows | No |
| attackB | Tail Rake | 1000 | 240 | 950 | 28 | front-column | No |
| attackC | Slag Breath | 900 | 800 | 1100 | 10 | row-burn | No |

Normal sequence: A → B → C. Below half HP: A → C → B. Defeat flag: boss_kilnheart_cleared.

## Mourning Crown, the Mirrorback Sovereign

960 HP. Closed armor multiplier 0.15; exposed multiplier 1; exposure 3200 ms after the 400 ms counter reaction. Counter: mirror. Mechanism rows: 0, 2 (zero-based). Each mechanism threshold: 8 raw damage. Mechanic HP damage: 8% per successful cycle. 

| Clip | Attack | Warning | Active | Recovery | Damage per hit | Pattern | Parryable |
| --- | --- | --- | --- | --- | --- | --- | --- |
| attackA | Crown Ray | 1300 | 350 | 1000 | 30 | outer-row | No |
| attackB | Flipper Wash | 950 | 280 | 1000 | 24 | outer-row | No |
| attackC | Reedwake | 850 | 700 | 1100 | 14 | tile | No |

Normal sequence: A → B → C. Below half HP: A → A → B → C. Defeat flag: boss_mirrorback_cleared.

## Rootmother Veyra

1280 HP. Closed armor multiplier 0.2; exposed multiplier 1; exposure 3500 ms after the 400 ms counter reaction. Counter: roots. Mechanism rows: 0, 2 (zero-based). Each mechanism threshold: 24 raw damage. Mechanic HP damage: 0% per successful cycle. Counter-part deadline: 4000 ms.

| Clip | Attack | Warning | Active | Recovery | Damage per hit | Pattern | Parryable |
| --- | --- | --- | --- | --- | --- | --- | --- |
| attackA | Root Spear | 1000 | 220 | 950 | 26 | tile | No |
| attackB | Canopy Lash | 1050 | 300 | 1000 | 24 | aim-row | No |
| attackC | Spore Breath | 1000 | 700 | 1100 | 14 | row-projectile | No |

Normal sequence: A → B → C. Below half HP: A → B → C. Defeat flag: boss_rootmother_cleared.

## Azhren, the Bellstep Wyrm

720 HP. Closed armor multiplier 0; exposed multiplier 1.5; exposure 2800 ms after the 400 ms counter reaction. Counter: bells. Mechanism rows: 0, 2 (zero-based). Each mechanism threshold: 16 raw damage. Mechanic HP damage: 0% per successful cycle. Counter-part deadline: 4000 ms.

| Clip | Attack | Warning | Active | Recovery | Damage per hit | Pattern | Parryable |
| --- | --- | --- | --- | --- | --- | --- | --- |
| attackA | Bellstep Dive | 1800 | 230 | 1000 | 30 | aim-row | No |
| attackB | Ridge Scythe | 950 | 250 | 1000 | 24 | front-column | No |
| attackC | Bronze Shards | 750 | 550 | 1200 | 16 | row-projectile | Yes |

Normal sequence: A → B → C. Below half HP: B → C → A. Defeat flag: boss_bellstep_cleared.

## Orryx, the Falling Observatory

1120 HP. Closed armor multiplier 0.25; exposed multiplier 1; exposure 3000 ms after the 400 ms counter reaction. Counter: anchors. Mechanism rows: 0, 2 (zero-based). Each mechanism threshold: 24 raw damage. Mechanic HP damage: 8% per successful cycle. 

| Clip | Attack | Warning | Active | Recovery | Damage per hit | Pattern | Parryable |
| --- | --- | --- | --- | --- | --- | --- | --- |
| attackA | Lens Fall | 1100 | 350 | 950 | 26 | column | No |
| attackB | Orbit Cut | 1000 | 300 | 900 | 24 | aim-row | No |
| attackC | Gravity Draw | 1100 | 350 | 1000 | 28 | tile | No |

Normal sequence: A → B → C. Below half HP: B → A → C. Defeat flag: boss_orryx_cleared.

## Aurum Bastion, the Procession Titan

1840 HP. Closed armor multiplier 0.25; exposed multiplier 1; exposure 4000 ms after the 400 ms counter reaction. Counter: locks. Mechanism rows: 0, 1, 2 (zero-based). Each mechanism threshold: 32 raw damage. Mechanic HP damage: 7.000000000000001% per successful cycle. 

| Clip | Attack | Warning | Active | Recovery | Damage per hit | Pattern | Parryable |
| --- | --- | --- | --- | --- | --- | --- | --- |
| attackA | Procession Step | 1100 | 260 | 1100 | 32 | front-column | No |
| attackB | Decree Ray | 1100 | 350 | 1000 | 30 | aim-row | No |
| attackC | Lion Breath | 900 | 500 | 1000 | 18 | outer-projectiles | Yes |

Normal sequence: A → B → C. Below half HP: B → A → C. Defeat flag: boss_aurum_cleared.

## MAW-09, the Assembly Devourer

1440 HP. Closed armor multiplier 0.2; exposed multiplier 1; exposure 3000 ms after the 400 ms counter reaction. Counter: press. Mechanism rows: 0, 1, 2 (zero-based). Each mechanism threshold: 16 raw damage. Mechanic HP damage: 10% per successful cycle. 

| Clip | Attack | Warning | Active | Recovery | Damage per hit | Pattern | Parryable |
| --- | --- | --- | --- | --- | --- | --- | --- |
| attackA | Station Scan | 1400 | 280 | 1100 | 25 | aim-row | No |
| attackB | Conveyor Surge | 1000 | 550 | 1100 | 22 | aim-row | No |
| attackC | Gantry Step | 1100 | 260 | 1100 | 30 | column | No |

Normal sequence: A → B → C. Below half HP: B → A → C. Defeat flag: boss_maw09_cleared.

## Gallowwake, the Dock-Eater

1000 HP. Closed armor multiplier 0.2; exposed multiplier 1.5; exposure 3200 ms after the 400 ms counter reaction. Counter: winches. Mechanism rows: 0, 1, 2 (zero-based). Each mechanism threshold: 24 raw damage. Mechanic HP damage: 0% per successful cycle. 

| Clip | Attack | Warning | Active | Recovery | Damage per hit | Pattern | Parryable |
| --- | --- | --- | --- | --- | --- | --- | --- |
| attackA | Berth Hook | 1000 | 300 | 1100 | 26 | aim-row | No |
| attackB | Cargo Sweep | 1000 | 300 | 1100 | 26 | aim-row | No |
| attackC | Dock Rush | 1100 | 280 | 1000 | 30 | aim-row | No |

Normal sequence: A → B → C. Below half HP: C → C → A → B. Defeat flag: boss_gallowwake_cleared.

## Draal, the Concord Colossus

2000 HP. Closed armor multiplier 0.15; exposed multiplier 1; exposure 4000 ms after the 400 ms counter reaction. Counter: commands. Mechanism rows: 0, 1, 2 (zero-based). Each mechanism threshold: 24 raw damage. Mechanic HP damage: 8% per successful cycle. 

| Clip | Attack | Warning | Active | Recovery | Damage per hit | Pattern | Parryable |
| --- | --- | --- | --- | --- | --- | --- | --- |
| attackA | Command Lance | 1200 | 300 | 1100 | 32 | aim-row | No |
| attackB | Cable Verdict | 1100 | 280 | 1000 | 30 | column | No |
| attackC | Calamity Exhale | 1400 | 650 | 1200 | 26 | sequential-rows | No |

Normal sequence: A → B → C. Below half HP: A → B → A → C. Defeat flag: boss_concord_colossus_cleared.
