import {openWorld,lands} from './world.js'
import {AbbeyAudio} from '../audio.js'
import {atmosphere} from './sound.js'
import {pace} from './trail.js'
import {MathUtils} from 'three'

const $=id=>document.getElementById(id)
const canvas=$('view')
const {clamp}=MathUtils
const {max,min}=Math
const audio=new AbbeyAudio(),keys=new Set()
const coarse=matchMedia('(pointer:coarse)').matches
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
let world,soundscape,ready=false,auto=false,clean=false,started=false,ended=false,paused=false
let prev=0,noticeUntil=0,moveX=0,moveZ=0,pointer=null,joystick=null
let dragX=0,dragY=0,lastLook=-5,capture=false
let settings=0,scale=1,frames=0,span=0,slow=0,fast=0,grace=2
let curtain
const gallery=() => !$('gallery').hidden
const land=()=>lands[world.index]
const controls=()=>paused?'pauseScreen':ended?'ending':gallery()?'gallery':'hud'
function resize(){
  const w=innerWidth,h=innerHeight
  const target=settings===2?740000:settings===1?4000000:coarse?1230000:2100000
  const ratio=min(devicePixelRatio||1,settings===2?1:2,Math.sqrt(target/(w*h)))*(settings===0?scale:1)
  world.resize(max(2,Math.round(w*ratio)),max(2,Math.round(h*ratio)),settings===1||(settings===0&&scale===1))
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
    const info=world.renderer.info.render
    $('perf').textContent=Math.round(fps)+' fps · '+canvas.width+' × '+canvas.height+' · '+info.calls+' draws · '+Math.round(info.triangles/1000)+'k tris · '+world.route.progress.toFixed(1)+' m'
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
  noticeUntil=world.time+duration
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
function unlock(){
  if(!ready)return
  audio.unlock()
  if(!soundscape)soundscape=atmosphere(audio,world.index)
}
function setGuide(value){
  auto=value
  $('follow').textContent=value?'Stop guided walk':'Guided walk'
  $('follow').setAttribute('aria-label',$('follow').textContent)
  $('follow').setAttribute('aria-pressed',String(value))
  $('bottom').classList.toggle('following',value)
  if(!started){
    started=true
    $('bottom').classList.add('started')
    showNotice(land().goal,2.6)
  }
}
function hideUI(value){
  clean=value
  $('hud').classList.toggle('clean',value)
  $('hud').inert=value||controls()!=='hud'
}
function overlay(id='hud'){
  clearInput()
  paused=id==='pauseScreen'
  ended=id==='ending'
  for(const k of ['pauseScreen','ending','gallery'])$(k).hidden=k!==id
  hideUI(clean)
  audio.pause(paused||gallery())
  if(id==='hud')document.activeElement.blur()
  else $(id).querySelector('button').focus({preventScroll:true})
  prev=performance.now()
  grace=1
}
function journeys(){
  if(gallery())overlay(world.since>4.5?'ending':'hud')
  else overlay('gallery')
}
function present(){
  $('loading').classList.add('ready')
  curtain=setTimeout(()=>$('loading').hidden=true,700)
  ready=true
  prev=performance.now()
}
function fail(error){
  console.error(error)
  $('loading').classList.remove('ready')
  $('loading').hidden=false
  $('loadText').textContent='Unable to enter. Open the full game with WebGL 2 enabled.'
}
function enter(index,guided=false){
  ready=false
  clearTimeout(curtain)
  $('loadText').textContent=lands[index].name
  $('loading').hidden=false
  $('loading').classList.remove('ready')
  overlay()
  audio.reset()
  soundscape=null
  scale=1
  hideUI(false)
  $('bottom').className=''
  $('announcement').classList.remove('show')
  lastLook=-5
  started=auto=capture=false
  dragX=dragY=noticeUntil=0
  // Let the previous image fade before allocating the next region.
  setTimeout(()=>{
    try{
      world.enter(index)
      resize()
      $('location').textContent=$('endPlace').textContent=land().name
      $('result').textContent=land().result
      $('action').textContent=land().action
      $('objective').textContent=land().goal+'.'
      $('next').textContent=lands[(index+1)%3].name
      for(let i=0;i<3;i++)$('place'+i).setAttribute('aria-current',String(index===i))
      $('follow').textContent='Guided walk'
      $('follow').setAttribute('aria-label','Guided walk')
      $('follow').setAttribute('aria-pressed','false')
      world.step(1/60)
      world.draw()
      if(guided)setGuide(true)
      if(audio.ctx)soundscape=atmosphere(audio,index)
      present()
    }catch(e){fail(e)}
  },world.route?510:0)
}
function light(){
  if(world.light())audio.chime(world.index+1)
}
function guide(){
  if(!world.route.lit)setGuide(!auto)
}

async function start(){
  world=await openWorld(canvas,reduced)
  inputs()
  const index=lands.findIndex(l=>l.id===location.hash.slice(1))
  enter(max(0,index))
  requestAnimationFrame(tick)
}
start().catch(fail)
