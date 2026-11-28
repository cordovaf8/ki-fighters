# Regional inhabitant sprites

77 distinct civilian designs: seven for each of the 11 campaign regions. Open [preview.html](preview.html) directly in a browser to inspect the regional groups, facings and walking cycles. The movement sandbox demonstrates residents patrolling together. These are population assets and reusable NPC actors; campaign maps and NPC spawning are separate work.

## Movements and files

Every inhabitant has south, west, north and east facings. Each facing supplies one relaxed standing pose and three walking poses. Walking plays A, passing, B, passing. Standing is a still pose. Diagonal travel is normalized and uses a cardinal facing. West mirrors the drawn east view, including costume asymmetries. Combat actions, eight-direction drawings and talking gestures are not included.

There are 1,232 packed frames and 616 standing/walking clips across 77 atlases. Each atlas is 384 × 512 pixels: four 96 × 128 cells across and four directions down, ordered south, west, north, east. Columns are standing, walk A, passing, walk B. Foot anchor: (48,120), normalized origin (0.5,0.9375). One fixed scale per inhabitant, nearest-neighbor processing and no baked-in shadows.

Each regional directory contains untouched source-sheet.png, generation-prompt.txt, source-path.txt and measured source-grid.json. Every inhabitant has atlas.png, contact-sheet.png, manifest.json and frames/ with 16 transparent PNGs. catalog.json and catalog.js index all clips. designs.json records roles, appearances and regional palettes. The full prompt set is the eleven generation-prompt.txt files. Artwork was generated using the built-in ImageGen tool with Jin's overworld contact sheet as a style reference. No CLI or API fallback was used.

The builder detects actual transparent gutters before slicing, removes disconnected alpha debris, scales each inhabitant consistently and aligns actual sole pixels. All 1,232 frames pass nonempty, foot-anchor and clipping checks. No source silhouette touches a slicing boundary after gutter detection.

## Regional populations

| Region | Seven variations |
| --- | --- |
| Stormbreak Highlands | Market steward, terrace grower, clinic helper, relay apprentice, school neighbor, courier resident, roof mender |
| Titan Canyon | Quarry worker, freight clerk, stoneborn mason, water carrier, lift mechanic, road trader, mineral sorter |
| Moonveil Basin | Boatkeeper, reed weaver, shrine attendant, lakefolk fisher, sluice tender, lantern maker, basin traveler |
| Inferno Caldera | Forge worker, furnace tender, ashfolk potter, supply runner, heat medic, glass artisan, shelter cook |
| Emerald Sanctuary | Garden tender, grovefolk healer, seed keeper, refuge parent, canopy carpenter, sanctuary elder, herb gatherer |
| Scarlet Dragon Heights | Bell tender, incense maker, temple steward, ridge courier, dragonkin resident, tea keeper, temple carpenter |
| Solar Dominion | Archive assistant, civic engineer, market vendor, sunfolk resident, hospital orderly, district messenger, retired teacher |
| Astral Ridge | Observatory scholar, lens polisher, ridge herder, crystalfolk resident, chart clerk, instrument repairer, night watch resident |
| Foundry District | Assembly worker, coolant technician, synthetic resident, dormitory cook, freight auditor, maintenance elder, freed traveler |
| Star Raider Anchorage | Dock worker, alien navigator, cargo broker, port medic, salvage dealer, stranded pilot, rescued passenger |
| Central Relay and Calamity Rift | Relay engineer, evacuation steward, Concord construct, district resident, old network scholar, restoration apprentice, relief courier |

These are reusable civilian types, not replacements for named character sprites. Assigning the market steward art to Keva, for example, is a later map/dialogue choice. Civilian aliens and constructs are inhabitants rather than random combat enemies. Safe towns retain their encounter rules.

## Phaser integration

Import from src/overworld/InhabitantOverworld.js. Call preloadInhabitants(this,{regionId:'stormbreak'}) in scene.preload(). Default loading uses embedded lossless WebP atlases for the offline browser build. Omit regionId to load all 77. Supply assetBase only when deliberately loading PNGs by URL.

```js
import {preloadInhabitants, InhabitantOverworld} from './overworld/InhabitantOverworld.js';

// preload()
preloadInhabitants(this, {regionId:'stormbreak'});

// create()
const neighbor = new InhabitantOverworld(
  this, 'stormbreak-market-steward', 250, 320,
  {speed:56, scale:1, bounds:{minX:80,minY:160,maxX:700,maxY:520},
   canMove:(x,y)=>mapIsWalkable(x,y)}
);
neighbor.setPatrol([{x:250,y:320,waitMs:1200},{x:380,y:320,waitMs:900}]);

// update(time,delta)
neighbor.update(delta);

// During dialogue
neighbor.paused = true;
neighbor.faceToward(jin.x,jin.y);
// Resume with neighbor.paused = false.
```

mapIsWalkable is supplied by the owning map. NPC avoidance and dialogue triggers are map responsibilities. Depth follows the feet. Pause the owning scene/update during menus. Manual input: actor.update(delta,{x,y}). Use registerInhabitantAnimations(scene,id) only when driving Phaser's animation manager instead of the actor's distance-based frame driver.

## Rebuild and checks

```text
node build-inhabitant-assets.mjs
node build-inhabitant-overview.mjs
npm test
node inhabitants-runtime-check.cjs
node inhabitants-phaser-check.cjs
```

Browser checks use Playwright and installed Chrome; NODE_PATH may need the bundled runtime node_modules. The preview check covers all 77 atlases and 1,232 foot anchors, moving previews, pause and mobile layout. The Phaser check loads the embedded atlases in the real renderer and exercises NPC actors. Screenshots and the complete overview are under output/inhabitants/.
