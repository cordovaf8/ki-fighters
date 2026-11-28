import atlas from '../../assets/characters/orun/overworld/orun-overworld-atlas.png';
import {createOverworldCharacter} from './createOverworldCharacter.js';
export const {preload:preloadOrunOverworld,registerAnimations:registerOrunOverworldAnimations,Actor:OrunOverworld}=createOverworldCharacter('orun',atlas);
