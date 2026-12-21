// A single shared stereo room. The choir and foot sounds are generated locally,
// keeping playback independent of the network and of the frame rate.
const TAU = 2*Math.PI;
const sat = x => Math.max(0,Math.min(1,x));
const ease = x => (x=sat(x), x*x*(3-2*x));
const hz = midi => 440 * 2 ** ((midi-69)/12);
const rand = (a,b) => a + Math.random()*(b-a);
const noise = () => Math.random()*2-1;

function gain(ctx,target,value) {
  const g=ctx.createGain();
  g.gain.value=value;
  g.connect(target);
  return g;
}

function pan(ctx,target,amount) {
  if(!ctx.createStereoPanner)return target;
  const p=ctx.createStereoPanner();
  p.pan.value=amount;
  p.connect(target);
  return p;
}

function filter(ctx,target,type,freq,q=.66) {
  const f=ctx.createBiquadFilter();
  f.type=type;
  f.frequency.value=freq;
  f.Q.value=q;
  f.connect(target);
  return f;
}

function room(ctx) {
  const sr=ctx.sampleRate;
  const ir=ctx.createBuffer(2,Math.ceil(sr*3.75),sr);
  // Reflections from the floor, nearest piers, vault and distant stone walls.
  const echoes=[.009,.017,.024,.032,.044,.063,.085,.109,.137];
  const bassDecay=Math.exp(-1.86/sr), trebleDecay=Math.exp(-3.75/sr);
  for(let channel=0;channel<2;channel++) {
    const samples=ir.getChannelData(channel);
    let body=0, tone=0, dc=0, energy=0, bass=1, treble=1;
    const low=1-Math.exp(-TAU*1250/sr), high=1-Math.exp(-TAU*4700/sr);
    const cutoff=1-Math.exp(-TAU*80/sr);
    for(let i=0;i<samples.length;i++) {
      const t=i/sr;
      const n=noise();
      tone+=(n-tone)*high;
      body+=(n-body)*low;
      dc+=(body-dc)*cutoff;
      const v=ease((t-.025)/.067)*((body-dc)*bass+(tone-body)*treble);
      bass*=bassDecay;
      treble*=trebleDecay;
      samples[i]=v;
      energy+=v*v;
    }
    const k=.67/Math.sqrt(energy);
    for(let i=0;i<samples.length;i++)samples[i]*=k;
    echoes.forEach((t,j)=>{
      const i=Math.round(sr*(t+rand(-.001,.001)));
      const a=(j%3===1 ? -1 : 1)*rand(.115,.185)*Math.exp(-6*t);
      samples[i]+=a;
      samples[i+1]+=a*.53;
      samples[i+2]+=a*.19;
    });
  }
  const reverb=ctx.createConvolver();
  reverb.normalize=false;
  reverb.buffer=ir;
  return reverb;
}

// Render a small bank of distinct impacts. Each contains a hard heel, a softer
// delayed sole, low stone resonance and short, irregular leather friction.
function boot(ctx) {
  const sr=24000, buf=ctx.createBuffer(1,sr*.38,sr);
  const data=buf.getChannelData(0);
  const sole=rand(.039,.069), pitch=rand(.91,1.09);
  let rumble=0, mid=0, grit=0;
  for(let i=0;i<data.length;i++) {
    const t=i/sr, s=Math.max(0,t-sole), white=noise();
    rumble+=(white-rumble)*.049;
    mid+=(white-mid)*.19;
    grit+=(white-grit)*.66;
    const heel=ease(t/.0015)*Math.exp(-t/.052);
    const toe=ease(s/.0025)*Math.exp(-s/.044);
    const click=ease(t/.0006)*Math.exp(-t/.009)+.5*ease(s/.0012)*Math.exp(-s/.014);
    const grain=ease(t/.041)*Math.exp(-t/.074)*(.71+.27*Math.sin(142*t));
    const resonant=.22*Math.sin(TAU*pitch*96*t)
      +.14*Math.sin(TAU*pitch*157*t)+.064*Math.sin(TAU*pitch*261*t);
    data[i]=Math.tanh(
      heel*(resonant+1.12*rumble+.6*mid)
      +toe*(.12*Math.sin(TAU*119*pitch*s)+.95*rumble+.48*mid)
      +click*(.58*(grit-mid)+.11*Math.sin(TAU*685*t))
      +grain*(.36*(mid-rumble)+.14*(grit-mid))
    )*ease((.38-t)*32);
  }
  return buf;
}

function mail(ctx) {
  const sr=24000, buf=ctx.createBuffer(1,sr*.4,sr), data=buf.getChannelData(0);
  let low=0,high=0;
  for(let i=0;i<data.length;i++) {
    const t=i/sr, n=noise();
    low+=(n-low)*.22;
    high+=(n-high)*.66;
    data[i]=.29*(high-low)*ease(t/.042)*Math.exp(-t/.09)*ease((.4-t)*20);
  }
  // Individual small metal-on-metal contacts within the swish of cloth.
  for(let j=0;j<17;j++) {
    const offset=Math.floor(rand(0,.186)*sr);
    const pitch=rand(1160,4680), length=rand(.006,.032), amp=rand(.04,.125);
    for(let i=offset;i<Math.min(data.length,offset+sr*.207);i++) {
      const t=(i-offset)/sr;
      data[i]+=amp*ease(t/.0009)*Math.exp(-t/length)*(
        Math.sin(TAU*pitch*t)+.35*Math.sin(TAU*pitch*1.65*t)
      );
    }
  }
  return buf;
}

function air(ctx,target) {
  const sr=12000, length=sr*5, buf=ctx.createBuffer(1,length,sr);
  const samples=buf.getChannelData(0);
  let dark=0,mid=0,bright=0;
  for(let i=0;i<length;i++) {
    const w=noise();
    dark+=(w-dark)*.034;
    mid+=(w-mid)*.154;
    bright+=(w-bright)*.55;
    samples[i]=(mid-dark+.09*(bright-mid))*Math.min(1,i/512,(length-i)/512);
  }
  for(const side of [-1,1]) {
    const source=ctx.createBufferSource();
    source.buffer=buf;
    source.loop=true;
    source.playbackRate.value=side<0 ? .84 : 1.071;
    const flow=gain(ctx,pan(ctx,target,side*.63),.014);
    const wind=ctx.createOscillator();
    wind.frequency.value=side<0 ? .051 : .074;
    wind.connect(gain(ctx,flow.gain,.005));
    wind.start();
    source.connect(flow);
    source.start(0,side<0 ? 0 : 2.13);
  }
}

// Four parts in D minor, with rests, open fifths and suspensions. Numbers are
// MIDI notes. Each row begins with the duration before the next change.
const score=[
  [7.2,38,45,53,57], [6.8,41,48,53,60], [6.2,36,48,55,60],
  [5.6,38,45,50,57], [6.9,43,50,55,58], [7.5,41,48,57,60],
  [5.3, 0,45,52,57], [6.7,38,45,53,62], [6.1,41,48,53,60],
  [7.2,43,50,58,62], [6.4,36,48,55, 0], [7.8,38,45,50,57]
];

// Shape the harmonics of each pitch around the vocal tract's formants. Keeping
// those frequencies fixed as the notes rise avoids the pitch-shifted effect.
function vowel(ctx,f0,open) {
  const real=new Float32Array(54), imag=new Float32Array(54);
  let power=0;
  const peak=(f,center,bw)=>1/(1+((f-center)/bw)**2);
  for(let i=1;i<real.length;i++) {
    const f=i*f0;
    if(f>4600)break;
    const amplitude=(.13
      +1.21*peak(f,open ? 552 : 393,85)
      +.66*peak(f,open ? 1015 : 784,109)
      +.29*peak(f,2430,225)+.13*peak(f,3120,289)
    )/i**1.14;
    imag[i]=amplitude;
    power+=amplitude*amplitude;
  }
  const scale=.36/Math.sqrt(power);
  for(let i=1;i<imag.length;i++)imag[i]*=scale;
  return ctx.createPeriodicWave(real,imag,{disableNormalization:true});
}

function gait(guide) {
  return {phase:guide ? 1.56 : 0,run:0,distance:0,guide};
}

// The cantor crosses the aisle opposite each side altar and waits to the
// left of the last one. Broad transitions allow for the player's own turns.
function cantorPan(distance) {
  const first=ease((distance-8)/7)-ease((distance-16)/6);
  const second=ease((distance-28)/7)-ease((distance-36)/6);
  return .11-.31*first+.11*second-.4*ease((distance-57)/6);
}

export class AbbeyAudio {
  constructor() {
    this.ctx=null;
    this.paused=false;
    this.muted=false;
    this.live=new Set();
    this.waves=new Map();
    this.reset();
  }

  // Called synchronously by the input handler, including on mobile Safari.
  unlock() {
    const Context=globalThis.AudioContext || globalThis.webkitAudioContext;
    if(!Context)return;
    if(this.ctx) {
      if(!this.paused && this.ctx.state!=='running')this.ctx.resume().catch(()=>{});
      return;
    }
    const c=this.ctx=new Context({latencyHint:'interactive'});
    if(!this.paused)c.resume().catch(()=>{});
    const master=this.master=gain(c,c.destination,0);
    const limit=c.createDynamicsCompressor();
    limit.threshold.value=-11;
    limit.knee.value=8;
    limit.ratio.value=3;
    limit.attack.value=.006;
    limit.release.value=.23;
    limit.connect(master);
    const lowCut=filter(c,limit,'highpass',51);
    const hall=room(c);
    hall.connect(lowCut);
    const send=gain(c,hall,.79);
    send.channelCount=1;
    send.channelCountMode='explicit';
    function route(dry,wet) {
      const input=gain(c,gain(c,lowCut,dry),1);
      input.connect(gain(c,send,wet));
      return input;
    }
    this.playerBus=route(.94,.39);
    this.guideBus=filter(c,route(.62,.83),'lowpass',3170);
    this.bellBus=route(.64,.83);
    this.choirBus=route(.32,.84);
    this.voices=filter(c,this.choirBus,'lowpass',2920);
    this.boots=Array.from({length:7},()=>boot(c));
    this.rings=Array.from({length:5},()=>mail(c));
    air(c,lowCut);
    this.nextPhrase=c.currentTime+.13;
    master.gain.setTargetAtTime(this.muted ? 0 : .85,c.currentTime,.065);
    if(this.paused)c.suspend().catch(()=>{});
  }

  setMuted(muted) {
    if(this.muted===!!muted)return;
    this.muted=!!muted;
    if(this.master)this.master.gain.setTargetAtTime(this.muted ? 0 : .85,this.ctx.currentTime,.026);
  }

  pause(paused) {
    this.paused=!!paused;
    const c=this.ctx;
    if(c && c.state!=='closed') {
      (this.paused ? c.suspend() : c.resume()).catch(()=>{});
    }
  }

  reset() {
    for(const src of this.live)src.stop();
    this.live.clear();
    this.player=gait(false);
    this.guide=gait(true);
    this.phrase=0;
    this.nextPhrase=(this.ctx?.currentTime||0)+.12;
  }

  play(src,out,at,duration=0) {
    this.live.add(src);
    src.connect(out);
    src.onended=()=>{
      src.disconnect();
      this.live.delete(src);
    };
    src.start(at);
    if(duration)src.stop(at+duration);
  }

  step(person,dt,distance,speed,gap) {
    // Mirror the planted interval and smoothed stride length in knights.js.
    const v=Math.abs(speed);
    person.run+=(ease((v-1.39)/1.35)-person.run)*(1-Math.exp(-dt*6));
    const d=distance-person.distance;
    const before=Math.floor(person.phase/Math.PI);
    person.phase+=TAU*d/(1.31+.36*person.run);
    person.distance=distance;
    const after=Math.floor(person.phase/Math.PI);
    const c=this.ctx;
    if(!c || this.muted || this.paused || before===after || v<.045 || Math.abs(d)>.46)return;
    const guide=person.guide;
    const side=after%2?1:-1;
    const level=(.68+.32*sat(v/1.3)+.21*person.run)*(guide ? .64/(1+.085*gap) : 1);
    const where=guide ? cantorPan(distance)+.07*side : .138*side;
    this.foot(guide,level,where,guide?gap:0,person.run);
  }

  foot(guide,level,where,gap,run) {
    const c=this.ctx;
    const out=guide ? this.guideBus : this.playerBus;
    const at=c.currentTime+.003+gap/343;
    level*=rand(.9,1.06);
    const panner=pan(c,out,where);
    for(let i=0;i<2;i++) {
      const bank=i ? this.rings : this.boots;
      const source=c.createBufferSource();
      source.buffer=bank[Math.floor(Math.random()*bank.length)];
      source.playbackRate.value=rand(.92,1.06)*(guide ? 1.055 : 1)*(1+.073*run);
      this.play(source,gain(c,panner,level*(i ? .151 : .41)),at+(i ? rand(.014,.047) : 0));
    }
  }

  sing(t,row) {
    const c=this.ctx;
    for(let voice=0;voice<4;voice++) {
      const midi=row[voice+1];
      if(!midi)continue;
      const start=t+rand(.01,.43);
      const duration=row[0]+rand(.54,1.42);
      const envelope=gain(c,this.voices,0);
      const level=[.082,.066,.06,.05][voice];
      const control=envelope.gain;
      control.setValueAtTime(0,start);
      control.linearRampToValueAtTime(level*.42,start+.71);
      control.linearRampToValueAtTime(level,start+rand(1.59,2.18));
      control.linearRampToValueAtTime(level*rand(.63,.93),start+duration*.65);
      control.linearRampToValueAtTime(0,start+duration);
      for(let singer=0;singer<2;singer++) {
        const source=c.createOscillator();
        const freq=hz(midi), key=2*midi+singer;
        if(!this.waves.has(key))this.waves.set(key,vowel(c,freq,singer));
        source.setPeriodicWave(this.waves.get(key));
        source.frequency.value=freq;
        const drift=rand(0,TAU), rate=rand(4.1,5.3), bias=rand(-3,3)+(singer ? 4 : -4);
        const scoop=rand(7,11);
        const tuning=new Float32Array(Math.ceil(duration*40));
        for(let j=0;j<tuning.length;j++) {
          const a=duration*j/tuning.length;
          tuning[j]=bias+4.1*Math.sin(drift+a*1.72)
            +ease(a*.8)*(3+1.6*Math.sin(drift+a*.8))*Math.sin(TAU*a*rate+drift)
            -scoop*Math.exp(-a*5);
        }
        source.detune.setValueCurveAtTime(tuning,start,duration);
        this.play(source,pan(c,envelope,[-.19,.24,-.4,.43][voice]+(singer ? .13 : -.13)),
          start,duration+.02);
      }
    }
  }

  chime(n) {
    const c=this.ctx;
    if(!c || this.muted || this.paused)return;
    const out=pan(c,this.bellBus,n===1 ? .42 : n===2 ? -.42 : 0);
    const notes=n===3 ? [62,69,74] : [n===2 ? 69 : 62];
    const partials=[
      [.5,.45,4.3], [1,1,4.1], [1.003,.32,3.6], [1.192,.14,1.9],
      [1.502,.33,2.67], [2.002,.39,2.33], [2.54,.087,1.6],
      [3.46,.09,1.1], [4.06,.075,.63], [5.1,.039,.32]
    ];
    const start=c.currentTime+.005;
    for(let i=0;i<notes.length;i++) {
      const t=start+i*.657;
      for(const [ratio,level,decay] of partials) {
        const source=c.createOscillator();
        source.frequency.value=hz(notes[i])*ratio;
        const volume=gain(c,out,0);
        volume.gain.setValueAtTime(0,t);
        volume.gain.linearRampToValueAtTime(.115*level/(1+i*.22),t+.012);
        volume.gain.exponentialRampToValueAtTime(.00002,t+decay);
        this.play(source,volume,t,decay+.03);
      }
    }
  }

  update(dt,time,distanceWalked,speed,guideDistanceWalked=0,guideSpeed=0) {
    dt=Math.min(.05,Math.max(0,dt));
    const gap=Math.min(9,Math.max(.8,3.2+guideDistanceWalked-distanceWalked));
    this.step(this.player,dt,distanceWalked,speed,gap);
    this.step(this.guide,dt,guideDistanceWalked,guideSpeed,gap);
    this.score();
  }

  score() {
    if(!this.ctx || this.paused)return;
    const now=this.ctx.currentTime;
    if(now+.39>=this.nextPhrase) {
      const start=Math.max(now+.015,this.nextPhrase);
      const row=score[this.phrase++%score.length];
      this.sing(start,row);
      this.nextPhrase=start+row[0];
    }
  }
}
