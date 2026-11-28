import fs from 'node:fs';
const profiles=JSON.parse(fs.readFileSync('assets/bosses/designs.json'));
let text='# Regional boss moveset tables\n\nExecutable prototype tuning. All times use milliseconds on the battle clock. Attack A/B/C map to four-pose body clips. Counters, exposed states and recovery use separate clips. See README.md for the prototype and integration boundary.\n';
for(const b of profiles){
 text+=`\n## ${b.name}\n\n${b.hp} HP. Closed armor multiplier ${b.armor}; exposed multiplier ${b.exposureMul}; exposure ${b.exposureMs} ms after the 400 ms counter reaction. Counter: ${b.counter.type}. Mechanism rows: ${b.counter.nodes.join(', ')} (zero-based). Each mechanism threshold: ${b.counter.hp} raw damage. Mechanic HP damage: ${b.mechanicDamage*100}% per successful cycle. ${b.counter.windowMs?'Counter-part deadline: '+b.counter.windowMs+' ms.':''}\n\n| Clip | Attack | Warning | Active | Recovery | Damage per hit | Pattern | Parryable |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n`;
 for(const[i,a]of b.attacks.entries())text+=`| attack${'ABC'[i]} | ${a.name} | ${a.telegraphMs} | ${a.activeMs} | ${a.recoveryMs} | ${a.damage} | ${a.pattern} | ${a.parryable?'Yes':'No'} |\n`;
 text+=`\nNormal sequence: A → B → C. Below half HP: ${b.lateSequence.map(i=>'ABC'[i]).join(' → ')}. Defeat flag: ${b.completionFlag}.\n`;
}
fs.writeFileSync('assets/bosses/MOVESETS.md',text);
