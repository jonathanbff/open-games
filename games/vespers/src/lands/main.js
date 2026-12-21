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
function inputs(){
  const actions={walkHint:guide,follow:guide,pause:()=>overlay('pauseScreen'),resume:()=>overlay(),
    places:journeys,endGallery:journeys,back:journeys,tour:()=>enter(0,true),
    sound:mute,light,restart:()=>enter(world.index),replay:()=>enter(world.index),
    next:()=>enter((world.index+1)%3),
    quality:()=>{settings=(settings+1)%3;scale=1;resize();$('quality').textContent='Graphics · '+['Auto','High','Performance'][settings]}}
  for(let i=0;i<3;i++)actions['place'+i]=()=>enter(i)
  for(const [id,fn] of Object.entries(actions))$(id).addEventListener('click',()=>{
    if(!ready)return
    unlock()
    fn()
    if(controls()==='hud')$(id).blur()
  })
  window.addEventListener('pointerdown',unlock)
  window.addEventListener('keydown',e=>{
    if(!ready||e.metaKey||e.altKey||e.ctrlKey)return
    const k=e.code
    if(k==='Tab'&&controls()!=='hud'){
      const items=Array.from($(controls()).querySelectorAll('button'))
      const i=items.indexOf(document.activeElement)
      items[(i+(e.shiftKey?-1:1)+items.length)%items.length].focus()
      e.preventDefault()
      return
    }
    if(!e.repeat&&k!=='Tab')unlock()
    if((k==='Space'||k==='Enter')&&document.activeElement.tagName==='BUTTON'&&document.activeElement.matches(':focus-visible'))return
    if(k==='Space'||k.startsWith('Arrow')||k==='Enter')e.preventDefault()
    if(e.repeat)return
    if(/^Digit[123]$/.test(k)){enter(+k.slice(-1)-1);return}
    if(k==='KeyJ'){journeys();return}
    if(k==='Escape'||k==='KeyP'){
      if(ended)return
      if(gallery()){journeys();return}
      if(clean)hideUI(false)
      else overlay(controls()==='hud'?'pauseScreen':'hud')
      return
    }
    if(k==='KeyM'){mute();return}
    if(k==='KeyF'){$('perf').hidden=!$('perf').hidden;return}
    if(controls()!=='hud')return
    if(k==='KeyH'){hideUI(!clean);return}
    if(k==='KeyC'){capture=true;return}
    if(k==='KeyE'||k==='Enter'){light();return}
    if(k==='Space'){guide();return}
    if((k.startsWith('Arrow')||['KeyA','KeyD','KeyS','KeyW'].includes(k))&&!world.route.lit)setGuide(false)
    keys.add(k)
  })
  window.addEventListener('keyup',e=>keys.delete(e.code))
  canvas.addEventListener('pointerdown',e=>{
    if(!ready||controls()!=='hud'||pointer)return
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY}
    canvas.setPointerCapture(e.pointerId)
  })
  canvas.addEventListener('pointermove',e=>{
    if(pointer?.id!==e.pointerId)return
    dragX=clamp(dragX-(e.clientX-pointer.x)*.0045,-1.32,1.32)
    dragY=clamp(dragY-(e.clientY-pointer.y)*.0038,-.49,.88)
    pointer.x=e.clientX;pointer.y=e.clientY
    lastLook=world.time
  })
  canvas.addEventListener('lostpointercapture',()=>{pointer=null;lastLook=world.time})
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
    setGuide(false)
    moveStick(e)
  }
  $('pad').onpointermove=e=>{if(joystick===e.pointerId)moveStick(e)}
  $('pad').onlostpointercapture=()=>{joystick=null;moveX=moveZ=0;$('pad').firstElementChild.style.transform=''}
  window.addEventListener('resize',resize)
  window.addEventListener('blur',clearInput)
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&started&&ready&&controls()==='hud')overlay('pauseScreen');prev=performance.now()})
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();overlay('pauseScreen');$('resume').textContent='Restoring graphics…'})
  canvas.addEventListener('webglcontextrestored',()=>{$('resume').textContent='Resume';resize()})
}

function tick(stamp){
  const real=(stamp-prev)*.001,dt=clamp(real,.001,.067)
  prev=stamp
  if(ready&&!paused&&!gallery()&&!document.hidden){
    const down=(a,b)=>Number(keys.has(a)||keys.has(b))
    const f=down('KeyW','ArrowUp')-down('KeyS','ArrowDown')+moveZ
    const s=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')+moveX
    const speed=down('ShiftLeft','ShiftRight')?2.74:pace
    const norm=max(1,Math.hypot(s,f))
    if(!pointer&&world.time-lastLook>1.4){
      dragX*=Math.exp(-dt*2.6);dragY*=Math.exp(-dt*2.6)
    }
    const chime=world.step(dt,speed*f/norm,1.24*s/norm,auto,dragX,dragY)
    if(chime)audio.chime(chime)
    const {player:p,guide:g,canLight,lit,progress}=world.route
    if(world.time>noticeUntil)$('announcement').classList.remove('show')
    $('bottom').classList.toggle('lighting',canLight&&!auto)
    $('bottom').classList.toggle('ritual',lit)
    if(canLight&&clean&&!auto)hideUI(false)
    audio.update(dt,world.time,p.distance,p.speed,g.distance,g.speed)
    soundscape?.({progress,lit})
    world.draw()
    stats(real)
    if(capture){
      capture=false
      const name='Vespers-'+land().id+'.png'
      canvas.toBlob(blob=>{
        if(!blob)return
        const link=document.createElement('a')
        link.href=URL.createObjectURL(blob)
        link.download=name
        link.click()
        setTimeout(()=>URL.revokeObjectURL(link.href),30000)
      },'image/png')
    }
    if(!ended&&world.since>4.5){
      if(auto&&world.index<2)enter(world.index+1,true)
      else{
        hideUI(true)
        overlay('ending')
      }
    }
  }
  requestAnimationFrame(tick)
}
async function start(){
  world=await openWorld(canvas,reduced)
  inputs()
  const index=lands.findIndex(l=>l.id===location.hash.slice(1))
  enter(max(0,index))
  requestAnimationFrame(tick)
}
start().catch(fail)
