import {witness} from './witness.js'
import {openTimeLens} from './timeLens.js'
import {createJournal} from './journal.js'
import {openViews} from './views.js'
import {cityOpen,restrictedTarget,outsideHall} from './access.js'
import {details,detailPage,framing} from './details.js'
import {cityName} from './peninsula.js'
import {drawCity} from './citymap.js'
import {cityPlaces,outdoor} from './district.js'
import {settle,years,eraName,yearLabel} from './chronology.js'
import {museum} from './museum.js'
import {walker,trailStart} from './walk'
import {Acoustics} from './sound'
import {devotion,facingIcon} from './devotion.js'
import {create} from './scene'
import {Vector3} from 'three'
import {places,place,matches,special} from './places.js'
import {canticles} from './canticles.js'
import planEarly from '../notes/plan-537.svg?raw'
import planModern from '../notes/plan-2026.svg?raw'
import earlySection from '../notes/section-537.svg?raw'
import modernSection from '../notes/section-2026.svg?raw'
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
function notice(message,duration=1650){
  $('notice').textContent=message;$('notice').classList.add('show')
  clearTimeout(noticeTimer)
  noticeTimer=setTimeout(()=>$('notice').classList.remove('show'),duration)
}
function adjustLight(index,exposure){
  lighting=index;ev=Math.max(-1.5,Math.min(1.5,exposure))
  game?.light.setLight(presets[index][1],presets[index][2],2**ev)
  if(running)notice(lightLabel(index)+(ev?'   ·   '+(ev>0?'+':'')+ev+' EV':''))
}
function lightLabel(i){return year===2026&&i===1?'By lamplight':presets[i][0]}
function nextChant(){if(!service){notice('Chants are part of the imagined liturgy');return}sound.next();notice(canticles[sound.cue].name)}
function toggleSound(){$('sound').click();notice(sound.muted?'Sound off':'Sound on')}
let quality='auto',seconds=0,frames=0,measure
const candles={537:new Set(),1453:new Set(),2026:new Set()}
let lit=candles[1453]
const sound=new Acoustics(),screenTouches=new Map()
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
let year=1453,rich=true,liturgy=true,relocated=false
const furnished=()=>year===537?rich:year===2026||service
const modeName=()=>eraName(year)+(year===2026?'':furnished()?(service?' · Imagined liturgy':' · Furnished'):' · Study')
const locationName=()=>{
  const p=player?.p
  return p&&outdoor(p)?yearLabel(year)+' · '+(cityName(p.x,p.z,year)||(year===2026?'Istanbul':'Constantinople')):modeName()
}
const eraKeys=['Z','X','F']
const names=()=>places.map(([name],i)=>year===537?({4:'Marble floor',7:'South gallery',8:'East bay'})[i]||name:year===2026&&i===3?'Mihrab':name)
function eraKey(e){
  const i=eraKeys.indexOf(e.code.slice(3))
  if(e.code!=='KeyQ'&&(i<0||!e.code.startsWith('Key')))return false
  e.preventDefault();e.stopPropagation()
  if(!e.repeat)changeEra(i<0?years[(years.indexOf(year)+(e.shiftKey?2:1))%3]:years[i])
  return true
}
function addControl(parent,label,key,handler){
  const b=document.createElement('button')
  if(key){const badge=document.createElement('kbd');badge.textContent=key;b.append(badge)}
  b.append(label);b.onclick=handler;$(parent).append(b)
  return b
}
const prayer=devotion($('prayer'),sound)
let nearestIcon=-1,pressTarget=null,dragDistance=0,hintUntil=0
const touchInput=()=>matchMedia('(pointer:coarse)').matches
function clearInteraction(){
  prayer.leave()
  nearest=nearestIcon=-1
  pressTarget=null
  hint.style.opacity=0
  hint.textContent=''
}
function changeEra(next,style,showPeople=people){
  clearInteraction()
  const before=service,changed=next!==year
  // A title selection starts a visit. It must not create a bookmark
  // for the hidden camera used while the menu was warming up.
  if(!running&&!paused&&!cityOpen(next)&&player&&outsideHall(player.p))place(player,1)
  const crossing=!cityOpen(next)&&player&&outsideHall(player.p)
  if(!cityOpen(next)){
    walkRequested=false
    if(guiding)toggleRoute(false)
    if(restrictedTarget(pendingPlace))pendingPlace=1
    if(crossing){screenTouches.clear();inspect(false)}
  }
  year=next
  if(style!=null){
    if(year===1453)liturgy=style
    if(year===537)rich=style
  }
  service=year===1453&&liturgy
  people=showPeople
  sound.era=year
  if(before!==service){
    sound.mode(service)
    if(service){entered=-1;boom=-1}
  }
  if(!furnished()&&lighting===1)adjustLight(0,ev)
  lit=candles[year]
  relocated=game?.setMode(service,people,player,year,rich)>0&&!crossing
  if(game?.m.wicks.length&&lit.size)game.light.U.wick.value.copy(game.m.wicks[[...lit].at(-1)])
  world.ariaLabel='Hagia Sophia · '+modeName()
  refreshMenu()
  if(running&&changed&&player?.detail)detailNotice()
  else if(running&&(changed||style==null))notice(locationName()+(crossing?' · Inside Hagia Sophia':relocated?' · Moved to open ground':''))
}
function chooseMode(isService,showPeople=people){changeEra(1453,isService,showPeople)}
function toggleStyle(){
  if(year===2026){if(running)notice('Today · Mosque furnishings');return}
  changeEra(year,!furnished())
  if(running)notice(locationName()+(relocated?' · Moved to open ground':''))
}
function openControls(){
  refreshMenu()
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
}
function visit(i,mode,id='',next=year){
  const target=!cityOpen(next)&&restrictedTarget(i)?1:(special[id]??i)
  changeEra(next,mode,mode&&id==='service'&&next===1453?true:people)
  if(target!=null){
    relocated=false
    if(ready)place(player,target)
    else pendingPlace=target
  }else if(!paused||!player||outdoor(player.p))pendingPlace=1
  if(dialog.open)dialog.close()
  begin()
}
// All three tools use the same pause boundary. They never advance the
// visitor, the liturgy or the city clock while a comparison is being made.
let toolOrigin,waitingTool
const toolNames={J:'Journal',L:'Lens',B:'Views'}
function finishTool(resume=true){
  document.body.classList.remove('reading')
  const origin=toolOrigin
  toolOrigin=null
  if(resume&&origin==='walk')begin()
  else if(resume&&origin==='controls')openControls()
}
const journal=createJournal({
  compare:stop=>timeLens(stop),
  visit(next,target,style){finishTool(false);visit(target,style,'',next)},
  close:()=>finishTool(),
  notify:(msg,s)=>notice(msg,s*1000)
})
function photo(){
  const image=document.createElement('canvas')
  image.width=world.width;image.height=world.height
  game.light.draw(t,8)
  image.getContext('2d').drawImage(world,0,0)
  return image
}
function timeLens(stop){
  const nave=!stop&&(!paused||outsideHall(player.p))
  const {camera,light}=game
  const originalScale=light.scale
  const dummy={p:{x:0,y:0,z:26,angle:null}}
  const {x,y:floor,z,pitch,yaw}=player.p
  const [,cx,cy,cz,tilt,turn]=stop?.place??(nave?places[1]:[null,x,floor,z,pitch,yaw])
  function show(y,furnish=false){
    game.setMode(y===1453&&(furnish||liturgy),people,dummy,y,furnish||rich)
    const wick=game.m.wicks[[...candles[y]].at(-1)]
    if(wick)light.U.wick.value.copy(wick)
    light.U.power.value=wick ? .22 : 0
  }
  openTimeLens({year:stop?.year??year,visiting:!!stop||nave,capture(y){
    show(y,stop?.year===y&&stop.style)
    light.resize(quality,Math.max(1,originalScale))
    camera.fov=framing(null,camera.aspect)
    camera.updateProjectionMatrix()
    camera.position.set(cx,cy+1.65,cz)
    camera.rotation.set(tilt,turn,0,'YXZ')
    return photo()
  },close(next){
    show(year)
    light.resize(quality,originalScale)
    player.step(0)
    camera.fov=framing(player.detail,camera.aspect);camera.updateProjectionMatrix()
    light.draw(t,8)
    if(stop){
      if(next==null)return
      journal.dismiss();finishTool(false)
      changeEra(next,next===stop.year?stop.style:undefined)
      place(player,stop.place)
      relocated=settle(player,game.m.bounds)>0
      begin()
    }
    else if(next==null)finishTool()
    else{
      finishTool(false)
      if(nave)visit(1,undefined,'',next)
      else{changeEra(next);begin()}
    }
  }})
}
function viewName(){
  const p=player.p
  if(player.detail)return player.detail[0]
  if(outsideHall(p))return cityName(p.x,p.z,year)||'Constantinople'
  if(p.angle!=null)return 'Stone ramp'
  const dist=([,x,y,z])=>Math.hypot(p.x-x,p.y-y,p.z-z)
  const i=places.indexOf([...places].sort((a,b)=>dist(a)-dist(b))[0])
  return dist(places[i])<7?names()[i]:p.y>6?'Upper gallery':p.z>34?'Narthex':'Hagia Sophia'
}
function views(){
  const current=paused?{p:{...player.p},year,style:furnished(),people,detail:details.indexOf(player.detail),
    label:viewName(),lighting,ev,minutes:sunMinutes}:null
  openViews({current,frame:current?photo():null,close:()=>finishTool(),restore(v){
    finishTool(false)
    if(v.start){visit(1);return}
    changeEra(v.year,!!v.style,!!v.people)
    place(player,1)
    Object.assign(player.p,v.p)
    if(cityOpen(year))player.detail=details[v.detail]||null
    try{relocated=settle(player,game.m.bounds)>0}
    catch{place(player,1);relocated=true}
    adjustLight(v.lighting,v.ev);moveSun(v.minutes)
    player.step(0);begin()
  }})
}
function openTool(key,origin=running?'walk':dialog.open?'controls':'title'){
  if(wanted||toolOrigin)return
  if(key!=='J'&&!ready){
    if(failed)return
    waitingTool=key;status.textContent='Preparing the cathedral…';return
  }
  if(waitingTool)status.textContent=''
  waitingTool=null
  toolOrigin=origin
  if(dialog.open)dialog.close()
  if(running)pause()
  document.body.classList.add('reading')
  if(key==='J')journal.open(year,paused?player:null)
  else if(key==='L')timeLens()
  else views()
}
for(const [key,name] of Object.entries(toolNames)){
  for(const prefix of ['open','menu'])$(prefix+name).onclick=()=>openTool(key)
}
function toolKey(e){
  if(!e.shiftKey||e.metaKey||e.ctrlKey||e.altKey||!/^Key[JLB]$/.test(e.code))return false
  e.preventDefault();e.stopPropagation()
  if(!e.repeat)openTool(e.code.slice(-1))
  return true
}
function panels(elt){return [...$(elt).children]}
function refreshMenu(){
  panels('timeSwitch').forEach((b,i)=>b.setAttribute('aria-pressed',years[i]===year))
  $('choice').hidden=year===2026
  panels('choice').forEach((b,i)=>{
    b.setAttribute('aria-pressed',Number(furnished())===i)
    b.lastChild.textContent=(year===537?['Study','Furnished']:['Documented','Liturgy'])[i]
  })
  panels('lighting').forEach((b,i)=>{
    b.setAttribute('aria-pressed',lighting===i)
    b.lastChild.textContent=lightLabel(i)
    b.disabled=!furnished()&&i===1
  })
  $('modeNote').textContent=year===2026?
    'The mosque with its permanent fittings. Temporary restoration works and visitor barriers are omitted.':
    year===537?(rich?
    'An inferred lower dome and silver sanctuary. The furnishings draw on a description from 563.':
    'The architecture of the first church. The lost dome profile and early ornament are estimates.'):service?
    '29 May 1453. The residents outside, liturgy and portable icons are imagined details of this morning.':
    'Study surviving architecture and mosaic subjects. Geometry, colors and light are approximations.'
  $('cityTools').hidden=$('explore').hidden=$('closeViews').hidden=!cityOpen(year)
  $('modeNote').textContent+=cityOpen(year)?(player&&outdoor(player.p)?' Switching eras takes you inside Hagia Sophia.':' The city is an interpretation.'):' Explore the interior and galleries. Choose 1453 to walk outside.'
  const stops=panels('destinations')
  names().forEach((name,i)=>{stops[i].lastChild.textContent=name})
  for(const i of [9,10])stops[i].lastChild.textContent=(i===9?'Service':'Icons & prayer')+(service?'':' · 1453')
  stops[11].lastChild.textContent=year===537?'Door arch':'Lunette'
  $('autoWalk').lastChild.textContent=player&&trailStart(player.p)>=0?' Walk to harbour':' Start route at Hagia Sophia'
  $('play').textContent=paused?'Resume':'Enter'
  $('mute').innerHTML=(sound.muted?'Enable sound':'Mute sound')+' <kbd>U</kbd>'
  $('showPeople').innerHTML=(!service?'People in liturgy':people?'Hide people':'Show people')+' <kbd>G</kbd>'
  $('voices').parentElement.hidden=$('showPeople').hidden=year!==1453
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
  game.setMode(service,people,player,year,rich)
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
// The story shares the walker's real position and the live prayer and sound
// clocks. The book never borrows the field journal's discovery state.
const witnessStory=witness({
 time:()=>t,pose:()=>({year,style:service,p:player?.p}),capture:photo,
 praying:()=>prayer.active,
 pray(){
   sound.resetInterrupt()
   entered=t;boom=-1
   clearInteraction()
   $('notice').classList.remove('show')
   prayer.start(0,player.p,t,touchInput(),true)
 },
 impact(){
   clearInteraction();entered=t;boom=t;sound.interrupt()
 },
 go(target,first=false){
   if(dialog.open)dialog.close()
   if(first){sunMinutes=58;lighting=ev=0;game?.light.setLight(1,1,1);game?.light.setSun(58)}
   changeEra(1453,true,true)
   if(!first&&boom<0)boom=t-90
   if(ready)place(player,target)
   else pendingPlace=target
   begin()
 },
 turn(yaw,pitch){
   player.stop();player.p.yaw=yaw;player.p.pitch=pitch
   player.step(0)
 },
 hold(){if(dialog.open)dialog.close();if(running)pause()},
 resume:begin,
 history:(kind,value)=>read(kind==='building'?'building':true,kind==='building'?{stage:value}:value),
 sound:paperSound
})
let scratchTime=0,deskAudio
function paperSound(kind){
 if(sound.muted)return
 const now=performance.now()
 if(kind==='scratch'&&now-scratchTime<64)return
 scratchTime=now
 try{
   const ctx=deskAudio??=new AudioContext()
   if(ctx.state==='suspended')ctx.resume().catch(()=>{})
   const start=ctx.currentTime,d=kind==='page'?.295:kind==='scratch'?.081:.173
   const b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*d),ctx.sampleRate),v=b.getChannelData(0)
   let run=0
   for(let i=0;i<v.length;i++){
     const x=i/v.length,t=i/ctx.sampleRate,n=Math.random()*2-1
     run+=(n-run)*(.045+.11*x)
     const paper=kind==='scratch'?(n*.011+run*.065)*Math.sin(17*x):kind==='page'?
      (run*.21+n*.008)*(.56+.4*Math.sin(x*6.6)):(run*.24+.22*Math.sin(t*604))*Math.exp(-19*x)
     v[i]=paper*Math.min(1,x*38)*Math.sin((1-x)*1.73)
   }
   const node=ctx.createBufferSource();node.buffer=b;node.connect(ctx.destination);node.start(start)
 }catch{}
}
function enterWitness(){
 if(wanted)return
 if(failed){location.reload();return}
 if(dialog.open)dialog.close()
 witnessStory.start()
}
$('openWitness').onclick=$('menuWitness').onclick=enterWitness
const openMuseum=museum(()=>{
  if(witnessStory.returnFromHistory())return
  if(fromControls)openControls()
  else if(chapterOrigin)begin()
},(...args)=>{witnessStory.leaveHistory();visit(...args)})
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
for(const [i,y] of years.entries())addControl('timeSwitch',yearLabel(y),eraKeys[i],()=>{
  changeEra(y);dialog.close();begin()
})
for(const [i,label] of ['Documented','Liturgy'].entries())addControl('choice',label,i?'V':'',()=>changeEra(year,!!i))
const cityKey=i=>i===0?'O':i<9?'⇧'+(i+1):''
let guiding=false,walkRequested=false
const cityOnly='City walks are available in 1453 · Press X'
function followPath(){
  if(!cityOpen(year))return notice(cityOnly)
  if(player?.following){player.follow(false);notice('Walking paused · Space to continue');return}
  if(!player||trailStart(player.p)<0){notice('Join the gold trail or choose Follow route on the map · K',2900);return}
  if(!guiding)toggleRoute(true)
  if(player.follow(true))notice('Walking to the harbour · Space to stop · Shift to run',3500)
}
function toggleRoute(enabled=!guiding){
  if(enabled&&!cityOpen(year))return notice(cityOnly)
  guiding=enabled
  game?.light.city.guide(enabled)
  $('routeKey').setAttribute('aria-pressed',String(enabled))
  $('routeKey').lastChild.textContent=enabled?' Hide walking route':' Show walking route'
  if(running)notice(enabled?'Gold markers to the harbour · K for map':'Route hidden')
}
function streetKey(e){
  const dest=e.code==='KeyO'?0:e.shiftKey&&/^Digit[1-9]$/.test(e.code)?Number(e.code.at(-1))-1:-1
  const view=e.shiftKey&&e.code==='KeyI'
  if(dest<0&&e.code!=='KeyK'&&!view)return false
  e.stopPropagation();e.preventDefault()
  if(!e.repeat){
    if(!cityOpen(year)){if(!dialog.open)notice(cityOnly);return true}
    if(dest<0)openBook(view?4:3)
    else if(dialog.open)visit(cityPlaces[dest])
    else {place(player,cityPlaces[dest]);notice(cityPlaces[dest][0]+' · '+yearLabel(year))}
  }
  return true
}
for(const [i,stop] of cityPlaces.entries())addControl('cityStops',stop[0],cityKey(i),()=>visit(stop))
$('explore').onclick=$('seeCity').onclick=()=>openBook(3)
$('closeViews').onclick=()=>openBook(4)
$('seeDetails').onclick=()=>openBook(4)
$('routeKey').onclick=()=>toggleRoute()
$('autoWalk').onclick=()=>{
  if(!cityOpen(year))return
  walkRequested=true;toggleRoute(true)
  if(!player||trailStart(player.p)<0){const a=[...cityPlaces[0]];a[4]=-.04;a[5]=Math.PI;visit(a)}
  else {dialog.close();begin()}
}
for(const [i,[name]] of places.entries())addControl('destinations',name,String(i+1),()=>visit(i))
addControl('destinations','Service','R',()=>visit(3,true,'service',1453))
addControl('destinations','Icons & prayer','J',()=>visit(1,true,'icons',1453))
addControl('destinations','Lunette','B',()=>visit(0,undefined,'door'))
for(const [i,[name]] of presets.entries())addControl('lighting',name,'',()=>{adjustLight(i,ev);refreshMenu()})
for(const [i,track] of canticles.entries())$('voices').add(new Option(track.name,String(i)))
$('voices').onchange=e=>{sound.chant(Number(e.target.value));refreshMenu()}
$('nextVoice').onclick=()=>{sound.next();refreshMenu()}
$('mute').onclick=()=>{$('sound').click();refreshMenu()}
$('showPeople').onclick=()=>chooseMode(true,!service||!people)
$('solar').oninput=e=>{
  sunMinutes=Number(e.target.value)
  $('minutes').value='+ '+elapsed(sunMinutes)
}
$('solar').onchange=()=>moveSun(sunMinutes)
$('darken').onclick=()=>{adjustLight(lighting,ev-.25);refreshMenu()}
$('brighten').onclick=()=>{adjustLight(lighting,ev+.25);refreshMenu()}
$('resetLight').onclick=()=>{adjustLight(0,0);moveSun(58)}
$('service').onclick=()=>{chooseMode(true,true);begin()}
$('first').onclick=()=>{changeEra(537,true);begin()}
$('today').onclick=()=>{changeEra(2026);begin()}
dialog.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||['SELECT','INPUT'].includes(e.target.tagName))return
  if(toolKey(e)||streetKey(e))return
  if(eraKey(e)){dialog.close();begin();return}
  if(e.code==='KeyP'||e.code==='Escape'&&paused){e.preventDefault();e.stopPropagation();dialog.close();begin()}
  else if(/^Digit[1-9]$/.test(e.code)){e.preventDefault();e.stopPropagation();visit(Number(e.code.slice(-1))-1)}
  else if(e.code==='KeyN'||e.code==='KeyT'){e.preventDefault();read(e.code==='KeyT')}
  else if(e.code==='KeyY'){e.preventDefault();openSun()}
  else if(e.code==='KeyV')toggleStyle()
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
const diagrams={537:[planEarly,earlySection],1453:[floorPlan,cutaway],2026:[planModern,modernSection]}
let mapStops=[],lastChart
function drawPlan(){
 if(lastChart!==year){
   lastChart=year
   $('plan').innerHTML=diagrams[year][0]
   $('sectionDrawing').innerHTML=diagrams[year][1]
   const svg=$('plan').querySelector('svg')
   mapStops=makeStops(svg)
   svg.appendChild(point)
 }
 for(const extra of $('plan').querySelectorAll('.additional'))extra.style.display=furnished()?'':'none'
}
const point=document.createElementNS('http://www.w3.org/2000/svg','g')
point.innerHTML='<circle r="10" fill="#aa291c" stroke="white" stroke-width="3"/><path d="M0 -26L-8 -12H8Z" fill="#aa291c"/>'
const makeStops=chart=>places.map(([name,x,y,z],i)=>{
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
function inspect(state){inspecting=state}
function detailNotice(){
  if(player.detail){
    const elevated=player.detail[7].lift>0
    notice(player.detail[0]+(elevated?' · Walk to return to street level':' · Walk to zoom out'),2800)
  }
}
function cycleDetail(delta){
  if(!cityOpen(year))return notice(cityOnly)
  const i=details.indexOf(player.detail)
  place(player,details[i<0?(delta>0?0:details.length-1):(i+delta+details.length)%details.length])
  clearInteraction();detailNotice()
}
function openBook(showMap){
  if(showMap>=3&&!cityOpen(year)){if(running)notice(cityOnly);return}
  resumeAfterBook=running
  fromInfo=dialog.open
  if(fromInfo)dialog.close()
  if(running)pause()
  document.body.classList.add('reading')
  guidebook.showModal()
  changePage(showMap)
}
function changePage(showMap){
  if(showMap>=3&&!cityOpen(year))showMap=1
  mapPage=showMap
  guidebook.scrollTop=0
  guidebook.classList.toggle('detailBook',showMap===4)
  guidebook.classList.toggle('wide',!!showMap)
  $('bookTitle').textContent=showMap?yearLabel(year)+(showMap===4?' · Close views':showMap===3?' · City map':showMap===2?' · Section':' · Floor plan'):'Commands'
  $('charts').hidden=!showMap
  $('charts').textContent=showMap===4?'City map':showMap===3?'Close views':showMap===2?'Floor plan':'Section'
  $('plan').hidden=$('location').hidden=showMap===2
  $('sectionDrawing').hidden=showMap!==2
  $('switchPage').textContent=showMap?'Commands':'Floor plan'
  $('pages').hidden=!showMap;$('commands').hidden=showMap
  query.value=''
  if(showMap===4){
    lastChart=null
    mapStops=detailPage($('plan'),dest=>{
      guidebook.close();document.body.classList.remove('reading');visit(dest)
    })
    $('location').textContent=touchInput()?'Select a view, then walk to zoom out.':'Select a view · Use comma and period to browse · Walk to zoom out'
    $('dismiss').focus()
    return
  }
  if(showMap===3){
    point.style.display=''
    lastChart=null
    const p=player?.p||{x:0,z:112,yaw:0}
    mapStops=drawCity($('plan'),point,p,game?.m.bounds.city?.bounds,year,(dest,route=false)=>{
      guidebook.close();document.body.classList.remove('reading')
      if(route){walkRequested=true;toggleRoute(true);dest=[...dest];dest[4]=-.07;dest[5]=Math.PI}
      visit(dest)
    })
    $('location').textContent='Space starts or stops walking · Tab hides the markers · Changing eras takes you inside Hagia Sophia'
    $('dismiss').focus()
    return
  }
  if(showMap){
    drawPlan()
    const p=player?.p||{x:0,y:0,z:39.27,yaw:0}
    point.style.display=outdoor(p)?'none':''
    const level=p.y>6
    point.setAttribute('transform','translate('+((level?1022:377)+p.x*7.22)+' '+(524+p.z*7.22)+') rotate('+(-p.yaw*180/Math.PI)+')')
    for(const [i,g] of mapStops.entries()){
      const [,x,y,z]=places[i]
      g.setAttribute('aria-label','Visit '+names()[i])
      g.querySelector('title').textContent=names()[i]
      const here=Math.hypot(p.x-x,p.z-z,p.y-y)<2.9
      g.setAttribute('opacity',here?0:1)
      g.setAttribute('aria-hidden',here)
      g.setAttribute('tabindex',here?-1:0)
      g.style.pointerEvents=here?'none':'auto'
    }
    $('location').textContent=(outdoor(p)?'Outdoors · K for city map':p.angle!=null?'Ramp':level?'Gallery':'Ground floor')+' · '+yearLabel(year)+' · Select a number to visit that position.'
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
  ...years.map((y,i)=>['Switch era',eraName(y),'time year '+y+' '+(y===2026?'today mosque modern':''),()=>changeEra(y),eraKeys[i]]),
  ['Switch era','Next era','cycle time',()=>changeEra(years[(years.indexOf(year)+1)%3]),'Q'],
  ['Story','The Last Witness','story diary write drawing document preserve book','witness'],
  ['Explore','Field journal','discover walks notebook sources',null,'⇧ J'],
  ['Explore','Time lens','compare eras slider then now photo',null,'⇧ L'],
  ['Explore','Saved views','save views camera bookmark photo screenshot',null,'⇧ B'],
  ['Experience','Toggle furnishings','study liturgy',toggleStyle,'V'],
  ['Experience','1453 · Documented features','architecture evidence',()=>chooseMode(false)],
  ['Experience','1453 · Imagined liturgy','worship',()=>chooseMode(true,true)],
  ['Experience', 'Toggle residents and worshippers','hide show people congregation citizens street',()=>chooseMode(true,!service||!people),'G'],
  ['City','Close views','details monuments sculpture zoom statue houses',null,'⇧ I'],
  ...details.map(stop=>['Close views',stop[0],stop[6],()=>place(player,stop)]),
  ['City','City map','outdoor city streets peninsula',null,'K'],
  ['City','Toggle walking route','follow gold markers harbour harbor',()=>toggleRoute(),'Tab'],
  ...cityPlaces.map(([name,,,,,,alias],i)=>['City',name,alias,()=>place(player,cityPlaces[i]),cityKey(i)]),
  ['Visit','Imagined service','mass prayer clergy',()=>{chooseMode(true,true);place(player,special.service)},'R'],
  ['Visit','Icons & prayer · 1453','light candle beeswax painted icons Virgin Christ panel Hodegetria Jesus prayer pray Orthodox',()=>{chooseMode(true);place(player,special.icons)},'J'],
  ['Visit','Lunette','emperor portal',()=>place(player,special.door),'B'],
  ...places.map(([name,,,,,,aliases],i)=>['Visit',name,aliases,()=>place(player,i),String(i+1)]),
  ...canticles.map(({name},i)=>['Listen',name,'chant '+(i+1)+' '+name,()=>{chooseMode(true);sound.chant(i)}]),
  ['Options','Next chant','voices',nextChant,'C'],
  ['Options','Floor plan','map chart',null,'M'],
  ['Options','Construction history','timeline city foundation Constantinople architecture history tour exterior model today',null,'T'],
  ['Options','Historical notes','sources references',null,'N'],
  ['Options','Section','height diagram chart',null,'H'],
  ['Options','Toggle sound','mute unmute audio',toggleSound,'U'],
  ['Options','Reset lighting','reset exposure',()=>{adjustLight(0,0);moveSun(58)},'0'],
  ...presets.map(([name],i)=>['Lighting',name,'lighting '+name,()=>{if(i===1&&!furnished())changeEra(year,true);adjustLight(i,ev)},i===0?'L':'']),
  ...[['High','high'],['Adaptive','auto'],['Performance','low']].map(([name,q])=>
    ['Rendering',name,'quality '+q,()=>{$('quality').value=quality=q;game.light.resize(q,1)}])
]
function runAction(a){
  if(!a||!cityOpen(year)&&(a[0]==='City'||a[0]==='Close views'))return
  if(a[0]==='Story'){
    guidebook.close();document.body.classList.remove('reading');enterWitness();return
  }
  if(a[0]==='Explore'){
    guidebook.close();document.body.classList.remove('reading')
    openTool(a[4].at(-1),resumeAfterBook?'walk':fromInfo?'controls':'title');return
  }
  if(!a[3]){
    if(a[4]==='T'||a[4]==='N'){
      guidebook.close();document.body.classList.remove('reading')
      chapterOrigin=resumeAfterBook;fromControls=fromInfo
      openMuseum(a[4]==='T')
    }else changePage(a[4]==='⇧ I'?4:a[4]==='K'?3:a[4]==='H'?2:1)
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
    let [cat,label,aliases,,key]=a
    if(!cityOpen(year)&&(cat==='City'||cat==='Close views'))continue
    if(cat==='Lighting'&&label===presets[1][0])label=lightLabel(1)
    if(cat==='Visit'&&/^[1-9]$/.test(key)){label=names()[+key-1];if(year===537)aliases=''}
    if(year===537&&key==='B')label='Door arch'
    if(year===2026&&key==='V')continue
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
$('charts').onclick=()=>changePage(mapPage===4?3:mapPage===3?4:mapPage===1?2:1)
$('seePlan').onclick=()=>openBook(1)
$('seeSection').onclick=()=>openBook(2)
$('seeCommands').onclick=()=>openBook(false)
guidebook.addEventListener('cancel',e=>{e.preventDefault();closeBook()})
guidebook.addEventListener('keydown',e=>{
  e.stopPropagation()
  if(e.repeat&&mapPage)return
  if(mapPage&&e.shiftKey&&e.code==='KeyI'&&cityOpen(year)){e.preventDefault();changePage(4);return}
  if(mapPage&&/^[1-9]$/.test(e.key)){mapStops[+e.key-1]?.dispatchEvent(new MouseEvent('click'));return}
  if(mapPage&&(e.code==='KeyK'||e.code==='KeyM'||e.code==='KeyH')){
    e.preventDefault()
    const dest=e.code==='KeyK'?3:e.code==='KeyM'?1:2
    if(Number(mapPage)===dest)closeBook()
    else changePage(dest)
    return
  }
  if(!mapPage&&(e.key==='ArrowDown'||e.key==='ArrowUp')){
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
  game.setMode(service,people,player,year,rich)
  game.light.city.guide(guiding&&cityOpen(year))
  if(pendingPlace!==null){place(player,pendingPlace);pendingPlace=null}
  game.camera.fov=framing(player.detail,game.camera.aspect);game.camera.updateProjectionMatrix()
  wanted=false;running=true;status.textContent='';veil.classList.add('away');veil.inert=true
  last=performance.now();frames=seconds=0
  notice(locationName()+(relocated?' · Moved to open ground':paused?'':matchMedia('(pointer:coarse)').matches?' · Two fingers for controls':outdoor(player.p)?guiding?' · Follow gold markers · Tab to hide':' · Shift to run · K map':' · Q to switch · P for controls'))
  relocated=false
  if(player.detail)detailNotice()
  if(walkRequested){walkRequested=false;followPath()}
  witnessStory.launch(t)
  frameHandle=requestAnimationFrame(loop)
}
function requestLook(){
  if(matchMedia('(pointer:coarse)').matches||!world.requestPointerLock)return
  try{world.requestPointerLock()?.catch(()=>{})}catch{}
}
function begin(){
  if(failed){location.reload();return}
  if(wanted||running)return
  waitingTool=null;wanted=true
  try{sound.enable()}catch(e){console.warn('Spatial audio is unavailable',e)}
  if(!ready)status.textContent='Preparing the cathedral…'
  if(!measure)requestLook()
  launch()
}
function pause(){
  if(!running&&!wanted)return
  witnessStory.afterPause()
  wanted=running=false;paused=true;cancelAnimationFrame(frameHandle);inspect(false)
  player?.stop();screenTouches.clear();pressed=false;clearInteraction();sound.pause()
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
function interact(skip=false){
  if(!running)return
  if(prayer.active){clearInteraction();return}
  const icon=facingIcon(player.p,service)
  if(icon>=0){
    clearInteraction()
    $('notice').classList.remove('show')
    prayer.start(icon,player.p,t,touchInput(),skip)
    return
  }
  if(!game.m.wicks.length||nearest<0||lit.has(nearest))return
  const p=game.m.wicks[nearest]
  game.ignite(nearest);game.light.U.wick.value.copy(p)
  lit.add(nearest);litAt=t;nearest=-1;hint.style.opacity=0
  sound.catchFlame()
}
function interaction(){
 const {camera,m,light}=game
 const icon=facingIcon(player.p,service)
 prayer.update(icon,player.p,t,camera)
 if(!m.wicks.length&&icon<0)return
 let max=1.97,best=-1
 camera.getWorldDirection(direction)
 for(let i=0;i<m.wicks.length;i++){
   if(lit.has(i))continue
   fromEye.subVectors(m.wicks[i],camera.position)
   const dist=fromEye.length()
   if(dist>max||fromEye.normalize().dot(direction)<.47)continue
   max=dist;best=i
 }
 if(!prayer.active&&(best!==nearest||icon!==nearestIcon)){
   nearest=best;nearestIcon=icon
   const action=icon>=0?(prayer.hasCandle(icon)?'Pray before the icon':'Light a candle and pray'):best>=0?'Light a candle':''
   hint.textContent=!action?'':touchInput()?'Tap to '+action.toLowerCase():'E  ·  '+action
   hint.style.opacity=action?1:0
   hintUntil=t+6
 }else if(icon>=0&&t>hintUntil&&hint.style.opacity==='1')hint.style.opacity=0
 if(lit.size)light.U.power.value=Math.min(1,(t-litAt)*5)*(.22+.035*Math.sin(14*t)+.37*Math.exp(-3.7*(t-litAt)))
}
function lightKey(code){
  if(code==='KeyL')adjustLight((lighting+(!furnished()&&lighting===0?2:1))%presets.length,ev)
  else if(code==='Digit0'){moveSun(58);adjustLight(0,0)}
  else if(code==='BracketLeft'||code==='BracketRight')adjustLight(lighting,ev+(code==='BracketLeft'?-.25:.25))
  else return false
  return true
}
window.addEventListener('keydown',e=>{
  if(e.defaultPrevented||document.querySelector('dialog[open]')||toolKey(e))return
  if(!running){
    if(e.shiftKey&&e.code==='KeyI'){openBook(4);return}
    if(e.key==='Enter'&&document.activeElement===document.body)begin()
    if(e.code==='KeyP')openControls()
    if(e.code==='KeyK')openBook(3)
    if(e.code==='KeyT'||e.code==='KeyN')read(e.code==='KeyT')
    return
  }
  if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();pause();openControls();return}
  if(e.metaKey||e.ctrlKey||e.altKey)return
  if(measure&&measure.key(e.key))return
  if(witnessStory.key(e,t))return
  if(streetKey(e)||eraKey(e))return
  if(e.code==='Comma'||e.code==='Period'){e.preventDefault();if(!e.repeat)cycleDetail(e.code==='Comma'?-1:1);return}
  if(e.code==='Space'&&outdoor(player.p)){e.preventDefault();if(!e.repeat)followPath();return}
  if(e.code==='Tab'){e.preventDefault();if(!e.repeat)toggleRoute();return}
  if(e.repeat&&!e.code.startsWith('Arrow')){e.preventDefault();return}
  if(e.key==='/'||['Slash','Backquote','KeyM','KeyH'].includes(e.code)){
    e.preventDefault();openBook(e.code==='KeyH'?2:e.code==='KeyM'?1:0);return
  }
  if(/^[1-9]$/.test(e.key)){place(player,Number(e.key)-1);return}
  if(e.code==='KeyN'||e.code==='KeyT'){read(e.code==='KeyT');return}
  if(e.code==='KeyV'){toggleStyle();return}
  if(e.code==='KeyG'){
    if(!service){notice(cityOpen(year)?'Press V for the imagined liturgy and street residents':'Worshippers appear in the 1453 liturgy');return}
    chooseMode(true,!people);notice(people?'People visible':'People hidden');return
  }
  if(e.code==='KeyJ'||e.code==='KeyR'||e.code==='KeyB'){
    if(e.code!=='KeyB')chooseMode(true,e.code==='KeyR'||people)
    place(player,special[e.code==='KeyR'?'service':e.code==='KeyJ'?'icons':'door']);return
  }
  if(e.code==='KeyC'){nextChant();return}
  if(e.code==='KeyU'){toggleSound();return}
  if(e.code==='KeyY'){openSun();return}
  if(lightKey(e.code))return
  if(e.code==='KeyI'&&!e.repeat)inspect(true)
  if(e.code==='KeyE'&&!e.repeat)interact(e.shiftKey)
  if(e.code.startsWith('Arrow'))e.preventDefault()
  player.keys.add(e.code)
})
window.addEventListener('keyup',e=>{
  player?.keys.delete(e.code)
  if(e.code==='KeyI')inspect(false)
})
const lookSpeed=()=>Math.min(1,game.camera.fov/73)
document.addEventListener('mousemove',e=>{
  if(pressed)dragDistance+=Math.hypot(e.movementX,e.movementY)
  if(running&&(locked||pressed))player.look(e.movementX*.00223*lookSpeed(),e.movementY*.00223*lookSpeed())
})
world.addEventListener('mousedown',e=>{
  if(!running||e.button!==0||e.sourceCapabilities?.firesTouchEvents)return
  pressed=true
  dragDistance=0
  pressTarget=witnessStory.clickable?'story':prayer.active?'finish':nearestIcon>=0?'icon':nearest>=0?'taper':null
  if(!pressTarget&&!locked&&!measure)requestLook()
})
window.addEventListener('mouseup',e=>{
  if(e.button!==0)return
  const tap=pressed&&dragDistance<8&&pressTarget
  pressed=false;pressTarget=null
  if(!running||!tap)return
  if(tap==='story'){witnessStory.interact(t);return}
  if(tap==='finish'?prayer.active:tap==='icon'?nearestIcon>=0:nearest>=0)interact()
})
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
    else player.look((x-a.x)*.005*lookSpeed(),(z-a.z)*.005*lookSpeed())
    a.x=x;a.z=z
  }
},{passive:false})
function endTouch(e){
 for(const pos of e.changedTouches){
   const a=screenTouches.get(pos.identifier);if(!a)continue
   if(a.walk)player.touch.x=player.touch.z=0
   if(Math.hypot(pos.clientX-a.ox,pos.clientY-a.oz)<9&&performance.now()-a.start<282){
     if(screenTouches.size>1){pause();openControls();return}
     if(e.type!=='touchcancel'){
       if(witnessStory.opening)witnessStory.interact(t)
       else interact()
     }
   }
   screenTouches.delete(pos.identifier)
 }
}
world.addEventListener('touchend',endTouch)
world.addEventListener('touchcancel',endTouch)

let checkpoint='',markedAt=0,markX=0,markZ=0
function loop(now){
  if(!running)return
  const elapsed=(now-last)*.001,dt=Math.max(.001,Math.min(.09,elapsed))
  last=now;t+=dt
  const camera=game.camera,lens=framing(player.detail,camera.aspect)
  const desired=inspecting?Math.min(lens*.56,outdoor(player.p)?21:32):lens
  if(camera.fov!==desired){
    camera.fov+=Math.sign(desired-camera.fov)*Math.min(Math.abs(desired-camera.fov),dt*222)
    camera.updateProjectionMatrix()
  }
  const onTour=player.following
  player.step(dt)
  const {p}=player
  if(onTour&&!player.following){
    const [,x,,z]=cityPlaces[8]
    notice(Math.hypot(x-p.x,z-p.z)<.1?locationName()+' · End of walk':'Free walk · Space to rejoin')
  }
  if(guiding&&outdoor(p)&&t-markedAt>.6){
    const area=cityName(p.x,p.z,year)
    if(area&&area!==checkpoint&&Math.hypot(p.x-markX,p.z-markZ)>30){
      if(checkpoint&&Math.hypot(p.x-markX,p.z-markZ)<880&&onTour)notice(yearLabel(year)+' · '+area,2550)
      checkpoint=area;markX=p.x;markZ=p.z
    }
    markedAt=t
  }
  if(service&&!outdoor(p)&&entered===-1&&p.z<33.8&&p.x> -32&&p.y<1)entered=t
  interaction()
  if(witnessStory.active){
    witnessStory.frame(t,player,year,service,camera)
    if(!running)return
  }else if(!prayer.active)journal.sample(year,player,furnished())
  if(prayer.active&&entered>=0&&boom<0)entered=Math.max(entered+dt,t-5.85)
  if(!witnessStory.active&&service&&!outdoor(p)&&entered>=0&&boom<0&&t-entered>7.85){boom=t;sound.interrupt()}
  game.animate(t,boom>=0?t-boom:-1,sound.phase);sound.update(p)
  game.light.draw(t,dt,prayer.handTime,prayer.offering)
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
  if(cityOpen(year)&&!(import.meta.env.DEV&&new URLSearchParams(location.search).has('survey')))place(player,cityPlaces[0])
  else if(!cityOpen(year))place(player,1)
  game.setMode(service,people,player,year,rich)
  if(guidebook.open&&mapPage===3)changePage(3)
  if(sunMinutes!==58)game.light.setSun(sunMinutes)
  game.light.setLight(presets[lighting][1],presets[lighting][2],2**ev)
  if(quality!=='auto')game.light.resize(quality)
  player.step(0)
  game.light.draw(0,.01)
  if(import.meta.env.DEV&&new URLSearchParams(location.search).has('survey')){
    const {survey}=await import('../checks/survey.js')
    measure=survey(game,player,sound)
  }
  ready=true;$('previewSun').disabled=false;journal.ready();if(guidebook.open&&!mapPage)filter();if(wanted)launch()
  else if(waitingTool){
    status.textContent=''
    if(!document.querySelector('dialog[open]')||dialog.open)openTool(waitingTool)
    waitingTool=null
  }
}
// A direct link opens the city room, with no autoplay or forced pointer lock.
function openHistoryLink(){
  if(location.hash==='#witness'&&!running&&!document.querySelector('dialog[open]')){
    $('openWitness').focus({preventScroll:true});return
  }
  const key=({'#journal':'J','#lens':'L','#views':'B'})[location.hash]
  if(key&&!document.querySelector('dialog[open]')){openTool(key);return}
  if((location.hash==='#city'||location.hash==='#details')&&!document.querySelector('dialog[open]')){openBook(location.hash==='#city'?3:4);return}
  const link=location.hash.match(/^#history(?:\/([a-z-]+))?$/)
  if(link&&!document.querySelector('dialog[open]'))read(true,link[1])
}
window.addEventListener('hashchange',openHistoryLink)
openHistoryLink()
prepare().catch(err=>{
  console.error(err);failed=true;wanted=false;sound.pause()
  if(document.pointerLockElement)document.exitPointerLock()
  status.textContent='The scene could not open. Check that WebGL 2 is available.'
  enter.querySelector('em').textContent='Retry'
})
