import {clamp,arc} from './simulation.js'
const $=id=>document.getElementById(id)
const hold={KeyJ:'attack',KeyK:'block',ShiftLeft:'sprint',ShiftRight:'sprint'}
const press={KeyF:'heal',Space:'dodge',KeyE:'use',KeyQ:'nova',Tab:'lock',KeyL:'lock',KeyR:'next'}
export function controls({view,isPlaying,shortcut,unlock}){
 const keys=new Set(),buttons=new Set()
 let pointer,stick,x=0,y=0,events={},pads=[],gamepad=false
 function clear(){
  keys.clear();buttons.clear();events={};pointer=null;stick=null;x=y=0
  $('stick').firstElementChild.style.transform=''
 }
 const canvas=$('game')
 const look=(a,b)=>{
  view.yaw=arc(view.yaw-a)
  view.pitch=clamp(view.pitch+b,-.31,.88)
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
  if(press[c])events[press[c]]=true
  else if(hold[c])keys.add(c)
  else if(!shortcut(c))keys.add(c)
 })
 window.addEventListener('keyup',e=>keys.delete(e.code))
 window.addEventListener('blur',clear)
 window.addEventListener('pointerdown',unlock)
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onpointerdown=e=>{
  if(!isPlaying())return
  if(e.button===1){events.lock=true;return}
  canvas.setPointerCapture(e.pointerId)
  if(e.button===2){buttons.add('block');return}
  pointer={id:e.pointerId,x:e.clientX,y:e.clientY,drag:0,t:performance.now()}
 }
 canvas.onpointermove=e=>{
  if(!isPlaying()||pointer?.id!==e.pointerId)return
  const a=e.clientX-pointer.x,b=e.clientY-pointer.y
  pointer.drag+=Math.hypot(a,b)
  if(pointer.drag>3)look(a*.0053,b*.0043)
  pointer.x=e.clientX;pointer.y=e.clientY
 }
 canvas.onpointerup=e=>{
  if(e.button===2){buttons.delete('block');return}
  if(pointer?.id===e.pointerId){
   if(pointer.drag<5)events.attack=true
   pointer=null
  }
 }
 canvas.onlostpointercapture=e=>{
  if(pointer?.id===e.pointerId)pointer=null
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
    if(k==='attack'||k==='block')buttons.add(k)
    else events[k]=true
  }
  button.onlostpointercapture=()=>buttons.delete(k)
 }
 $('use').onclick=()=>events.use=true
 $('flask').onclick=e=>{events[e.target.closest('#spell')?'nova':'heal']=true}
 function read(dt){
  const i=events;events={}
  const key=k=>Number(keys.has(k))
  let dx=x+key('KeyD')-key('KeyA'),dz=y+key('KeyS')-key('KeyW')
  look((key('ArrowRight')-key('ArrowLeft'))*dt*2.42,(key('ArrowDown')-key('ArrowUp'))*dt*1.43)
  for(const [code,name] of Object.entries(hold))if(keys.has(code))i[name]=true
  for(const b of buttons)i[b]=true
  if(pointer?.drag<4&&performance.now()-pointer.t>158)i.attack=true
  if(stick!=null&&Math.hypot(x,y)>.968)i.sprint=true
  const gp=navigator.getGamepads?.()[0]
  gamepad=!!gp
  if(gp){
   const axis=n=>Math.abs(gp.axes[n])>.19?gp.axes[n]:0
   dx+=axis(0);dz+=axis(1)
   look(axis(2)*dt*2.96,axis(3)*dt*1.89)
   const b=gp.buttons.map(j=>j.pressed)
   for(const [n,action] of [[0,'use'],[1,'dodge'],[3,'heal'],[6,'nova'],[11,'lock']])if(b[n]&&!pads[n])i[action]=true
   i.attack||=b[2]||b[5];i.block||=b[4];i.sprint||=b[7]
   pads=b
  }
  const length=Math.max(1,Math.hypot(dx,dz)),c=Math.cos(view.yaw),s=Math.sin(view.yaw)
  i.x=(dx*c+dz*s)/length
  i.z=(dz*c-dx*s)/length
  return i
 }
 return {read,clear,get gamepad(){return gamepad}}
}
