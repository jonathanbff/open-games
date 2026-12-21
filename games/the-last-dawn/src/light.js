import * as T from 'three'
import {votives} from './votives.js'
import {firstPerson} from './gesture.js'
import {exterior} from './exterior.js'
import lettering from './lettering.json'
import {visibleIn} from './chronology.js'
import {morning,solarWeights} from './sun.js'
import {pavement} from './pavement.js'
import {v,sun,G} from './model'
import fragmentShader from './stone.frag?raw'
import scatter from './air.frag?raw'
import finish from './finish.frag?raw'
const vertexShader=`
  attribute vec4 tint;
  varying vec3 P,N;varying vec2 U;
  varying vec4 shade;
  void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    P=p.xyz;N=mat3(modelMatrix)*normal;shade=tint;U=uv;
    gl_Position=projectionMatrix*viewMatrix*p;
  }`
const quad=`varying vec2 uv0;
void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}`
const blur=`uniform sampler2D src;uniform float spread,threshold;
varying vec2 uv0;
void main(){
 vec2 px=spread/vec2(textureSize(src,0));vec3 c=vec3(0.);
 for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){
   vec3 rgba=texture2D(src,uv0+vec2(i,j)*px).rgb;
   c+=min(max(rgba-vec3(threshold),vec3(0.)),vec3(9.))*float((3-abs(i))*(3-abs(j)));
 }
 gl_FragColor=vec4(c/81.,1.);
}`
const u=value=>({value})
function contactTexture(m){
  const c=document.createElement('canvas'),size=2048
  c.width=c.height=size
  const ctx=c.getContext('2d')
  ctx.fillStyle='#000';ctx.fillRect(0,0,size,size)
  for(const deck of [0,G]){
    ctx.save()
    ctx.scale(size/84,size/92);ctx.translate(45,46)
    ctx.globalCompositeOperation='lighter'
    for(const [x,y,z,rx,rz,a,strength] of m.contacts){
      if(Math.abs(y-deck)>.5)continue
      ctx.save();ctx.translate(x,z);ctx.rotate(a);ctx.scale(rx,rz)
      const g=ctx.createRadialGradient(0,0,0,0,0,1)
      const col=deck?'0,255,0':'255,0,0'
      g.addColorStop(0,'rgba('+col+',1)');g.addColorStop(.35,'rgba('+col+',.93)')
      g.addColorStop(.66,'rgba('+col+',.23)');g.addColorStop(1,'rgba('+col+',0)')
      ctx.globalAlpha=strength;ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
    }
    ctx.restore()
  }
  // R and G store contact occlusion. Accumulate illuminance on the nave
  // pavement in B. Each fixture contributes power times cos(theta) / d².
  // This keeps distant pools stable as the nearest six lights change.
  ctx.save()
  ctx.scale(size/84,size/92);ctx.translate(45,46)
  ctx.globalCompositeOperation='lighter'
  for(const [x,h,z,p] of m.lights){
    if(h<.5||h>10)continue
    const radius=Math.hypot(h,.68)*2.45
    const fall=ctx.createRadialGradient(x,z,0,x,z,radius)
    for(let j=0;j<=16;j++){
      const t=j/16,d=Math.hypot(.68,h,t*radius)
      const amount=Math.min(.91,p*h/(d*d*d)*.75)*(1-t**4)
      fall.addColorStop(t,'rgba(0,0,255,'+amount+')')
    }
    ctx.fillStyle=fall;ctx.fillRect(x-radius,z-radius,radius*2,radius*2)
  }
  ctx.restore()
  const tex=new T.CanvasTexture(c);tex.flipY=false;return tex
}
export async function renderHall(m,scene,camera,canvas){
  const renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance',alpha:false,antialias:false})
  const loader=new T.TextureLoader()
  const maps={}
  const volumes={}
  const loaded=Promise.all([537,1453,2026].map(async y=>{
    const file=y===1453?'transport.bin':'transport-'+y+'.bin'
    const bytes=await (await fetch(window.dawnFiles?.[file]??'./'+file)).arrayBuffer()
    const p=new T.Data3DTexture(new Uint8Array(bytes),84,60,184)
    p.format=T.RGBAFormat;p.minFilter=p.magFilter=T.LinearFilter;p.needsUpdate=true
    volumes[y]=p
  }))
  await Promise.all(['stone','finery','icons','deesis','faces','saints','inlay','donors','linens','portable','lunette','ottoman'].map(async name=>{
    const map=await loader.loadAsync(window.dawnFiles?.['art/'+name+'.jpg']??'./art/'+name+'.jpg')
    map.anisotropy=4;maps[name+'Map']=u(map)
  }))
  // Stack three panels in a single sampler. The WebGL 2 minimum is 16
  // fragment texture units, including the reflection and light maps.
  // Use a different pair of samplers for the extant gallery panels. Atlas
  // order accounts for the WebGL vertical texture coordinate convention.
  const [extant,zoe,john,gate]=await Promise.all(['deesis','zoe','john','portal'].map(async id=>{
    const file='art/surviving-'+id+'.jpg'
    const map=await loader.loadAsync(window.dawnFiles?.[file]??'./'+file)
    map.anisotropy=6;return map
  }))
  const remaining=document.createElement('canvas')
  remaining.width=2016;remaining.height=4050
  const pen=remaining.getContext('2d',{alpha:false})
  for(const [i,image] of [zoe.image,john.image,gate.image].entries()){
    const offset=i===2?image.height*.098:0,span=i===2?image.height*.575:image.height
    pen.drawImage(image,0,offset,image.width,span,0,1350*i,2016,1350)
  }
  const presentPanels=new T.CanvasTexture(remaining)
  presentPanels.anisotropy=6
  const panels=document.createElement('canvas')
  const donor=maps.donorsMap.value.image,lunette=maps.lunetteMap.value.image
  panels.width=Math.max(donor.width,lunette.width)
  const row=Math.max(donor.height/2,lunette.height)
  panels.height=row*3
  const brush=panels.getContext('2d')
  brush.drawImage(donor,0,0,panels.width,row*2)
  brush.drawImage(lunette,0,row*2,panels.width,row)
  maps.donorsMap.value=new T.CanvasTexture(panels)
  maps.donorsMap.value.anisotropy=4
  const oldPanels=maps.donorsMap.value,oldDeesis=maps.deesisMap.value
  delete maps.lunetteMap
  await loaded
  const probes=volumes[1453]
  const ottoman=maps.ottomanMap.value,icons=maps.portableMap.value,saints=maps.saintsMap.value
  delete maps.ottomanMap
  const strokes=document.createElement('canvas')
  strokes.width=strokes.height=2304
  const ink=strokes.getContext('2d')
  ink.fillStyle='black';ink.fillRect(0,0,2304,2304)
  ink.fillStyle='white'
  for(const [i,outline] of lettering.entries()){
    ink.setTransform(1,0,0,1,(i%3)*768,Math.floor(i/3)*768)
    ink.fill(new Path2D(outline),'evenodd')
  }
  const gilding=new T.CanvasTexture(strokes)
  gilding.anisotropy=4
  const target=(depth=false,dim=2,half=true)=>new T.WebGLRenderTarget(dim,dim,{type:half?T.HalfFloatType:T.UnsignedByteType,
    depthBuffer:depth,depthTexture:depth?new T.DepthTexture(dim,dim,T.UnsignedIntType):null})
  const shade=target(true,Math.min(4096,renderer.capabilities.maxTextureSize),false)
  const hdr=target(true),air=target(),glare=target(),halo=target(),mirror=target(true)
  hdr.samples=2
  mirror.texture.generateMipmaps=true;mirror.texture.minFilter=T.LinearMipmapLinearFilter
  const sunCam=new T.OrthographicCamera(-58,58,42,-42,.1,198)
  sunCam.position.copy(sun).multiplyScalar(93).add(v(0,24,0));sunCam.lookAt(0,24,0);sunCam.updateMatrixWorld()
  const U={...maps,inside:u(1),epoch:u(1),solarA:u(new T.Vector2()),solarB:u(new T.Vector4()),study:u(0),daylight:u(1),oilLevel:u(1),omphalosMap:u(pavement()),hallMap:u(null),resolution:u(1),shadowMapSun:u(shade.depthTexture),transport:u(probes),contactMap:u(null),time:u(0),
    sun:u(sun.clone()),offering:u(new T.Vector4(0,0,0,0)),wick:u(v()),power:u(0),nearby:u(Array.from({length:6},()=>new T.Vector4(0,0,0,0))),
    sunSpace:u(new T.Matrix4().multiplyMatrices(sunCam.projectionMatrix,sunCam.matrixWorldInverse)),
    mirrorSpace:u(new T.Matrix4()),mirror:u(0),deck:u(0),reflectionMap:u(null),picture:u(hdr.texture),zBuffer:u(hdr.depthTexture),
    shafts:u(air.texture),glare:u(glare.texture),halo:u(halo.texture),viewInv:u(new T.Matrix4()),eye:u(camera.position),steps:u(42),
    exposure:u(.94),src:u(null),threshold:u(0),spread:u(1)}
  const city=await exterior(renderer,U)
  const marble=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:U,side:T.DoubleSide})
  const stage=new T.Group(),ceremonial=new T.Group();scene.add(stage,ceremonial)
  const windows=[],floor=[],balcony=[]
  const periods=[]
  function add(model,group=stage){
    model.finish((g,name)=>{
      const mesh=new T.Mesh(g,marble)
      if(name.startsWith('window'))windows.push(mesh)
      if(name.startsWith('paving'))floor.push(mesh)
      if(name.startsWith('gallery'))balcony.push(mesh)
      const optional=name.startsWith('hypothesis')
      const parent=optional&&!name.endsWith('/later')&&!name.endsWith('/oil')?ceremonial:group
      if(!name.endsWith('/shared')&&name!=='solid/person')periods.push({mesh,name,optional})
      parent.add(mesh)
    })
  }
  add(m)
  const screen=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const pass=fs=>new T.ShaderMaterial({vertexShader:quad,fragmentShader:fs,uniforms:U,depthTest:false,depthWrite:false})
  const scatterPass=pass(scatter),finishPass=pass(finish),blurPass=pass(blur)
  const card=new T.Mesh(new T.PlaneGeometry(2,2),scatterPass);card.frustumCulled=false
  screen.add(card)
  const full=(material,output)=>{card.material=material;renderer.setRenderTarget(output);renderer.render(screen,flat)}
  const depth=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false})
  const env=new T.WebGLCubeRenderTarget(384,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
  const eyeProbe=new T.CubeCamera(.12,119,env)
  eyeProbe.position.set(0,8.9,0)
  let sparks,study=false,minutes=58
  function shadows(capture=true){
    const interior=U.inside.value;U.inside.value=1
    const visible=sparks.visible
    sparks.visible=false
    U.sun.value.copy(morning(minutes))
    const weights=solarWeights(minutes)
    U.solarA.value.fromArray(weights)
    U.solarB.value.fromArray(weights,2)
    sunCam.position.copy(U.sun.value).multiplyScalar(93).add(v(0,24,0))
    sunCam.lookAt(0,24,0);sunCam.updateMatrixWorld()
    U.sunSpace.value.multiplyMatrices(sunCam.projectionMatrix,sunCam.matrixWorldInverse)
    const shownWindows=windows.filter(mesh=>mesh.visible)
    for(const mesh of shownWindows)mesh.visible=false
    scene.overrideMaterial=depth;renderer.setRenderTarget(shade);renderer.render(scene,sunCam)
    scene.overrideMaterial=null
    for(const mesh of shownWindows)mesh.visible=true
    renderer.setRenderTarget(null)
    // Capture the real arches, bright windows and lamps in HDR once. Box
    // projection in the shader adjusts the reflection for each surface.
    if(capture){
      U.hallMap.value=null;U.mirror.value=0
      eyeProbe.update(renderer,scene)
      U.hallMap.value=env.texture
    }
    U.inside.value=interior
    sparks.visible=visible;if(capture)frame=0
  }
  const bounceCam=camera.clone()
  let scale=1,quality='auto',frame=0
  function resize(choice=quality,res=scale,width=innerWidth,height=innerHeight){
    quality=choice
    const msaa=choice==='low'||res<.83?0:choice==='high'?4:2
    if(hdr.samples!==msaa){hdr.dispose();hdr.samples=msaa}
    scale=choice==='high'?Math.min(1.55,devicePixelRatio):choice==='low'?.64:res
    if(arguments.length>=4)scale=1
    const fac=Math.min(scale,2160/width,2160/height)
    const w=Math.round(width*fac),h=Math.round(height*fac)
    camera.aspect=width/height;camera.updateProjectionMatrix()
    U.resolution.value=h/720;renderer.setSize(w,h,false);hdr.setSize(w,h)
    for(const [rt,ratio] of [[air,.5],[glare,.25],[halo,.076],[mirror,scale>.82?.48:.33]])
      rt.setSize(Math.max(2,Math.round(w*ratio)),Math.max(2,Math.round(h*ratio)))
    U.steps.value=fac<.82?22:44
    frame=0
  }
  let day=1,oil=1,exposure=1
  function setLight(d,o,e){day=d;oil=o;exposure=e}
  let direct=[]
  function switchRoom(room,show,particles,year=1453){
    for(const {mesh,name,optional} of periods)mesh.visible=visibleIn(name,year)&&(!optional||show)&&(!name.endsWith("/oil")||year!==2026||!optional)
    U.epoch.value=year===537?0:year===1453?1:2
    U.transport.value=volumes[year]
    U.saintsMap.value=year===2026?gilding:saints
    U.donorsMap.value=year===2026?presentPanels:oldPanels
    U.deesisMap.value=year===2026?extant:oldDeesis
    U.portableMap.value=year===2026?ottoman:icons
    frame=0
    U.power.value=0
    U.offering.value.w=0
    U.daylight.value=day
    sparks=particles
    study=!show
    U.study.value=study?1:0
    U.oilLevel.value=study?0:oil
    for(const lamp of U.nearby.value)lamp.set(0,0,0,0)
    room.map??=contactTexture(room)
    U.contactMap.value=room.map
    direct=room.lights.map(([x,y,z,p])=>({x,y,z,p,score:0}))
    shadows()
  }
  function setSun(time,capture=true){minutes=time;shadows(capture)}
  const forward=v(),up=v()
  const drawGesture=await firstPerson(U).catch(err=>{
    console.warn('Prayer hand unavailable',err)
    return ()=>{}
  })
  let updateWax
  function mountVotives(particles){updateWax=votives(particles,U)}
  function draw(t,dt,prayerTime,offering){
    const eye=camera.position
    const reach=updateWax?.(offering,eye)
    const passage=city.prepare(camera,t)
    const outside=passage===2
    U.time.value=t
    const ease=1-Math.exp(-dt*3.14)
    U.daylight.value+=(day-U.daylight.value)*ease
    U.oilLevel.value+=((study?0:oil)-U.oilLevel.value)*ease
    const level=eye.y>10?12:0
    U.deck.value=level
    U.exposure.value+=((outside?eye.z<50&&eye.z>44&&Math.abs(eye.x)<33?1.28:1.04:eye.z>34||eye.x< -33?1.28:1.05)*exposure-U.exposure.value)*(1-Math.exp(-dt*1.14))
    for(const pt of direct)pt.score=pt.p/(.6+(pt.x-eye.x)**2+(pt.y-eye.y)**2+(pt.z-eye.z)**2)
    direct.sort((a,b)=>b.score-a.score)
    for(let i=0;i<Math.min(6,direct.length);i++){
      const pt=direct[i]
      U.nearby.value[i].set(pt.x,pt.y,pt.z,pt.p*.076*Math.min(1,pt.score*80))
    }
    camera.updateMatrixWorld()
    U.viewInv.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
    const reflecting=!outside&&eye.x>-33&&camera.rotation.x<.76&&eye.y>level
    if(reflecting&&(frame%2===0||scale>=.95)){
      camera.getWorldDirection(forward);up.set(0,1,0).applyQuaternion(camera.quaternion)
      bounceCam.position.copy(eye);bounceCam.position.y=2*level-eye.y
      forward.y*=-1;up.y*=-1;bounceCam.up.copy(up)
      bounceCam.lookAt(forward.add(bounceCam.position))
      bounceCam.projectionMatrix.copy(camera.projectionMatrix)
      bounceCam.updateMatrixWorld()
      U.mirrorSpace.value.multiplyMatrices(bounceCam.projectionMatrix,bounceCam.matrixWorldInverse)
      for(const mesh of level?balcony:floor)mesh.visible=false
      U.mirror.value=-1;U.reflectionMap.value=null
      renderer.setRenderTarget(mirror);renderer.render(scene,bounceCam)
      for(const mesh of level?balcony:floor)mesh.visible=true
    }
    U.mirror.value=reflecting?1:0;U.reflectionMap.value=mirror.texture
    renderer.setRenderTarget(hdr)
    const hall=!outside||(eye.z>=44.73&&eye.z<175&&Math.abs(eye.x)<20)
    if(hall)renderer.render(scene,camera)
    if(passage){
      renderer.autoClear=!hall
      renderer.render(city.scene,camera)
      renderer.autoClear=true
    }
    if((reach||prayerTime!=null)&&!outside)drawGesture(renderer,camera,prayerTime,reach)
    full(scatterPass,air)
    U.src.value=hdr.texture;U.spread.value=1.72;U.threshold.value=.58
    full(blurPass,glare)
    U.src.value=glare.texture;U.spread.value=2.48;U.threshold.value=0
    full(blurPass,halo)
    full(finishPass,null)
    frame++
  }
  return {city,renderer,add,U,draw,mountVotives,setLight,resize,shadows,switchRoom,ceremonial,setSun,get scale(){return scale}}
}

