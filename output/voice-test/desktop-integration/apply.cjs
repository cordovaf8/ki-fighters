const fs=require('fs');
function ed(f,pairs){let s=fs.readFileSync(f,'utf8');const crlf=s.includes('\r\n');if(crlf)s=s.replace(/\r\n/g,'\n');
for(const[a,b]of pairs){if(s.split(a).length!==2)throw new Error(f+': not unique: '+a);s=s.replace(a,()=>b)}
fs.writeFileSync(f,crlf?s.replace(/\n/g,'\r\n'):s)}
ed('build.mjs',[["'.webp': 'dataurl',","'.webp': 'dataurl', '.mp3': 'dataurl',"]]);
ed('src/systems/AudioSystem.js',[["  retire(voice) {\n",`  /** Speak one story line (a data: URI), cutting off whatever line came before it. */
  async playVoice(uri) {
    this.stopVoice();
    if (!this.ctx || !uri) return;
    const line = this.voiceLine = {};
    try {
      const raw = atob(uri.slice(uri.indexOf(',') + 1));
      const bytes = Uint8Array.from(raw, c => c.charCodeAt(0));
      const buffer = await this.ctx.decodeAudioData(bytes.buffer);
      if (this.voiceLine !== line) return; // the player has already moved on
      const source = this.ctx.createBufferSource(), gain = this.ctx.createGain();
      source.buffer = buffer;
      source.connect(gain).connect(this.sfxBus);
      source.onended = () => { source.disconnect(); gain.disconnect(); if (this.voiceLine === line) this.voiceLine = null; };
      Object.assign(line, {source, gain});
      source.start();
    } catch (error) {
      if (this.voiceLine === line) this.voiceLine = null;
      console.warn('Could not play voice line', error);
    }
  }

  stopVoice() {
    const line = this.voiceLine;
    this.voiceLine = null;
    if (!line?.source) return;
    const now = this.ctx.currentTime;
    line.gain.gain.setValueAtTime(1, now);
    line.gain.gain.linearRampToValueAtTime(0, now+.04); // short fade, no click
    line.source.stop(now+.05);
  }

  retire(voice) {
`]]);
const f='src/overworld/OverworldMode.js';let t=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
const imp=t.match(/^import .*story\/script\.js';\n/m);if(!imp)throw new Error('no import');
ed(f,[[imp[0],imp[0]+"import { voiceClip } from '../story/voices.js';\n"],
["    d.i++;\n    if (d.i >= d.lines.length) return this.endDialog();\n    const [who, text] = d.lines[d.i];\n","    d.i++;\n    S.audio.stopVoice();\n    if (d.i >= d.lines.length) return this.endDialog();\n    const [who, text] = d.lines[d.i];\n    S.audio.playVoice(voiceClip(who, text));\n"],
["  closeDialog() {\n    this.dialog = null;\n","  closeDialog() {\n    S.audio.stopVoice();\n    this.dialog = null;\n"],
["  leave() {\n    this.stopLoop();\n    this.stopRain();\n","  leave() {\n    this.stopLoop();\n    this.stopRain();\n    S.audio.stopVoice();\n"]]);
