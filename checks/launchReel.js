import {create} from '../src/scene.js'
import {leanToStand} from '../src/offering.js'
import {shrines} from '../src/devotion.js'
import {path,storyPath,proof,end,fps} from './launchPath.js'
import {graphics,loadFonts,rift} from './launchType.js'
const $=s=>document.getElementById(s)
const film=$('film'),source=$('world'),status=$('status'),bar=$('bar')
const ink=film.getContext('2d',{alpha:false})
const game=await create()
const {camera,light}=game
await loadFonts()
let hour,width,height,last=-1,mode=1453,spool,abort=false
const indoor={p:{x:0,y:0,z:26,angle:null},stop(){}}
function draw(n,year,i,N,poster,small,story){
 const s=story?storyPath(n):path(n,poster),{pt,fov,taper,sun,day,oil,ex}=s
 const change=s.j!==last||mode!==year
 last=s.j
 if(mode!==year){
   game.setMode(year===1453,true,year===1453?null:indoor,year,true)
   mode=year
 }
 if(sun!==hour){light.setSun(sun,s.j!==11||change);hour=sun}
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
 if(change&&(s.j===23||s.j>=3&&s.j<=9))for(let j=0;j<(small?6:16);j++)light.city.prepare(camera)
 const t=n/fps+(s.j===0?27:3)
 game.animate(t,-1,t)
 light.draw(t,change?10:1/(fps*N),null,taper<0?undefined:{age:taper,index:0,lit:0})
 ink.globalAlpha=1/(1+i)
 ink.drawImage(source,0,0,width,height)
 ink.globalAlpha=1
}
function render(n,small,poster=false,story=false){
 const s=story?storyPath(n):path(n,poster),N=small||poster?1:s.N
 function layers(year){
   for(let i=0;i<N;i++)draw(n+(poster?0:(i+.5)*.59/N),year,i,N,poster,small,story)
 }
 if(s.mix<1)layers(s.year)
 if(s.mix>0&&s.mix<1)rift(ink,s,()=>layers(s.into))
 else if(s.mix===1)layers(s.into)
 graphics(ink,s,poster,story)
}
function size(small){
 width=film.width=small?405:1080;height=film.height=small?720:1920
 light.resize('high',1,width,height)
 last=-1;film.hidden=false
}
const all=Array.from({length:end},(_,i)=>i)
function button(label,action){const el=document.createElement('button');el.textContent=label;el.onclick=action;bar.appendChild(el)}
button('Launch boards',()=>capture(proof,9000,true))
button('Launch covers',()=>capture([0,502,1092],8000,false,true))
button('Render Reel',()=>capture(all,0))
button('Story boards',()=>capture([0,48,101,204,288,356,412,498],8500,true,false,true))
button('Render Story',()=>capture(all.slice(0,540),3000,false,false,true))
button('Stop',()=>abort=true)
size(true);render(0,true)
status.value='Launch • 9:16 • 60 fps • '

