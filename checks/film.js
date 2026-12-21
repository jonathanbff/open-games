import {create} from '../src/scene'
const $=n=>document.getElementById(n)
const game=await create()
const canvas=$('world'),model=$('model'),film=$('film'),status=$('status')
const {camera,light}=game
const blob=(canvas,q=.956)=>new Promise(ok=>canvas.toBlob(ok,'image/jpeg',q))
const button=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.onclick=fn;$('bar').append(b)}
const views={
 nave:[0,1.65,26,.404,0],
 entry:[0,1.65,39.27,.115,0],
 gallery:[0,13.65,32.83,.219,0],
 detail:[-.55,1.65,-21.22,.21,-.135],
 dome:[0,1.65,0,1.56,0],
 crossing:[-6.1,1.65,3,.49,-.72],
 floor:[8.2,1.65,-7.06,-.6,0],
 choir:[0,1.65,-16.4,.158,0],
 screen:[2.7,1.65,1.4,.23,.47],
 arcade:[-20,13.65,3,.135,-1.38]
}
let year=537,angle='nave',clock=135
const labels={537:'537',1453:'1453',2026:'today'}
let point=(arr,fov=73)=>{
 const [x,y,z,pitch,yaw]=arr
 camera.fov=fov;camera.updateProjectionMatrix()
 camera.rotation.set(pitch,yaw,0,'YXZ')
 camera.position.set(x,y,z)
}
function setup(era,hour=58){
 game.setMode(era===1453,true,null,era,true)
 light.setLight(1,1,1)
 light.setSun(hour)
}
function draw(t){
 game.animate(t,-1,t%156)
 light.draw(t,10)
}
function preview(){
 point(views[angle]);setup(year,clock);draw(5.1);status.value=year+' '+angle+' · '+clock+'m'
}
async function save(){
 draw(5.1)
 const data=await blob(canvas)
 const label=labels[year]+'-'+angle
 const resp=await fetch('/__capture',{method:'POST',headers:{'X-View':label},body:data})
 if(!resp.ok)throw Error(label)
 status.value=label
}
async function batch(){
 for(year of [537,1453,2026]){
  setup(year,58)
  for(angle of Object.keys(views)){
    point(views[angle]);await save()
  }
 }
 status.value='30 stills captured'
}
for(const y of [537,1453,2026])button(labels[y],()=>{year=y;preview()})
button('Capture all',batch)
button('Light',()=>{clock=clock===58?245:58;preview()})
for(const [i,key] of Object.keys(views).entries())button(i+' '+key,()=>{angle=key;preview()})
light.resize('auto',1,1984,1116)
clock=58;preview()

import {editor} from './director.js'
editor({film,model,canvas,status,button,point,setup,draw,light})
button('Comparison',async()=>{await compare(false);await compare(true);status.value='Comparison saved';preview()})
