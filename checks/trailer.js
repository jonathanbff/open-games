import {create} from '../src/scene.js'
import {leanToStand} from '../src/offering.js'
import {shrines} from '../src/devotion.js'
import {shot,proof,end} from './trailerShots.js'
import {overlay,fonts} from './trailerType.js'
const $=s=>document.getElementById(s)
const film=$('film'),source=$('world'),status=$('status'),bar=$('bar')
const ink=film.getContext('2d',{alpha:false})
const game=await create()
const {camera,light}=game
await fonts()
let mode,hour,tall,width,height,last=-1,spool
function draw(n,warm=0,alpha=1,dt=1/30){
 const s=shot(n,tall)
 const {year,pt,fov,taper,sun,day,oil,exposure}=s
 const change=s.j!==last
 last=s.j
 if(year!==mode){game.setMode(year===1453,true,null,year,true);mode=year}
 if(sun!==hour){light.setSun(sun);hour=sun}
 light.setLight(day,oil,exposure)
 const [x,y,z,pitch,yaw,roll]=pt
 camera.position.set(x,y,z);camera.rotation.set(pitch,yaw,roll,'YXZ')
 camera.fov=fov;camera.updateProjectionMatrix()
 if(taper>=0)leanToStand(camera,shrines[0],{yaw,pitch},taper)
 if(change)for(let i=0;i<warm;i++)light.city.prepare(camera)
 const t=n/30+2
 game.animate(t,-1,t)
 light.draw(t,change?10:dt,null,taper<0?undefined:{age:taper,index:0,lit:0})
 ink.globalAlpha=alpha
 ink.drawImage(source,0,0,width,height)
 ink.globalAlpha=1
}
function render(n,warm=0,cover=false){
 const s=shot(n,tall)
 const samples=cover||width<1000||s.j===19?1:[0,6,7,8,9,10,11,12,13,14].includes(s.j)?4:2
 for(let i=0;i<samples;i++)draw(n+(i+.5)*.5/samples,warm,1/(1+i),1/(30*samples))
 overlay(ink,n,s,tall,cover)
}
function size(key,small){
 tall=key==='reel';const w=small?640:1920,h=small?360:1080
 width=film.width=tall?h:w;height=film.height=tall?w:h
 light.resize('high',1,width,height)
 mode=null;last=-1
 film.hidden=false
}
const all=Array.from({length:end},(_,i)=>i)
let abort=false
async function capture(numbers,keys,offset,small){
 abort=false;const start=performance.now()
 const controls=bar.querySelectorAll('button')
 controls.forEach(b=>b.disabled=b.textContent!=='Stop')
 const queue=[]
 let total=0
 try{
  for(const key of keys){
    size(key,small)
    for(const n of numbers){
      if(abort)break
      render(n,small?5:14,offset===8000)
      const id=key+'-'+String(offset+n).padStart(4,'0')
      const data=await new Promise(resolve=>film.toBlob(resolve,'image/jpeg',small?.935:.965))
      queue.push(fetch('/__frame',{method:'POST',headers:{'X-Frame':id},body:data}).then(async r=>{if(!r.ok)throw Error(id);spool=await r.text()}))
      if(queue.length>=3)await queue.shift()
      total++
      if(total%6===0||total===3)status.value=id+' • '+spool+' • '+(total*1000/(performance.now()-start)).toFixed(1)+' fps '
    }
  }
  await Promise.all(queue)
  status.value=(abort?'Stopped ':'Saved ')+total+' in '+spool+' • '+Math.round((performance.now()-start)/1000)+'s '
 }catch(e){status.value=String(e);console.error(e)}
 finally{controls.forEach(b=>b.disabled=false)}
}
function button(label,action){const el=document.createElement('button');el.textContent=label;el.onclick=action;bar.appendChild(el)}
const both=['reel','wide']
button('Storyboards',()=>capture(proof,both,9000,true))
button('Covers',()=>capture([165,663],both,8000,false))
button('Master both cuts',()=>capture(all,both,0,false))
button('Vertical only',()=>capture(all,['reel'],0,false))
button('Wide only',()=>capture(all,['wide'],0,false))
button('Stop',()=>abort=true)
size('wide',true);render(175,4)
status.value='Cinema • 30 fps • '

