// Voice clips for story conversations. Keyed by speaker and exact text, so a
// reworded line goes back to text only instead of playing the wrong words.
// Jin's voice: Kokoro (Apache-2.0), 70% am_onyx + 30% am_eric, raised by 1.1.
import jinRelayFlashing from '../../assets/voice/jin/goro-relay-flashing.mp3';

const CLIPS = {
  jin: {
    'The relay is flashing again. The lamps went out while I was on the bridge!': jinRelayFlashing,
  },
};

/** The clip for a conversation line, or null when it isn't voiced. */
export const voiceClip = (who, text) => CLIPS[who]?.[text] ?? null;
