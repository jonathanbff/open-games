import {create} from '../src/scene.js'
import {leanToStand} from '../src/offering.js'
import {shrines} from '../src/devotion.js'
import {path,test,proof,end,fps} from './epicPath.js'
import {graphics,loadFonts,dissolve} from './epicType.js'
const $=s=>document.getElementById(s)
const film=$('film'),source=$('world'),status=$('status'),bar=$('bar')
const ink=film.getContext('2d',{alpha:false})
const game=await create()
const {camera,light}=game
await loadFonts()
let hour,width,height,last=-1,mode=1453,spool,abort=false
const indoor={p:{x:0,y:0,z:26,angle:null},stop(){}}
function draw(n,year,i,N,poster,small){
 const s=path(n,poster),{pt,fov,taper,sun,day,oil,ex}=s
 const change=s.j!==last||mode!==year
 last=s.j
 if(mode!==year){
   game.setMode(year===1453,true,year===1453?null:indoor,year,true)
   mode=year
 }
 if(sun!==hour){light.setSun(sun,true);hour=sun}
 light.setLight(day,oil,ex)
 const [x,y,z,pitch,yaw,roll]=pt
 camera.position.set(x,y,z);camera.rotation.set(pitch,yaw,roll,'YXZ')
 camera.fov=fov;camera.updateProjectionMatrix()
 if(taper>=0)leanToStand(camera,shrines[0],{yaw,pitch},taper)
 if(s.iris&&N>1){
   const a=2*Math.PI*i/N,dx=s.iris*Math.cos(a),dy=s.iris*Math.sin(a)
   camera.translateX(dx);camera.translateY(dy)
   const e=camera.projectionMatrix.elements
   e[8]-=dx*e[0]/s.focus;e[9]-=dy*e[5]/s.focus
   camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
 }
 if(change&&s.outdoor)for(let j=0;j<(small?14:18);j++)light.city.prepare(camera)
 const t=n/fps+3
 game.animate(t,-1,t)
 light.draw(t,change?10:1/(fps*N),null,taper<0?undefined:{age:taper,index:0,lit:0})
 ink.globalAlpha=1/(1+i)
 ink.drawImage(source,0,0,width,height)
 ink.globalAlpha=1
}
function render(n,small,poster=false,raw=false){
 const s=path(n,poster),N=small||poster?1:s.N
 function layers(year){
   for(let i=0;i<N;i++)draw(n+(poster?0:(i+.5)*s.shutter/N),year,i,N,poster,small)
 }
 if(s.mix<1)layers(s.year)
 if(s.mix>0&&s.mix<1)dissolve(ink,s,()=>layers(s.into))
 else if(s.mix===1)layers(s.into)
 if(!raw)graphics(ink,s,poster)
}
function size(small){
 width=film.width=small?405:1080;height=film.height=small?720:1920
 light.resize('high',1,width,height)
 last=-1;film.hidden=false
}
const all=Array.from({length:end},(_,i)=>i)
async function capture(numbers,offset,small=false,poster=false){
 abort=false;const start=performance.now()
 const controls=bar.querySelectorAll('button')
 controls.forEach(b=>b.disabled=b.textContent!=='Stop')
 const queue=[]
 let total=0
 try{
    size(small)
    for(const [k,n] of numbers.entries()){
      if(abort)break
      render(n,small,poster)
      const id='reel-'+String(offset+(offset>0?k:n)).padStart(4,'0')
      const data=await new Promise(resolve=>film.toBlob(resolve,'image/jpeg',small?.95:.975))
      queue.push(fetch('/__frame',{method:'POST',headers:{'X-Frame':id},body:data}).then(async r=>{if(!r.ok)throw Error(id);spool=await r.text()}))
      if(queue.length>=3)await queue.shift()
      total++
      if(total%6===0||total===3)status.value=id+' • '+spool+' • '+(total*1000/(performance.now()-start)).toFixed(1)+' fps '
    }
    await Promise.all(queue)
    status.value=(abort?'Stopped ':'Saved ')+total+' in '+spool+' • '+Math.round((performance.now()-start)/1000)+'s '
 }catch(e){status.value=String(e);console.error(e)}
 finally{controls.forEach(b=>b.disabled=false)}
}
function button(label,action){const el=document.createElement('button');el.textContent=label;el.onclick=action;bar.appendChild(el)}
if(new URLSearchParams(location.search).has('trials')){
 const {trials}=await import('./trials.js')
 trials({render,size,ink,button,bar,status})
}else{
button('Lens tests',()=>capture(test,8700,true))
button('Epic boards',()=>capture(proof,9000,true))
button('Covers',()=>capture([555,1030,350,2101],8000,false,true))
button('Render film',()=>capture(all,0))
button('Stop',()=>abort=true)
size(true);render(0,true)
status.value='Epic • 9:16 • 60 fps • '
}


