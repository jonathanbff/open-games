import * as T from 'three'
import {materials,lightProbe} from '../materials.js'
import {createFinish} from '../finish.js'
import {buildKeep} from './keep.js'
import {buildFire} from './fire.js'
import {makeFighter} from './actors.js'
import {groundShadows} from './grounding.js'
import {regalia} from './regalia.js'
import {distance} from './simulation.js'
import {createCameraRig} from './camera.js'
const {sin,cos}=Math
const smooth=T.MathUtils.smoothstep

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
  if(kind==='hero'){
   model.helmetParts=[]
   model.root.traverse(node=>{
    if(node.isMesh&&(['Great helm','Gorget clasps','Harness','Pauldron'].includes(node.parent.name)||
       node.name==='Wind-torn mantle'))model.helmetParts.push(node)
   })
  }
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
   case 'guard':case 'counter':case 'parry':case 'block': {
    // A parry event identifies the attacker. A block identifies the bearer.
    // Use the last drawn pose before recoil begins, including an offhand cut.
    let shield,weapon
    for(const [actor,model] of active){
     if(kind==='guard'){
      if(actor.kind==='hero')weapon=model
      else if((actor.actor||actor)===a)shield=model.buckler
     }else if(actor.kind==='hero')shield=model.buckler
     else if((actor.actor||actor)===a||kind==='block'&&actor.action==='attack'&&
       actor.blocked&&actor.phase>=.60&&actor.phase<.69)weapon=model
    }
    if(!shield||!weapon)break
    const contact=new T.Vector3(0,0,-.15)
    if(weapon){
     const edge=new T.Line3(),point=new T.Vector3(),boss=contact.clone()
     let closest=Infinity
     for(const tip of weapon.root.getObjectsByProperty('name','Blade tip')){
      shield.worldToLocal(tip.parent.getWorldPosition(edge.start))
      shield.worldToLocal(tip.getWorldPosition(edge.end))
      edge.closestPointToPoint(boss,true,point)
      const d=point.distanceToSquared(boss)
      if(d<closest){contact.copy(point);closest=d}
     }
     if(closest>.32**2)break
     // Keep the scrape on the convex iron face even at a low drawing rate.
     const radius=Math.hypot(contact.x,contact.y)
     contact.multiplyScalar(Math.min(1,.267/Math.max(.001,radius)))
     const r=Math.min(1,radius/.276)
     contact.z=-.082+.05*r*r-.079*Math.max(0,1-8*r*r)
    }
    shield.localToWorld(contact)
    fire.burst('spark',contact.x,contact.y,contact.z,kind==='parry'?1:.54)
    break
   }
   case 'death':
    if(a.kind==='king')fire.burst('death',a.x,1.24,a.z,1.12)
    break
   case 'heal':case 'summon':case 'victory':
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
  let measure=Infinity
  for(const a of visible)if(a!==p&&a.action==='attack')
   measure=Math.min(measure,distance(a,p)/(a.kind==='king'?1.21:1))
  const guarding=p.action==='block'||p.action==='parry'||p.action==='attack'&&p.counter&&p.pending
  const opponent=game.lock||game.nearest(2.65)
  const bracing=opponent?.kind==='guard'&&p.action==='attack'&&
    (opponent.action==='block'||opponent.action==='idle')&&opponent.guardLine===p.line&&
    !p.feint&&!p.counter&&!p.riposte
  for(const a of visible){
   let m=active.get(a)
   if(!m){m=acquire(a.kind);active.set(a,m);m.root.visible=true}
   const sink=a.hp===0?smooth(a.elapsed,6,9)*1.91:0
   m.root.position.set(a.x,-sink,a.z)
   m.root.rotation.y=a.yaw
   // The bearer is first in the set so opponents can use the live shield.
   if(a===p){
    const target=bracing&&active.get(opponent)?.buckler
    m.update(dt,t,a,target||null,target?distance(a,opponent):measure,!!target)
    const inside=focus.visor&&mode==='play'&&!director&&p.hp>0
    if(m.inside!==inside){
     m.inside=inside
     for(const piece of m.helmetParts)piece.visible=!inside
    }
   }else m.update(dt,t,a,active.get(p).buckler,distance(a,p),guarding)
   if(m.contact&&a.hp>0)contacts.push({actor:a,side:m.contact,impact:m.impact})
   m.root.visible=a!==p||m.inside||focus.arm>.8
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
