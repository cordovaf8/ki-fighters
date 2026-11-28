import atlas from '../../assets/characters/selune/overworld/selune-overworld-atlas.png';
import {createOverworldCharacter} from './createOverworldCharacter.js';
export const {preload:preloadSeluneOverworld,registerAnimations:registerSeluneOverworldAnimations,Actor:SeluneOverworld}=createOverworldCharacter('selune',atlas);
