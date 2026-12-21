import {configureWalk,cityOpen} from './access.js'
import * as T from 'three'
import {Model} from './model'
import {basilica} from './basilica'
import {dress} from './furnish'
import {justinian} from './justinian'
import {mosque} from './mosque'
import {lateAmbo,plaques,settle} from './chronology'
import {renderHall} from './light'
import {gather} from './people'
import {atmosphere,electricHalos} from './air'

export async function create(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(73,innerWidth/innerHeight,.095,645)
  const m=new Model()
  basilica(m)
  const light=await renderHall(m,scene,camera,document.querySelector('#world'))
  light.resize()
  const furniture=new Model(),old=new Model(),today=new Model(),congregation=new Model()
  dress(furniture);lateAmbo(furniture)
  justinian(old)
  mosque(today);plaques(today)
  const populate=gather(congregation)
  const ceremonial=light.ceremonial
  const oldest=new T.Group(),modern=new T.Group()
  scene.add(oldest,modern)
  light.add(old,oldest);light.add(today,modern);light.add(furniture,ceremonial)
  const electric=electricHalos(modern,today,light.U)
  const animate=populate(scene,light)
  animate(0,-1,0)
  function particles(model,people){
    const group=new T.Group()
    scene.add(group)
    const flames=[...m.flames,...model.flames,...(people?.flames||[])]
    const air=atmosphere(group,{flames,wicks:model.wicks},light.U,people?.flames.length||0)
    return {group,air}
  }
  const late=particles(furniture,congregation),early=particles(old)
  light.mountVotives(late.group)
  early.air.people(false)
  function room(...items){
    const layers=[m,...items]
    return {bounds:layers.flatMap(l=>l.bounds),contacts:layers.flatMap(l=>l.contacts),
      lights:items.length?layers.flatMap(l=>l===m&&items[0]===today?[]:l.lights):[]}
  }
  const rooms=[room(),room(furniture),room(furniture,congregation),room(),room(old),room(today)]
  let current=-1,live=late
  function setMode(service,people,player,year=1453,rich=true){
    const mode=year===537?(rich?4:3):year===2026?5:service?(people?2:1):0
    if(mode===current)return 0
    current=mode
    ceremonial.visible=late.group.visible=mode===1||mode===2
    oldest.visible=early.group.visible=mode===4
    modern.visible=mode===5
    animate.visible(mode===2);late.air.people(mode===2)
    live=year===537?early:late
    const active=rooms[mode]
    m.bounds=active.bounds
    // Only the walkable city needs its streets, shadows and collision grid.
    // The local, unoccupied studio camera can also render other dates.
    const street=cityOpen(year)||(import.meta.env.DEV&&!player)
    configureWalk(m.bounds,year,street?light.city.select(year):null)
    light.city.shut(!street)
    light.city.people(mode===2&&cityOpen(year))
    m.wicks=mode===4?old.wicks:ceremonial.visible?furniture.wicks:[]
    const moved=player?settle(player,m.bounds):0
    light.switchRoom(active,mode!==0&&mode!==3,mode===5?electric:live.group,year)
    return moved
  }
  setMode(true,true)
  let lastShadow=0
  function update(t,report,phrase){
    if(current===2){
      animate(t,report,phrase)
      late.air.emit(t,light.censer)
      if(t-lastShadow>.115&&light.scale>=.95){
        light.shadows(false);lastShadow=t
      }
    }
  }
  return {m,camera,light,ignite:i=>live.air.ignite(i),scene,animate:update,setMode}
}

