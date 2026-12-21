import {create} from '../src/scene'
const $=n=>document.getElementById(n)
const game=await create()
const canvas=$('world'),model=$('model'),film=$('film'),status=$('status')
const {camera,light}=game
const blob=(canvas,q=.956)=>new Promise(ok=>canvas.toBlob(ok,'image/jpeg',q))
const button=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.onclick=fn;$('bar').append(b)}
const views={
 west:[0,1.65,112,.306,0],
 plaza:[82,1.65,73,.239,.84],
 square:[82,1.65,73,.24,-.39],
 market:[38,1.65,148,.095,1.72],
 east:[-65,1.65,-70,.27,-2.395],
 north:[-74,1.65,-13,.31,-1.74],
 court:[0,1.65,68,.31,0],
 gate:[0,1.65,53,.131,0],
 portal:[0,1.65,46,.08,0],
 park:[83,1.65,34,.118,-1.74],
 vista:[119.7,1.65,34,.245,1.628],
 arch:[85,1.65,119,.38,0],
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
  for(angle of Object.keys(views).slice(0,12)){
    point(views[angle]);await save()
  }
 }
 status.value='36 stills captured'
}
for(const y of [537,1453,2026])button(labels[y],()=>{year=y;preview()})
button('Capture all',batch)
button('Interiors',async()=>{
 for(year of [537,2026]){
   setup(year,58)
   for(angle of Object.keys(views).slice(12)){point(views[angle]);await save()}
 }
 status.value='20 interiors saved'
})
button('Nave comparison',async()=>{await compare('nave');status.value='Nave comparison saved'})
button('Light',()=>{clock=clock===58?245:58;preview()})
for(const [i,key] of Object.keys(views).entries())button(i+' '+key,()=>{angle=key;preview()})
light.resize('auto',1,1984,1116)
clock=58;preview()

import {editor} from './director.js'
editor({film,model,canvas,status,button,point,setup,draw,light})
// Contact sheets use three real cameras locked to a common position.
async function compare(gallery){
 const panel=768,h=1012
 film.width=3*panel;film.height=h
 const pen=film.getContext('2d')
 await Promise.all([document.fonts.load('500 52px Cinzel'),document.fonts.load('600 21px "Manrope Variable"')])
 light.resize('high',1,panel,h)
 for(const [i,era] of [537,1453,2026].entries()){
   setup(era,58)
   if(gallery==='nave')point([0,1.65,26,.395,0],89)
   else point(gallery?views.plaza:[-129,38,94,-.032,-.94],gallery?79:53)
   draw(5.1)
   const x=i*panel
   pen.drawImage(canvas,x,0)
   const shade=pen.createLinearGradient(0,h-211,0,h)
   shade.addColorStop(0,'#03040500');shade.addColorStop(1,'#040506f9')
   pen.fillStyle=shade;pen.fillRect(x,0,panel,h)
   pen.textAlign='center';pen.fillStyle='#ffedce';pen.font='500 52px Cinzel'
   pen.fillText(era===2026?'Today':String(era),x+panel/2,h-77)
   pen.fillStyle='#edcf9c';pen.font='600 21px "Manrope Variable"'
   pen.fillText((gallery===true?['Constantinople','Constantinople','Istanbul']:['Justinian’s church','The last Byzantine dawn','Ayasofya Mosque'])[i],x+panel/2,h-35)
   if(i){pen.fillStyle='#322919';pen.fillRect(x-1,0,2,h)}
 }
 const resp=gallery==='nave'?await fetch('/__capture',{method:'POST',headers:{'X-View':'three-eras'},body:await blob(film,.96)}):await fetch('/__frame',{method:'POST',headers:{'X-Frame':gallery?'wide-8898':'wide-8897'},body:await blob(film,.96)})
 if(!resp.ok)throw Error('Sheet did not save')
 light.resize('auto',1,1984,1116)
}
button('Comparison',async()=>{await compare(false);await compare(true);status.value='Comparison saved';preview()})
