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

async function record(){
  if(!preview&&(!globalThis.VideoEncoder||!(await VideoEncoder.isConfigSupported(config)).supported))
    throw Error('Open the recorder in Chrome with H.264 WebCodecs enabled.')
  await document.fonts.load('500 56px Cinzel','THE ASHEN CROWN')
  const stage=await makeStage(canvas)
  stage.resize(width,height,false)
  const compose=compositor()
  const mix=preview?null:offlineMix(stage.keep.fires)
  const chunks=[],events=[]
  let encoder,fail,frame=0,show=true
  const champion=new Champion()
  const game=new Campaign(stage.keep.obstacles,null,(type,a,size)=>{
    if(type==='save')return
    stage.effect(type,a,size)
    if(!show)return
    mix?.sound.sound(type,a,game.p,game.zone,stage.camera.rotation.y)
    if(['death','parry','ignite','nova','zone'].includes(type))
      events.push({frame,type,subject:a.kind||a.type})
  })
  game.newGame(1)
  if(!preview){
    encoder=new VideoEncoder({
      output(chunk){const bytes=new Uint8Array(chunk.byteLength);chunk.copyTo(bytes);chunks.push(bytes)},
      error(error){fail=error}
    })
    encoder.configure(config)
  }
  const started=performance.now()
  const selected=new Set([-66,47,89,340,435,508,606,706,1021,1099,1402,1446,1524,1563,1603,1628,1681,1705,1730])
  async function take(i,name,key){
    const image=compose(frame)
    if(preview){
      const pic=new Image()
      pic.src=image.toDataURL('image/jpeg',.92)
      pic.alt=name+' · '+i
      $('contact').append(pic)
    }else{
      const timestamp=Math.round(frame*1e6/fps)
      const picture=new VideoFrame(image,{timestamp,duration:Math.round((frame+1)*1e6/fps)-timestamp})
      try{encoder.encode(picture,{keyFrame:key||frame%60===0})}
      finally{picture.close()}
      while(encoder.encodeQueueSize>6&&!fail)await wait()
      if(fail)throw fail
    }
    if(frame%15===0||preview){
      status(name+' · '+(frame+1)+' / '+frameCount+' frames · '+Math.round((performance.now()-started)/1000)+' s elapsed')
      await wait()
    }
  }
  for(let i=-intro;i<shots.at(-1)[1];i++){
    const opening=i<0
    const shot=opening?[-intro,0,'The Ashen Crown']:shots.find(([a,b])=>i>=a&&i<b)
    show=!!shot
    const draw=show&&(!preview||selected.has(i))
    if(i===0)stage.reset()
    if(!opening){
      for(let step=0;step<2;step++){
        if(show)mix?.at(frame+step*.5)
        if(game.mode==='gifts')game.choose(game.zone)
        const slain=game.zone===2&&game.boss.hp<=0
        game.step(substep,slain?{}:champion.input(game,substep))
      }
    }
    stage.draw(game,dt,opening?'title':'play',opening?null:champion,draw)
    if(!show)continue
    if(mix){
      mix.at(frame+.5)
      mix.sound.mix(dt,game)
    }
    if(draw)await take(i,shot[2],i===shot[0])
    frame++
  }
  if(preview){
    canvas.hidden=true
    status('Contact sheet complete · '+events.filter(e=>e.type==='parry').length+' parries · King HP '+game.boss.hp)
    return
  }
  await encoder.flush()
  encoder.close()
  if(fail)throw fail
  if(chunks.length!==frameCount||frame!==frameCount)throw Error('Video is incomplete')
  status('Mixing stereo audio…')
  const pcm=await mix.finish()
  const meta={width,height,fps,codec:config.codec,frames:frameCount,bytes:chunks.map(c=>c.length),pcm:pcm.byteLength,events}
  const file=new Blob([JSON.stringify(meta)+'\n',...chunks,pcm],{type:'application/octet-stream'})
  const link=document.createElement('a')
  link.download='Ashen-Crown-HD.vrec'
  link.href=URL.createObjectURL(file)
  link.textContent='Save Ashen-Crown-HD.vrec'
  $('saves').append(link)
  status('Rendered '+frameCount+' frames · '+duration+' s · '+(file.size/1e6).toFixed(1)+' MB · '+(game.boss.hp<=0?'King defeated':'Check the final encounter'))
}
record().catch(error=>{status('Render failed · '+error.message);console.error(error)})
