  camera.aspect=width/height
  camera.fov=vertical?66:57
  camera.updateProjectionMatrix()
  renderer.setSize(width,height,false)
  floor.resize(width,height)
  fx.resize(width,height,false)
  pitch=-.045
  ready=true
  await document.fonts.load('90px Cinzel','VESPERS')
}

import {soundtrack} from '../tools/film-audio.js'
const vertical=location.search.includes('reel')
const width=vertical?1080:1920,height=vertical?1920:1080,fps=30
const label=vertical?'Vespers-Reel':'Vespers-Walk'
const report=message=>{$('status').textContent=message}
const renderStep=()=>new Promise(resolve=>setTimeout(resolve,1))

// Walk at the game's normal speed. Time cuts omit walking between landmarks
// in the reel, but the full scene and cloth simulation keep advancing.
const cuts=[[15,150],[348,493],[694,828],[904,1037],[1303,1406],[1650,1900]]
function include(i){
  return vertical ? cuts.some(([l,r])=>i>=l&&i<r) : true
}

function advance(frame){
  const dt=1/fps
  t=frame*dt
  if(frame===30)auto=true
  move(dt)
  let chime=0
  if(route.litCount<3&&route.remaining<.001){
    if(arrival<0)arrival=frame
    if(frame===arrival+16){
      lightVigil()
      chime=route.litCount
      arrival=-1
      lights.push(frame)
    }
  }
  view(dt)
  showWings(camera)
  light.update(t,route)
  relics.update(t,route.litCount,camera)
  dustTime(t,height)
  return chime
}

function render(){
  if(!light.sun.shadow.map)fx.draw()
  floor.draw(route.player,route.guide)
  fx.draw()
}

let arrival=-1
const lights=[],records=[],bits=[]
let encoderError
const endCanvas=document.createElement('canvas')
endCanvas.width=width;endCanvas.height=height
const title=endCanvas.getContext('2d',{alpha:false})
function closing(s){
  if(route.litCount!==3||s<2.12)return canvas
  const c=title,y=vertical?height*.77:height*.735
  c.drawImage(canvas,0,0)
  c.save()
  c.globalAlpha=smoothstep(s,2.12,3.52)
  const shade=c.createLinearGradient(0,height*.38,0,height)
  shade.addColorStop(0,'rgba(10,6,3,0)')
  shade.addColorStop(.62,'rgba(8,5,4,.63)')
  shade.addColorStop(1,'rgba(8,5,4,.88)')
  c.fillStyle=shade;c.fillRect(0,0,width,height)
  c.translate(width/2,y+17*(1-c.globalAlpha))
  c.fillStyle='#fff2d8'
  c.shadowColor='rgba(10,7,3,.8)'
  c.shadowBlur=12
  c.textAlign='center';c.textBaseline='middle'
  c.font='94px Cinzel';c.letterSpacing='17px'
  c.fillText('VESPERS',8,0)
  c.shadowBlur=0
  const g=c.createLinearGradient(-188,0,188,0)
  g.addColorStop(0,'#ecc38000');g.addColorStop(.5,'#ecc380');g.addColorStop(1,'#ecc38000')
  c.fillStyle=g
  c.fillRect(-188,67,168,1.65);c.fillRect(20,67,168,1.65)
  c.save();c.translate(0,68);c.rotate(Math.PI/4);c.fillRect(-6,-6,12,12);c.restore()
  c.font='26px Cinzel';c.letterSpacing='7px'
  c.fillStyle='#f0d19b'
  c.fillText('THE THREE VIGILS',3,116)
  c.restore()
  return endCanvas
}

async function record(){
  await start()
  const common={width,height,framerate:fps,bitrate:28000000,latencyMode:'realtime'}
  let config
  for(const spec of [{codec:'avc1.64002a',avc:{format:'annexb'}},{codec:'avc1.42002a',avc:{format:'annexb'}},{codec:'vp09.00.41.08'},{codec:'vp8'}]){
    const test=await VideoEncoder.isConfigSupported({...common,...spec})
    if(test.supported){config=test.config;break}
  }
  if(!config)throw Error('No suitable video encoder')
  const encoder=new VideoEncoder({
    output(chunk){const bytes=new Uint8Array(chunk.byteLength);chunk.copyTo(bytes);bits.push(bytes)},
    error(e){encoderError=e}
  })
  encoder.configure(config)
  let out=0,prevFrame=-2
  const startedAt=performance.now()
  for(let frame=0;frame<2200;frame++){
    const chime=advance(frame)
    if(lights.length===3&&frame>=lights[2]+180)break
    if(!include(frame))continue
    const p=route.player,g=route.guide
    records.push({time:out/fps,distance:p.distance,speed:p.speed,guideDistance:g.distance,guideSpeed:g.speed,chime})
    render()
    const surface=closing(t-ignition)
    const video=new VideoFrame(surface,{timestamp:Math.round(out*1e6/fps),duration:Math.round(1e6/fps)})
    encoder.encode(video,{keyFrame:out%60===0||frame!==prevFrame+1})
    video.close()
    prevFrame=frame
    out++
    if(out%15===0){
      report(label+'  ·  '+config.codec+'  ·  '+out+' frames  ·  '+Math.round((performance.now()-startedAt)/1000)+' s elapsed')
      await renderStep()
    }
    while(encoder.encodeQueueSize>6&&!encoderError)await renderStep()
    if(encoderError)throw encoderError
  }
  await encoder.flush();encoder.close()
  if(bits.length!==out||lights.length!==3)throw Error('Render incomplete: '+[bits.length,out,lights])
  report('Mixing '+out+' frames with the abbey soundtrack')
  const pcm=await soundtrack(records,out/fps)
  const meta={width,height,fps,codec:config.codec,frames:out,lights,chimes:records.map((x,i)=>x.chime?i:-1).filter(i=>i>=0),bytes:bits.map(x=>x.byteLength),pcm:pcm.size}
  const file=new Blob([JSON.stringify(meta)+'\n',...bits,pcm],{type:'application/octet-stream'})
  const a=document.createElement('a')
  a.href=URL.createObjectURL(file);a.download=label+'.vrec'
  a.textContent='Save '+label
  $('saves').append(a)
  report('Rendered '+out+' frames  ·  '+config.codec+'  ·  '+(file.size/1e6).toFixed(1)+' MB  ·  chimes '+meta.chimes.join(', '))
}
async function printMix(){
  const all=[],short=[]
  ready=true
  for(let frame=0;frame<2200;frame++){
    t=frame/fps
    if(frame===30)auto=true
    move(1/fps)
    let chime=0
    if(route.litCount<3&&route.remaining<.001){
      if(arrival<0)arrival=frame
      if(frame===arrival+16){
        lightVigil()
        chime=route.litCount
        arrival=-1
        lights.push(frame)
      }
    }
    if(lights.length===3&&frame>=lights[2]+180)break
    const p=route.player,g=route.guide
    const event={time:t,distance:p.distance,speed:p.speed,guideDistance:g.distance,guideSpeed:g.speed,chime}
    all.push(event)
    if(cuts.some(([l,r])=>frame>=l&&frame<r))short.push({...event,time:short.length/fps})
  }
  const reel=await soundtrack(short,short.length/fps)
  const walk=await soundtrack(all,all.length/fps)
  const stream=new Blob([reel,walk],{type:'application/octet-stream'})
  const a=document.createElement('a')
  a.href=URL.createObjectURL(stream);a.download='Vespers-Mix.pcm'
  a.textContent='Save Vespers audio'
  $('saves').append(a)
  report('Stereo mix · '+short.length+' and '+all.length+' frames · '+lights.join(', '))
}
;(location.search.includes('mix')?printMix():record()).catch(e=>{report('Render failed · '+e.message);console.error(e)})
