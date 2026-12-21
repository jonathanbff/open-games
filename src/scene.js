import * as T from 'three'
import {Model} from './model'
import {basilica} from './basilica'
import {dress} from './furnish'
import {renderHall} from './light'
import {gather} from './people'
import {atmosphere} from './air'
import {places,place} from './places'
export async function create(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(73,innerWidth/innerHeight,.038,149)
  const m=new Model()
  basilica(m)
  const furniture=new Model()
  dress(furniture)
  const congregation=new Model(),populate=gather(congregation)
  // Keep the same order for flare geometry, light sources, taper indices and collisions.
  const layers=[m,furniture,congregation]
  const rooms=layers.map((_,i)=>({
    lights:layers.slice(0,i+1).flatMap(g=>g.lights),
    contacts:layers.slice(0,i+1).flatMap(g=>g.contacts),
    bounds:layers.slice(0,i+1).flatMap(g=>g.bounds)
  }))
  rooms[0].lights=[]
  m.wicks=furniture.wicks
  m.lights=rooms[2].lights;m.contacts=rooms[2].contacts;m.bounds=rooms[2].bounds
  const light=await renderHall(m,scene,camera,document.querySelector('#world'))
  light.resize()
  const ceremonial=light.ceremonial
  light.add(furniture,ceremonial)
  const animate=populate(scene,light)
  animate(0,-1,0)
  const particles=new T.Group()
  scene.add(particles)
  const withPeople=congregation.flames.length
  const air=atmosphere(particles,{flames:layers.flatMap(l=>l.flames),wicks:m.wicks},light.U,withPeople)
  // Decorations and moving figures are absent from the dated-fabric study.
  let current=-1
  function setMode(service,people,player){
    const mode=service?(people?2:1):0
    if(mode===current)return
    current=mode
    ceremonial.visible=particles.visible=service
    animate.visible(mode===2);air.people(mode===2)
    const room=rooms[mode]
    m.bounds=room.bounds
    if(player){
      const p=player.p
      // The new layer can put a table or a person exactly where the visitor stood.
      const blocked=m.bounds.some(b=>{
        if(b.y>p.y+1.72||b.y+b.height<=p.y)return false
        const x=p.x-b.x,z=p.z-b.z
        return Math.hypot(Math.max(0,Math.abs(x*b.c-z*b.s)-b.w),Math.max(0,Math.abs(x*b.s+z*b.c)-b.d))<.295
      })
      if(blocked){
        const dst=places.map(([,x,y,z],i)=>[i,Math.hypot(p.x-x,(p.y-y)*5,p.z-z)]).sort((a,b)=>a[1]-b[1])
        place(player,dst[0][0])
      }
    }
    light.switchRoom(room,service,particles)
  }
  setMode(true,true)
  let lastShadow=0
  function update(t,report,phrase){
    animate(t,report,phrase)
    if(current===2){
      air.emit(t,light.censer)
      if(t-lastShadow>.115&&light.scale>=.95){
        light.shadows(false);lastShadow=t
      }
    }
  }
  return {m,camera,light,ignite:air.ignite,scene,animate:update,setMode}
}
