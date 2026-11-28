import atlas from '../../assets/characters/brakka/overworld/brakka-overworld-atlas.png';
import {createOverworldCharacter} from './createOverworldCharacter.js';
export const {preload:preloadBrakkaOverworld,registerAnimations:registerBrakkaOverworldAnimations,Actor:BrakkaOverworld}=createOverworldCharacter('brakka',atlas);
