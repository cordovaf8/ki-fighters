import {preloadJinOverworld,registerJinOverworldAnimations,JinOverworld} from './JinOverworld.js';
import {preloadGoroOverworld,registerGoroOverworldAnimations,GoroOverworld} from './GoroOverworld.js';
import {preloadRenzaiOverworld,registerRenzaiOverworldAnimations,RenzaiOverworld} from './RenzaiOverworld.js';
import {preloadSoraOverworld,registerSoraOverworldAnimations,SoraOverworld} from './SoraOverworld.js';
import {preloadBrakkaOverworld,registerBrakkaOverworldAnimations,BrakkaOverworld} from './BrakkaOverworld.js';
import {preloadSeluneOverworld,registerSeluneOverworldAnimations,SeluneOverworld} from './SeluneOverworld.js';
import {preloadVorrOverworld,registerVorrOverworldAnimations,VorrOverworld} from './VorrOverworld.js';
import {preloadZetaOverworld,registerZetaOverworldAnimations,ZetaOverworld} from './ZetaOverworld.js';
import {preloadDraalOverworld,registerDraalOverworldAnimations,DraalOverworld} from './DraalOverworld.js';
import {preloadKaelOverworld,registerKaelOverworldAnimations,KaelOverworld} from './KaelOverworld.js';
import {preloadOrunOverworld,registerOrunOverworldAnimations,OrunOverworld} from './OrunOverworld.js';
import {preloadAureliaOverworld,registerAureliaOverworldAnimations,AureliaOverworld} from './AureliaOverworld.js';
import {preloadVaelisOverworld,registerVaelisOverworldAnimations,VaelisOverworld} from './VaelisOverworld.js';
export const playableOverworldRoster={
 'jin':{name:"Jin Arashi",preload:preloadJinOverworld,registerAnimations:registerJinOverworldAnimations,Actor:JinOverworld},
 'goro':{name:"Master Goro",preload:preloadGoroOverworld,registerAnimations:registerGoroOverworldAnimations,Actor:GoroOverworld},
 'redgi':{name:"Renzai",preload:preloadRenzaiOverworld,registerAnimations:registerRenzaiOverworldAnimations,Actor:RenzaiOverworld},
 'sparring':{name:"Sora Kuren",preload:preloadSoraOverworld,registerAnimations:registerSoraOverworldAnimations,Actor:SoraOverworld},
 'brakka':{name:"Brakka",preload:preloadBrakkaOverworld,registerAnimations:registerBrakkaOverworldAnimations,Actor:BrakkaOverworld},
 'selune':{name:"Selune",preload:preloadSeluneOverworld,registerAnimations:registerSeluneOverworldAnimations,Actor:SeluneOverworld},
 'vorr':{name:"Vorr",preload:preloadVorrOverworld,registerAnimations:registerVorrOverworldAnimations,Actor:VorrOverworld},
 'zeta':{name:"ZETA-7",preload:preloadZetaOverworld,registerAnimations:registerZetaOverworldAnimations,Actor:ZetaOverworld},
 'draal':{name:"Draal",preload:preloadDraalOverworld,registerAnimations:registerDraalOverworldAnimations,Actor:DraalOverworld},
 'redhair':{name:"Kael Ignis",preload:preloadKaelOverworld,registerAnimations:registerKaelOverworldAnimations,Actor:KaelOverworld},
 'green':{name:"Orun",preload:preloadOrunOverworld,registerAnimations:registerOrunOverworldAnimations,Actor:OrunOverworld},
 'gold':{name:"Aurelia Sol",preload:preloadAureliaOverworld,registerAnimations:registerAureliaOverworldAnimations,Actor:AureliaOverworld},
 'mage':{name:"Vaelis",preload:preloadVaelisOverworld,registerAnimations:registerVaelisOverworldAnimations,Actor:VaelisOverworld}
};
