"""Render the original 'Gathering Storm' score and layered combat Foley.
Requires numpy, scipy, soundfile and imageio-ffmpeg. No network at build time.
"""
from pathlib import Path
import sys, subprocess, json, base64
sys.path.insert(0,str(Path('tmp/audio-tools').resolve()))
import numpy as np
import soundfile as sf
from scipy import signal
import imageio_ffmpeg

SR=32000
ROOT=Path('assets/audio'); FFMPEG=imageio_ffmpeg.get_ffmpeg_exe()
rng=np.random.default_rng(2137)
def load(name):
 p=ROOT/'source-samples'/name
 raw=subprocess.check_output([FFMPEG,'-v','error','-i',str(p),'-f','f32le','-ac','1','-ar',str(SR),'-'])
 a=np.frombuffer(raw,dtype=np.float32).copy(); return a/max(.01,np.max(np.abs(a)))
def filt(a,hz,kind='lowpass'):
 return signal.sosfilt(signal.butter(2,hz,kind,fs=SR,output='sos'),a)
def pitch(a,semitones):
 return np.interp(np.arange(0,len(a),2**(semitones/12)),np.arange(len(a)),a)
def envelope(a,attack=.008,release=.08):
 a=a.copy(); n=min(len(a)//2,int(attack*SR));m=min(len(a)//2,int(release*SR))
 if n:a[:n]*=np.linspace(0,1,n)
 if m:a[-m:]*=np.linspace(1,0,m)
 return a
def save(name,a,music=False):
 folder=ROOT/('music' if music else 'sfx');folder.mkdir(exist_ok=True)
 wav=folder/(name+'.wav');sf.write(wav,a,SR,subtype='PCM_16')
 mp3=folder/(name+'.mp3')
 subprocess.run([FFMPEG,'-v','error','-y','-i',str(wav),'-codec:a','libmp3lame','-b:a','160k' if music else '128k',str(mp3)],check=True)
 return mp3

# 32 bars, D minor; a measured orchestral pulse, piano theme and answering strings.
beat=.6; bar=4*beat; duration=32*bar; mix=np.zeros((int(duration*SR),2))
def add(a,start,level,pan=0):
 # Wrap natural note/reverb tails into the opening for a continuous loop.
 pos=int(start*SR);idx=(np.arange(len(a))+pos)%len(mix)
 np.add.at(mix[:,0],idx,a*level*np.sqrt((1-pan)/2))
 np.add.at(mix[:,1],idx,a*level*np.sqrt((1+pan)/2))
piano={m:load(n+'.mp3') for m,n in [(36,'C2'),(48,'C3'),(57,'A3'),(60,'C4'),(63,'Ds4'),(66,'Fs4'),(69,'A4'),(72,'C5'),(75,'Ds5'),(78,'Fs5')]}
cello=load('cello.wav');violin=load('violin.wav');snare=load('snare.wav');timp=load('timpani.wav');cym=load('cymbal.wav')
def piano_note(m,length):
 root=min(piano,key=lambda k:abs(k-m));a=pitch(piano[root],m-root)[:int((length+.65)*SR)]
 return envelope(a,release=.3)
def string_note(sample,root,m,length):
 a=pitch(sample,m-root); count=int(length*SR)
 if len(a)<count:
  # Repeat a stable middle section with a short crossfade for longer sustains.
  segment=a[int(.5*SR):int(1.5*SR)];a=np.concatenate([a,*([segment]*int(count/len(segment)+1))])
 return envelope(a[:count],.3,.35)
chords=[(38,[50,53,57]),(34,[50,53,58]),(41,[48,53,57]),(36,[48,52,55]),(38,[50,53,57]),(34,[50,53,58]),(43,[50,55,58]),(33,[49,52,57])]
themes=[[(74,0,1.5),(77,2,1),(76,3,1)],[(72,0,2),(69,2.5,1)],[(69,0,1),(72,1.5,1),(77,3,1)],[(76,0,2),(72,2.5,1)],[(74,0,1.5),(81,2,1.5)],[(77,0,1),(74,1.5,2)],[(79,0,1.5),(77,2,1)],[(76,0,1.5),(73,2,1),(69,3,1)]]
for b in range(32):
 start=b*bar;bass,notes=chords[b%8];section=b//8
 add(piano_note(bass,3.7*beat),start,.25,-.16)
 for j,n in enumerate(notes):add(piano_note(n,3.5*beat),start+j*.045,.12,(-.3+j*.3))
 add(string_note(cello,48,bass+12,bar+.12),start,.105,-.3)
 for n in notes[::2]:add(string_note(violin,60,n+12,bar+.12),start,.043,.38)
 for n,at,length in themes[b%8]:
  add(piano_note(n,beat*length),start+at*beat,.23 if section<2 else .27,.16)
  if section in (1,3):add(string_note(violin,60,n,beat*length+.15),start+at*beat,.085,.3)
 # Deep measured drum accents; no springy hi-hat or walking bass pattern.
 for at in ([0,2.5] if section in (1,2) else [0]):
  add(envelope(timp[:int(.85*SR)],release=.2),start+at*beat,.23)
 if section:
  for at in [1,3]:add(snare[:int(.5*SR)],start+at*beat,.065,-.08)
 if b%8==0:add(cym[:int(3*SR)],start,.07,.2)
# Diffuse room reflections rather than an audible bouncing delay.
dry=mix.copy()
for delay,gain in [(.031,.12),(.073,.09),(.127,.055),(.191,.035)]:mix+=np.roll(dry,int(delay*SR),axis=0)[:,::-1]*gain
mix=np.tanh(mix*1.2);mix*=.88/max(np.max(np.abs(mix)),.01)
music=save('gathering-storm',mix,True)

def energy(name,dur,weight=1,charging=False):
 t=np.arange(int(dur*SR))/SR
 white=rng.normal(0,1,len(t));low=filt(white,720);air=filt(white,1900,'highpass')
 if charging:
  env=np.sin(np.pi*np.minimum(t/dur,1))**.7
  phase=2*np.pi*(48*t+50*t*t/dur)
  a=(low*.7+np.sin(phase)*.24+filt(white,3200)*.13)*env
 else:
  env=np.exp(-t/(dur*.27));phase=2*np.pi*(44*t+17*(1-np.exp(-t*25)))
  body=np.sin(phase)*np.exp(-t/(dur*.33))
  a=body*.65*weight+low*2.4*env+air*.14*np.exp(-t/ .025)
  a+=filt(rng.normal(0,1,len(t)),2400)*.3*np.exp(-t/(dur*.5))
 a=envelope(np.tanh(a*1.1),.002,.07)
 # Small room tail supplies space without obscuring attack transients.
 a+=np.roll(a,int(.039*SR))*.08*np.minimum(t/.04,1)
 a*=.82/max(.01,np.max(np.abs(a)))
 return save(name,a)
effects={}
for i in range(3):effects['blast'+str(i)]=energy('blast'+str(i),.47+i*.025)
for name,dur,w,charge in [('bigblast',.95,1.4,False),('beam',1.25,1.2,False),('explode',1.1,1.7,False),('heavy',.42,1.4,False),('hit',.2,.6,False),('punch',.16,.7,False),('guardbreak',.55,.9,False),('clash',.65,.8,False),('charge',.24,.3,True),('beamcharge',.85,.6,True),('transform',1.6,1,True),('teleport',.24,.1,True),('swing',.18,.1,True)]:effects[name]=energy(name,dur,w,charge)
for name in ['parry','block','guard','charged']:
 dur=.55 if name=='parry' else .24;t=np.arange(int(dur*SR))/SR
 a=sum(np.sin(2*np.pi*f*t)*np.exp(-t/(.09+i*.022))/(i+1) for i,f in enumerate([480,793,1217,1831,2573]))
 a+=filt(rng.normal(0,1,len(t)),4500)*.2*np.exp(-t/.012)
 a=envelope(a,.001,.07);a*=.65/np.max(np.abs(a));effects[name]=save(name,a)
# Warm piano stingers replace the loud square-wave UI jingles.
for name,notes in [('select',[74]),('press',[69]),('confirm',[69,74]),('deny',[50,49]),('ready',[62,69,74]),('win',[62,65,69,74]),('lose',[65,64,62,57]),('restore',[65,69,74]),('capture',[62,69]),('technique',[57,62,69]),('powerdown',[62,57,50]),('ko',[38,50])]:
 a=np.zeros(int(2*SR))
 for i,n in enumerate(notes):
  s=piano_note(n,.2 if name in ['select','press'] else .7);start=int(i*.09*SR);count=min(len(s),len(a)-start);a[start:start+count]+=s[:count]*.22
 a=envelope(a,release=.25);effects[name]=save(name,a)
effects['uppercut']=effects['heavy'];effects['crack']=effects['guardbreak'];effects['move']=effects['swing']
bank={'music':music,**effects}
Path('src/assets/audio-bank.js').write_text('// Generated by build-audio.py. Original score and designed effects; see assets/audio/CREDITS.md.\nexport const AUDIO_BANK = '+json.dumps({k:'data:audio/mpeg;base64,'+base64.b64encode(p.read_bytes()).decode() for k,p in bank.items()})+';\n')
# A ready-to-hear comparison: basic shots, charged release, parry, impact, beam.
demo=np.zeros(int(9*SR))
for name,at in [('blast0',.3),('blast1',1),('blast2',1.7),('bigblast',2.7),('parry',4),('heavy',4.8),('beamcharge',5.6),('beam',6.5),('explode',7.7)]:
 a=load('../sfx/'+name+'.mp3');start=int(at*SR);count=min(len(a),len(demo)-start);demo[start:start+count]+=a[:count]*.65
sf.write('output/audio/combat-preview.wav',np.tanh(demo),SR)
print('Rendered',len(effects),'effects and',duration,'seconds of original music.')
