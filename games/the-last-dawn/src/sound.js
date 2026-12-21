import {outdoor} from './district.js'
import {rng,sin,cos} from './model.js'
import {coast,ws,s,c,portW,portS,segments,forumCenter} from './peninsula.js'
import {portEdge} from './port.js'
import {canticles,duration} from './canticles.js'
const load=file=>fetch(window.dawnFiles?.[file+'.mp3']??'./'+file+'.mp3').then(r=>r.arrayBuffer())
const voices=Promise.all([load('chant'),load('response'),load('prayer')])
const invocation=load('invocation').catch(()=>null)
export class Acoustics{
  muted=false
  historical=false
  started=false
  cue=0
  activeVoices=[]
  enable(offline){
    if(this.ctx){this.ctx.resume();return}
    const ctx=this.ctx=offline??new AudioContext()
    if(!offline)ctx.resume()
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
    this.invocation=invocation.then(b=>b&&ctx.decodeAudioData(b)).catch(()=>null)
    // Keep the prayer close to the listener with a distinct tail in the nave.
    // Its dry signal stays centred as the listener turns their head.
    this.beginPrayer=(delay=0)=>{
      this.endPrayer()
      const start=ctx.currentTime
      const bus=gain(master,.98)
      const send=gain(nave,.29)
      bus.connect(send)
      const state=this.recital={start,bus,send,delay}
      // Low brushed wool during a reach. The sound drops away at each contact.
      const cloth=ctx.createBufferSource()
      cloth.buffer=this.fabric;cloth.connect(bus)
      cloth.start(start+delay);state.cloth=cloth
      if(delay){
        const offering=ctx.createBufferSource()
        offering.buffer=this.offering;offering.connect(bus);offering.start(start)
        state.offering=offering
      }
      this.invocation.then(buffer=>{
        if(!buffer||this.recital!==state)return
        const node=state.node=ctx.createBufferSource()
        node.buffer=buffer;node.connect(bus)
        node.onended=()=>{node.disconnect();state.ended=true}
        const when=start+delay+1.02,late=Math.max(0,ctx.currentTime-when)
        if(late<buffer.duration)node.start(Math.max(ctx.currentTime,when),late)
      })
    }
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
    const folds=[[.79,.41,1],[2.61,.36,.7],[4.04,.32,.48],[5.69,.41,.86],[7.34,.46,.73]]
    this.fabric=hiss(8.18,(t,n,l,d)=>{
      let level=0
      for(const [at,length,g] of folds){
        const u=(t-at)/length
        if(Math.abs(u)<1)level+=g*(1-u*u)**2
      }
      return (.012*(l-d)+.0013*n)*level*(.8+.12*sin(15*t)+.08*sin(41*t))
    })
    // A soft brush of wool, the little scrape of the wax leaving the cup,
    // the wick catching, and a damped ring as the taper meets the socket.
    this.offering=hiss(9.56,(t,n,l,d)=>{
      const stroke=(s,h)=>Math.max(0,1-((t-s)/h)**2)**2
      const fabric=stroke(1.7,.58)+.68*stroke(3.12,.56)+.52*stroke(5.68,.62)+stroke(8.16,.53)
      const wax=.019*stroke(2.5,.12)+.023*stroke(7.09,.16)
      const catchLight=stroke(4.62,.22)*(.037*d+.007*l)
      const ring=(dt,f)=>dt<0||dt>.56?0:Math.min(1,dt*670)*Math.exp(-dt*16)*
        (.014*sin(dt*f)+.007*sin(dt*f*2.47)+.003*sin(dt*f*4.15))
      return (.023*(l-d)+.0017*n)*fabric+(n*.27+l)*wax+catchLight+ring(t-2.51,9130)+ring(t-7.17,6830)
    })
    this.report=hiss(5,(t,n,l,d)=>{
      const roll=.63+.25*sin(13*t)+.12*sin(43*t)
      return Math.min(1,t*73)*roll*((.6*sin((53-7*t)*6.28*t)+5*d)*Math.exp(-1.07*t)+1.93*l*Math.exp(-8*t))
    })
    this.outside=spatial(-11,6,49,29,1.45)
    this.city=gain(this.outside,.12)
    play(hiss(10,(t,n,l,d)=>d*(.41+.17*sin(2.52*t)+.23*sin(1.26*t))+l*.052),this.city,1,1,true)
    // City sounds stay out of the reverberant nave and ramp.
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
    this.waterfront=waterfront(ctx,air,gain,play)
    this.whispers=[]
    this.singers=[-1,1].map(s=>gain(spatial(s*7.8,1.7,-15.2,19,2.04),.355))
    this.chorus=voices.then(async data=>{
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
  endPrayer(){
    const state=this.recital
    if(!state)return
    this.recital=null
    const now=this.ctx.currentTime
    state.bus.gain.setTargetAtTime(0,now,.016)
    function cleanup(){state.bus.disconnect();state.send.disconnect()}
    if(state.node&&!state.ended)state.node.stop(now+.09)
    if(state.offering&&now-state.start<state.delay)state.offering.stop(now+.09)
    if(now-state.start<state.delay+8.18){
      state.cloth.onended=cleanup
      state.cloth.stop(now+.09)
    }else cleanup()
  }
  get prayerTime(){
    return this.recital&&this.ctx.state==='running'?this.ctx.currentTime-this.recital.start:null
  }
  catchFlame(){
    if(this.started)this.play(this.grit,this.stepGain,.23,.72)
  }
  resetInterrupt(){
    if(!this.interrupted)return
    const now=this.ctx.currentTime
    for(const [node,level] of this.interrupted){
      node.gain.cancelScheduledValues(now)
      node.gain.setValueAtTime(level,now)
    }
    this.interrupted=null
  }
  interrupt(){
    if(!this.started||this.historical)return
    this.resetInterrupt()
    this.interrupted=new Map()
    this.play(this.report,this.outside,.7)
    const now=this.ctx.currentTime
    for(const node of [...this.singers,this.city,...this.whispers]){
      const volume=node.gain.value
      this.interrupted.set(node,volume)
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
    const a=outside?.55+.45*far:Math.max(0,(this.era===1453?.55:.09)-.073*Math.hypot(p.x,p.z-44.73))
    const modern=this.era===2026
    const water=Math.hypot(p.x-(modern?103:-4.7),p.z-(modern?34:68.5))
    this.waterfront(p,this.era,t,outside)
    this.avenue.gain.setTargetAtTime(a,t,.29)
    this.spray.gain.setTargetAtTime(Math.min(1,Math.max(0,((modern?37:13)-water)/(modern?24:9))),t,.2)
    this.theater.gain.setTargetAtTime(this.historical?0:(1-a)**2*(this.praying?.24:1),t,.45)
    const ramp=Math.max(0,Math.min(1,(-p.x-31)*.39))
    const open=Math.min(1,Math.max(.25,(41-p.z)*.14))
    this.room.gain.setTargetAtTime((1-ramp)*open*.78*(1-a)*(this.praying?.42:1),t,.46)
    this.stairs.gain.setTargetAtTime((1-open+ramp)*.47*(1-a),t,.33)
  }
}

// Short, seeded recordings synthesized in memory. All channels feed the
// exterior bus, sharing the listener's mute, pause and doorway crossfade.
function waterfront(ctx,air,gain,play){
  if(!ctx.createStereoPanner)return ()=>{}
  const random=rng(28413),tau=2*Math.PI,rate=Math.min(12000,ctx.sampleRate)
  const clip=u=>Math.min(1,Math.max(0,u))
  const fall=(distance,inner,outer)=>{
    const v=clip((outer-distance)/(outer-inner))
    return v*v*(3-2*v)
  }
  function sample(length,voice){
    const buffer=ctx.createBuffer(1,Math.round(rate*length),rate)
    const channel=buffer.getChannelData(0)
    let mid=0,low=0
    for(let i=0;i<channel.length;i++){
      const t=i/rate,n=2*random()-1
      mid+=.221*(n-mid);low+=.035*(mid-low)
      channel[i]=voice(t,n,mid,low)*Math.min(1,32*t,18*(length-t))
    }
    return buffer
  }
  // The repeated undertow and foam are decorrelated by differing playback
  // speeds, offsets and panning. Small bubbles rise and burst independently.
  function surf(){
    const foam=sample(8.2,(t,n,m,l)=>{
      const wash=.48+.31*sin(2.34*t)+.14*sin(5.37*t)+.07*cos(13.9*t)
      return (.26+.74*wash)*l+wash*wash*(.39*(m-l)+.043*n)
    })
    const data=foam.getChannelData(0)
    for(let i=0;i<148;i++){
      const offset=Math.floor(random()*(data.length-.21*rate))
      const f=178+1052*random()**2,a=.024+.119*random()
      for(let j=0;j<.18*rate;j++){
        const t=j/rate
        data[offset+j]+=a*sin(tau*t*f*(1+.74*t))*Math.exp(-41*t)*Math.min(1,612*t)
      }
    }
    return foam
  }
  function gull(){
    let phase=0
    return sample(1.19,(t,n,m)=>{
      const second=t>.64,v=second?(t-.671)/.408:t/.586
      if(v<=0||v>=1)return 0
      phase+=tau*(796+(second?-104:0)+335*sin(4.23*v)+11*sin(62*v))/rate
      return (.54*sin(phase)+.24*sin(2*phase)+.11*sin(3*phase)+.15*m)*sin(Math.PI*v)**2*(second?.51:1)
    })
  }
  function timber(){
    let phase=0
    return sample(1.81,(t,n,m,l)=>{
      phase+=tau*(124+58*sin(4.3*t)+2.4*m+3*sin(56*t))/rate
      const strain=Math.max(0,sin(4.32*t-.8))**2
      let sound=strain*(.15*sin(phase)+.11*sin(2.99*phase)+.14*m)*(.67+.32*sin(93*t))
      for(const at of [.023,.163,1.24]){
        const u=t-at
        if(u>0)sound+=Math.exp(-21*u)*(.32*sin(1260*u)+.24*sin(2510*u)+.32*l)
      }
      return sound
    })
  }
  const motor=()=>sample(5.3,(t,n,m,l)=>{
    const v=tau*34.3*t+.21*sin(3.57*t)
    return (.14*sin(v)+.091*sin(2*v)+.038*sin(4*v)+.43*l)*(.72+.28*sin(7.6*t))
  })
  // Passing steps, brushing cloth and wood on stone. No intelligible
  // words or singers in the open-air commercial layer.
  function trade(){
    const track=sample(8.9,(t,n,m,l)=>l*(.34+.12*sin(t*3.5)+.19*sin(t*1.54))+.056*m)
    const data=track.getChannelData(0)
    for(let k=0;k<27;k++){
      const offset=Math.floor(random()*rate*8.4),f=83+186*random(),a=.12+.18*random()
      for(let j=0;j<.4*rate;j++){
        const u=j/rate
        data[offset+j]+=a*Math.exp(-22*u)*(.61*sin(tau*f*u)+.22*sin(tau*2.21*f*u))+
          (random()-.5)*a*.25*Math.exp(-(((u-.135)*15)**2))
      }
    }
    return track
  }
  function channel(){
    const pan=ctx.createStereoPanner(),bus=gain(pan,0)
    pan.connect(air)
    return {bus,set(volume,direction,t){
      bus.gain.setTargetAtTime(volume,t,.28)
      pan.pan.setTargetAtTime(Math.max(-1,Math.min(1,direction)),t,.09)
    }}
  }
  let left,right,birds,ropes,engine,stalls,gullCall,creak,nextBird=0,nextCreak=0,next=0,era,audible=false
  // Approximate local shore normals from the same two banks as the terrain.
  // Include the two sloping sides of the filled basin in each later era.
  const shores=[]
  for(let i=1;i<coast.length;i++){
    const a=coast[i-1],b=coast[i]
    for(const bank of [1,2]){
      if(bank===2&&a[0]>=portW-270&&b[0]<=portW+270)continue
      shores.push([a[0],a[bank],b[0],b[bank]])
    }
  }
  const courses=new Map()
  function waterline(year){
    if(!courses.has(year)){
      const path=shores.slice(),xs=[-270,-264,-168,168,264,270]
      for(let j=1;j<xs.length;j++){
        const a=xs[j-1],b=xs[j]
        path.push([portW+a,portS+portEdge(a,year),portW+b,portS+portEdge(b,year)])
      }
      courses.set(year,path)
    }
    return courses.get(year)
  }
  return (p,year,t,open)=>{
    if(t<next&&year===era)return
    next=t+.078;era=year
    if(!open){
      if(!audible)return
      audible=false
      if(left){
        left.set(0,0,t);right.set(0,0,t);birds.set(0,0,t);ropes.set(0,0,t)
        engine?.set(0,0,t)
      }
      stalls?.set(0,0,t)
      return
    }
    audible=true
    const [w,h]=ws(p.x,p.z),modern=year===2026,late=year===1453
    const rx=cos(p.yaw),rz=-sin(p.yaw)
    // Signed horizontal projection onto the listener's right ear.
    const pan=(x,z)=>(x*rx+z*rz)/Math.max(1,Math.hypot(x,z))
    const bearing=(dw,ds)=>pan(s*dw+c*ds,c*dw-s*ds)
    let dw=0,ds=0,d2=Infinity
    for(const [x,z,X,Z] of waterline(year)){
      const u=X-x,v=Z-z,q=clip(((w-x)*u+(h-z)*v)/(u*u+v*v))
      const a=x+u*q-w,b=z+v*q-h
      if(a*a+b*b<d2){d2=a*a+b*b;dw=a;ds=b}
    }
    const distance=Math.sqrt(d2),sea=fall(distance,7,171)
    const docks=fall(Math.abs(w-portW),175,275)*fall(Math.abs(h-portS),68,150)
    if(sea&&!left){
      const foam=surf()
      left=channel();right=channel();birds=channel();ropes=channel()
      play(foam,left.bus,1,.962,true,.76)
      play(foam,right.bus,1,1.067,true,4.35)
      nextBird=t+1.84;nextCreak=t+.619
    }
    if(left){
      const width=.54+.16*sin(t*.761),center=bearing(dw,ds)
      const away=bearing(ds,-dw)
      const wash=sea*(.078+.103*fall(distance,0,34))
      left.set(wash,center*.64+width*away,t)
      right.set(wash,center*.64-width*away,t)
      birds.set(.019*fall(distance,16,197),.82*bearing(cos(.315*t),sin(.315*t)),t)
      const wharf=docks*fall(distance,8,81)
      ropes.set(modern?0:wharf*(late?.031:.069),.81*bearing(14*Math.sin(t*.17),5+ds),t)
      if(modern&&docks&&!engine){
        engine=channel();play(motor(),engine.bus,1,1,true)
      }
      engine?.set(modern?.143*docks*fall(distance,12,128):0,.79*bearing(31+portW-w,portS+109-h),t)
      if(sea>.27&&t>nextBird){
        play(gullCall??=gull(),birds.bus,.68+.32*random(),.81+.32*random())
        nextBird=t+14+21*random()
      }
      if(!modern&&wharf>.25&&t>nextCreak){
        play(creak??=timber(),ropes.bus,.66+.34*random(),.81+.35*random())
        nextCreak=t+4+8*random()
      }
    }
    const street=segments[0]
    const activity=Math.max(fall(Math.sqrt(street.dist(p.x,p.z)),8,56),
      fall(Math.hypot(p.x-forumCenter[0],p.z-forumCenter[1]),78,134),
      fall(Math.hypot(p.x-25,p.z-148),22,53),docks*(late?.16:1))
    if(activity&&!stalls){
      stalls=channel()
      play(trade(),stalls.bus,1,.938,true)
    }
    stalls?.set(activity*(late?.049:.121),.59*pan(street.v+.48*sin(.54*t),-street.u+.42*cos(.54*t)),t)
  }
}
