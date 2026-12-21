import * as T from 'three'
import {materials,lightProbe} from '../materials.js'
import {createFinish} from '../finish.js'
import {buildKeep} from './keep.js'
import {buildFire} from './fire.js'
import {makeFighter} from './actors.js'
import {regalia} from './regalia.js'
import {arc,clamp,distance,bearing,inObstacle} from './simulation.js'
const {sin,cos,min,max,exp,atan2,PI}=Math
const smooth=T.MathUtils.smoothstep
const ease=(v,b,k,dt)=>v+(b-v)*(1-exp(-k*dt))

export async function makeStage(canvas){
 const renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance',antialias:false})
 renderer.info.autoReset=false
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,1,.054,445)
 const mats=await materials()
 scene.environment=lightProbe(renderer)
 scene.environmentIntensity=.238
 const keep=buildKeep(scene,mats,renderer)
 const ornaments=regalia(scene,mats,keep)
 const fire=buildFire(scene,renderer,keep.fires)
 const fx=createFinish(renderer,scene,camera,keep.sun,{scattering:.0093,bloom:.203,threshold:.8,contrast:.16,grain:.01,vignette:.25})
 renderer.toneMappingExposure=.94
 const pool={},active=new Map()
 function acquire(kind){
  if(pool[kind]?.length)return pool[kind].pop()
  const model=makeFighter(kind)
  scene.add(model.root)
  return model
 }
 const place=new T.Vector3()
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const focus={yaw:0,pitch:.14,arm:3.8,bob:0,strike:0,kick:0,fov:55,shoulder:0,aim:0,shake:0}
 let t=0
 function effect(kind,a,size){
  switch(kind){
   case 'zone': focus.yaw=0;break
   case 'relic':fire.burst('heal',a.x,.76,a.z,.86);break
   case 'ignite':fire.burst('ignite',a.x,1.56,a.z,1.55);focus.kick=.55;break
   case 'gate':fire.burst('spark',0,1.2,a.z,1.4);focus.kick=.42;break
   case 'parry':case 'block':case 'hit':case 'hurt': {
    const amount=kind==='parry'?1.5:kind==='block'?.64:kind==='hurt'?.89:1
    const x=a.x-sin(a.yaw)*.35,z=a.z-cos(a.yaw)*.35
    fire.burst(kind==='hurt'||kind==='hit'?'hit':'spark',x,a.kind==='king'?1.48:1.12,z,amount)
    focus.shake=max(focus.shake,amount*.62)
    focus.kick=amount*.44
    break
   }
   case 'death':case 'heal':case 'summon':case 'victory':
    fire.burst(kind==='summon'||kind==='victory'?'ignite':kind,a.x,.93,a.z,a.kind==='king'?1.84:1)
    break
   case 'nova':fire.burst('nova',a.x,.1,a.z,size);focus.shake=1;focus.kick=1.25;break
  }
 }
 function resize(w,h,aa){
  camera.aspect=w/h
  camera.updateProjectionMatrix()
  renderer.setSize(w,h,false)
  fx.resize(w,h,aa)
 }
 function moveCamera(game,dt,mode,director){
  const a=game.p,k=focus
  const menu=mode==='title',demo=!!director
  const locked=game.lock?.hp>0?game.lock:null
  const nearest=game.nearest(5.6)
  const foe=locked||demo&&nearest
  const narrow=1-smooth(camera.aspect,.54,1.35)
  let pitch=k.pitch,yaw=k.yaw
  const targeted=demo&&director.target
  if(menu){
   yaw=-.525+.103*sin(t*.185)
   pitch=-.059+.025*sin(.31*t)
  }else if(demo){
   const aim=targeted&&distance(a,targeted)>1?bearing(a,targeted):a.yaw
   const angle=foe?bearing(a,foe):aim
   yaw=k.yaw=arc(k.yaw+arc(angle+.14*sin(t*.84)-k.yaw)*(1-exp(-dt*(foe?4.5:3.1))))
   pitch=(foe?.22:.083)+.074*sin(t*.75)
  }else if(foe){
   const angle=bearing(a,foe)
   yaw=k.yaw=arc(k.yaw+arc(angle-k.yaw)*(1-exp(-dt*6.1)))
   pitch=.22+k.pitch*.42
  }
  // Let the target stay near the middle while the knight moves to the
  // near third of the frame. Locomotion still uses the true target bearing.
  const close=foe?1-smooth(distance(a,foe),1.8,6.7):0
  k.aim=ease(k.aim,close*(.65-.28*narrow),6.9,dt)
  if(!menu)yaw+=k.aim
  if(a.hp<=0)pitch+=.45*smooth(a.elapsed,0,1.52)
  const moving=smooth(a.speed,1.2,5.4)
  k.fov=ease(k.fov,(menu?46:54)+moving*5+7*narrow+(foe?3.8:0),5,dt)
  camera.fov=k.fov+k.kick*.95
  camera.updateProjectionMatrix()
  k.kick*=exp(-dt*10);k.shake*=exp(-dt*14)
  const shake=reduced?0:k.shake
  const wobble=reduced?0:.019*moving*cos(a.distance*9.47)
  const targetArm=menu?3.06+narrow:4.04+.6*narrow+.45*moving+(foe?.41:0)
  const side=menu?-.94*(1-.94*narrow):(.61-.32*narrow)+close*(.58-.24*narrow)
  k.shoulder=ease(k.shoulder,side,10,dt)
  const shoulder=menu?side:k.shoulder
  const dirX=sin(yaw),dirZ=cos(yaw),tilt=cos(pitch)
  const base=menu?1.32:1.32+.09*moving
  const baseX=a.x,baseZ=a.z
  const dx=dirX*targetArm*tilt+dirZ*shoulder,dz=dirZ*targetArm*tilt-dirX*shoulder
  let r=1
  for(let j=.34;j<targetArm;j+=.14){
   const h=j/targetArm,x=baseX+dx*h,z=baseZ+dz*h
   if(Math.abs(x)>12.72||z>11.73||z< -75.65||game.colliders.some(b=>inObstacle(x,z,.19,b))){
    r=max(.16,(j-.16)/targetArm)
    break
   }
  }
  const arm=r*targetArm
  if(menu)k.arm=arm
  else k.arm=min(arm,ease(k.arm,arm,8,dt))
  const coeff=k.arm/targetArm
  const lift=menu?0:(1-smooth(k.arm,1,3))*.63
  camera.position.set(baseX+dx*coeff+.027*shake*sin(t*137),max(.24,base+sin(pitch)*k.arm+.2+lift+wobble+shake*.024*cos(t*115)),baseZ+dz*coeff)
  const plus=menu?-.054:.033
  const look=atan2(base+sin(pitch)*k.arm+.2+lift-(base+.06),max(.4,k.arm*tilt))
  camera.rotation.set(-look+plus+shake*.007*sin(t*118),yaw+.007*shake*cos(t*163),.005*shake*sin(t*211),'YXZ')
  camera.updateMatrixWorld()
 }
 function draw(game,dt,mode='play',director=null,render=true){
  t+=dt
  renderer.info.reset()
  moveCamera(game,dt,mode,director)
  const p=game.p
  const visible=new Set([p])
  for(const a of game.stage){
   if(!a.hidden&&!a.absent&&(a.hp>0||a.elapsed<10)&&distance(a,p)<32)visible.add(a)
  }
  for(const [a,m] of active){
   if(visible.has(a))continue
   active.delete(a);m.root.visible=false
   ;(pool[a.kind]??=[]).push(m)
  }
  for(const a of visible){
   let m=active.get(a)
   if(!m){m=acquire(a.kind);active.set(a,m);m.root.visible=true}
   const sink=a.hp===0?smooth(a.elapsed,6,9)*1.91:0
   m.root.position.set(a.x,-sink,a.z)
   m.root.rotation.y=a.yaw
   m.update(dt,t,a)
   m.root.visible=a!==p||focus.arm>.8
  }
  keep.update(t,dt,p,camera,game.zone)
  ornaments(game,t,dt)
  fire.update(t,dt,p,camera,game.zone)
  if(render)fx.draw()
 }
 function project(a,y){
  place.set(a.x,y,a.z).project(camera)
  if(place.z>1||place.z< -1)return null
  return [(place.x+1)*.5,(1-place.y)*.5]
 }
 return {renderer,camera,focus,keep,resize,draw,effect,project,reset(){
  Object.assign(focus,{yaw:0,pitch:.14,arm:3.8,aim:0,shoulder:0,fov:55,shake:0,kick:0})
 }}
}
