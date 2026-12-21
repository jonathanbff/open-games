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
 const shadows=groundShadows(scene)
 const pool={},active=new Map()
 function acquire(kind){
  if(pool[kind]?.length)return pool[kind].pop()
  const model=makeFighter(kind)
  scene.add(model.root)
  return model
 }
 const place=new T.Vector3()
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const {focus,move:moveCamera,reset}=createCameraRig(camera,reduced)
 let t=0
 function effect(kind,a,size){
  switch(kind){
   case 'relic':fire.burst('heal',a.x,.76,a.z,.86);break
   case 'ignite':fire.burst('ignite',a.x,1.56,a.z,1.55);break
   case 'gate':fire.burst('spark',0,1.2,a.z,1.4);break
   case 'parry':case 'block':case 'hit':case 'hurt': {
    const amount=kind==='parry'?1.5:kind==='block'?.64:kind==='hurt'?.89:1
    const x=a.x-sin(a.yaw)*.35,z=a.z-cos(a.yaw)*.35
    fire.burst(kind==='hurt'||kind==='hit'?'hit':'spark',x,a.kind==='king'?1.48:1.12,z,amount)
    break
   }
   case 'death':case 'heal':case 'summon':case 'victory':
    fire.burst(kind==='summon'||kind==='victory'?'ignite':kind,a.x,.93,a.z,a.kind==='king'?1.84:1)
    break
   case 'nova':fire.burst('nova',a.x,.1,a.z,size);break
  }
 }
 function resize(w,h,aa){
  camera.aspect=w/h
  camera.updateProjectionMatrix()
  renderer.setSize(w,h,false)
  fx.resize(w,h,aa)
 }
 const contacts=[]
 function draw(game,dt,mode='play',director=null,render=true){
  contacts.length=0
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
   if(m.contact&&a.hp>0)contacts.push({actor:a,side:m.contact,impact:m.impact})
   m.root.visible=a!==p||focus.arm>.8
  }
  keep.update(t,dt,p,camera,game.zone)
  ornaments(game,t,dt)
  fire.update(t,dt,p,camera,game.zone)
  if(render){shadows(active);fx.draw()}
 }
 function project(a,y){
  place.set(a.x,y,a.z).project(camera)
  if(place.z>1||place.z< -1)return null
  return [(place.x+1)*.5,(1-place.y)*.5]
 }
 return {renderer,camera,focus,keep,contacts,resize,draw,effect,project,reset}
}
