import * as T from 'three'
import { materials, lightProbe } from './materials.js'
import { galleryGlass } from './glass.js'
import { buildAbbey } from './abbey.js'
import { buildRelics } from './relics.js'
import { createKnight } from './knights.js'
import { buildFloor } from './floor.js'
import { confine } from './camera.js'
import { Procession } from './path.js'
import { AbbeyAudio } from './audio.js'
import { lighting, dust } from './illumination.js'
import { createFinish } from './finish.js'

const $=id=>document.getElementById(id)
const canvas=$('view')
const {clamp,smoothstep}=T.MathUtils
const {sin,cos,min,max,abs}=Math
const ease=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt))
const coarse=matchMedia('(pointer:coarse)').matches
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const route=new Procession(),audio=new AbbeyAudio()
const scene=new T.Scene(), camera=new T.PerspectiveCamera(57,1,.04,64)
const keys=new Set()
let renderer,hero,cantor,showWings,relics,light,fx,floor,dustTime
let paused=false,ready=false,auto=false,clean=false,started=false,ended=false
let t=0,prev=0,ignition=-10,noticeUntil=0,moveX=0,moveZ=0,pointer=null,joystick=null
let yaw=0,pitch=0,dragX=0,dragY=0,lastLook=-5,rite=0,zone=0
let capture=false
let settings=0,scale=1,frames=0,span=0,slow=0,fast=0,grace=2
const zones=['West Nave','East Gallery','High Chapel']
const vigils=['The vigil of mercy','The vigil of hope','The vigil of peace']


function resize() {
  const w=innerWidth,h=innerHeight
  camera.aspect=w/h
  camera.fov=57+clamp(1.15-camera.aspect,0,.7)*12
  camera.updateProjectionMatrix()
  const target=settings===2?740000:settings===1?4000000:(coarse?1230000:2100000)
  const ratio=min(devicePixelRatio||1,settings===2?1:2,Math.sqrt(target/(w*h)))*(settings===0?scale:1)
  const width=max(2,Math.round(w*ratio)),height=max(2,Math.round(h*ratio))
  renderer.setSize(width,height,false)
  fx.resize(width,height,settings===1||(settings===0&&scale===1))
  floor.resize(width,height)
  grace=1.45
  slow=fast=0
}

function stats(real) {
  if(grace>0){grace-=real;span=0;frames=0;return}
  span+=real
  frames++
  if(span<1)return
  const fps=frames/span
  if(!$('perf').hidden){
    const info=renderer.info.render
    $('perf').textContent=Math.round(fps)+' fps · '+canvas.width+' × '+canvas.height+' · '+info.calls+' draws · '+Math.round(info.triangles/1000)+'k tris · '+route.progress.toFixed(1)+' m'
  }
  if(settings===0){
    slow=fps<38?slow+1:0
    fast=fps>56?fast+1:0
    if(slow>=2&&scale>.66){scale=max(.66,scale-.12);resize()}
    else if(fast>=6&&scale<1){scale=min(1,scale+.06);resize()}
  }
  span=0;frames=0
}

function showNotice(text,duration=2.3) {
  $('announcement').textContent=text
  $('announcement').classList.add('show')
  noticeUntil=t+duration
}
function updateProgress(){
  for (const [i,node] of Array.from($('progress').children).entries())node.classList.toggle('lit',i<route.litCount)
  $('progress').setAttribute('aria-label',route.litCount+' of 3 vigils lit')
}
function setAuto(v){
  auto=v
  $('follow').textContent=auto?'Stop following':'Follow the cantor'
  $('follow').setAttribute('aria-label',$('follow').textContent)
  $('follow').setAttribute('aria-pressed',String(v))
  $('bottom').classList.toggle('following',v)
}
function hideUI(v) {
  clean=v
  $('hud').classList.toggle('clean',v)
  $('hud').inert=v||paused||ended
}
function activate(){
  if(!started){
    started=true
    $('bottom').classList.add('started')
    showNotice('Light the three vigils',2.8)
  }
}
function lightVigil(){
  if(!ready||ended||paused||!route.light())return
  ignition=t
  audio.chime(route.litCount)
  updateProgress()
  showNotice(vigils[route.litCount-1],2.5)
  $('bottom').classList.remove('lighting')
  $('bottom').classList.add('ritual')
  if(route.litCount===3)setAuto(false)
}
function mute(){
  audio.setMuted(!audio.muted)
  const name=audio.muted?'Enable sound':'Mute sound'
  $('sound').classList.toggle('muted',audio.muted)
  $('sound').setAttribute('aria-label',name)
  $('sound').title=name+' (M)'
}
function clearInput(){
  pointer=null;joystick=null
  moveZ=moveX=0
  $('pad').firstElementChild.style.transform=''
  keys.clear()
}
function pause(v){
  if(!ready||ended)return
  paused=v
  clearInput()
  audio.pause(v)
  $('pauseScreen').hidden=!v
  $('hud').inert=v||clean
  if(v)$('resume').focus({preventScroll:true})
  else document.activeElement.blur()
  prev=performance.now()
  grace=1
}
function restart() {
  route.reset()
  audio.reset()
  updateProgress()
  t=yaw=dragX=dragY=zone=rite=noticeUntil=0
  pitch=-.045
  lastLook=ignition=-10
  ended=started=false
  $('ending').hidden=true
  $('location').textContent=zones[0]
  $('announcement').classList.remove('show')
  $('bottom').className=''
  setAuto(false)
  hideUI(false)
  pause(false)
}

function inputs() {
  const actions={walkHint:()=>{activate();setAuto(true)},pause:()=>pause(true),resume:()=>pause(false),sound:mute,follow:()=>{activate();setAuto(!auto)},light:lightVigil,restart,replay:restart,
    quality:()=>{settings=(settings+1)%3;scale=1;resize();$('quality').textContent='Graphics · '+['Auto','High','Performance'][settings]}}
  for(const [id,fn] of Object.entries(actions))$(id).addEventListener('click',()=>{fn();if(!paused&&!ended)$(id).blur()})
  const unlock=()=>{if(ready)audio.unlock()}
  window.addEventListener('pointerdown',unlock)
  const forward=['KeyW','ArrowUp'],back=['KeyS','ArrowDown']
  window.addEventListener('keydown',e=>{
    if(!ready||e.metaKey||e.altKey||e.ctrlKey)return
    const k=e.code
    if(k==='Tab'&&(paused||ended)){
      const items=Array.from($(paused?'pauseScreen':'ending').querySelectorAll('button'))
      const i=items.indexOf(document.activeElement)
      items[(i+(e.shiftKey?-1:1)+items.length)%items.length].focus()
      e.preventDefault()
      return
    }
    if(!e.repeat&&k!=='Tab')unlock()
    if((k==='Space'||k==='Enter')&&document.activeElement.tagName==='BUTTON'&&document.activeElement.matches(':focus-visible'))return
    if(k==='Space'||k.startsWith('Arrow')||k==='Enter')e.preventDefault()
    if(e.repeat)return
    if(k==='Escape'||k==='KeyP'){if(clean)hideUI(false);else pause(!paused);return}
    if(k==='KeyM'){mute();return}
    if(k==='KeyF'){$('perf').hidden=!$('perf').hidden;return}
    if(paused||ended)return
    if(k==='KeyH'){hideUI(!clean);return}
    if(k==='KeyC'){capture=true;return}
    if(k==='KeyE'||k==='Enter'){lightVigil();return}
    if(k==='Space'){activate();setAuto(!auto);return}
    if(forward.includes(k)||back.includes(k)){activate();setAuto(false)}
    if(['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(k))activate()
    keys.add(k)
  })
  window.addEventListener('keyup',e=>keys.delete(e.code))
  canvas.addEventListener('pointerdown',e=>{
    if(ended||paused||pointer)return
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY}
    canvas.setPointerCapture(e.pointerId)
  })
  canvas.addEventListener('pointermove',e=>{
    if(pointer?.id!==e.pointerId)return
    dragX=clamp(dragX-(e.clientX-pointer.x)*.0045,-1.32,1.32)
    dragY=clamp(dragY-(e.clientY-pointer.y)*.0038,-.49,.88)
    pointer.x=e.clientX;pointer.y=e.clientY
    lastLook=t
  })
  canvas.addEventListener('lostpointercapture',()=>{pointer=null;lastLook=t})
  function moveStick(e){
    const r=$('pad').getBoundingClientRect(),radius=r.width*.39
    const x=(e.clientX-r.left-r.width*.5)/radius,y=(r.top+r.height*.5-e.clientY)/radius
    const len=max(1,Math.hypot(x,y))
    moveZ=y/len;moveX=x/len
    $('pad').firstElementChild.style.transform='translate('+moveX*radius+'px,'+-moveZ*radius+'px)'
  }
  $('pad').onpointerdown=e=>{
    if(joystick!==null)return
    joystick=e.pointerId
    $('pad').setPointerCapture(e.pointerId)
    activate();setAuto(false)
    moveStick(e)
  }
  $('pad').onpointermove=e=>{if(joystick===e.pointerId)moveStick(e)}
  $('pad').onlostpointercapture=()=>{joystick=null;moveX=moveZ=0;$('pad').firstElementChild.style.transform=''}
  window.addEventListener('resize',resize)
  window.addEventListener('blur',clearInput)
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&started&&!paused&&!ended)pause(true);prev=performance.now()})
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();pause(true);$('resume').textContent='Restoring graphics…'})
  canvas.addEventListener('webglcontextrestored',()=>{$('resume').textContent='Resume';resize()})
}

function move(dt){
  const down=(a,b)=>Number(keys.has(a)||keys.has(b))
  const run=down('ShiftLeft','ShiftRight')
  const f=auto?1:down('KeyW','ArrowUp')-down('KeyS','ArrowDown')+moveZ
  const s=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')+moveX
  const speed=run?2.74:1.32
  const norm=max(1,Math.hypot(s,f))
  const locked=t-ignition<1.75
  if(locked) {
    route.player.speed=route.guide.speed=0
    route.player.turnRate=route.guide.turnRate=0
  } else {
    const resting=route.litCount===3
    route.update(dt,resting?0:speed*f/norm,resting?0:1.2*s/norm)
  }
  $('bottom').classList.toggle('ritual',locked)
  const current=route.progress>50?2:route.progress>27.7?1:0
  if(current!==zone){
    zone=current
    $('location').textContent=zones[zone]
    showNotice(zones[zone])
  }
  const close=route.canLight
  $('bottom').classList.toggle('lighting',close)
  if(close&&clean&&!$('bottom').classList.contains('visited'))hideUI(false)
  $('bottom').classList.toggle('visited',close)
  if(t>noticeUntil)$('announcement').classList.remove('show')
  if(route.litCount===3&&t-ignition>3.4&&!ended){
    ended=true
    $('hud').inert=true
    $('hud').classList.add('clean')
    $('ending').hidden=false
    $('replay').focus({preventScroll:true})
    clearInput()
  }
}

function view(dt) {
  const p=route.player
  if(!pointer&&t-lastLook>1.25){
    dragX=ease(dragX,0,2.6,dt);dragY=ease(dragY,0,2.6,dt)
  }
  const last=t-ignition
  const lit=last<2.5
  const index=lit||route.litCount===3?route.litCount-1:route.litCount
  const weight=route.litCount===3?1:lit?1-smoothstep(last,1.45,2.5):1-smoothstep(route.remaining,.5,4.4)
  const station=relics.stations[index]
  const approach=index===0?-.55:index===1?.65:0
  const finalView=index===2?weight:0
  const target=route.heading+approach*weight+dragX
  yaw=ease(yaw,target,7.4,dt)
  pitch=ease(pitch,-.045+dragY+.025*weight+(route.litCount===3?.24*smoothstep(last,1.7,5):0),9.5,dt)
  const portrait=1-smoothstep(camera.aspect,.54,1.3)
  const shoulder=(.64-.4*portrait)*(1-weight*.76)
  const travel=smoothstep(p.speed,0,1.3)
  const bob=reduced?0:travel*.015*cos(p.distance*9.56)
  const arm=2.56+.16*portrait+.19*weight+.16*smoothstep(p.speed,1.4,2.7)
  const mult=cos(max(0,dragY)*.64)
  const desiredX=p.x+sin(yaw)*arm*mult+cos(yaw)*shoulder
  const desiredZ=p.z+cos(yaw)*arm*mult-sin(yaw)*shoulder
  // Keep the camera inside the piers at turns and in the narrow doorways.
  const [x,z]=confine(desiredX,desiredZ)
  // Frame the two pilgrims on opposite sides of the final candle.
  const y=1.59+bob-.84*sin(dragY)+.09*weight+.22*finalView
  const frame=finalView*(1-smoothstep(abs(dragX),0,.55))
  const finalX=22.72+max(0,p.x-24)*.9
  const finalZ=p.z+3.14+.5*portrait
  camera.position.set(T.MathUtils.lerp(x,finalX,frame),y,T.MathUtils.lerp(z,finalZ,frame))
  const focus=Math.atan2(finalX-24,finalZ+46.1)
  camera.rotation.set(pitch,yaw+frame*focus,0,'YXZ')
  camera.updateMatrixWorld()
  const pray=lit?smoothstep(last,0,.4)*(1-smoothstep(last,1.32,2)):0
  rite=ease(rite,station&&weight>0?Math.atan2(p.x-station.x,p.z-station.z)-route.heading:0,7,dt)
  pose(hero,p,dt,weight*rite*(.5+.5*pray),pray)
  pose(cantor,route.guide,dt,0,pray*.44)
}
function pose(model,a,dt,turn,bow){
  model.root.position.set(a.x,0,a.z)
  model.root.rotation.set(0,a.yaw+turn,0,'YXZ')
  model.update(dt,t,a.distance,a.speed,a.turnRate,bow)
}

function tick(stamp){
  const real=(stamp-prev)*.001
  const dt=clamp(real,.001,.067)
  prev=stamp
  if(!paused&&!document.hidden){
    t+=dt
    move(dt)
    view(dt)
    showWings(camera)
    light.update(t,route)
    relics.update(t,route.litCount,camera)
    dustTime(t,canvas.height)
    const p=route.player,g=route.guide
    audio.update(dt,t,p.distance,p.speed,g.distance,g.speed)
    renderer.info.reset()
    if(light.sun.shadow.map)floor.draw(p,g)
    fx.draw()
    if(capture) {
      capture=false
      const name='Vespers-'+zones[zone].replace(' ','-')+'.png'
      canvas.toBlob(blob=>{
        if(!blob)return
        const link=document.createElement('a')
        link.href=URL.createObjectURL(blob)
        link.download=name
        link.click()
        setTimeout(()=>URL.revokeObjectURL(link.href),30000)
      },'image/png')
    }
    if(!ready){
      ready=true
      $('loading').classList.add('ready')
      setTimeout(()=>$('loading').hidden=true,900)
    }
    stats(real)
  }
  requestAnimationFrame(tick)
}

async function start(){
  renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',alpha:false})
  renderer.info.autoReset=false
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  scene.background=new T.Color(0xdecaa0)
  scene.fog=new T.FogExp2(0x5e4b3b,.035)
  const mats=await materials()
  mats.glass=galleryGlass()
  scene.environment=lightProbe(renderer)
  scene.environmentIntensity=.175
  showWings=buildAbbey(scene,mats)
  relics=buildRelics(scene,mats)
  hero=createKnight();cantor=createKnight(true)
  scene.add(hero.root,cantor.root)
  floor=buildFloor(scene,renderer,camera,mats)
  light=lighting(scene,relics.stations)
  dustTime=dust(scene)
  fx=createFinish(renderer,scene,camera,light.sun)
  renderer.toneMappingExposure=.94
  resize()
  inputs()
  pitch=-.045
  prev=performance.now()
  tick(prev)
}
start().catch(error=>{
  console.error(error)
  $('loadText').textContent='Unable to enter the abbey. Open the complete game with WebGL 2 enabled.'
})
