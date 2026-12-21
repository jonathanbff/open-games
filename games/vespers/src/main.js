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



function pose(model,a,dt,turn,bow){
  model.root.position.set(a.x,0,a.z)
  model.root.rotation.set(0,a.yaw+turn,0,'YXZ')
  model.update(dt,t,a.distance,a.speed,a.turnRate,bow)
}


start().catch(error=>{
  console.error(error)
  $('loadText').textContent='Unable to enter the abbey. Open the complete game with WebGL 2 enabled.'
})
