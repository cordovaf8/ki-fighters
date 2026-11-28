// Checks that Jin's voiced line to Goro plays in the real Windows app (Electron),
// driven by a simulated controller, stops when the player moves on, and leaves
// unvoiced lines silent. Uses a throwaway user-data folder.
//   npm run build && node voice-desktop-check.cjs [screenshot.png]
const { _electron: electron } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const userData = fs.mkdtempSync(path.join(os.tmpdir(), 'ki-voice-userdata-'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const LINE = 'The relay is flashing again. The lamps went out while I was on the bridge!';

(async () => {
  const app = await electron.launch({ args: ['.', '--mute-audio', `--user-data-dir=${userData}`], cwd: __dirname });
  const errors = [];
  try {
    await app.context().addInitScript(`
      window.__pad = { id: 'Xbox Wireless Controller (STANDARD GAMEPAD)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0,0,0,0], vibrationActuator: null,
        buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })) };
      navigator.getGamepads = () => [window.__pad, null, null, null];`);
    const page = await app.firstWindow();
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' || /voice line/.test(m.text())) errors.push(m.text()); });
    await page.reload();
    await page.waitForFunction(() => window.__ki?.S.game?.scene?.isActive('Menu'), null, { timeout: 60000 });
    const press = async (b = 0) => {
      for (const on of [true, false]) { await page.evaluate(([i, v]) => { window.__pad.buttons[i].pressed = v; window.__pad.buttons[i].value = +v; }, [b, on]); await sleep(on ? 90 : 130); }
    };
    const state = () => page.evaluate(() => {
      const { S } = window.__ki, d = S.story.dialog, v = S.audio.voiceLine;
      return { state: S.story.state, near: S.story.near?.id, line: d?.lines[d.i]?.[1], done: d && d.shown >= d.full.length, voice: !!v, playing: !!v?.source, sec: v?.source?.buffer.duration, ctx: S.audio.ctx?.state };
    });
    const until = async (fn, what, ms = 20000) => { const t = Date.now(); for (;;) { const s = await state(); if (fn(s)) return s; if (Date.now() - t > ms) throw new Error(`timed out: ${what} ${JSON.stringify(s)}`); await sleep(40); } };
    const next = async () => { await until((s) => s.done, 'text finishes'); await press(); };

    await press();
    await page.waitForSelector('[data-act=story].kfocus'); await press();
    await page.waitForSelector('[data-act=story-new].kfocus'); await press();
    await until((s) => s.state === 'dialog', 'intro', 60000);
    for (let i = 0; i < 4; i++) { assert.equal((await state()).voice, false, 'intro lines are not voiced'); await next(); }
    await until((s) => s.state === 'explore', 'explore');
    await sleep(800);

    const talk = async () => {
      await page.evaluate(() => { const st = window.__ki.S.story; st.player.x = 8.4; st.player.z = 5.9; st.player.y = 1.5; });
      await until((s) => s.near === 'goro', 'next to Goro');
      await press();
      const s = await until((x) => x.state === 'dialog', 'Goro talks');
      assert.equal(s.voice, false, 'Goro is not voiced');
      await next();
      return until((x) => x.line === LINE && x.playing, 'Jin speaks', 4000);
    };
    const s = await talk();
    assert.equal(s.ctx, 'running');
    assert.ok(Math.abs(s.sec - 3.6) < 0.2, `clip length ${s.sec}`);
    if (process.argv[2]) await page.screenshot({ path: process.argv[2] });
    const peak = await page.evaluate(async () => {
      const a = window.__ki.S.audio, an = a.ctx.createAnalyser(), d = new Float32Array(2048); let p = 0;
      a.voiceLine.gain.connect(an);
      for (let i = 0; i < 25; i++) { an.getFloatTimeDomainData(d); for (const v of d) p = Math.max(p, Math.abs(v)); await new Promise((r) => setTimeout(r, 40)); }
      return p;
    });
    assert.ok(peak > 0.1, `the clip is audible (peak ${peak})`);
    const ended = await until((x) => !x.voice, 'the clip ends by itself', 6000);
    assert.equal(ended.line, LINE, 'the text waits for the player');
    for (let i = 0; i < 4; i++) { await next(); assert.equal((await state()).voice, false, "Goro's lines are not voiced"); }
    // "Not yet", then talk again and skip on: the clip must stop.
    await page.waitForSelector('[data-act=story-choice].kfocus');
    await press(13); await press();
    await until((x) => x.state === 'explore', 'left the conversation');
    await sleep(300);
    const again = await talk();
    assert.ok(again.playing);
    await press(); // finish the text: the voice keeps going
    if ((await state()).line === LINE) { assert.equal((await state()).voice, true, 'finishing the text keeps the voice'); await press(); }
    const cut = await state();
    assert.notEqual(cut.line, LINE);
    assert.equal(cut.voice, false, 'moving on stops the voice');
    assert.deepEqual(errors, []);
    console.log(`voice ok: ${s.sec.toFixed(2)} s clip, peak ${peak.toFixed(2)}, ends by itself, stops when skipped`);
  } finally {
    await app.close().catch(() => {});
    fs.rmSync(userData, { recursive: true, force: true });
  }
})().catch((e) => { console.error(e); process.exit(1); });
