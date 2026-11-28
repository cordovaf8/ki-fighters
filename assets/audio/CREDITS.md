# Audio: Gathering Storm

The game uses an original 32-bar, 100 BPM D-minor composition, **Gathering Storm**, arranged and rendered for Ki Legends. Piano theme, sustained cello/violin harmony, deep percussion and room reflections form a 76.8-second looping score. Combat sounds are original layered noise, low-frequency pressure sweeps and inharmonic resonances; menu cues use the sampled piano.

Instrument source credits:

- **Salamander Grand Piano**, Alexander Holm, Yamaha C5 recordings. Distributed under [Creative Commons Attribution 3.0](https://creativecommons.org/licenses/by/3.0/). Samples obtained from the [Tone.js Salamander distribution](https://github.com/Tonejs/audio/tree/master/salamander). Modified through repitching, envelopes, mixing and room processing.
- **VSCO 2 Community Edition**, Versilian Studios / Sam Gossner and Simon Dalzell; sample cutting by Elan Hickler / Soundemote. [Official repository](https://github.com/sgossner/VSCO-2-CE/tree/SFZ), CC0 Universal. Complete license in `source-samples/VSCO-LICENSE.txt`. Cello, violin, snare, timpani and cymbal recordings repitched, enveloped and mixed into the score.

`build-audio.py` reproduces the audio from the included source samples, using NumPy, SciPy, SoundFile and imageio-ffmpeg. Generated MP3 files are embedded in `src/assets/audio-bank.js`; normal `npm run build` requires no audio tools or network. WAV masters are included alongside the MP3s. Existing character defeat voices remain character-specific procedural vocals.

Open `preview.html` to audition the music and combat demo. Music and effects keep separate in-game volume controls. Heavy attacks briefly lower music, and a master compressor controls overlapping attacks.
