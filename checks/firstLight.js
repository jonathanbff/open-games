import {create} from '../src/scene.js'
import {leanToStand} from '../src/offering.js'
import {shrines} from '../src/devotion.js'
import {shot,proof,end,cuts} from './firstLightPath.js'
import {letters,fonts} from './firstLightType.js'
const $=s=>document.getElementById(s)
const film=$('film'),source=$('world'),status=$('status'),bar=$('bar')
const ink=film.getContext('2d',{alpha:false})
const game=await create()
const {camera,light}=game
await fonts()
let hour,width,height,last=-1,spool
function draw(n,i,N,warm){
 const s=shot(n)
 const {pt,fov,taper,sun,day,oil,exposure}=s
 const change=s.j!==last
 last=s.j
 if(sun!==hour){light.setSun(sun);hour=sun}
 light.setLight(day,oil,exposure)
 const [x,y,z,pitch,yaw,roll]=pt
 camera.position.set(x,y,z);camera.rotation.set(pitch,yaw,roll,'YXZ')
 camera.fov=fov;camera.updateProjectionMatrix()
 if(taper>=0)leanToStand(camera,shrines[0],{yaw,pitch},taper)
 // Off-axis thin lens samples converge on the 3D focal target.
 if(s.iris&&N>1){
   const a=2*Math.PI*i/N,dx=s.iris*Math.cos(a),dy=s.iris*Math.sin(a)
   camera.translateX(dx);camera.translateY(dy)
   const e=camera.projectionMatrix.elements
   e[8]-=dx*e[0]/s.focus;e[9]-=dy*e[5]/s.focus
   camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
 }
 if(change)for(let j=0;j<warm;j++)light.city.prepare(camera)
 const t=n/30+2
 game.animate(t,-1,t)
 light.draw(t,change?10:1/(30*N),null,taper<0?undefined:{age:taper,index:0,lit:0})
 ink.globalAlpha=1/(1+i)
 ink.drawImage(source,0,0,width,height)
 ink.globalAlpha=1
}
function render(n,small,cover=false){
 const s=shot(n),N=small?1:cover?8:s.samples
 for(let i=0;i<N;i++)draw(n+(cover?0:(i+.5)*.46/N),i,N,small?6:15)
 letters(ink,n,s,cover)
}
function size(small){
 width=film.width=small?405:1080;height=film.height=small?720:1920
 light.resize('high',1,width,height)
 last=-1;film.hidden=false
}
const all=Array.from({length:end},(_,i)=>i)
let abort=false
function button(label,action){const el=document.createElement('button');el.textContent=label;el.onclick=action;bar.appendChild(el)}
button('Contact sheet',()=>capture(proof,9000,true))
button('Cover stills',()=>capture([33,57,132,519],8000,false))
button('Master 1453',()=>capture(all,0,false))
button('Dome and title',()=>capture(all.slice(cuts[14]),0,false))
button('Stop',()=>abort=true)
size(true);render(43,true)
status.value='First light • 9:16 • '

