import atlas from '../../assets/characters/renzai/overworld/renzai-overworld-atlas.png';
import {createOverworldCharacter} from './createOverworldCharacter.js';
// Renzai's combat roster ID is 'redgi'; his asset pack uses his character name.
export const {preload:preloadRenzaiOverworld,registerAnimations:registerRenzaiOverworldAnimations,Actor:RenzaiOverworld} = createOverworldCharacter('renzai',atlas);
