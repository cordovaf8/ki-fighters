import fs from 'node:fs';
const regions=[
 ['stormbreak','Stormbreak Highlands','Warm mountain village; cedar green, slate blue, cream, copper details; practical layered clothing and rain wraps.',[
  ['market-steward','Market steward','adult brown-skinned woman, dark braided bun, cream blouse, cedar apron, copper belt clasp'],
  ['terrace-grower','Terrace grower','older tan man, short gray beard, straw hat, slate work tunic, earth-brown trousers'],
  ['clinic-helper','Clinic helper','young dark-skinned woman, short black curls, green wrap coat, cream medical satchel'],
  ['relay-apprentice','Relay apprentice','young light-skinned man, auburn crop, blue-gray overalls, copper goggles above forehead'],
  ['school-neighbor','School neighbor','elderly light-skinned woman, silver bun, plum shawl, long cream skirt, sturdy boots'],
  ['courier-resident','Courier resident','brown-skinned adult with short dark hair, teal scarf, tan travel vest, compact shoulder bag'],
  ['roof-mender','Roof mender','stocky medium-skinned woman, black tied hair, rust headwrap, slate padded vest, rolled sleeves']]],
 ['titan-canyon','Titan Canyon','Desert canyon mining settlements; ochre, rust, indigo, stone gray; dust scarves, sturdy civilian workwear.',[
  ['quarry-worker','Quarry worker','broad tan woman, dark braid, ochre work vest, gray trousers, thick gloves'],
  ['freight-clerk','Freight clerk','slim dark-skinned man, short curls, indigo waistcoat, cream sleeves, belt pouch'],
  ['stoneborn-mason','Stoneborn mason','friendly broad nonhuman stone-skinned adult, rounded slate brow plates, rust apron, canvas trousers'],
  ['water-carrier','Water carrier','brown-skinned woman, turquoise headwrap, loose cream tunic, small closed water flask at hip'],
  ['lift-mechanic','Lift mechanic','older pale man, gray mustache, leather cap, copper goggles, ochre overalls'],
  ['road-trader','Road trader','dark-skinned older woman, broad sand hat, terracotta shawl, blue travel skirt'],
  ['mineral-sorter','Mineral sorter','small green reptilian civilian with blunt crest, round muzzle, indigo work shirt, ochre apron, short tail close to body']]],
 ['moonveil','Moonveil Basin','Lakeside shrines and fishing villages; muted teal, silver, lavender, reed beige; soft water-resistant wraps.',[
  ['boatkeeper','Boatkeeper','tan older woman, black-gray braid, teal vest, rolled beige trousers'],
  ['reed-weaver','Reed weaver','dark-skinned woman, silver headscarf, lavender dress, beige work apron'],
  ['shrine-attendant','Shrine attendant','slim pale man, straight dark bob, white and muted blue layered robe'],
  ['lakefolk-fisher','Lakefolk fisher','friendly blue-green amphibian adult, smooth rounded head, fin ears, dark teal tunic, beige sash'],
  ['sluice-tender','Sluice tender','stocky brown-skinned man, short beard, slate cap, blue work jacket, hip tool pouch'],
  ['lantern-maker','Lantern maker','older medium-skinned woman, white bun, plum vest, cream long sleeves, silver belt'],
  ['basin-traveler','Basin traveler','young dark-skinned adult, short hair, pale hood down, sage rain cape, lavender trousers']]],
 ['inferno','Inferno Caldera','Volcanic workshops and hot settlements; charcoal, ember orange, ash cream, burnished brass; heat-resistant civilian clothes.',[
  ['forge-worker','Forge worker','dark-skinned muscular woman, close hair, orange bandanna, charcoal apron, cream trousers'],
  ['furnace-tender','Furnace tender','tan man, black beard, brass goggles, ash coat, orange gloves'],
  ['ashfolk-potter','Ashfolk potter','friendly nonhuman slate-gray skin, small blunt forehead ridges, warm amber eyes, cream shirt, rust apron'],
  ['supply-runner','Supply runner','young brown-skinned woman, dark ponytail, orange short coat, charcoal travel trousers, hip bag'],
  ['heat-medic','Heat medic','older light-skinned man, white short beard, cream hood down, terracotta medical coat'],
  ['glass-artisan','Glass artisan','medium-skinned woman, plum curls, round goggles on head, brass-trimmed charcoal vest'],
  ['shelter-cook','Shelter cook','stocky dark-skinned older woman, cream headwrap, orange apron over dark long tunic']]],
 ['emerald','Emerald Sanctuary','Living forest sanctuary and refugee gardens; moss, cream, plum, warm bark; humans and gentle plantlike or green-skinned residents.',[
  ['garden-tender','Garden tender','brown-skinned woman, braided dark hair, moss dress, cream short apron'],
  ['grovefolk-healer','Grovefolk healer','gentle green-skinned long-eared adult, smooth bald head, cream robe, plum sash'],
  ['seed-keeper','Seed keeper','small friendly bark-skinned humanoid, leafy hair tuft, amber eyes, plum vest, moss trousers'],
  ['refuge-parent','Refuge parent','dark-skinned adult, short black curls, patched cream wrap coat, brown travel bag'],
  ['canopy-carpenter','Canopy carpenter','tan broad man, dark tied hair, moss vest, bark-brown work trousers, cream belt'],
  ['sanctuary-elder','Sanctuary elder','older green-skinned woman, pale vine-like hair, plum shawl, cream skirt'],
  ['herb-gatherer','Herb gatherer','young medium-skinned woman, copper-red bob, cream tunic, green hood down, small belt pouches']]],
 ['scarlet-heights','Scarlet Dragon Heights','Highland temple communities with bells and incense; burgundy, charcoal, cream, muted gold; civilian robes and mountain wraps.',[
  ['bell-tender','Bell tender','tan older man, salt-gray beard, burgundy vest, cream sleeves, charcoal trousers'],
  ['incense-maker','Incense maker','dark-skinned woman, black bun, charcoal dress, red apron, gold clasp'],
  ['temple-steward','Temple steward','pale adult with shaved head, cream robe, burgundy sash, simple sandals'],
  ['ridge-courier','Ridge courier','brown-skinned young woman, short black hair, red scarf, dark travel jacket, shoulder pouch'],
  ['dragonkin-resident','Dragonkin resident','friendly small russet-scaled humanoid, short blunt horns, cream vest, charcoal pants, short close-held tail'],
  ['tea-keeper','Tea keeper','older brown-skinned woman, white braid, muted gold shawl, burgundy skirt'],
  ['temple-carpenter','Temple carpenter','stocky light-skinned man, auburn beard, charcoal headband, burgundy work tunic, cream belt']]],
 ['solar-dominion','Solar Dominion','Sunlit civic capital; ivory, gold, navy, terracotta; dignified everyday clothing, varied classes, no royal battle armor.',[
  ['archive-assistant','Archive assistant','dark-skinned woman, high curly bun, ivory blouse, navy long vest, gold clasp'],
  ['civic-engineer','Civic engineer','brown-skinned man, short hair, terracotta work coat, ivory trousers, small gold goggles'],
  ['market-vendor','Market vendor','stocky tan older woman, patterned gold headwrap, navy dress, ivory apron'],
  ['sunfolk-resident','Sunfolk resident','friendly bronze-skinned nonhuman adult, subtle radial brow ridges, ivory tunic, terracotta sash'],
  ['hospital-orderly','Hospital orderly','pale young man, short blond hair, cream medical coat, navy trousers'],
  ['district-messenger','District messenger','young dark-skinned woman, cropped hair, navy jacket, gold scarf, cream travel bag'],
  ['retired-teacher','Retired teacher','older medium-skinned man, silver curly hair, ivory robe, muted blue shawl, round spectacles']]],
 ['astral-ridge','Astral Ridge','Physical mountain observatories and crystal research outposts; indigo, silver, dusty violet, cream; practical scholars and local residents.',[
  ['observatory-scholar','Observatory scholar','dark-skinned woman, silver hair braid, indigo coat, cream trousers'],
  ['lens-polisher','Lens polisher','tan man, black curls, round goggles, violet work apron over gray tunic'],
  ['ridge-herder','Ridge herder','older brown-skinned woman, cream hood down, slate warm coat, violet sash'],
  ['crystalfolk-resident','Crystalfolk resident','friendly lavender mineral-skinned humanoid, small faceted hair crest, silver tunic, indigo pants, opaque solid body'],
  ['chart-clerk','Chart clerk','light-skinned adult, auburn bob, cream blouse, navy waistcoat, small hip satchel'],
  ['instrument-repairer','Instrument repairer','stocky dark-skinned man, gray beard, slate cap, indigo overalls'],
  ['night-watch-resident','Night watch resident','medium-skinned woman, dark ponytail, silver-gray hood down, violet weather cape, navy trousers']]],
 ['foundry','Foundry District','Industrial worker neighborhoods and coolant galleries; steel blue, faded mustard, charcoal, safety orange; civilians and friendly synthetic workers.',[
  ['assembly-worker','Assembly worker','brown-skinned woman, dark tied hair, faded mustard coveralls, charcoal boots'],
  ['coolant-technician','Coolant technician','dark-skinned man, close hair, blue work coat, orange gloves, belt pouch'],
  ['synthetic-resident','Synthetic resident','friendly humanoid robot, rounded steel-blue head, two small amber eyes, cream work vest, charcoal articulated legs'],
  ['dormitory-cook','Dormitory cook','stocky pale older woman, gray headwrap, orange apron over blue shirt'],
  ['freight-auditor','Freight auditor','tan woman, short black bob, charcoal jacket, mustard scarf, small satchel'],
  ['maintenance-elder','Maintenance elder','older dark-skinned man, silver beard, blue cap, patched mustard overalls'],
  ['freed-traveler','Freed traveler','medium-skinned adult, wavy auburn hair, patched cream coat, slate trousers, modest shoulder bag']]],
 ['raider-anchorage','Star Raider Anchorage','Physical spaceport docks inhabited by workers, stranded travelers and liberated captives; petrol teal, rust, gray, plum; civilian aliens and humans, no pirate combat armor.',[
  ['dock-worker','Dock worker','dark-skinned woman, close hair, rust padded vest, gray cargo trousers'],
  ['alien-navigator','Alien navigator','friendly teal-skinned long-eared adult, short swept crest, plum coat, cream scarf, short tail tucked close'],
  ['cargo-broker','Cargo broker','older tan man, gray beard, petrol waistcoat, rust headwrap, hip pouch'],
  ['port-medic','Port medic','medium-skinned woman, black braided bun, cream coat, teal medical satchel'],
  ['salvage-dealer','Salvage dealer','small friendly copper robot civilian, round dark face with amber eyes, petrol vest, compact sturdy legs'],
  ['stranded-pilot','Stranded pilot','brown-skinned young adult, auburn cropped hair, plum flight jacket, gray trousers, goggles on head'],
  ['rescued-passenger','Rescued passenger','older pale woman, white short curls, patched teal shawl, rust travel skirt, small bag']]],
 ['central-relay','Central Relay and Calamity Rift','Damaged physical relay district; slate, cream, muted cyan, violet; engineers, evacuees and peaceful constructs, solid physical bodies, no ghosts.',[
  ['relay-engineer','Relay engineer','dark-skinned woman, short gray curls, cream utility coat, cyan belt, slate trousers'],
  ['evacuation-steward','Evacuation steward','tan man, dark beard, violet weather jacket, cream scarf, shoulder pouch'],
  ['concord-construct','Concord construct','friendly slim humanoid machine, rounded ivory head with two cyan eyes, slate joints, violet utility vest'],
  ['district-resident','District resident','brown-skinned woman, black long braid, slate dress, cream patched shawl'],
  ['old-network-scholar','Old network scholar','older pale man, silver hair, round spectacles, violet coat, cream trousers'],
  ['restoration-apprentice','Restoration apprentice','young dark-skinned adult, dark tied hair, cyan work vest, slate coveralls'],
  ['relief-courier','Relief courier','green-skinned long-eared civilian woman, short pale hair, cream travel jacket, violet scarf, small slate bag']]],
];
const root='assets/inhabitants';fs.mkdirSync(root,{recursive:true});
const result=regions.map(([id,name,theme,people])=>({id,name,theme,inhabitants:people.map(([key,label,appearance])=>({id:`${id}-${key}`,key,name:label,appearance})),sourceLayout:{columns:12,rows:7,views:['south','north','east'],poses:['idle','walk-a','passing','walk-b']}}));
for(const region of result){const dir=`${root}/${region.id}`;fs.mkdirSync(dir,{recursive:true});
const prompt=`Use case: stylized-concept. Production game pixel-art sprite atlas for a fixed elevated 2.5D exploration camera matching the supplied Jin overworld style reference. The reference is STYLE AND PROPORTION ONLY; none of the civilians should look like Jin or wear fighter costumes.\nREGION: ${region.name}. ${region.theme}\nEXACT SHEET LAYOUT: 12 equal columns by 7 equal rows, 84 complete small full-body sprites. Wide landscape transparent PNG. Every row is ONE distinct civilian repeated in 12 poses. Fixed equal grid cells, no lines. All 7 rows and 12 columns must be filled.\nCOLUMNS 1-4: SOUTH facing toward viewer: relaxed idle, walking left-foot forward, passing-step feet centered, walking right-foot forward. COLUMNS 5-8: NORTH facing away from viewer with back of head and back of clothing: same four poses. COLUMNS 9-12: EAST facing screen RIGHT, side profile: same four poses. West will be generated by mirroring east in code. North sprites must have no front-facing face. Walk frames visibly swing opposite arms and legs, torso upright.\nROW IDENTITIES top to bottom:\n${region.inhabitants.map((p,i)=>`${i+1}. ${p.name}: ${p.appearance}.`).join('\n')}\nStyle: crisp consistent anime adventure pixel art, 3 to 3.5 head tall proportions like reference, compact readable sprites, outlined silhouettes, limited 3-tone shading, mild top-down view with visible tops of shoulders and feet. Everyday inhabitants, relaxed hands, NO weapons, NO fighting stances, no large props that obstruct walk cycles. Same outfit, hair and anatomy across every row. Each full body occupies about 70% of cell height and less than 65% of cell width, feet on same relative baseline; generous empty margins so hair, arms, tails and feet NEVER cross cell borders. Consistent scale across every pose. Ground plane horizontal. No perspective scaling. No scenery, floor, cast shadows, labels, titles, text, borders, extra figures or checkerboard. Background must be genuinely transparent. Render exactly 7 rows, not 6 or 8; exactly 12 columns.`;
fs.writeFileSync(`${dir}/generation-prompt.txt`,prompt+'\n');}
fs.writeFileSync(`${root}/designs.json`,JSON.stringify(result,null,2)+'\n');console.log(`${result.length} regions, ${result.reduce((n,r)=>n+r.inhabitants.length,0)} inhabitants`);
