import * as T from 'three'
import {materials,lightProbe} from '../materials.js'
import {createKnight} from '../knights.js'
import {createFinish} from '../finish.js'
import {buildCourt} from './court.js'
import {buildCrypt} from './crypt.js'
import {buildWatch} from './watch.js'
import {Trail,centre,tangent} from './trail.js'

export const lands=[
  {name:'The Sun Court',id:'court',build:buildCourt,action:'Wake the fountain',goal:'Find the silent fountain',result:'The waters return',style:{scattering:.009,bloom:.155,vignette:.21,contrast:.15}},
  {name:'The Drowned Crypt',id:'crypt',build:buildCrypt,action:'Awaken the relic',goal:'Reach the reliquary',result:'The relic awakens',style:{scattering:.037,bloom:.18,contrast:.14}},
  {name:'Winterwatch',id:'watch',build:buildWatch,action:'Light the beacon',goal:'Cross the pass to the beacon',result:'The beacon burns',style:{scattering:.004,bloom:.145,vignette:.2,contrast:.155}}
]
const {sin,cos,atan2,exp}=Math
const {lerp,clamp,smoothstep:smooth}=T.MathUtils
const ease=(x,target,k,dt)=>lerp(x,target,1-exp(-k*dt))

export async function openWorld(canvas,reduced=false){
  const renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance'})
  renderer.info.autoReset=false
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  const camera=new T.PerspectiveCamera(57,1,.055,500)
  const mats=await materials(),probe=lightProbe(renderer)
  const hero=createKnight(),cantor=createKnight(true)
  const cache=[]
  let index,region,route,fx,time,ignited,arrival,yaw,pitch
  let width=1,height=1,msaa=true

  function enter(chapter){
    index=chapter
    fx?.dispose()
    if(!cache[index]){
      const scene=new T.Scene()
      scene.environment=probe
      scene.environmentIntensity=.175
      const local=Object.fromEntries(Object.entries(mats).map(([k,m])=>[k,m.clone()]))
      cache[index]={scene,...lands[index].build(scene,local,renderer)}
    }
    region=cache[index]
    region.scene.add(hero.root,cantor.root)
    route=new Trail(index)
    time=0
    ignited=arrival=Infinity
    yaw=.04
    pitch=basePitch(0)
    fx=createFinish(renderer,region.scene,camera,region.sun,lands[index].style)
    renderer.toneMappingExposure=.94
    resize(width,height,msaa)
  }

  function resize(w,h,aa=true){
    width=w;height=h;msaa=aa
    camera.aspect=w/h
    camera.fov=57+clamp(1.15-camera.aspect,0,.7)*12
    camera.updateProjectionMatrix()
    renderer.setSize(w,h,false)
    fx?.resize(w,h,aa)
  }
  function pose(model,a,dt,bow){
    model.root.position.set(a.x,0,a.z)
    model.root.rotation.set(0,a.yaw,0,'YXZ')
    model.update(dt,time,a.distance,a.speed,a.turnRate,bow)
  }

  function basePitch(s){
    return index===1?.012+.09*sin(s*.135):index===0?.018+.05*sin(s*.122):-.014+.035*sin(s*.18)
  }
  function step(dt,walk=0,strafe=0,guided=false,lookX=0,lookY=0){
    time+=dt
    route.update(dt,walk,strafe,guided)
    if(route.remaining<.002)arrival=Math.min(time,arrival)
    else arrival=Infinity
    let chime=0
    if(guided&&time-arrival>.46&&light())chime=index+1
    const since=time-ignited
    const p=route.player,s=route.progress
    const focus=1-smooth(route.remaining,0,5.85)
    const portrait=1-smooth(camera.aspect,.54,1.35)
    const travel=smooth(p.speed,0,1.3)
    const bob=reduced?0:travel*.014*cos(p.distance*9.56)
    const sway=guided&&!reduced?sin(s*.29)*[.155,-.172,.23][index]*(1-.64*portrait):0
    const aim=tangent(index,s+1.1)+.035+sway
    yaw=ease(yaw,lerp(aim,0,focus)+lookX,7,dt)
    const rise=index===2?.122:index===1?.084:.045
    pitch=ease(pitch,lerp(basePitch(s),-.018+rise*smooth(since,.72,4.4),focus)+lookY,8,dt)
    const arm=(2.69+.24*portrait+.17*smooth(p.speed,1.4,2.7))*cos(.67*lookY)
    const shoulder=.76-.38*portrait
    const z=p.z+arm*cos(yaw)-shoulder*sin(yaw)
    const x=p.x+arm*sin(yaw)+shoulder*cos(yaw)
    const off=centre(index,-z)
    const frame=focus*(1-smooth(Math.abs(lookX),0,.52))
    const finalX=-1.5+.23*p.x,finalZ=p.z+3.31+.72*portrait
    const target=region.target
    const hit=atan2(finalX-target.x,finalZ-target.z)
    const high=guided&&!reduced?.17*(1-cos(s*.39)):0
    camera.position.set(lerp(clamp(x,off-1.92,off+1.92),finalX,frame),
      1.61+bob+high-.93*sin(lookY)+.29*focus+.29*smooth(since,1,4.3),
      lerp(z,finalZ,frame))
    camera.rotation.set(pitch,yaw+frame*hit,0,'YXZ')
    camera.updateMatrixWorld()
    const bow=smooth(since,0,.54)*(1-smooth(since,1.39,2.31))
    pose(hero,p,dt,bow)
    pose(cantor,route.guide,dt,bow*.48)
    renderer.info.reset()
    region.update(time,dt,p,camera,route.lit)
    return chime
  }
  function light(){
    if(!route.light())return false
    ignited=time
    return true
  }
  return {
    enter,resize,step,light,renderer,camera,
    draw(){fx.draw()},
    get route(){return route}, get index(){return index},
    get time(){return time},get since(){return time-ignited}
  }
}
