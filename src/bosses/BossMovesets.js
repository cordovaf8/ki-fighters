import profiles from '../../assets/bosses/designs.json';
export const bossMovesets=Object.fromEntries(profiles.map(p=>[p.id,p]));
export function getBossMoveset(id){const p=bossMovesets[id];if(!p)throw Error(`Unknown regional boss ${id}`);return p;}
