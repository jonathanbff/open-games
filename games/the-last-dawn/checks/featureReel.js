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

function path(n){
 const t=n/60
 let s={t,day:1,oil:1.29,ex:1.169,sun:112,year:1453,into:0,mix:0,taper:-1,N:2,shutter:.62}
 if(t<8.2){
    // Eye position fixed, same optics on both sides of each transition.
    const a=ease(t/8.2)
    Object.assign(s,{j:31,fov:100-9*a,pt:[0,1.66,24.8,.489-.073*a,0,0]})
    if(t<4.2)Object.assign(s,{year:2026,into:537,mix:ease((t-2.345)/.89)})
    else Object.assign(s,{year:537,into:1453,mix:ease((t-5.04)/1.02)})
 }else if(t<26.25){s.j=t<16.25?32:t<21.75?33:34}
 else if(t<32.25){
    const u=(t-26.25)/6
    Object.assign(s,{j:35,year:-1,into:1453,mix:ease((t-28.42)/.96),pt:[.8-.75*u,1.585,-12.1-4.8*u,.138-.014*u,.048*(1-u),0],fov:77-9*u,oil:1.45,sun:103,day:.89,ex:1.17})
 }else{
   const pick=(a,b,start,len)=>{const v=Math.min(.99998,(t-start)/len);return epic((a+(b-a)*v)*60)}
   let p=t<35.85?pick(8.2,12.25,32.25,3.6):t<37.9?pick(20.25,21.25,35.85,2.05):t<40.25?pick(12.25,14.25,37.9,2.35):epic(n)
   return {...p,N:Math.min(p.N,3),j:p.j+50,t}
 }
 return s
}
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
 const shown=year===-1?1453:year
 const change=s.j!==last||mode!==year
 last=s.j
 if(mode!==year){
   game.setMode(year===1453,year!==-1,shown===1453?null:indoor,shown,year!==-1)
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

const model=$('model'),study=evolution(model,true)
const area=document.createElement('div'),atlas=document.createElement('canvas')
area.style.cssText='position:fixed;left:-1600px;top:0;width:540px;height:960px'
atlas.style.cssText='width:540px;height:960px';area.appendChild(atlas);document.body.appendChild(area)
const city=await createCityAnimation(atlas,()=>{},2)
const coin=await coinRig()
let eventId=0,prevBuilding=-1
function building(n,small){
 const t=n/fps
 if(n<=prevBuilding||prevBuilding===-1){
    prevBuilding=491
    for(let i=0;i<39;i++)study.shot(0,.435,.893,1.28,width,height)
 }
 for(let m=prevBuilding+1;m<=n;m++){
   const dt=m/fps-8.2,p=dt/8.05,stage=dt<.39?0:dt<1.2?1:dt<2.05?2:dt<5.79?3:4
   const cut=ease((dt-3.86)/.79)*(1-ease((dt-5.7)/.74))
   study.illustrate({cut})
   const a=.435+1.056*p,b=.893-.46*ease(p*1.93)+.125*ease((p-.43)*2.4)
   const k=1.24+.295*ease(p*2.26)+.29*ease((p-.36)*3.9)-.37*ease((p-.724)*3.94)
   study.shot(stage,a,b,k,width,height)
 }
 prevBuilding=n
 ink.drawImage(model,0,0)
}
function mapClip(t){
 const [id,start,len,sun,z]=t<18.25?[330,16.25,2,0,1.34]:t<20.25?[373,18.25,2,1,1.32]:[1453,20.25,1.5,2,1.16]
 const u=(t-start)/len
 if(id!==eventId){
    city.sky(sun);city.show(cityEvents.find(e=>e.year===id))
    city.zoom(z);eventId=id
    city.seek(0);city.render(t*1000-30)
 }
 city.seek(.54+4.52*u)
 city.render(t*1000+1)
 ink.drawImage(atlas,0,0,width,height)
}
function render(n,small){
 const s=path(n),N=small?1:s.N
 if(s.j===32)return building(n,small)
 if(s.j===33)return mapClip(s.t)
 if(s.j===34){
    const bg=ink.createRadialGradient(width*.56,height*.47,0,width*.5,height*.48,height*.54)
    bg.addColorStop(0,'#886139');bg.addColorStop(.45,'#231e1c');bg.addColorStop(.88,'#080e16');bg.addColorStop(1,'#04080d')
    ink.fillStyle=bg;ink.fillRect(0,0,width,height)
    ink.drawImage(coin(s.t,width,height),0,0)
    return
 }
 function layers(year){
    for(let i=0;i<N;i++)draw(n+(i+.5)*s.shutter/N,year,i,N,false,small)
 }
 if(s.mix<1)layers(s.year)
 if(s.mix>0&&s.mix<1)dissolve(ink,s,()=>layers(s.into))
 else if(s.mix===1)layers(s.into)
}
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
async function capture(task,numbers,offset=0){
 const small=task==='Proofs',cover=task==='Covers'
 const controls=bar.querySelectorAll('button')
 controls.forEach(b=>b.disabled=b.textContent!=='Stop')
 const start=performance.now()
 const queue=[]
 let total=0
 eventId=0;prevBuilding=-1;abort=false
 try{
    size(small);flat.width=width;flat.height=height
    for(const [k,n] of numbers.entries()){
      if(abort)break
      render(n,small)
      plate.drawImage(film,0,0)
      for(const id of [0,1]){
        write(n,id===1,cover)
        const key=offset?offset+id*numbers.length+k:id*3000+n
        const name='reel-'+String(key).padStart(4,'0')
        const data=await new Promise(resolve=>film.toBlob(resolve,'image/jpeg',small?.955:.975))
        queue.push(fetch('/__frame',{method:'POST',headers:{'X-Frame':name},body:data}).then(async r=>{if(!r.ok)throw Error(name);spool=await r.text()}))
        if(queue.length>=4)await queue.shift()
        total++
        if(total%12===0||total===4)status.value=task+' • '+name+' • '+spool+' • '+(total*1000/(performance.now()-start)).toFixed(1)+' fps '
      }
    }
    await Promise.all(queue)
    status.value=(abort?'Stopped ':'Saved ')+total+' in '+spool+' • '+Math.round((performance.now()-start)/1000)+'s '
 }catch(e){status.value=String(e);console.error(e)}
 finally{controls.forEach(b=>b.disabled=false)}
}
function button(label,action){const el=document.createElement('button');el.textContent=label;el.onclick=action;bar.appendChild(el)}
button('Proofs',()=>capture('Proofs',board,9000))
button('Covers',()=>capture('Covers',[415],8000))
button('Render films',()=>capture('Films',range(0,end)))
button('Stop',()=>abort=true)
size(true);flat.width=width;flat.height=height;render(0,true);plate.drawImage(film,0,0);write(0,false)
status.value='Across the centuries • 9:16 • 60 fps • '

