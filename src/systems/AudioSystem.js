import { VOICES, defeatVoice } from './CharacterVoices.js';
import { AUDIO_BANK } from '../assets/audio-bank.js';

export class AudioSystem {
  constructor(settings) {
    this.settings = settings;
    this.ctx = null;
    this.musicLayer = null;
    this.musicRequested = false;
    this.buffers = {};
    this.active = [];
    this.lastPlay = {};
  }

  /** Browsers only allow audio after a user gesture; call this from a click. */
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.sfxBus = this.ctx.createGain();
      this.musicBus = this.ctx.createGain();
      this.master = this.ctx.createDynamicsCompressor();
      this.master.threshold.value = -8;
      this.master.knee.value = 8;
      this.master.ratio.value = 12;
      this.master.attack.value = .003;
      this.master.release.value = .16;
      this.musicDuck = this.ctx.createGain();
      this.sfxBus.connect(this.master);
      this.musicBus.connect(this.musicDuck).connect(this.master);
      // Compressor attack still lets transients through; this final soft ceiling
      // also protects rapid volleys and simultaneous character defeat voices.
      this.ceiling = this.ctx.createWaveShaper();
      this.ceiling.curve = Float32Array.from({length:8193}, (_, i) => .98*Math.tanh((i/4096-1)/.98));
      this.master.connect(this.ceiling).connect(this.ctx.destination);
      const len = this.ctx.sampleRate;
      this.noiseBuffer = this.ctx.createBuffer(1, len, len);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.applySettings();
      this.ready = Promise.all(Object.entries(AUDIO_BANK).map(async ([name, uri]) => {
        try {
          const raw = atob(uri.slice(uri.indexOf(',') + 1));
          const bytes = Uint8Array.from(raw, c => c.charCodeAt(0));
          this.buffers[name] = await this.ctx.decodeAudioData(bytes.buffer);
        } catch (error) { console.warn(`Could not decode audio: ${name}`, error); }
      })).then(() => { if (this.musicRequested) this.startMusic(); });
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  /** True once the browser has actually let sound start. */
  get running() {
    return !!this.ctx && this.ctx.state === 'running';
  }

  applySettings() {
    if (!this.ctx) return;
    this.sfxBus.gain.value = Math.max(0, Math.min(1, this.settings.sfx ?? .6));
    this.musicBus.gain.value = Math.max(0, Math.min(1, this.settings.music ?? .4)) * .75;
  }

  tone(o) {
    const c = this.ctx;
    if (!c) return;
    const t = c.currentTime + (o.delay || 0);
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = o.type || 'square';
    osc.frequency.setValueAtTime(o.freq, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + o.dur);
    g.gain.setValueAtTime(o.vol ?? 0.15, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + o.dur);
    osc.connect(g).connect(o.bus || this.sfxBus);
    osc.start(t);
    osc.stop(t + o.dur + 0.02);
  }

  noise(o) {
    const c = this.ctx;
    if (!c) return;
    const t = c.currentTime + (o.delay || 0);
    const src = c.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(o.freq || 2000, t);
    filter.frequency.exponentialRampToValueAtTime(Math.max(80, (o.freq || 2000) * 0.2), t + o.dur);
    const g = c.createGain();
    g.gain.setValueAtTime(o.vol ?? 0.2, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + o.dur);
    src.connect(filter).connect(g).connect(o.bus || this.sfxBus);
    src.start(t);
    src.stop(t + o.dur + 0.02);
  }

  play(name, fighter) {
    if (!this.ctx) return;
    const id = typeof fighter === 'string' ? fighter : fighter?.id;
    if (name === 'defeat') { defeatVoice(this, id); return; }
    const now = this.ctx.currentTime;
    const cooldown = {charge:.16, move:.075, press:.045, select:.04}[name] || .018;
    if (now - (this.lastPlay[name] ?? -Infinity) < cooldown) return;
    this.lastPlay[name] = now;
    const key = name === 'blast' ? `blast${Math.floor(Math.random()*3)}` : name;
    const buffer = this.buffers[key];
    if (!buffer) {
      // First-gesture feedback while compressed samples decode. No queued attacks.
      this.noise({dur:.08,vol:.08,freq:900});
      if (['blast','bigblast','heavy'].includes(name)) this.tone({type:'sine',freq:110,to:42,dur:.22,vol:.28});
      return;
    }
    const source = this.ctx.createBufferSource(), gain = this.ctx.createGain();
    source.buffer = buffer;
    const themed = id && ['blast','bigblast','beam','beamcharge','charge','transform','technique'].includes(name);
    const characterPitch = themed ? Math.max(.85, Math.min(1.12, (VOICES[id]?.pitch || 155)/155)) : 1;
    source.playbackRate.value = characterPitch * (name.startsWith('blast') || name==='punch' ? .97+Math.random()*.06 : 1);
    gain.gain.value = ({charge:.16,move:.045,swing:.2,press:.23,select:.3,confirm:.45,hit:.55,punch:.55,blast:.65,bigblast:.85,beam:.72,explode:.85}[name] ?? .6);
    source.connect(gain).connect(this.sfxBus);
    const voice = {source,gain,name};
    const same = this.active.filter(v => v.name === name);
    if (same.length >= (name === 'blast' ? 5 : 3)) this.retire(same[0]);
    if (this.active.length >= 24) this.retire(this.active[0]);
    this.active.push(voice);
    source.onended = () => { source.disconnect(); gain.disconnect(); this.active = this.active.filter(v => v !== voice); };
    source.start();
    if (['bigblast','beam','explode','transform','clash'].includes(name)) this.duckMusic();
    return voice;
  }

  retire(voice) {
    const now = this.ctx.currentTime;
    voice.gain.gain.cancelAndHoldAtTime(now);
    voice.gain.gain.linearRampToValueAtTime(0, now+.025);
    voice.source.stop(now+.03);
    this.active = this.active.filter(v => v !== voice);
  }

  duckMusic() {
    if (!this.musicDuck) return;
    const now = this.ctx.currentTime, g = this.musicDuck.gain;
    g.cancelAndHoldAtTime(now);
    g.linearRampToValueAtTime(.66, now+.025);
    g.linearRampToValueAtTime(1, now+.65);
  }

  /** Sampled piano, strings and orchestral percussion; embedded for file:// play. */
  startMusic() {
    this.musicRequested = true;
    if (!this.ctx || this.musicLayer || !this.buffers.music) return;
    const now = this.ctx.currentTime, gain = this.ctx.createGain();
    const source = this.ctx.createBufferSource();
    source.buffer = this.buffers.music;
    source.loop = true;
    // Exact musical boundary avoids MP3 encoder padding drifting the loop.
    source.loopStart = 0; source.loopEnd = Math.min(76.8, source.buffer.duration);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(1, now+1.1);
    source.connect(gain).connect(this.musicBus);
    source.start();
    this.musicLayer = {gain, source};
  }

  stopMusic() {
    this.musicRequested = false;
    const layer = this.musicLayer;
    if (!layer || !this.ctx) return;
    this.musicLayer = null;
    const now = this.ctx.currentTime;
    layer.gain.gain.cancelAndHoldAtTime(now);
    layer.gain.gain.linearRampToValueAtTime(0, now+.4);
    layer.source.onended = () => { layer.source.disconnect(); layer.gain.disconnect(); };
    layer.source.stop(now+.45);
  }
}
