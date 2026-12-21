import {clamp,arc} from './simulation.js'
import {axisLine,keyLine,weaponInput} from './duel-controls.js'
const $=id=>document.getElementById(id)
const hold={KeyK:'block',ShiftLeft:'sprint',ShiftRight:'sprint'}
const press={KeyF:'heal',Space:'dodge',KeyE:'use',KeyQ:'nova',Tab:'lock',KeyL:'lock',KeyR:'next'}
export function controls({view,isPlaying,shortcut,unlock,dueling,opening,closeFight}){
 const weapon=weaponInput()
 const strike=()=>weapon.press(opening())
 const keyed=code=>!weapon.quick&&(code.startsWith('Digit')||dueling()||weapon.held)
 const keys=new Set(),buttons=new Set()
 let pointer,stick,x=0,y=0,events={},pads=[],gamepad=false
 let pan=0,tilt=0,panning=0,tilting=0
 function clear(){
  weapon.clear()
  pan=tilt=panning=tilting=0
  keys.clear();buttons.clear();events={};pointer=null;stick=null;x=y=0
  $('stick').firstElementChild.style.transform=''
 }
 const canvas=$('game')
 // Accumulate pointer motion between display frames, independent of the
 // fixed simulation clock. Keys and sticks drive a damped angular velocity.
 function aim(dt,locked){
  const gp=navigator.getGamepads?.()[0]
  const stick=n=>{
   const v=gp?.axes[n]||0
   return Math.sign(v)*Math.max(0,(Math.abs(v)-.18)/.82)**1.45
  }
  const key=k=>Number(keys.has(k))
  const h=keyed('ArrowRight')?0:key('ArrowRight')-key('ArrowLeft')+stick(2)
  const v=keyed('ArrowUp')?0:key('ArrowDown')-key('ArrowUp')+stick(3)
  panning+=(clamp(h,-1,1)*1.85-panning)*(1-Math.exp(-dt*(h?14:20)))
  tilting+=(clamp(v,-1,1)*1.13-tilting)*(1-Math.exp(-dt*(v?14:20)))
  const gain=1-Math.exp(-dt*26)
  const dx=clamp(pan*gain,-3.8*dt,3.8*dt)
  const dy=clamp(tilt*gain,-2.15*dt,2.15*dt)
  if(locked)pan=panning=0
  else{
   view.yaw=arc(view.yaw-clamp(dx+panning*dt,-3.8*dt,3.8*dt))
   pan-=dx
  }
  view.pitch=clamp(view.pitch+dy+tilting*dt,-.29,.78)
  tilt-=dy
 }
 window.addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey)return
  if(!e.repeat)unlock()
  const c=e.code
  if(c==='Escape'||!isPlaying()){
   if(!e.repeat&&shortcut(c))e.preventDefault()
   return
  }
  if(c==='Space'||c==='Tab'||c.startsWith('Arrow'))e.preventDefault()
  if(e.repeat)return
  if(c==='KeyJ')strike()
  else if(keyLine[c]&&keyed(c))weapon.pick(keyLine[c])
  else if(press[c])events[press[c]]=true
  else if(hold[c]){keys.add(c);events[hold[c]]=true}
  else if(!shortcut(c))keys.add(c)
 })
 window.addEventListener('keyup',e=>{
  keys.delete(e.code)
  if(e.code==='KeyJ')weapon.release()
 })
 window.addEventListener('blur',clear)
 window.addEventListener('pointerdown',unlock)
 canvas.oncontextmenu=e=>e.preventDefault()
 // Pointer events only fire down for the first mouse button. The shield
 // must also respond when the sword button is already held.
 canvas.addEventListener('mousedown',e=>{
  if(isPlaying()&&e.button===2){buttons.add('block');events.block=true}
 })
 window.addEventListener('mouseup',e=>{
  if(e.button===2)buttons.delete('block')
  if(e.button===0&&pointer?.mouse){
   if(pointer.armed)weapon.release()
   pointer=null
  }
 })
 canvas.onpointerdown=e=>{
  if(!isPlaying())return
  if(e.button===1){events.lock=true;return}
  canvas.setPointerCapture(e.pointerId)
  if(e.button===2){buttons.add('block');events.block=true;return}
  if(e.button!==0)return
  const armed=dueling()||weapon.quick&&closeFight()&&e.pointerType==='mouse'
  pointer={id:e.pointerId,mouse:e.pointerType==='mouse',x:e.clientX,y:e.clientY,drag:0,armed,t:performance.now()}
  if(armed)strike()
 }
 canvas.onpointermove=e=>{
  if(!isPlaying())return
  if(!weapon.quick&&!pointer&&e.pointerType==='mouse'&&dueling()){
   // A deliberate mouse movement while locked selects a new attack line.
   if(Math.abs(e.movementX)+Math.abs(e.movementY)<175)weapon.deflect(e.movementX,e.movementY)
   return
  }
  if(pointer?.id!==e.pointerId)return
  const a=e.clientX-pointer.x,b=e.clientY-pointer.y
  pointer.drag+=Math.hypot(a,b)
  if(pointer.armed&&!weapon.quick)weapon.deflect(a,b)
  else if(pointer.drag>3&&!dueling()){
   pan=clamp(pan+a*.00335,-.48,.48)
   tilt=clamp(tilt+b*.00283,-.28,.28)
  }
  pointer.x=e.clientX;pointer.y=e.clientY
 }
 canvas.onpointerup=e=>{
  if(e.button===2){buttons.delete('block');return}
  if(pointer?.id===e.pointerId){
   if(pointer.armed)weapon.release()
   else if(pointer.drag<5)events.attack=true
   pointer=null
  }
 }
 canvas.onlostpointercapture=e=>{
  if(pointer?.id===e.pointerId){pointer=null;weapon.clear()}
  buttons.delete('block')
 }
 const pad=$('stick')
 function drag(e){
  const r=pad.getBoundingClientRect(),v=r.width*.37
  x=(e.clientX-r.left-r.width/2)/v;y=(e.clientY-r.top-r.height/2)/v
  const d=Math.max(Math.hypot(x,y),1);x/=d;y/=d
  pad.firstElementChild.style.transform='translate('+x*v+'px,'+y*v+'px)'
 }
 pad.onpointerdown=e=>{stick=e.pointerId;pad.setPointerCapture(stick);drag(e)}
 pad.onpointermove=e=>{if(e.pointerId===stick)drag(e)}
 pad.onlostpointercapture=()=>{x=y=0;stick=null;pad.firstElementChild.style.transform=''}
 for(const button of document.querySelectorAll('[data-bind]')){
  const k=button.dataset.bind
  button.onpointerdown=e=>{
    button.setPointerCapture(e.pointerId)
    if(k==='attack')strike()
    else if(k==='block'){buttons.add(k);events.block=true}
    else events[k]=true
  }
  button.onpointermove=e=>{
    if(k==='attack'&&button.hasPointerCapture(e.pointerId))weapon.deflect(e.movementX,e.movementY)
  }
  button.onpointerup=()=>{if(k==='attack')weapon.release()}
  button.onlostpointercapture=()=>{
    if(k==='attack'&&weapon.held)weapon.clear()
    buttons.delete(k)
  }
 }
 $('use').onclick=()=>events.use=true
 $('flask').onclick=e=>{events[e.target.closest('#spell')?'nova':'heal']=true}
 function read(dt){
  const i=events;events={}
  const key=k=>Number(keys.has(k))
  let dx=x+key('KeyD')-key('KeyA'),dz=y+key('KeyS')-key('KeyW')
  for(const [code,name] of Object.entries(hold))if(keys.has(code))i[name]=true
  for(const b of buttons)i[b]=true
  if(pointer&&!pointer.armed&&pointer.drag<4&&performance.now()-pointer.t>140){
   pointer.armed=true;strike()
  }
  if(stick!=null&&Math.hypot(x,y)>.968)i.sprint=true
  const gp=navigator.getGamepads?.()[0]
  gamepad=!!gp
  if(gp){
   const axis=n=>Math.abs(gp.axes[n])>.19?gp.axes[n]:0
   dx+=axis(0);dz+=axis(1)
   const b=gp.buttons.map(j=>j.pressed)
   for(const [n,action] of [[0,'use'],[1,'dodge'],[3,'heal'],[6,'nova'],[11,'lock']])if(b[n]&&!pads[n])i[action]=true
   const pulling=b[2]||b[5]||b[7]
   const previous=pads[2]||pads[5]||pads[7]
   if(pulling&&!previous)strike()
   if(!pulling&&previous)weapon.release()
   if((dueling()||pulling)&&Math.hypot(axis(2),axis(3))>.55)weapon.pick(axisLine(axis(2),axis(3)))
   i.block||=b[4]||b[6];i.sprint||=b[10]
   pads=b
  }
  weapon.read(dt,i)
  const length=Math.max(1,Math.hypot(dx,dz)),c=Math.cos(view.yaw),s=Math.sin(view.yaw)
  i.yaw=view.yaw
  i.x=(dx*c+dz*s)/length
  i.z=(dz*c-dx*s)/length
  return i
 }
 return {read,aim,clear,weapon,get gamepad(){return gamepad}}
}
