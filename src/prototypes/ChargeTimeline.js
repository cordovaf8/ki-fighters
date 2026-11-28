// Animation prototype only: deterministic battle-clock events, no damage applied.
export const CHARGE_PROTOTYPES = {
  brakka:{name:'Brakka',attack:'Faultslide',accent:'#eaa86d',summary:'A two-hand slam sends erupting rock slabs down one row.',response:'Change rows or cross behind the advancing front.',chargeMs:900,warningMs:350,endMs:4000},
  kael:{name:'Kael Ignis',attack:'Furnace Breath',accent:'#ff9063',summary:'A short flamethrower scorches two panels, then leaves one second of ground fire.',response:'Leave the row, stay beyond the two-panel range, or interrupt the channel.',chargeMs:900,warningMs:350,endMs:4000},
  aurelia:{name:'Aurelia Sol',attack:'Dawn Column',accent:'#ffe49b',summary:'A curtain of sunlight hits every row in one locked column.',response:'Move forward or backward; changing rows will not escape.',chargeMs:900,warningMs:550,endMs:4000},
  vaelis:{name:'Vaelis',attack:'Astral Relay',accent:'#9ae7ec',summary:'Leave a rune, change rows, then fire two shots from the rune’s original position.',response:'Watch the rune’s lane rather than the caster’s lane.',chargeMs:900,warningMs:0,endMs:4000},
};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
function sequence(t,start,end,frames){return frames[Math.min(frames.length-1,Math.floor(clamp((t-start)/(end-start))*frames.length))];}
export function sampleCharge(id,time){
 const def=CHARGE_PROTOTYPES[id];if(!def)throw new Error(`Unknown prototype ${id}`);
 const t=clamp(time,0,def.endMs),release=def.chargeMs+def.warningMs;
 const s={id,t,phase:'Ready',frame:0,actorCol:2,actorRow:1,warnings:[],active:[],rocks:[],fire:[],projectiles:[],rune:null,flame:0,column:0,charge:clamp(t/900),release};
 if(t<900){s.phase='Charging';s.frame=sequence(t,0,900,[0,1,2,3]);}
 else if(t<release){s.phase='Warning';s.frame=3;}
 if(id==='brakka'){
  if(t>=900&&t<release)s.frame=t<release-130?3:4;
  for(let c=3;c<6;c++){
   const start=release+(c-3)*140,age=t-start;
   if(t>=900&&t<start)s.warnings.push({col:c,row:1,progress:clamp((t-900)/(start-900))});
   if(age>=0&&age<330)s.rocks.push({col:c,row:1,age});
   if(age>=0&&age<150)s.active.push({col:c,row:1});
  }
  if(t>=release&&t<release+620){s.phase='Rockslide';s.frame=sequence(t,release,release+620,[5,6,7]);}
  else if(t>=release+620&&t<release+1200){s.phase='Recovery';s.frame=sequence(t,release+620,release+1200,[8,9,10,11]);}
 }else if(id==='kael'){
  const end=release+600,expiry=end+1000;
  if(t>=900&&t<release)for(const col of [3,4])s.warnings.push({col,row:1,progress:(t-900)/350});
  if(t>=release&&t<end){s.phase='Channeling';s.frame=4+Math.floor((t-release)/100)%4;s.flame=(t-release)/600;for(const col of [3,4])s.active.push({col,row:1});}
  if(t>=end&&t<expiry){s.phase='Ground fire';s.frame=t<end+500?sequence(t,end,end+500,[8,9,10,11]):0;for(const col of [3,4]){s.fire.push({col,row:1,remaining:expiry-t});s.active.push({col,row:1});}}
 }else if(id==='aurelia'){
  if(t>=900&&t<release)for(let row=0;row<3;row++)s.warnings.push({col:4,row,progress:(t-900)/550});
  if(t>=release&&t<release+250){s.phase='Sunlight impact';s.frame=sequence(t,release,release+250,[4,5,6,7]);s.column=clamp((t-release)/250);for(let row=0;row<3;row++)s.active.push({col:4,row});}
  else if(t>=release+250&&t<release+850){s.phase='Recovery';s.frame=sequence(t,release+250,release+850,[8,9,10,11]);}
 }else{
  if(t>=900&&t<2900){s.rune={col:2,row:1,remaining:2900-t};s.phase='Relay ready';s.frame=t<1100?sequence(t,900,1100,[4,5]):6;}
  if(t>=1100)s.actorRow=1-clamp((t-1100)/300);
  for(const start of [1500,2150]){
   if(t>=start&&t<start+220){s.phase='Remote shot';s.frame=7;}
   const age=t-start;
   if(age>=0&&age<660){const col=2+age/130,hitCol=Math.round(col);s.projectiles.push({col,row:1,age});if(hitCol>=3&&hitCol<6)s.active.push({col:hitCol,row:1});}
  }
  if(t>=2500&&t<3000)s.frame=sequence(t,2500,3000,[8,9,10,11]);
 }
 return s;
}
