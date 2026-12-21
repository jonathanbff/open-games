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
const all=Array.from({length:end},(_,i)=>i)
let abort=false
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

