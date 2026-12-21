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

