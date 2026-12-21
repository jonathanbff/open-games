import {AbbeyAudio} from '../audio.js'
import {arc,bearing,clamp,distance} from './simulation.js'

// Synthetic foley is scheduled against the audio clock, so a brief graphics
// stall cannot stretch a steel impact or change a musical interval.
export class KeepSound extends AbbeyAudio{
 constructor(){super();this.clock=.1;this.tempo=0;this.beat=0;this.fx=[];this.sites=[]}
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
  this.clock=c.currentTime+.05
 }
 reset(){
  super.reset()
  this.beat=0;this.clock=(this.ctx?.currentTime||0)+.1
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
}
