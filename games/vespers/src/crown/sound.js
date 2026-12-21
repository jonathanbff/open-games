import {AbbeyAudio} from '../audio.js'
import {bearing,clamp,distance} from './simulation.js'

// The short timber response and plate rattle sit under the blade's much
// brighter, inharmonic ring. Each partial has its own damping time.
const modes={
 block:[[128,.34,.052],[241,.24,.039],[409,.19,.028],[1048,.15,.041],[2274,.104,.061],[3514,.054,.026]],
 parry:[[204,.19,.041],[357,.12,.032],[837,.21,.095],[1402,.153,.137],[2439,.11,.083],[3781,.073,.058],[5694,.036,.043]],
 plate:[[160,.32,.052],[253,.15,.063],[569,.18,.038],[944,.11,.057],[1783,.114,.032],[3428,.055,.024]]
}
const hissPeak=.129
function steel(ctx,kind){
 const sr=24000,hiss=kind==='hiss',parry=kind==='parry'
 const buf=ctx.createBuffer(1,sr*(hiss?.3:parry?.68:.37),sr)
 const samples=buf.getChannelData(0)
 let low=0,mid=0,high=0
 for(let i=0;i<samples.length;i++){
  const t=i/sr,white=Math.random()*2-1
  low+=(white-low)*.053;mid+=(white-mid)*.26;high+=(white-high)*.8
  if(hiss){
   // Turbulence grows and brightens with blade speed. The brightest
   // fraction of the pass is just before the edge meets its target.
   const speed=Math.exp(-((t-hissPeak)**2)/.0031)
   samples[i]=speed*(.94*low+.53*(mid-low)+.196*speed*(high-mid))
  }else{
   const grit=(high-mid)*.79+(mid-low)*.68
   const scrape=parry?.45:.12
   samples[i]=grit*(1.19*Math.exp(-t/.014)+scrape*Math.exp(-((t-.035)**2)/.00065))+
    .74*low*Math.exp(-t/.066)
  }
 }
 if(!hiss){
  for(const [freq,level,decay] of modes[kind]){
   const w=2*Math.PI*freq*(.985+.03*Math.random())/sr
   const fall=Math.exp(-1/(sr*decay))
   let amplitude=level*(.82+.32*Math.random())
   for(let i=0;i<samples.length;i++){
    samples[i]+=Math.sin(w*i)*amplitude
    amplitude*=fall
   }
  }
 }
 for(let i=0;i<samples.length;i++)
  samples[i]=Math.tanh(samples[i])*Math.min(1,i/11,(samples.length-i)/230)
 return buf
}

// Synthetic foley is scheduled against the audio clock, so a brief graphics
// stall cannot stretch a steel impact or change a musical interval.
export class KeepSound extends AbbeyAudio{
 constructor(){super();this.clock=.1;this.beat=0;this.sites=[];this.cuts=new Map()}
 unlock(){
  if(this.ctx){super.unlock();return}
  super.unlock()
  if(!this.ctx)return
  const c=this.ctx
  this.choirBus.gain.value=.55
  this.playerBus.gain.value=.31
  this.bellBus.gain.value=.57
  const b=c.createBuffer(2,24000*8,24000),b2=c.createBuffer(2,24000*8,24000)
  for(let j=0;j<2;j++){
   const f=b.getChannelData(j),a=b2.getChannelData(j)
   let low=0,lo=0,m=0,hi=0,pop=0
   for(let i=0;i<f.length;i++){
    const x=Math.random()*2-1,t=i/24000
    low+=(x-low)*.042;lo+=(x-lo)*.017;m+=(x-m)*.27;hi+=(x-hi)*.68
    if(Math.random()<.00068)pop=.12*Math.random()
    pop*=.985
    const w=.7+.19*Math.sin(t*1.571)+.12*Math.sin(2.356*t+1)
    const k=Math.min(1,i/65,(f.length-i)/65)
    f[i]=k*((low-lo)*.22+(m-low)*.045+(hi-m)*.01+pop*x)*w
    a[i]=k*((low-lo)*.114+(m-low)*.01)*w
   }
  }
  const bed=(buffer,volume)=>{
   const gain=c.createGain(),s=c.createBufferSource()
   s.buffer=buffer;s.loop=true;s.connect(gain);gain.gain.value=volume
   gain.connect(this.master);s.start()
   return gain.gain
  }
  this.roar=bed(b,.26);this.wind=bed(b2,.84)
  this.noise=c.createBuffer(1,48000,24000)
  const a=this.noise.getChannelData(0)
  for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
  this.foley={rings:this.rings,boots:this.boots}
  for(const kind of ['hiss','block','parry','plate'])
   this.foley[kind]=Array.from({length:3},()=>steel(c,kind))
  this.clock=c.currentTime+.05
 }
 reset(){
  super.reset()
  this.cuts?.clear()
  this.beat=0;this.clock=(this.ctx?.currentTime||0)+.1
 }
 sample(kind,level,pan,rate,delay=0){
  const c=this.ctx,bank=this.foley[kind]
  const source=c.createBufferSource(),gain=c.createGain(),side=c.createStereoPanner()
  source.buffer=bank[Math.floor(Math.random()*bank.length)]
  source.playbackRate.value=rate
  gain.gain.value=level;side.pan.value=pan
  gain.connect(side);side.connect(this.playerBus)
  this.play(source,gain,c.currentTime+delay)
  return source
 }
 tone(f,end,duration,volume,pan=0,delay=0,filter=0,wet=false){
  const c=this.ctx,at=c.currentTime+delay
  const v=c.createGain(),p=c.createStereoPanner()
  p.pan.value=pan
  v.gain.setValueAtTime(.00001,at)
  v.gain.linearRampToValueAtTime(volume,at+(filter?.008:.005))
  v.gain.exponentialRampToValueAtTime(.00001,at+duration)
  v.connect(p);p.connect(wet?this.bellBus:this.master)
  let s
  if(filter){
   s=c.createBufferSource()
   s.buffer=this.noise
   const q=c.createBiquadFilter()
   q.type='bandpass';q.Q.value=filter
   q.frequency.setValueAtTime(f,at);q.frequency.exponentialRampToValueAtTime(end,at+duration)
   q.connect(v)
   s.playbackRate.value=.81+Math.random()*.23
   this.play(s,q,at,Math.min(1.8,duration+.015))
  }else{
   s=c.createOscillator()
   s.frequency.setValueAtTime(f,at);s.frequency.exponentialRampToValueAtTime(end,at+duration)
   this.play(s,v,at,duration+.02)
  }
 }
 sound(type,a,p,index,rotation=0){
  if(!this.ctx||this.muted||this.paused)return
  if(type==='guard')type='block'
  if(type==='counter')type='parry'
  const side=a===p?0:Math.sin(rotation-bearing(p,a))*.69
  const k=1/(1+.145*distance(p,a))
  const note=(f,to,len,v,delay=0,q=0,wet=false)=>this.tone(f,to,len,k*v,side,delay,q,wet)
  if(['parry','block','hit','hurt'].includes(type)){
   const shield=type==='parry'||type==='block'
   const pitch=(a.kind==='king'?.83:1)*(.965+.07*Math.random())
   const pan=type==='block'?-.092:side
   this.sample(shield?type:'plate',k*(shield?1.52:1.21),pan,pitch)
   this.sample('rings',k*(shield?.49:.76),pan,pitch*.94,.016)
  }else if(type==='swing'||type==='windup'){
   // Enemies emit windup at the start and swing at contact. The hero
   // emits only swing at the start. Never play a second pass at contact.
   if(type==='swing'&&a!==p)return
   const rate=(a.kind==='king'?.77:a.kind==='hound'?1.2:1)*(.96+.08*Math.random())
   const contact=a.period*(a===p?.44:.64)
   const delay=Math.max(0,contact-hissPeak/rate-.019)
   const blade=this.sample('hiss',k*(a.kind==='king'?1.82:1.27),side,rate,delay)
   this.cuts.set(a,{blade,at:this.ctx.currentTime+delay})
   this.sample('rings',.41*k,side,rate,.024)
  }else if(type==='dodge'){
   this.sample('rings',.58*k,side,.92)
  }else if(type==='death'&&a.kind!=='king'){
   const fall=a.period*.55
   this.sample('boots',1.18*k,side,.71,fall)
   this.sample('plate',.59*k,side,.76,fall+.064)
   this.sample('rings',.69*k,side,.82,fall+.08)
  }else if(type==='gate'){
   for(let j=0;j<11;j++)note(1470-j*66,72,.53,.29,j*.164,.69,true)
   note(97,34,2.28,.156)
  }else if(type==='nova'||type==='death'||type==='rage'||type==='warn'||type==='summon'){
   note(148,23,1.34,.3)
   note(640,49,1.87,.55,.008,.87,true)
   note(311,117,.96,.11,.027,0,true)
   if(type==='warn')note(82,290,1.54,.14,.08)
  }else if(type==='heal'||type==='relic'||type==='ignite'||type==='victory'){
   this.chime(type==='victory'?3:index%2+1)
   for(let j=0;j<4;j++)note(294*2**(j*5/12),296*2**(j*5/12),1.42,.044,.076*j,0,true)
   note(330,3100,1.4,.17,0,1.4,true)
  }else if(type==='notice')note(940,240,.55,.23,0,1.7,true)
 }
 // The solver, rather than a separate distance clock, decides when a boot
 // touches stone. Quiet settling steps and heavy lunges share the same mix.
 footfalls(contacts,listener,yaw){
  if(!this.ctx||this.paused||this.muted)return
  for(const {actor,side,impact} of contacts){
   const d=distance(actor,listener)
   if(d>10)continue
   const other=actor!==listener
   const pan=other?.72*Math.sin(yaw-bearing(listener,actor))+.04*side:.093*side
   const level=(.36+.73*impact)*(other?.46/(1+.17*d):1)
   this.foot(other,level,pan,d,clamp((actor.speed-1.65)/2.1,0,1))
  }
 }
 mix(dt,g){
  const c=this.ctx
  if(!c||this.paused)return
  const p=g.p,e=g.nearest(10)
  const now=c.currentTime
  for(const [actor,cut] of this.cuts){
   if(actor.action==='attack'&&now<cut.at)continue
   if(now<cut.at)cut.blade.stop(now)
   this.cuts.delete(actor)
  }
  this.score()
  if(now<this.clock)return
  let near=.12
  for(const f of this.sites)if(f.active!==false)near=Math.max(near,Math.min(1.52,f.size*2.26/(.9+distance(f,p))))
  this.roar.setTargetAtTime(near,now,.18)
  const combat=e?.alert
  this.clock=now+(combat?g.bossRage?.222:.3:.65)
  const beat=this.beat++
  if(this.muted)return
  // Low drums follow the nearest threat. The bass changes when a gate opens.
  if(combat&&(beat%4===0||beat%8===3||beat%8===6)){
   this.tone(98,36,.63,beat%4===0?.134:.067)
   this.tone(460,100,.29,.16,.2,0,.66)
   if(beat%8===6)this.tone(137,50,.33,.07,-.32,.14)
  }
  if(beat%4===0){
   const key=[73.42,82.41,55][g.zone]*[1,1,1.19,1.335][Math.floor(beat/8)%4]
   this.tone(key,key,2.7,.045,-.2,0,0,true)
   this.tone(key*1.5,key*1.499,2.4,.024,.23,.19,0,true)
  }
 }
}
