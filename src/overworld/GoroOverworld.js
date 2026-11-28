import atlas from '../../assets/characters/goro/overworld/goro-overworld-atlas.png';
import {createOverworldCharacter} from './createOverworldCharacter.js';
export const {preload:preloadGoroOverworld,registerAnimations:registerGoroOverworldAnimations,Actor:GoroOverworld} = createOverworldCharacter('goro',atlas);
