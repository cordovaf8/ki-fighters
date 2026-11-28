import atlas from '../../assets/characters/vorr/overworld/vorr-overworld-atlas.png';
import {createOverworldCharacter} from './createOverworldCharacter.js';
export const {preload:preloadVorrOverworld,registerAnimations:registerVorrOverworldAnimations,Actor:VorrOverworld}=createOverworldCharacter('vorr',atlas);
