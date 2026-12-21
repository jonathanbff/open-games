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
