import {create} from '../src/scene'
const $=n=>document.getElementById(n)
const game=await create()
const canvas=$('world'),model=$('model'),film=$('film'),status=$('status')
const {camera,light}=game
const blob=(canvas,q=.956)=>new Promise(ok=>canvas.toBlob(ok,'image/jpeg',q))
const button=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.onclick=fn;$('bar').append(b)}
button('Street studies',async()=>{const {capture}=await import('./studies.js');await capture(game,canvas,status,blob)})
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

// Fixed-eye inspection during the same first-person animation used in play.
async function inspectGesture(portrait){
 setup(1453,58)
 const w=portrait?585:1024,h=portrait?1035:604
 light.resize('high',1,w,h)
 point([-3.7,1.65,23,-.1,.38])
 const ages=[.86,1.78,2.52,3.27,4.77,5.76,6.48,7.26]
 film.width=4*w;film.height=2*h
 const pen=film.getContext('2d')
 for(const [i,age] of ages.entries()){
   game.animate(age,-1,age);light.draw(age,10,age)
   pen.drawImage(canvas,(i%4)*w,Math.floor(i/4)*h)
   if(i===5&&!portrait)await fetch('/__capture',{method:'POST',headers:{'X-View':'devotion'},body:await blob(canvas)})
 }
 const result=await fetch('/__capture',{method:'POST',headers:{'X-View':portrait?'devotion-portrait':'devotion-timing'},body:await blob(film,.86)})
 light.resize('auto',1,1984,1116)
 status.value=result.ok?'Prayer frames saved':'Save failed'
}
button('Prayer frames',()=>inspectGesture(false))
button('Portrait frames',()=>inspectGesture(true))

// A clean preview from the player camera and the same Web Audio graph.
import {Acoustics} from '../src/sound.js'
import {devotionalPose} from '../src/devotion.js'
import {special} from '../src/places.js'
async function clipMix(candle){
 const rate=48000
 const audio=new OfflineAudioContext(2,rate*(candle?21:12),rate)
 const sound=new Acoustics()
 sound.enable(audio)
 await Promise.all([sound.chorus,sound.invocation])
 sound.praying=true
 sound.beginPrayer(candle?PRAYER:0)
 const [,x,y,z,pitch,yaw]=special.icons
 sound.update({x,y,z,pitch,yaw})
 const rendered=await audio.startRendering()
 const pcm=new ArrayBuffer(44+rendered.length*4),d=new DataView(pcm)
 const str=(i,s)=>[...s].forEach((c,n)=>d.setUint8(i+n,c.charCodeAt(0)))
 str(0,'RIFF');str(8,'WAVEfmt ');str(36,'data')
 for(const [i,v] of [[4,pcm.byteLength-8],[16,16],[24,rate],[28,4*rate],[40,pcm.byteLength-44]])d.setUint32(i,v,true)
 for(const [i,v] of [[20,1],[22,2],[32,4],[34,16]])d.setUint16(i,v,true)
 for(const ch of [0,1]){
   const sample=rendered.getChannelData(ch)
   for(let i=0;i<sample.length;i++)d.setInt16(44+i*4+2*ch,Math.min(1,Math.max(-1,sample[i]))*32766,true)
 }
 const r=await fetch('/__prayer_mix',{method:'POST',headers:{'Content-Type':'audio/wav'},body:pcm})
 if(!r.ok)throw Error('Clip audio failed')
 return r.text()
}
async function devotionalClip(candle){
 const frames=candle?630:360
 try{
   status.value='Mixing the nave'
   const folder=await clipMix(candle)
   const [,x,,z,pitch,yaw]=special.icons
   setup(1453)
   light.resize('high',1,1080,1920)
   for(let i=0;i<frames;i++){
     if(candle)offeringFrame(i/30,0,!i)
     else{
     const age=i/30,{bow}=devotionalPose(age,false)
     point([x,1.65-.177*bow,z,pitch-.216*bow,yaw])
     game.animate(age,-1,age)
     light.draw(age,i?1/30:10,age)
     }
     if(i%12===0)status.value=folder+' '+i+'/'+frames
     const r=await fetch('/__frame',{method:'POST',headers:{'X-Frame':'reel-'+(6000+i)},body:await blob(canvas,.947)})
     if(!r.ok)throw Error('Frame '+i)
   }
   status.value=folder+' '+frames+'/'+frames
   light.resize('auto',1,1984,1116)
 }catch(err){status.value=err.message}
}
button('Prayer clip',()=>devotionalClip(false))
button('Candle clip',()=>devotionalClip(true))

import {leanToStand,PRAYER,SEATED} from '../src/offering.js'
import {shrines} from '../src/devotion.js'
function offeringFrame(t,i,init=false){
 const [sx,sz,a]=shrines[i]
 const [,x,,z,pitch,yaw]=special.icons
 const age=t-PRAYER,{bow}=devotionalPose(Math.max(0,age),false)
 point([i?sx+Math.sin(a)*1.83:x,1.65-.177*bow,i?sz+Math.cos(a)*1.83:z,pitch-.216*bow,a])
 leanToStand(camera,shrines[i],{yaw:a,pitch},t)
 game.animate(t,-1,t)
 light.draw(t,init?10:1/30,t<PRAYER?null:age,{age:t,index:t<PRAYER?i:-1,lit:t>=SEATED?1<<i:0})
}
async function inspectTaper(portrait){
 setup(1453,58)
 const w=portrait?510:976,h=portrait?900:548
 light.resize('high',1,w,h)
 const ages=[1.22,1.87,2.41,3.3,4.39,4.86,5.67,6.59,7.22,7.97,9.5,14.3]
 film.width=4*w;film.height=3*h
 const pen=film.getContext('2d')
 for(const [i,age] of ages.entries()){
   offeringFrame(age,0,true)
   pen.drawImage(canvas,(i%4)*w,Math.floor(i/4)*h)
   if(i===6&&!portrait)await fetch('/__capture',{method:'POST',headers:{'X-View':'offering'},body:await blob(canvas)})
 }
 const r=await fetch('/__capture',{method:'POST',headers:{'X-View':portrait?'offer-portrait':'offer'},body:await blob(film,.84)})
 light.resize('auto',1,1984,1116)
 status.value=r.ok?'Offering frames saved':'Check capture'
}
button('Offering',()=>inspectTaper(false))
button('Tall offering',()=>inspectTaper(true))
button('Fire chapters',async()=>{
  try{await (await import('./cityFilm.js')).cityFilm(status,true)}
  catch(e){status.value='Pickup error · '+e.message}
})
button('City film',async()=>{
  try{await (await import('./cityFilm.js')).cityFilm(status)}
  catch(e){status.value='City film error · '+e.message}
})
