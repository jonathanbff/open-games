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
function size(small){
 width=film.width=small?405:1080;height=film.height=small?720:1920
 light.resize('high',1,width,height)
 last=-1;film.hidden=false
}
const all=Array.from({length:end},(_,i)=>i)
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


