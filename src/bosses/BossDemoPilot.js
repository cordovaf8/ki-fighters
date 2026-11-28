/** Basic-shot-only workshop demonstrator. Uses the same move/fire interfaces. */
export function stepBossDemo(e){
 if(e.paused||!e.alive||e.player.hp<=0)return;
 const danger=['telegraph','active'].includes(e.phase)&&(e.phase==='active'||e.until-e.clock<200);
 const threatened=(col,row)=>e.warnings.some(t=>t.col===col&&t.row===row);
 if(danger&&threatened(e.player.col,e.player.row)){
  const safe=[];for(let col=0;col<3;col++)for(let row=0;row<3;row++)if(!threatened(col,row))safe.push({col,row,cost:Math.abs(col-e.player.col)+Math.abs(row-e.player.row)});
  safe.sort((a,b)=>a.cost-b.cost);const t=safe[0];if(t)e.move(Math.sign(t.col-e.player.col),Math.sign(t.row-e.player.row));e.block(threatened(e.player.col,e.player.row));return;
 }
 e.block(false);
 function travel(row){if(e.player.row===row)return true;e.move(0,Math.sign(row-e.player.row));return e.player.row===row;}
 if(e.exposed){if(travel(1))e.shoot();return;}
 if(['counter','defeat'].includes(e.phase))return;
 let available=e.nodes.filter(n=>e.nodeAvailable(n)&&!n.broken&&!n.armed);
 if(e.type==='locks')available=available.filter(n=>!e.shielded(n.row));
 if(e.type==='mirror'){
  const row=e.phase==='telegraph'&&e.attackIndex===0?e.attack.row:0,n=e.nodes.find(n=>n.row===row);
  if(n&&!n.armed&&e.nodeAvailable(n)){if(travel(row))e.shoot();}else travel(1);return;
 }
 if(e.type==='brace'){
  const armed=e.nodes.find(n=>n.armed);if(armed){if(e.phase==='idle')travel(armed.row);return;}
 }
 if(e.type==='press'){
  const armed=e.nodes.find(n=>n.armed);if(armed){if(e.clock<armed.availableUntil&&travel(armed.row))e.shoot();return;}
 }
 if(available.length){const n=available[0];if(travel(n.row))e.shoot();return;}
 if(e.type==='winches'){
  const next=e.nodes.find(n=>!n.broken);if(next&&e.phase==='idle')travel(next.row);return;
 }
 if(travel(1)&&!['bells','commands'].includes(e.type))e.shoot();
}
