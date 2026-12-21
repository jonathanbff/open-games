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

