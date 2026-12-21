import {outdoor} from './district.js'
import {rng,sin,cos} from './model'
import {canticles,duration} from './canticles.js'
const load=file=>fetch(window.dawnFiles?.[file+'.mp3']??'./'+file+'.mp3').then(r=>r.arrayBuffer())
const voices=Promise.all([load('chant'),load('response'),load('prayer')])
export class Acoustics{
  muted=false
  historical=false
  started=false
  cue=0
  activeVoices=[]
  enable(){
    if(this.ctx){this.ctx.resume();return}
    const ctx=this.ctx=new AudioContext()
    ctx.resume()
    const gain=(target,level)=>{
      const g=ctx.createGain();g.gain.value=level;g.connect(target);return g
    }
    const comp=ctx.createDynamicsCompressor()
    comp.threshold.value=-12;comp.ratio.value=3.1;comp.connect(ctx.destination)
    const master=this.master=gain(comp,this.muted?0:.81)
    const theater=this.theater=gain(master,this.historical?0:1)
    const random=rng(1453)
    function space(length,delay){
      const ir=ctx.createBuffer(2,ctx.sampleRate*length,ctx.sampleRate)
      for(let c=0;c<2;c++){
        const data=ir.getChannelData(c)
        let lp=0
        for(let i=Math.floor(delay*ctx.sampleRate);i<data.length;i++){
          const t=i/ctx.sampleRate-delay,n=random()*2-1
          lp=lp*.9+n*.1
          data[i]=(lp+n*.31*Math.exp(-2.6*t))*Math.exp(-6.91*t/length)*Math.min(1,t*35)
        }
      }
      const conv=ctx.createConvolver();conv.buffer=ir;conv.connect(master)
      return conv
    }
    const nave=space(10.6,.052),passage=space(1.49,.012)
    const room=this.room=gain(nave,.65),stairs=this.stairs=gain(passage,0)
    const sung=this.sung=gain(room,this.historical?0:1),side=this.side=gain(stairs,this.historical?0:1)
    const spatial=(x,y,z,ref,amount)=>{
      const p=ctx.createPanner()
      p.positionX.value=x;p.positionY.value=y;p.positionZ.value=z
      p.refDistance=ref;p.rolloffFactor=.84;p.panningModel='equalpower'
      p.connect(theater)
      const wet=gain(sung,amount);wet.connect(side);p.connect(wet)
      return p
    }
    function hiss(seconds,fn){
      const b=ctx.createBuffer(1,seconds*ctx.sampleRate,ctx.sampleRate),a=b.getChannelData(0)
      let lp=0,deep=0
      for(let i=0;i<a.length;i++){
        const t=i/ctx.sampleRate,n=random()*2-1;lp+=.095*(n-lp);deep+=.017*(lp-deep)
        a[i]=fn(t,n,lp,deep)
      }return b
    }
    const play=this.play=(buffer,dest,g,rate=1,loop=false,offset=0)=>{
      const node=ctx.createBufferSource();node.buffer=buffer;node.loop=loop;node.playbackRate.value=rate
      node.connect(gain(dest,g));node.start(0,offset)
      return node
    }
    this.foot=hiss(.41,(t,n,l,d)=>{
      const a=Math.max(0,t-.063)
      return (.48*sin(6.28*(129-330*t)*t)+l*.45)*Math.exp(-42*t)+
        (t>.063?(.37*sin(6.28*(96-110*a)*a)+l*.75)*Math.exp(-28*a):0)+
        (.084*n+.23*l)*Math.exp(-(((t-.136)*15)**2))
    })
    this.grit=hiss(.41,(t,n,l)=>n*.24*Math.exp(-t*10)+l*.75*Math.exp(-t*12))
    this.stepGain=gain(master,.19);this.stepGain.connect(room);this.stepGain.connect(stairs)
    this.report=hiss(5,(t,n,l,d)=>{
      const roll=.63+.25*sin(13*t)+.12*sin(43*t)
      return Math.min(1,t*73)*roll*((.6*sin((53-7*t)*6.28*t)+5*d)*Math.exp(-1.07*t)+1.93*l*Math.exp(-8*t))
    })
    this.outside=spatial(-11,6,49,29,1.45)
    this.city=gain(this.outside,.12)
    play(hiss(10,(t,n,l,d)=>d*(.41+.17*sin(2.52*t)+.23*sin(1.26*t))+l*.052),this.city,1,1,true)
    // Exterior buses stay dry. Above the square gulls pass on each side of
    // the head. Only the court and park fountains have local water sound.
    const air=this.avenue=gain(master,0)
    play(hiss(12,(t,n,l,d)=>d*(.36+.16*sin(t*1.57))+l*.027),air,.91,.89,true)
    const spray=this.spray=gain(air,0)
    play(hiss(7,(t,n,l,d)=>l*.59+n*.077+2*d),spray,.34,1.15,true)
    for(const [x,z,delay] of [[-87,136,2.2],[117,-77,10.6]]){
      const bird=ctx.createPanner()
      bird.positionX.value=x;bird.positionY.value=27;bird.positionZ.value=z
      bird.refDistance=92;bird.connect(air)
      let phase=0
      play(hiss(21+delay,(t,n,l)=>{
        const dt=t-delay,k=Math.floor(dt/.57),v=dt/.57-k
        if(k<0||k>2)return 0
        phase+=6.283*(934-157*k+185*sin(4.01*v)+8*sin(51*v))/ctx.sampleRate
        return (.72*sin(phase)+.27*sin(2*phase)+.13*l)*sin(3.14159*v)**3
      }),bird,.023,x<0?1:.85,true)
    }
    this.whispers=[]
    this.singers=[-1,1].map(s=>gain(spatial(s*7.8,1.7,-15.2,19,2.04),.355))
    voices.then(async data=>{
      const [chant,answer,prayer]=await Promise.all(data.map(v=>ctx.decodeAudioData(v)))
      this.duet=[chant,answer]
      this.chant(this.cue)
      for(const [i,[x,z]] of [[-6,23],[7,-8],[-17,-4],[21,10]].entries()){
        const source=gain(spatial(x,1.36,z,3,1),.069)
        this.whispers.push(source);play(prayer,source,1,.86+.075*i,true,i*4.64)
      }
    }).catch(e=>console.warn('The vocal layers did not load',e))
    this.started=true
  }
  chant(index){
    this.cue=index
    if(!this.duet)return
    const ctx=this.ctx,time=ctx.currentTime
    for(const [voice,fader] of this.activeVoices){
      fader.gain.cancelScheduledValues(time)
      fader.gain.setTargetAtTime(0,time,.068)
      voice.stop(time+.39)
    }
    const start=time+.065,offset=canticles[index].start
    this.activeVoices=this.duet.map((buffer,i)=>{
      const voice=ctx.createBufferSource(),fader=ctx.createGain()
      fader.gain.setValueAtTime(0,time);fader.gain.linearRampToValueAtTime(1,time+.28)
      voice.buffer=buffer;voice.loop=true;voice.loopEnd=duration
      voice.connect(fader);fader.connect(this.singers[i])
      voice.onended=()=>{voice.disconnect();fader.disconnect()}
      voice.start(start,offset)
      return [voice,fader]
    })
    this.origin=start-offset
  }
  next(){
    const t=this.origin==null?canticles[this.cue].start:Math.max(0,this.ctx.currentTime-this.origin)%duration
    const i=canticles.findIndex(c=>c.start>t+.12)
    this.chant(i<0?0:i)
  }
  mode(service){
    this.historical=!service
    if(!this.ctx)return
    for(const bus of [this.theater,this.sung,this.side]){
      bus.gain.cancelScheduledValues(this.ctx.currentTime)
      bus.gain.setValueAtTime(service?1:0,this.ctx.currentTime)
    }
    if(service)this.chant(this.cue)
  }
  get phase(){
    return this.origin==null?canticles[this.cue].start:Math.max(0,this.ctx.currentTime-this.origin)%duration
  }
  mute(s){
    this.muted=s
    if(this.master)this.master.gain.setTargetAtTime(s?0:.81,this.ctx.currentTime,.07)
  }
  pause(){this.ctx?.suspend()}
  step(ramp,p){
    if(!this.started)return
    const soft=this.era===2026&&!outdoor(p)&&!ramp&&p.y===0&&p.z<34.78
    this.play(this.foot,this.stepGain,(soft?.29:1)*(.77+Math.random()*.23),(soft?.64:.82)+Math.random()*.21)
    if(ramp||outdoor(p))this.play(this.grit,this.stepGain,ramp?.34:.18)
  }
  catchFlame(){
    if(this.started)this.play(this.grit,this.stepGain,.23,.72)
  }
  interrupt(){
    if(!this.started||this.historical)return
    this.play(this.report,this.outside,.7)
    const now=this.ctx.currentTime
    for(const node of [...this.singers,this.city,...this.whispers]){
      const volume=node.gain.value
      node.gain.setTargetAtTime(0,now+.11,.034)
      node.gain.setTargetAtTime(volume,now+7.6,1.7)
    }
  }
  update(p){
    if(!this.started)return
    const ctx=this.ctx,ear=ctx.listener,t=ctx.currentTime
    if(ear.positionX){
      ear.positionX.value=p.x;ear.positionZ.value=p.z;ear.positionY.value=p.y+1.65
      ear.forwardX.value=-sin(p.yaw);ear.forwardZ.value=-cos(p.yaw)
    }else{
      ear.setPosition(p.x,p.y+1.65,p.z);ear.setOrientation(-sin(p.yaw),0,-cos(p.yaw),0,1,0)
    }
    const outside=outdoor(p)
    const far=outside?Math.min(1,Math.hypot(p.x,Math.max(0,p.z-44.73))/12):0
    const a=outside?.55+.45*far:Math.max(0,.55-.073*Math.hypot(p.x,p.z-44.73))
    const modern=this.era===2026
    const water=Math.hypot(p.x-(modern?103:-4.7),p.z-(modern?34:68.5))
    this.avenue.gain.setTargetAtTime(a,t,.29)
    this.spray.gain.setTargetAtTime(Math.min(1,Math.max(0,((modern?37:13)-water)/(modern?24:9))),t,.2)
    this.theater.gain.setTargetAtTime(this.historical?0:(1-a)**2*(this.praying?.34:1),t,.45)
    const ramp=Math.max(0,Math.min(1,(-p.x-31)*.39))
    const open=Math.min(1,Math.max(.25,(41-p.z)*.14))
    this.room.gain.setTargetAtTime((1-ramp)*open*.78*(1-a)*(this.praying?.66:1),t,.46)
    this.stairs.gain.setTargetAtTime((1-open+ramp)*.47*(1-a),t,.33)
  }
}
