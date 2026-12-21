import {museum} from './museum.js'
import {walker} from './walk'
import {Acoustics} from './sound'
import {create} from './scene'
import {Vector3} from 'three'
import {places,place,matches,special} from './places.js'
import {canticles} from './canticles.js'
import floorPlan from '../notes/plan.svg?raw'
import cutaway from '../notes/section.svg?raw'

const $=id=>document.getElementById(id)
const veil=$('veil'),world=$('world'),enter=$('enter'),hint=$('hint'),dialog=$('info')
let running=false,wanted=false,ready=false,failed=false,paused=false,game,player
let t=0,last=0,entered=-1,boom=-1,nearest=-1,litAt=0,pressed=false,locked=false
let frameHandle,inspecting=false,noticeTimer
let lighting=0,ev=0
// Each preset varies incident daylight and oil-lamp output independently of the camera.
const presets=[['First light',1,1],['By candlelight',.09,1.27],['Morning light',1.76,.84]]
function notice(message){
  $('notice').textContent=message;$('notice').classList.add('show')
  clearTimeout(noticeTimer)
  noticeTimer=setTimeout(()=>$('notice').classList.remove('show'),1650)
}
function adjustLight(index,exposure){
  lighting=index;ev=Math.max(-1.5,Math.min(1.5,exposure))
  game?.light.setLight(presets[index][1],presets[index][2],2**ev)
  if(running)notice(presets[index][0]+(ev?'   ·   '+(ev>0?'+':'')+ev+' EV':''))
}
function nextChant(){if(!service){notice('Chants are part of the imagined liturgy');return}sound.next();notice(canticles[sound.cue].name)}
function toggleSound(){$('sound').click();notice(sound.muted?'Sound off':'Sound on')}
let quality='auto',seconds=0,frames=0,measure
const lit=new Set(),sound=new Acoustics(),screenTouches=new Map()
const status=$('message'),direction=new Vector3(),fromEye=new Vector3()

// The title art remains visible while the GPU warms up. It is retired on entry.
const motes=$('dust'),ctx=motes.getContext('2d')
let sparks=Array.from({length:107},()=>[Math.random(),Math.random(),Math.random(),Math.random()])
function title(time){
  if(paused||running)return
  if(motes.width!==innerWidth||motes.height!==innerHeight){motes.width=innerWidth;motes.height=innerHeight}
  ctx.clearRect(0,0,innerWidth,innerHeight)
  for(const [x,y,r,q] of sparks){
    const X=x*innerWidth+Math.sin(time*.00048+q*22)*13
    const Y=((y+1-time*.000018*(r+.3)%1)%1)*innerHeight
    ctx.fillStyle='rgba(255,214,157,'+(r*.52*(.55+.45*Math.sin(q*42+time*.0013)))+')'
    ctx.beginPath();ctx.arc(X,Y,r*1.37+.28,0,6.29);ctx.fill()
  }
  requestAnimationFrame(title)
}
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)requestAnimationFrame(title)
const sunStudy=$('sunStudy')
let service=true,people=true,sunMinutes=58,pendingPlace=null,chapterOrigin=false,fromControls=false
const modeName=()=>service?'Imagined liturgy':'Documented features'
function addControl(parent,label,key,handler){
  const b=document.createElement('button')
  if(key){const badge=document.createElement('kbd');badge.textContent=key;b.append(badge)}
  b.append(label);b.onclick=handler;$(parent).append(b)
  return b
}
function chooseMode(isService,showPeople=people){
  const changed=service!==isService
  service=isService;people=showPeople
  if(changed){
    sound.mode(service)
    if(!service&&lighting===1)adjustLight(0,ev)
    if(service){entered=-1;boom=-1}
  }
  game?.setMode(service,people,player)
  refreshMenu()
}
function openControls(){
  refreshMenu()
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
}
function visit(i,mode=service,id=''){
  const target=special[id]||i
  chooseMode(mode,mode&&id?true:people)
  if(ready)place(player,target)
  else pendingPlace=target
  if(dialog.open)dialog.close()
  begin()
}
function panels(elt){return [...$(elt).children]}
function refreshMenu(){
  panels('choice').forEach((b,i)=>b.setAttribute('aria-pressed',Number(service)===i))
  panels('lighting').forEach((b,i)=>{
    b.setAttribute('aria-pressed',lighting===i)
    b.disabled=!service&&i===1
  })
  $('modeNote').textContent=service?
    'A possible gathering at dawn. The service, voices and portable furnishings are conjectural.':
    'Study documented architecture and mosaic subjects. Geometry, colors and light are approximations.'
  const stops=panels('destinations')
  for(const i of [9,10])stops[i].lastChild.textContent=(i===9?'Service':'Icons')+(service?'':' · Liturgy')
  $('play').textContent=paused?'Resume':'Enter church'
  $('mute').innerHTML=(sound.muted?'Enable sound':'Mute sound')+' <kbd>U</kbd>'
  $('showPeople').innerHTML=(!service?'People in liturgy':people?'Hide people':'Show people')+' <kbd>G</kbd>'
  $('showPeople').disabled=$('voices').disabled=$('nextVoice').disabled=!service
  const i=canticles.filter(x=>sound.phase+.12>=x.start).length-1
  $('voices').value=String(Math.max(0,i))
  $('solar').value=sunMinutes
  $('minutes').value='+ '+elapsed(sunMinutes)
  $('ev').textContent=(ev>0?'+':'')+ev+' EV'
  $('darken').disabled=ev<=-1.5
  $('brighten').disabled=ev>=1.5
}
function elapsed(n){return Math.floor(n/60)+'h '+String(Math.floor(n%60)).padStart(2,'0')+'m'}
function moveSun(n){
  sunMinutes=n
  game?.light.setSun(n)
  refreshMenu()
}
// A fixed eye point makes it possible to compare shadow positions. Humanoid
// and audio clocks stay paused together while studying the movement of light.
let sunFromMenu=false,playingSun=false,solarFrame=0
function trace(n,probe){
  sunMinutes=n
  $('timeOfDay').value=Math.round(n)
  $('elapsedSun').value=elapsed(n)
  game.light.setSun(n,probe)
  game.light.draw(t,6)
}
function sunPlayback(play){
  cancelAnimationFrame(solarFrame)
  playingSun=play
  $('timePlay').textContent=play?'Ⅱ Pause':'▶ Play'
  if(!play)return
  if(sunMinutes>=285)sunMinutes=5
  let now=performance.now(),lastProbe=sunMinutes-10
  function tick(stamp){
    if(!sunStudy.open)return
    const n=Math.min(285,sunMinutes+Math.min(120,Math.max(0,stamp-now))*.013)
    now=stamp
    const bake=n-lastProbe>=8||n===285
    if(bake)lastProbe=n
    trace(n,bake)
    if(n>=285)sunPlayback(false)
    else solarFrame=requestAnimationFrame(tick)
  }
  solarFrame=requestAnimationFrame(tick)
}
function openSun(){
  if(!ready)return
  sunFromMenu=dialog.open
  if(sunFromMenu)dialog.close()
  if(running)pause()
  game.setMode(service,people,player)
  player.step(0)
  document.body.classList.add('observing')
  sunStudy.showModal()
  trace(sunMinutes,true)
  sunPlayback(!matchMedia('(prefers-reduced-motion: reduce)').matches)
}
function closeSun(){
  sunPlayback(false)
  sunStudy.close()
  document.body.classList.remove('observing')
  moveSun(Math.round(sunMinutes))
  if(sunFromMenu)openControls()
  else begin()
}
$('previewSun').onclick=openSun
$('timeOfDay').oninput=e=>{sunPlayback(false);trace(Number(e.target.value),false)}
$('timeOfDay').onchange=()=>trace(sunMinutes,true)
$('timePlay').onclick=()=>sunPlayback(!playingSun)
$('finishSun').onclick=closeSun
sunStudy.addEventListener('keydown',e=>{
  e.stopPropagation()
  if(e.code==='KeyY'||e.code==='KeyP'){e.preventDefault();closeSun()}
})
sunStudy.addEventListener('cancel',e=>{e.preventDefault();closeSun()})
const openMuseum=museum(()=>{
  if(fromControls)openControls()
  else if(chapterOrigin)begin()
},visit)
function read(construction,topic){
  chapterOrigin=running
  fromControls=dialog.open
  if(fromControls)dialog.close()
  if(running)pause()
  openMuseum(construction,topic)
}
$('guide').onclick=openControls
$('story').onclick=()=>read(false)
$('build').onclick=()=>read(true)
$('seeHistory').onclick=()=>read(false)
$('toTimeline').onclick=()=>read(true)
$('close').onclick=()=>dialog.close()
$('play').onclick=()=>{dialog.close();begin()}
dialog.addEventListener('cancel',e=>{
  if(paused){e.preventDefault();dialog.close();begin()}
})
dialog.addEventListener('click',e=>{
  const b=dialog.getBoundingClientRect()
  if(e.target===dialog&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))dialog.close()
})
for(const [i,label] of ['Documented','Liturgy'].entries())addControl('choice',label,'',()=>chooseMode(!!i))
for(const [i,[name]] of places.entries())addControl('destinations',name,String(i+1),()=>visit(i))
addControl('destinations','Service','R',()=>visit(3,true,'service'))
addControl('destinations','Icons','J',()=>visit(1,true,'icons'))
addControl('destinations','Lunette','B',()=>visit(0,service,'door'))
for(const [i,[name]] of presets.entries())addControl('lighting',name,'',()=>{adjustLight(i,ev);refreshMenu()})
for(const [i,track] of canticles.entries())$('voices').add(new Option(track.name,String(i)))
$('voices').onchange=e=>{sound.chant(Number(e.target.value));refreshMenu()}
$('nextVoice').onclick=()=>{sound.next();refreshMenu()}
$('mute').onclick=()=>{$('sound').click();refreshMenu()}
$('showPeople').onclick=()=>chooseMode(true,!people)
$('solar').oninput=e=>{
  sunMinutes=Number(e.target.value)
  $('minutes').value='+ '+elapsed(sunMinutes)
}
$('solar').onchange=()=>moveSun(sunMinutes)
$('darken').onclick=()=>{adjustLight(lighting,ev-.25);refreshMenu()}
$('brighten').onclick=()=>{adjustLight(lighting,ev+.25);refreshMenu()}
$('resetLight').onclick=()=>{adjustLight(0,0);moveSun(58)}
$('service').onclick=()=>{chooseMode(true,true);begin()}
$('study').onclick=()=>{chooseMode(false);begin()}
dialog.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||['SELECT','INPUT'].includes(e.target.tagName))return
  if(e.code==='KeyP'||e.code==='Escape'&&paused){e.preventDefault();e.stopPropagation();dialog.close();begin()}
  else if(/^Digit[1-9]$/.test(e.code)){e.preventDefault();e.stopPropagation();visit(Number(e.code.slice(-1))-1)}
  else if(e.code==='KeyN'||e.code==='KeyT'){e.preventDefault();read(e.code==='KeyT')}
  else if(e.code==='KeyY'){e.preventDefault();openSun()}
  else if(e.code==='KeyV'){chooseMode(!service)}
  else if(e.code==='KeyL'||e.code==='BracketLeft'||e.code==='BracketRight'||e.code==='Digit0'){
    lightKey(e.code);refreshMenu()
  }
  else if(['KeyU','KeyG','KeyC','KeyR','KeyJ','KeyB'].includes(e.code)){
    e.preventDefault();e.stopPropagation()
    const option={KeyR:9,KeyJ:10,KeyB:11}[e.code]
    if(option!=null)panels('destinations')[option].click()
    else $(({KeyU:'mute',KeyG:'showPeople',KeyC:'nextVoice'})[e.code]).click()
  }
  else if(e.code==='KeyM'||e.code==='KeyH'||e.code==='Slash'){e.preventDefault();openBook(e.code==='KeyM'?1:e.code==='KeyH'?2:0)}
})

$('quality').onchange=e=>{quality=e.target.value;game?.light.resize(quality,1)}
$('sound').onclick=()=>{
  sound.mute(!sound.muted)
  $('waves').setAttribute('d',sound.muted?'M16 9l6 6M16 15l6-6':'M15.5 8.7q3 3.3 0 6.6M18.5 5.6q6 6.4 0 12.8')
  $('sound').ariaLabel=$('sound').title=sound.muted?'Enable sound':'Mute sound'
}
$('expand').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{status.textContent='Full screen is unavailable in this browser.'}
}
if(!document.fullscreenEnabled)$('expand').hidden=true
document.addEventListener('fullscreenchange',()=>{
  $('expand').ariaLabel=$('expand').title=document.fullscreenElement?'Exit full screen':'Full screen'
  $('expand').querySelector('path').setAttribute('d',document.fullscreenElement?'M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5':'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5')
})
// Optional reference pages. The command line only selects from named actions.
const guidebook=$('book'),query=$('query'),list=$('options')
let resumeAfterBook=false,fromInfo=false,mapPage=false
$('plan').innerHTML=floorPlan
$('sectionDrawing').innerHTML=cutaway
const point=document.createElementNS('http://www.w3.org/2000/svg','g')
point.innerHTML='<circle r="10" fill="#aa291c" stroke="white" stroke-width="3"/><path d="M0 -26L-8 -12H8Z" fill="#aa291c"/>'
const chart=$('plan').querySelector('svg')
const mapStops=places.map(([name,x,y,z],i)=>{
  const g=document.createElementNS(chart.namespaceURI,'g')
  g.setAttribute('class','destination')
  g.setAttribute('transform','translate('+((y?1022:377)+x*7.22)+' '+(524+z*7.22)+')')
  g.setAttribute('role','button');g.setAttribute('tabindex','0')
  g.setAttribute('aria-label','Visit '+name)
  g.innerHTML='<title>'+name+'</title><circle r="14"/><text y=".35em" text-anchor="middle">'+(i+1)+'</text>'
  function travel(){
    guidebook.close()
    document.body.classList.remove('reading')
    visit(i)
  }
  g.addEventListener('click',travel)
  g.addEventListener('keydown',e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();travel()}
  })
  chart.appendChild(g)
  return g
})
point.setAttribute('pointer-events','none')
chart.appendChild(point)
function inspect(state){inspecting=state}
function openBook(showMap){
  resumeAfterBook=running
  fromInfo=dialog.open
  if(fromInfo)dialog.close()
  if(running)pause()
  document.body.classList.add('reading')
  guidebook.showModal()
  changePage(showMap)
}
function changePage(showMap){
  mapPage=showMap
  guidebook.classList.toggle('wide',!!showMap)
  $('bookTitle').textContent=showMap===2?'Section':showMap?'Floor plan':'Commands'
  $('charts').hidden=!showMap
  $('charts').textContent=showMap===2?'Floor plan':'Section'
  $('plan').hidden=$('location').hidden=showMap===2
  $('sectionDrawing').hidden=showMap!==2
  $('switchPage').textContent=showMap?'Commands':'Floor plan'
  $('pages').hidden=!showMap;$('commands').hidden=showMap
  query.value=''
  if(showMap){
    const p=player?.p||{x:0,y:0,z:39.27,yaw:0}
    const level=p.y>6
    point.setAttribute('transform','translate('+((level?1022:377)+p.x*7.22)+' '+(524+p.z*7.22)+') rotate('+(-p.yaw*180/Math.PI)+')')
    for(const [i,g] of mapStops.entries()){
      const [,x,y,z]=places[i]
      const here=Math.hypot(p.x-x,p.z-z,p.y-y)<2.9
      g.setAttribute('opacity',here?0:1)
      g.setAttribute('aria-hidden',here)
      g.setAttribute('tabindex',here?-1:0)
      g.style.pointerEvents=here?'none':'auto'
    }
    $('location').textContent=(p.angle!=null?'Ramp':level?'Gallery':'Ground floor')+'   ·   Select a numbered viewpoint to visit it'
    $('dismiss').focus()
  }else{filter();query.focus()}
}
function closeBook(enterScene=false){
  guidebook.close()
  document.body.classList.remove('reading')
  if(enterScene||resumeAfterBook)begin()
  else if(fromInfo)dialog.showModal()
}
const actions=[
  ['Experience','Documented features','architecture evidence',()=>chooseMode(false)],
  ['Experience','Imagined liturgy','worship',()=>chooseMode(true,true)],
  ['Experience', 'Toggle worshippers','hide show people congregation',()=>chooseMode(true,!service||!people),'G'],
  ['Visit','Imagined service','mass prayer clergy',()=>{chooseMode(true,true);place(player,special.service)},'R'],
  ['Visit','Painted icons','Virgin Christ panel Hodegetria',()=>{chooseMode(true,true);place(player,special.icons)},'J'],
  ['Visit','Lunette','emperor portal',()=>place(player,special.door),'B'],
  ...places.map(([name,,,,,,aliases],i)=>['Visit',name,aliases,()=>place(player,i),String(i+1)]),
  ...canticles.map(({name},i)=>['Listen',name,'chant '+(i+1)+' '+name,()=>{chooseMode(true);sound.chant(i)}]),
  ['Options','Next chant','voices',nextChant,'C'],
  ['Options','Floor plan','map chart',null,'M'],
  ['Options','Construction history','timeline exterior model today',null,'T'],
  ['Options','Historical notes','sources references',null,'N'],
  ['Options','Section','height diagram chart',null,'H'],
  ['Options','Toggle sound','mute unmute audio',toggleSound,'U'],
  ['Options','Reset lighting','reset exposure',()=>{adjustLight(0,0);moveSun(58)},'0'],
  ...presets.map(([name],i)=>['Lighting',name,'lighting '+name,()=>{if(i===1)chooseMode(true);adjustLight(i,ev)},i===0?'L':'']),
  ...[['High','high'],['Adaptive','auto'],['Performance','low']].map(([name,q])=>
    ['Rendering',name,'quality '+q,()=>{$('quality').value=quality=q;game.light.resize(q,1)}])
]
function runAction(a){
  if(!a)return
  if(!a[3]){
    if(a[4]==='T'||a[4]==='N'){
      guidebook.close();document.body.classList.remove('reading')
      chapterOrigin=resumeAfterBook;fromControls=fromInfo
      openMuseum(a[4]==='T')
    }else changePage(a[4]==='H'?2:1)
    return
  }
  if(!ready){status.textContent='Preparing the cathedral…';return}
  a[3]();closeBook(true)
}
function filter(){
  list.replaceChildren()
  let prev='',group
  const lookup=query.value.trim()
  const single=lookup.length===1&&actions.some(action=>action[4]===lookup.toUpperCase())
  for(const a of actions){
    const [cat,label,aliases,,key]=a
    if(single ? lookup.toUpperCase()!==key : !matches([label,aliases,cat,key].join(' '),lookup))continue
    if(prev!==cat){
      group=document.createElement('section')
      const title=document.createElement('h3');title.textContent=cat
      group.appendChild(title);list.appendChild(group);prev=cat
    }
    const b=document.createElement('button')
    if(key){const k=document.createElement('kbd');k.textContent=key;b.appendChild(k)}
    b.append(label);b.onclick=()=>runAction(a);b.disabled=!!a[3]&&!ready;group.appendChild(b)
  }
  $('noMatch').hidden=!!prev
}
query.addEventListener('input',filter)
$('search').onsubmit=e=>{e.preventDefault();list.querySelector('button')?.click()}
$('dismiss').onclick=()=>closeBook()
$('switchPage').onclick=()=>changePage(mapPage?0:1)
$('charts').onclick=()=>changePage(mapPage===2?1:2)
$('seePlan').onclick=()=>openBook(true)
$('seeSection').onclick=()=>openBook(2)
$('seeCommands').onclick=()=>openBook(false)
guidebook.addEventListener('cancel',e=>{e.preventDefault();closeBook()})
guidebook.addEventListener('keydown',e=>{
  e.stopPropagation()
  if(e.repeat&&mapPage)return
  if(mapPage&&/^[1-9]$/.test(e.key)){mapStops[+e.key-1].dispatchEvent(new MouseEvent('click'));return}
  if(mapPage&&(e.code==='KeyM'||e.code==='KeyH')){
    e.preventDefault()
    const dest=e.code==='KeyM'?1:2
    if(Number(mapPage)===dest)closeBook()
    else changePage(dest)
    return
  }
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    e.preventDefault()
    const buttons=[query,...list.querySelectorAll('button')],i=buttons.indexOf(document.activeElement)
    buttons[(i+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length].focus()
  }
})
guidebook.addEventListener('click',e=>{
  if(e.target===guidebook){
    const r=guidebook.getBoundingClientRect()
    if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)closeBook()
  }
})

function launch(){
  if(!ready||running)return
  game.setMode(service,people,player)
  if(pendingPlace!==null){place(player,pendingPlace);pendingPlace=null}
  wanted=false;running=true;status.textContent='';veil.classList.add('away');veil.inert=true
  last=performance.now();frames=seconds=0
  if(!paused)notice(modeName()+(matchMedia('(pointer:coarse)').matches?'   ·   Tap with two fingers for controls':'   ·   WASD to walk   ·   P for controls'))
  frameHandle=requestAnimationFrame(loop)
}
function requestLook(){
  if(matchMedia('(pointer:coarse)').matches||!world.requestPointerLock)return
  try{world.requestPointerLock()?.catch(()=>{})}catch{}
}
function begin(){
  if(failed){location.reload();return}
  if(wanted||running)return
  wanted=true
  try{sound.enable()}catch(e){console.warn('Spatial audio is unavailable',e)}
  if(!ready)status.textContent='Preparing the cathedral…'
  if(!measure)requestLook()
  launch()
}
function pause(){
  if(!running&&!wanted)return
  wanted=running=false;paused=true;cancelAnimationFrame(frameHandle);inspect(false)
  player?.stop();screenTouches.clear();pressed=false;nearest=-1;hint.style.opacity=0;sound.pause()
  if(document.pointerLockElement)document.exitPointerLock()
  veil.inert=false;veil.classList.add('pause');veil.classList.remove('away')
  enter.querySelector('em').textContent='Resume';enter.focus({preventScroll:true})
}
document.addEventListener('pointerlockchange',()=>{
  const prev=locked;locked=document.pointerLockElement===world
  if(prev&&!locked&&running){pause();openControls()}
})
enter.onclick=begin
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
window.addEventListener('blur',()=>{player?.stop();pressed=false;if(running&&!measure)pause()})
window.addEventListener('resize',()=>{if(ready)game.light.resize(quality);if(sunStudy.open)game.light.draw(t,.01)})
function ignite(){
  if(!service||!running||nearest<0||lit.has(nearest))return
  const p=game.m.wicks[nearest]
  game.ignite(nearest);game.light.U.wick.value.copy(p)
  lit.add(nearest);litAt=t;nearest=-1;hint.style.opacity=0
  sound.catchFlame()
}
function interaction(){
 const {camera,m,light}=game
 if(!service){nearest=-1;hint.style.opacity=0;return}
 let max=1.97,best=-1
 camera.getWorldDirection(direction)
 for(let i=0;i<m.wicks.length;i++){
   if(lit.has(i))continue
   fromEye.subVectors(m.wicks[i],camera.position)
   const dist=fromEye.length()
   if(dist>max||fromEye.normalize().dot(direction)<.47)continue
   max=dist;best=i
 }
 if(best!==nearest){
   nearest=best
   hint.textContent=matchMedia('(pointer:coarse)').matches?'Tap to light a candle':'E  ·  Light a candle'
   hint.style.opacity=best===-1?0:1
 }
 if(lit.size)light.U.power.value=Math.min(1,(t-litAt)*5)*(.22+.035*Math.sin(14*t)+.37*Math.exp(-3.7*(t-litAt)))
}
function lightKey(code){
  if(code==='KeyL')adjustLight((lighting+(!service&&lighting===0?2:1))%presets.length,ev)
  else if(code==='Digit0'){moveSun(58);adjustLight(0,0)}
  else if(code==='BracketLeft'||code==='BracketRight')adjustLight(lighting,ev+(code==='BracketLeft'?-.25:.25))
  else return false
  return true
}
window.addEventListener('keydown',e=>{
  if(dialog.open||guidebook.open||sunStudy.open||$('museum').open||e.defaultPrevented)return
  if(!running){
    if(e.key==='Enter'&&document.activeElement===document.body)begin()
    if(e.code==='KeyP')openControls()
    if(e.code==='KeyT'||e.code==='KeyN')read(e.code==='KeyT')
    return
  }
  if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();pause();openControls();return}
  if(e.metaKey||e.ctrlKey||e.altKey)return
  if(measure&&measure.key(e.key))return
  if(e.repeat&&!e.code.startsWith('Arrow')){e.preventDefault();return}
  if(e.key==='/'||['Slash','Backquote','KeyM','KeyH'].includes(e.code)){
    e.preventDefault();openBook(e.code==='KeyH'?2:e.code==='KeyM'?1:0);return
  }
  if(/^[1-9]$/.test(e.key)){place(player,Number(e.key)-1);return}
  if(e.code==='KeyN'||e.code==='KeyT'){read(e.code==='KeyT');return}
  if(e.code==='KeyV'||e.code==='KeyG'){
    if(!service&&e.code==='KeyG'){notice('V   ·   Switch to the imagined liturgy to show people');return}
    const toggle=e.code==='KeyV'
    chooseMode(toggle?!service:true,toggle?people:!service||!people)
    notice(toggle?modeName():people?'People visible':'People hidden');return
  }
  if(e.code==='KeyJ'||e.code==='KeyR'||e.code==='KeyB'){
    if(e.code!=='KeyB')chooseMode(true,true)
    place(player,special[e.code==='KeyR'?'service':e.code==='KeyJ'?'icons':'door']);return
  }
  if(e.code==='KeyC'){nextChant();return}
  if(e.code==='KeyU'){toggleSound();return}
  if(e.code==='KeyY'){openSun();return}
  if(lightKey(e.code))return
  if(e.code==='KeyI')inspect(true)
  if(e.code==='KeyE'&&!e.repeat)ignite()
  if(e.code.startsWith('Arrow'))e.preventDefault()
  player.keys.add(e.code)
})
window.addEventListener('keyup',e=>{
  player?.keys.delete(e.code)
  if(e.code==='KeyI')inspect(false)
})
document.addEventListener('mousemove',e=>{
  if(running&&(locked||pressed))player.look(e.movementX*.00223,e.movementY*.00223)
})
world.addEventListener('mousedown',e=>{
  if(!running||e.button!==0||e.sourceCapabilities?.firesTouchEvents)return
  pressed=true
  if(nearest>=0)ignite()
  else if(!locked&&!measure)requestLook()
})
window.addEventListener('mouseup',()=>pressed=false)
world.addEventListener('touchstart',e=>{
 if(!running)return
 e.preventDefault()
 for(const p of e.changedTouches){
   screenTouches.set(p.identifier,{x:p.clientX,z:p.clientY,ox:p.clientX,oz:p.clientY,walk:p.clientX<innerWidth*.5,start:performance.now()})
 }
},{passive:false})
world.addEventListener('touchmove',e=>{
  e.preventDefault()
  for(const pos of e.changedTouches){
    const a=screenTouches.get(pos.identifier);if(!a)continue
    const x=pos.clientX,z=pos.clientY
    if(a.walk){player.touch.x=(x-a.ox)/51;player.touch.z=(z-a.oz)/51}
    else player.look((x-a.x)*.005,(z-a.z)*.005)
    a.x=x;a.z=z
  }
},{passive:false})
function endTouch(e){
 for(const pos of e.changedTouches){
   const a=screenTouches.get(pos.identifier);if(!a)continue
   if(a.walk)player.touch.x=player.touch.z=0
   if(Math.hypot(pos.clientX-a.ox,pos.clientY-a.oz)<9&&performance.now()-a.start<282){
     if(screenTouches.size>1){pause();openControls();return}
     ignite()
   }
   screenTouches.delete(pos.identifier)
 }
}
world.addEventListener('touchend',endTouch)
world.addEventListener('touchcancel',endTouch)

function loop(now){
  if(!running)return
  const elapsed=(now-last)*.001,dt=Math.max(.001,Math.min(.09,elapsed))
  last=now;t+=dt
  const camera=game.camera,desired=inspecting?32:73
  if(camera.fov!==desired){
    camera.fov+=Math.sign(desired-camera.fov)*Math.min(Math.abs(desired-camera.fov),dt*222)
    camera.updateProjectionMatrix()
  }
  player.step(dt)
  const {p}=player
  if(service&&entered===-1&&p.z<33.8&&p.x> -32&&p.y<1)entered=t
  if(service&&entered>=0&&boom<0&&t-entered>7.85){boom=t;sound.interrupt()}
  game.animate(t,boom>=0?t-boom:-1,sound.phase);sound.update(p)
  interaction()
  game.light.draw(t,dt)
  frames++;seconds+=elapsed
  if(seconds>2.45){
    const fps=frames/seconds,{scale}=game.light
    measure?.report(fps)
    if(quality==='auto'&&elapsed<.4){
      if(fps<31&&scale>.63)game.light.resize(quality,Math.max(.62,scale-.16))
      else if(fps>55&&scale<Math.min(1.28,devicePixelRatio))game.light.resize(quality,Math.min(1.28,devicePixelRatio,scale+.14))
    }
    frames=seconds=0
  }
  measure?.after()
  frameHandle=requestAnimationFrame(loop)
}
async function prepare(){
  game=await create()
  player=walker(game.m,game.camera,sound)
  if(sunMinutes!==58)game.light.setSun(sunMinutes)
  game.light.setLight(presets[lighting][1],presets[lighting][2],2**ev)
  if(quality!=='auto')game.light.resize(quality)
  player.step(0)
  game.light.draw(0,.01)
  if(import.meta.env.DEV&&new URLSearchParams(location.search).has('survey')){
    const {survey}=await import('../checks/survey.js')
    measure=survey(game,player,sound)
  }
  ready=true;$('previewSun').disabled=false;if(guidebook.open&&!mapPage)filter();if(wanted)launch()
}
prepare().catch(err=>{
  console.error(err);failed=true;wanted=false;sound.pause()
  if(document.pointerLockElement)document.exitPointerLock()
  status.textContent='The scene could not open. Check that WebGL 2 is available.'
  enter.querySelector('em').textContent='Retry'
})

