# Story voices: paused on 2026-11-25

No voices are in any game. Everything needed to pick this back up is here.

| Character | Status | Voice | Recipe (Kokoro-82M) |
|---|---|---|---|
| Jin | chosen | Onyx + 30% Eric, raised | 70% am_onyx + 30% am_eric, speed 1.12/1.1, resample 1.1 |
| Master Goro | chosen | Michael, older | am_michael, speed 0.92/0.88, resample 0.88 |
| Renzai | not chosen | Onyx, heavy growl was close but muffled; 7 clearer versions made | am_onyx, speed 1.03/0.96, resample 0.96, growl 0.75; clearer versions in `generator/cast4.mjs` |
| Narrator | not cast | | |

Compare pages: `compare.html` (20 Jin voices), `onyx/`, `cast/` (Goro, Renzai), `renzai-deep/`, `renzai-clear/` (latest).

Script size: narrator 79 lines (70 fixed, 7 filled in during play, 2 toll collector speech), about 200 lines in total.

## Make clips again
In a new folder: copy `generator/package.json` and `package-lock.json`, run `npm ci --ignore-scripts`. The model (onnx-community/Kokoro-82M-v1.0-ONNX, `onnx/model.onnx`, 325.5 MB, Apache-2.0) downloads on first use; set `hf.env.allowRemoteModels = true` in the script for that run. Then `node cast4.mjs <that folder> <output folder>` (Renzai), `onyx.mjs` (Jin), `cast.mjs` (Goro).

## Put voices back in Ki Legends Desktop
Copy `desktop-integration/files/*` into the Desktop project, then run `desktop-integration/apply.cjs` from its root. It edits `build.mjs`, `AudioSystem.js` and `OverworldMode.js`, and stops if the code has changed too much. Then `npm run build`.
