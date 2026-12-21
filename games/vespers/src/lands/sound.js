// All three ambiences run on the same clock as the footsteps. Noise beds are
// synthesised once, then mixed in perspective as the listener moves.
const sr=24000,tau=2*Math.PI
function buffer(c,n,detail){
  const b=c.createBuffer(2,n*sr,sr)
  for(let ch=0;ch<2;ch++){
    const a=b.getChannelData(ch)
    let low=0,mid=0,air=0,bass=0,spark=0
    for(let i=0;i<a.length;i++){
      const t=i/sr,x=Math.random()*2-1
      low+=.054*(x-low)
      bass+=.017*(x-bass)
      mid+=.24*(x-mid)
      air+=.65*(x-air)
      const f=tau*t/n
      const wind=.79+.22*Math.sin(2*f)+.16*Math.sin(3*f+.5)+.095*Math.sin(5*f+ch)
      if(detail==='embers'&&Math.random()<.00034)spark=.075*Math.random()
      spark*=.99
      const wave=detail==='water'?.037*(mid-low)+.018*(air-mid):
        detail==='embers'?.21*(low-bass)+.032*(mid-low)+spark*x:
        detail==='pass'?.23*(low-bass)+.028*(mid-low):
        detail==='cavern'?.105*(low-bass)+.023*(mid-low):
        .063*(low-bass)+.018*(mid-low)+.009*(air-mid)
      a[i]=wave*wind*Math.min(1,i/95,(a.length-i)/95)
    }
  }
  return b
}
function chirp(audio,t,pan,f,end,length,amp,drop=false){
  const c=audio.ctx,s=c.createOscillator(),v=c.createGain(),p=c.createStereoPanner()
  p.pan.value=pan
  p.connect(drop?audio.bellBus:audio.master)
  s.frequency.setValueAtTime(f,t)
  s.frequency.exponentialRampToValueAtTime(end,t+length*(drop?.18:.74))
  s.frequency.exponentialRampToValueAtTime(end*(drop?1:.89),t+length)
  v.gain.setValueAtTime(.000001,t)
  v.gain.linearRampToValueAtTime(amp,t+(drop?.002:.021))
  v.gain.exponentialRampToValueAtTime(.000001,t+length)
  v.connect(p)
  audio.play(s,v,t,length+.01)
}
export function atmosphere(audio,index){
  const c=audio.ctx
  if(!c)return
  audio.playerBus.gain.value=[.34,.43,.29][index]
  audio.guideBus.gain.value=.29
  audio.choirBus.gain.value=[.55,.87,.69][index]
  audio.bellBus.gain.value=.71
  function bed(kind,volume){
    const s=c.createBufferSource()
    s.buffer=buffer(c,9,kind)
    s.loop=true
    const g=c.createGain()
    g.gain.value=volume
    g.connect(audio.master)
    audio.play(s,g,c.currentTime)
    return g.gain
  }
  bed(['leaves','cavern','pass'][index],.84)
  const near=bed(index===2?'embers':'water',0)
  let next=c.currentTime+[.64,1.42,2][index],level=-1
  return function advance({progress,lit}){
    const now=c.currentTime
    const close=progress/32
    const volume=index===2?.055+.25*Math.sin(4*Math.PI*close)**8+(lit?.89:0):
      index===1?.37+.13*Math.sin(close*5):.06+.32*close**4+(lit?.72:0)
    if(Math.abs(volume-level)>.012){
      near.setTargetAtTime(volume,now,.17)
      level=volume
    }
    if(now+.12<next||index===2)return
    const t=Math.max(now+.01,next)
    const side=(Math.random()>.5?1:-1)*(.36+.48*Math.random())
    if(index===0){
      const a=2130+Math.random()*800
      chirp(audio,t,side,a,a*1.26,.24,.017)
      chirp(audio,t+.156,side,a*1.26,a*.9,.27,.014)
      if(Math.random()>.43)chirp(audio,t+.45,side,a*.94,a*1.16,.25,.009)
      next=t+2.2+Math.random()*3.5
    }else{
      const a=465+Math.random()*500
      chirp(audio,t,side,a,a*1.6,.25,.075,true)
      chirp(audio,t+.167,-side,a,a*1.6,.29,.022,true)
      chirp(audio,t+.383,side,a,a*1.6,.36,.012,true)
      next=t+.71+Math.random()*2.44
    }
  }
}
