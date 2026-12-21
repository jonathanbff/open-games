import {create} from '../src/scene.js'
import {leanToStand} from '../src/offering.js'
import {shrines} from '../src/devotion.js'
import {path as epic,ease,end,fps} from './epicPath.js'
import {graphics,loadFonts,dissolve} from './epicType.js'
import {evolution} from '../src/evolution.js'
import {createCityAnimation} from '../src/cityAnimation.js'
import {cityEvents} from '../src/cityHistory.js'
import {coinRig} from './featureCoin.js'
import {titles} from './featureTitles.js'
import {callToPlay} from './trialTitles.js'

const $=s=>document.getElementById(s)
const film=$('film'),source=$('world'),status=$('status'),bar=$('bar')
const ink=film.getContext('2d',{alpha:false})
const game=await create()
const {camera,light}=game
await loadFonts()
let hour,width,height,last=-1,mode=1453,spool,abort=false
const indoor={p:{x:0,y:0,z:26,angle:null},stop(){}}

const model=$('model'),study=evolution(model,true)
const area=document.createElement('div'),atlas=document.createElement('canvas')
area.style.cssText='position:fixed;left:-1600px;top:0;width:540px;height:960px'
atlas.style.cssText='width:540px;height:960px';area.appendChild(atlas);document.body.appendChild(area)
const city=await createCityAnimation(atlas,()=>{},2)
const coin=await coinRig()
let eventId=0,prevBuilding=-1
function size(small){
 width=film.width=small?405:1080;height=film.height=small?720:1920
 light.resize('high',1,width,height)
 last=-1;film.hidden=false
}

const flat=document.createElement('canvas'),plate=flat.getContext('2d',{alpha:false})
const board=[0,112,167,207,278,330,372,466,502,550,597,648,711,759,813,859,938,1014,1071,1145,1256,1327,1417,1445,1509,1604,1719,1788,1900,1995,2091,2204,2319,2379,2469,2537]
const range=(a,b)=>Array.from({length:b-a},(_,i)=>i+a)
function write(n,pt,cover=false){
 ink.drawImage(flat,0,0)
 const s=path(n)
 graphics(ink,s,false,{pt,cta:callToPlay})
 titles(ink,s.t,pt,cover)
}
function button(label,action){const el=document.createElement('button');el.textContent=label;el.onclick=action;bar.appendChild(el)}
button('Proofs',()=>capture('Proofs',board,9000))
button('Covers',()=>capture('Covers',[415],8000))
button('Render films',()=>capture('Films',range(0,end)))
button('Stop',()=>abort=true)
size(true);flat.width=width;flat.height=height;render(0,true);plate.drawImage(film,0,0);write(0,false)
status.value='Across the centuries • 9:16 • 60 fps • '

