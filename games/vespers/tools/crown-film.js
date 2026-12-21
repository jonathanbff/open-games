import {makeStage} from '../src/crown/stage.js'
import {Campaign} from '../src/crown/simulation.js'
import {Champion} from '../src/crown/champion.js'
import {KeepSound} from '../src/crown/sound.js'
import {MathUtils} from 'three'

const $=id=>document.getElementById(id)
const canvas=$('view')
const status=text=>{$('status').textContent=text}
const wait=()=>new Promise(resolve=>setTimeout(resolve,1))
const {smoothstep}=MathUtils
const width=1920,height=1080,fps=30,rate=48000
const dt=1/fps,substep=1/60
const preview=new URLSearchParams(location.search).has('preview')
const intro=99
// Source frames, at 30 fps, from an ordinary Knight run. The last shot stays
// on the King after the final blow instead of following the route to the chest.
const shots=[
  [0,117,'Outer ward'],
  [309,533,'Signal fires'],
  [555,750,'Cloister gate'],
  [971,1119,'The counterstroke'],
  [1372,1759,'The Hollow King']
]
const frameCount=intro+shots.reduce((a,[i,j])=>a+j-i,0)
const duration=frameCount/fps
const config={width,height,framerate:fps,bitrate:24_000_000,latencyMode:'realtime',
  codec:'avc1.64002a',avc:{format:'annexb'}}

function compositor() {
  const surface=document.createElement('canvas')
  surface.width=width;surface.height=height
  const c=surface.getContext('2d',{alpha:false})
  return n=>{
    const t=n/fps
    if(t>=3.1&&t<duration-1)return canvas
    c.drawImage(canvas,0,0,width,height)
    const opacity=smoothstep(t,.18,.94)*(1-smoothstep(t,2.31,3.08))
    if(opacity>0){
      c.save()
      c.globalAlpha=opacity
      const gradient=c.createLinearGradient(0,height*.48,0,height)
      gradient.addColorStop(0,'rgba(6,5,7,0)')
      gradient.addColorStop(1,'rgba(7,4,5,.79)')
      c.fillStyle=gradient
      c.fillRect(0,0,width,height)
      const x=86,y=height-118+7*(1-opacity)
      c.shadowColor='#080606';c.shadowBlur=8
      c.fillStyle='#f5cd8d'
      c.fillRect(x+4,y-74,72,1.5)
      c.font='500 16px Cinzel';c.letterSpacing='5px'
      c.fillText('VESPERS',x+94,y-68)
      c.font='500 56px Cinzel';c.letterSpacing='4.5px'
      c.fillStyle='#fff1d9'
      c.fillText('THE ASHEN CROWN',x,y)
      c.restore()
    }
    c.fillStyle='#070507'
    c.globalAlpha=1-smoothstep(t,-.04,.41)+smoothstep(t,duration-.91,duration-.04)
    c.fillRect(0,0,width,height)
    c.globalAlpha=1
    return surface
  }
}

// Use film time for all synthesis and automation. The game score and its
// release tails run continuously across cuts, while impacts follow the cut.
function offlineMix(sites){
  const Ctx=globalThis.OfflineAudioContext||globalThis.webkitOfflineAudioContext
  const offline=new Ctx(2,duration*rate,rate)
  const sound=new KeepSound()
  let time=0
  const clock=new Proxy(offline,{
    get(obj,key){
      if(key==='currentTime')return time
      if(key==='resume')return ()=>Promise.resolve()
      const value=Reflect.get(obj,key,obj)
      return typeof value==='function'?value.bind(obj):value
    }
  })
  const descriptor=Object.getOwnPropertyDescriptor(globalThis,'AudioContext')
  Object.defineProperty(globalThis,'AudioContext',{value:function(){return clock},configurable:true})
  try{sound.unlock()}finally{
    if(descriptor)Object.defineProperty(globalThis,'AudioContext',descriptor)
    else delete globalThis.AudioContext
  }
  sound.sites=sites
  return {
    sound,
    at(frame){time=frame/fps},
    async finish(){
      const audio=await offline.startRendering()
      const left=audio.getChannelData(0),right=audio.getChannelData(1)
      const data=new Float32Array(2*left.length)
      let peak=0
      for(let i=0;i<left.length;i++){
        const t=i/rate
        const gain=smoothstep(t,0,.34)*(1-smoothstep(t,duration-1.39,duration))
        data[2*i]=left[i]*gain
        data[2*i+1]=right[i]*gain
        peak=Math.max(peak,Math.abs(data[2*i]),Math.abs(data[2*i+1]))
      }
      if(!(peak>.0001&&Number.isFinite(peak)))throw Error('Audio verification failed')
      return data
    }
  }
}

record().catch(error=>{status('Render failed · '+error.message);console.error(error)})
