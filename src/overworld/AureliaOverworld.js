import atlas from '../../assets/characters/aurelia/overworld/aurelia-overworld-atlas.png';
import {createOverworldCharacter} from './createOverworldCharacter.js';
export const {preload:preloadAureliaOverworld,registerAnimations:registerAureliaOverworldAnimations,Actor:AureliaOverworld}=createOverworldCharacter('aurelia',atlas);
