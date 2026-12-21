import * as T from 'three'
import {skies,aerialPass} from './cityLight.js'
import {cityEvents} from './cityHistory.js'
import {buildAtlas,ease} from './cityAnimationAtlas.js'
import {atmosphere,strait} from './cityAnimationEffects.js'

const {sin,cos,min,max,PI,hypot}=Math
const clamp=(x,a,b)=>min(b,max(a,x)), mix=(a,b,t)=>a+(b-a)*t
const v=(x,y,z)=>new T.Vector3(x,y,z)
// Each station has a framing target, nominal camera distance, azimuth and
// elevation. Camera movement is local to the model viewer, never the walk.
const views={
  '-650':[-84,48,-409,1290,1.03,.54],
  203:[-320,54,298,915,-.94,.72],
  330:[-635,69,73,455,-.98,.49],
  360:[-11,52,4,306,-.79,.54],
  373:[-2216,70,-602,1166,-.96,.37],
  390:[-2185,8,954,1112,.68,.73],
  404:[-9,60,8,352,.29,.41],
  413:[-4511,54,-598,3850,-2.68,.59],
  415:[-16,55,0,300,-1.59,.54],
  532:[-191,69,191,1020,-.54,.58],
  533:[0,65,0,283,.9,.79],
  536:[-178,56,-9,339,-.41,.91],
  537:[0,65,0,277,-.48,.46],
  558:[0,84,0,223,1.43,.76],
  562:[0,74,0,239,.22,.55],
  867:[22,72,13,216,1.14,.4],
  989:[-3,80,0,223,-2.03,.78],
  1204:[-1345,52,-908,2060,2.85,.56],
  1261:[-4579,55,1309,1594,-1.72,.49],
  1346:[3,80,4,232,.79,.86],
  1453:[-4711,68,-484,1845,-1.01,.54],
  1478:[58,52,-413,914,1.37,.75],
  1557:[-1665,88,-965,542,.51,.45],
  1617:[-155,71,339,635,-.31,.54],
  1849:[-945,26,-1287,1208,-1.19,.46],
  1935:[0,71,0,282,-.49,.54],
  2020:[-324,68,-125,2290,1.47,.48]
}
function interpolate(a,b,t){
  const k=ease(t),d=hypot(a[0]-b[0],a[2]-b[2])
  return a.map((value,i)=>{
    if(i===4)return value+k*Math.atan2(sin(b[i]-value),cos(b[i]-value))
    if(i===3)return mix(value,b[i],k)+sin(k*PI)*min(1800,d*.4)
    return mix(value,b[i],k)
  })
}

function cartography(canvas,camera,refresh){
  const plate=document.createElement('canvas')
  plate.setAttribute('aria-hidden','true')
  plate.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none'
  canvas.after(plate)
  const ctx=plate.getContext('2d')
  let w,h,hit=[],marked='',shade
  const details=new Map()
  function detail(year,t){
    if(year!==867&&year!==1935)return
    const apse=year===867
    if(!details.has(year)){
      const picture=new Image(),file=apse?'art/icons.jpg':'art/surviving-deesis.jpg'
      picture.onload=refresh
      picture.src=window.dawnFiles?.[file]??'./'+file
      details.set(year,picture)
    }
    const picture=details.get(year),progress=ease((t-1.45)/1.6)
    if(!picture.naturalWidth||!progress||h<199)return
    const r=min(w*.117,h*.183,122),cx=r+max(10,w*.035),cy=h*.46
    const area=apse?picture.width/2:picture.height
    const sx=apse?0:(picture.width-area)/2
    ctx.save()
    ctx.globalAlpha=progress
    ctx.fillStyle='#13201e'
    ctx.strokeStyle='#f3c97d'
    ctx.shadowColor='#0e1313';ctx.shadowBlur=13
    ctx.beginPath();ctx.arc(cx,cy,r+5,0,PI*2);ctx.fill();ctx.stroke()
    ctx.shadowBlur=0
    ctx.save()
    ctx.beginPath();ctx.arc(cx,cy,r,0,PI*2);ctx.clip()
    ctx.drawImage(picture,sx+2,2,area-4,area-4,cx-r,cy-r,r*2,r*2)
    // A light catches the tesserae as they appear, then the detail rests.
    const gleam=cx+r*3*(ease((t-1.9)/2.3)-.5)
    const glint=ctx.createLinearGradient(gleam-r*.35,cy,gleam+r*.35,cy-r*.24)
    glint.addColorStop(0,'#fff9cf00');glint.addColorStop(.5,'#fff9cf68');glint.addColorStop(1,'#fff9cf00')
    ctx.fillStyle=glint;ctx.fillRect(cx-r,cy-r,r*2,r*2)
    ctx.restore()
    ctx.beginPath();ctx.arc(cx,cy,r,0,PI*2);ctx.stroke()
    const title=apse?'Apse · illustration':'Deësis · photograph'
    ctx.font=(r<74?11:14)+'px Georgia, serif'
    ctx.textAlign='center';ctx.textBaseline='middle'
    const width=ctx.measureText(title).width+14,mid=max(width/2+4,cx)
    ctx.fillStyle='#0b171bf0';ctx.fillRect(mid-width/2,cy+r+11,width,23)
    ctx.fillStyle='#fce1a5';ctx.fillText(title,mid,cy+r+23)
    ctx.restore()
  }
  const resize=(width,height,ratio)=>{
    w=width;h=height
    plate.width=Math.round(w*ratio);plate.height=Math.round(h*ratio)
    ctx.setTransform(ratio,0,0,ratio,0,0)
    shade=ctx.createRadialGradient(w*.48,h*.45,h*.19,w*.48,h*.45,hypot(w,h)*.52)
    shade.addColorStop(0,'rgba(1,11,15,0)')
    shade.addColorStop(.72,'rgba(1,11,15,.09)')
    shade.addColorStop(1,'rgba(1,11,15,.5)')
  }
  const pick=(x,y)=>hit.find(o=>x>=o.x-7&&y>=o.y-7&&x<o.x+o.w+7&&y<o.y+o.h+7)
  const temp=v()
  function render(event,yaw,t){
    const y=event.year,active=y===1204?'horn':event.focus
    ctx.clearRect(0,0,w,h);hit=[]
    ctx.fillStyle=shade;ctx.fillRect(0,0,w,h)
    const size=min(w,h),compact=size<366
    // A north pointer rotates with the map.
    if(!compact){
      ctx.save();ctx.translate(43,45);ctx.rotate(yaw)
      ctx.strokeStyle='#f4d89caa';ctx.lineWidth=.85
      ctx.fillStyle='#07191f99';ctx.beginPath();ctx.arc(0,0,18,0,PI*2);ctx.fill();ctx.stroke()
      ctx.beginPath();ctx.moveTo(0,-15);ctx.lineTo(5,10);ctx.lineTo(0,6);ctx.lineTo(-5,10)
      ctx.closePath();ctx.fillStyle='#f5d89c';ctx.fill()
      ctx.font='bold 12px Georgia';ctx.textAlign='center'
      ctx.shadowColor='#091116';ctx.shadowBlur=4;ctx.fillText('N',0,-22)
      ctx.restore()
    }
    function marker(id,title,x,y,z,linkYear){
      const focus=active===id
      if(hit.length>=(compact?2:4)||(!focus&&compact&&hit.length>0))return
      temp.set(x,y,z).project(camera)
      if(temp.z< -1||temp.z>1||Math.abs(temp.x)>.97||Math.abs(temp.y)>.96)return
      const px=(temp.x*.5+.5)*w,py=(.5-temp.y*.5)*h
      const labelSize=compact?13:focus?min(18,max(15,w*.016)):14
      ctx.font=labelSize+'px Georgia, serif'
      const width=ctx.measureText(title).width+26,height=labelSize+13
      const left=clamp(px-width*.5,12,w-width-12)
      let top=clamp(py-height-min(focus?67:39,max(12,h*.092)),15,h-height-62)
      if(top<71&&left+width>w-300||top<70&&left<68){
        if(!focus||h<240)return
        top=compact?52:69
      }
      if(top+height>=py-7)return
      if(canvas.closest('.wideMap')&&top<111&&left<w*.56)return
      if(hit.some(o=>o.x+o.w+13>=left&&left+width+13>=o.x&&o.y+o.h+36>=top&&top+height+36>=o.y))return
      const eventId=cityEvents.find(e=>e.year===linkYear)?.id
      const hover=eventId===marked
      ctx.save()
      ctx.strokeStyle=hover?'#fff':focus?'#ffdc8c':'#fff1d8a6'
      ctx.lineWidth=1
      ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(left+width*.5,top+height);ctx.stroke()
      ctx.beginPath();ctx.arc(px,py,focus?4:2.4,0,2*PI);ctx.fillStyle='#ffdc8c';ctx.fill()
      if(focus){
        ctx.beginPath();ctx.arc(px,py,8+1.1*sin(t*2),0,2*PI);ctx.stroke()
      }
      ctx.fillStyle=hover?'#503920ee':'#0b171bf0'
      ctx.fillRect(left,top,width,height)
      if(focus||hover)ctx.strokeRect(left+.5,top+.5,width-1,height-1)
      ctx.textAlign='center';ctx.textBaseline='middle'
      ctx.fillStyle=focus?'#fce1a5':'#fff5e0'
      ctx.fillText(title,left+width/2,top+height/2+.6)
      ctx.restore()
      hit.push({x:left,y:top,w:width,h:height,id:eventId})
    }
    const points=[
      [y<330,'acropolis','Byzantion',-51,62,-407,-650],
      [y>=360&&y!==413,'sophia',y<=532?'Great Church':'Hagia Sophia',0,y<=532?75:y<537?91:y===537||y===558?111:119,0,y>=537?537:y>=415?415:360],
      [y>=203,'hippodrome',y>=1453?'Hippodrome site':'Hippodrome',-335,66,328,203],
      [y>=330,'forum',y>=1453?'Column of Constantine':'Forum of Constantine',-635,116,74,330],
      [y>=373,'aqueduct','Aqueduct of Valens',-2220,84,-592,373],
      [y>=390&&y<1204,'harbor','Harbour of Theodosius',-2192,13,1040,390],
      [y>=413,'walls','Land walls',-4640,98,y===1261?1231:-477,413],
      [y>=536,'cistern','Basilica Cistern',-191,48,-5,536],
      [y===1204,'horn','Golden Horn',-1390,3,-1225,1204],
      [y>=1478,'topkapi','Topkapı Palace',43,80,-427,1478],
      [y>=1557,'suleymaniye','Süleymaniye',-1670,141,-926,1557],
      [y>=1617,'blueMosque','Sultan Ahmed Mosque',-166,119,431,1617],
      [y>=1849,'bridge','Galata Bridge',-932,14,-1290,1849]
    ]
    points.sort((a,b)=>+(b[1]===active)-+(a[1]===active))
    for(const [show,...args] of points)if(show)marker(...args)
    detail(y,t)
  }
  return {render,resize,hover(x,y){marked=pick(x,y)?.id;return marked},pick,dispose(){plate.remove()}}
}

export async function createCityAnimation(canvas,onSelect,filmScale=0){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
  renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.localClippingEnabled=true
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.03
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,1,1,10000)
  scene.background=new T.Color(0xe6d8bc)
  scene.fog=new T.Fog(scene.background,1200,4800)
  const sun=new T.DirectionalLight(0xffe0af,3.46)
  sun.castShadow=true
  sun.shadow.mapSize.setScalar(min(2048,renderer.capabilities.maxTextureSize))
  sun.shadow.bias=-.00019
  const fill=new T.HemisphereLight(0xb4d4ff,0xa67d63,1.34)
  const axis=new T.Vector3()
  const pass=aerialPass(renderer,scene,camera)
  const rim=new T.DirectionalLight(0xfef3e7,.36)
  rim.position.set(1,.65,.72)
  scene.add(sun,sun.target,rim,fill)
  const update=buildAtlas(scene),water=strait(scene),effects=atmosphere(scene)
  const labels=cartography(canvas,camera,()=>{dirty=true}),reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let width=0,height=0,ratio=1,origin=null,view=null,chapter=null,comparison=null
  let time=0,prior=0,paused=false,external=false,dirty=true,lastShadow=-1000,frame=-1
  const offset={a:0,e:0,k:1},target={...offset}
  const invalidate=()=>{dirty=true}
  function sky(index){
    const [,dx,dy,dz,col,power,sky,intensity,haze,ev]=skies[index]
    axis.set(dx,dy,dz).normalize()
    sun.color.set(col);sun.intensity=power
    fill.color.set(sky);fill.intensity=intensity
    renderer.toneMappingExposure=ev
    scene.background.set(haze);scene.fog.color.set(haze)
    invalidate()
  }
  sky(0)
  const reset=()=>{Object.assign(target,{a:0,e:0,k:1});invalidate()}
  const rotate=delta=>{target.a+=delta;invalidate()}
  const zoom=factor=>{target.k=clamp(target.k*factor,.53,2.35);invalidate()}
  function resize(){
    width=max(1,canvas.clientWidth);height=max(1,canvas.clientHeight)
    ratio=min(filmScale||devicePixelRatio,2,2240/max(width,height))
    renderer.setPixelRatio(ratio);renderer.setSize(width,height,false)
    labels.resize(width,height,ratio)
    camera.aspect=width/height
    invalidate()
  }
  function show(event,previousEvent){
    origin=previousEvent&&view?[...view]:null
    chapter=event;comparison=null;time=0;external=false;paused=false;prior=0;lastShadow=-1000
    reset()
    Object.assign(offset,target)
  }
  function seek(seconds){time=max(0,seconds);external=true}
  function pause(value){paused=value;prior=0;invalidate()}
  // Hold the new camera and advance only the reference model to its final
  // state. Releasing the comparison leaves the tour's own clock untouched.
  function compare(event){comparison=event;invalidate()}
  function render(nowMs=performance.now()){
    if(!chapter)return
    const dt=prior?clamp((nowMs-prior)/1000,0,.1):0
    prior=nowMs
    if(!paused&&!external)time+=dt
    external=false
    const still=!filmScale&&reduced.matches,t=still?5.7:time
    let moving=false
    for(const prop of ['a','e','k']){
      if(Math.abs(target[prop]-offset[prop])>.0002)moving=true
      offset[prop]=still||Math.abs(target[prop]-offset[prop])<.0002?target[prop]:mix(offset[prop],target[prop],1-Math.exp(-dt*14))
    }
    if(!moving&&!dirty&&Math.abs(frame-t)<.0001)return
    frame=t
    const end=views[chapter.year]||views[2020]
    const first=origin||[end[0],end[1],end[2],end[3]*1.14,end[4]-.19,end[5]+.086]
    view=interpolate(first,end,t/(origin?2.16:4.4))
    // Keep a slow arc in the narrated view, then settle. Visitors can
    // always turn or zoom the model and keep their chosen offset.
    if(!still){
      const drift=ease((t-1.72)/7.25)
      view[4]+=(end[4]<0?-.155:.155)*drift
      view[3]*=1-.052*drift
    }
    const [x,y,z,range,a,e]=view
    const yaw=a+offset.a,pitch=clamp(e+offset.e,.22,1.44)
    const dist=range/offset.k*clamp(1.12/camera.aspect,.95,1.5)
    camera.position.set(x+dist*sin(yaw)*cos(pitch),y+dist*sin(pitch),z+dist*cos(yaw)*cos(pitch))
    camera.lookAt(x,y,z)
    camera.near=max(1,dist*.019);camera.far=max(7000,dist*5.6)
    camera.updateProjectionMatrix();camera.updateMatrixWorld()
    scene.fog.near=dist*.8;scene.fog.far=max(1360,dist*2.85)
    const radius=max(159,range*.77)
    if(dirty||t<7&&Math.abs(t-lastShadow)>.09||t>=7&&lastShadow<7||t<lastShadow){
      lastShadow=t
      sun.target.position.set(x,36,z)
      sun.position.copy(sun.target.position).addScaledVector(axis,radius*2.1)
      Object.assign(sun.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:1,far:radius*4.4})
      sun.shadow.camera.updateProjectionMatrix()
      sun.shadow.normalBias=.00042*radius
      renderer.shadowMap.needsUpdate=true
    }
    const display=comparison||chapter,sceneTime=comparison?5.7:t
    update(display,sceneTime);water(t,scene.fog,axis);effects(display,sceneTime,height*ratio*1.25)
    pass.draw(axis)
    labels.render(display,yaw,t)
    dirty=false
  }
  const pointers=new Map()
  let drag=false
  const abort=new AbortController()
  function listen(type,callback,opts){canvas.addEventListener(type,callback,{signal:abort.signal,...opts})}
  function point(e){const rect=canvas.getBoundingClientRect();return [e.clientX-rect.left,e.clientY-rect.top]}
  const pinch=()=>{const [a,b]=pointers.values();return max(8,hypot(a[0]-b[0],a[1]-b[1]))}
  listen('pointerdown',e=>{
    if(e.button!==0)return
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,point(e))
    drag=pointers.size>1
  })
  listen('pointermove',e=>{
    const next=point(e),last=pointers.get(e.pointerId)
    if(!last){
      const hover=labels.hover(...next)
      canvas.style.cursor=hover?'pointer':''
      invalidate()
      return
    }
    if(pointers.size===2){
      const span=pinch()
      pointers.set(e.pointerId,next)
      zoom(pinch()/span)
    }else{
      const dx=next[0]-last[0],dy=next[1]-last[1]
      if(!drag&&hypot(dx,dy)<4)return
      drag=true
      rotate(-dx*.007)
      target.e=clamp(target.e+dy*.005,-.68,.78)
      pointers.set(e.pointerId,next)
    }
  })
  listen('pointerup',e=>{
    if(!pointers.has(e.pointerId))return
    pointers.delete(e.pointerId)
    if(!drag&&!pointers.size){
      const spot=labels.pick(...point(e))
      if(spot?.id)onSelect?.(spot.id)
    }
  })
  listen('lostpointercapture',e=>pointers.delete(e.pointerId))
  listen('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(-e.deltaY*.0016,-.26,.26)))},{passive:false})
  function dispose(){
    abort.abort();labels.dispose()
    const resources=new Set()
    scene.traverse(o=>{for(const key of ['geometry','material','customDepthMaterial'])if(o[key])resources.add(o[key])})
    for(const r of resources)r.dispose()
    sun.shadow.dispose();pass.dispose();renderer.dispose()
  }
  resize()
  return {show,sky,render,resize,dispose,reset,rotate,zoom,pause,seek,compare}
}
