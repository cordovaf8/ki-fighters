import atlas from '../../assets/characters/sora/overworld/sora-overworld-atlas.png';
import {createOverworldCharacter} from './createOverworldCharacter.js';
export const {preload:preloadSoraOverworld,registerAnimations:registerSoraOverworldAnimations,Actor:SoraOverworld}=createOverworldCharacter('sora',atlas);
