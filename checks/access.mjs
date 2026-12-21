import assert from 'node:assert/strict'
import {Model} from '../src/model.js'
import {basilica} from '../src/basilica.js'
import {cityIndex,district,cityPlaces} from '../src/district.js'
import {configureWalk,outdoor,outsideHall,restrictedTarget,cityOpen} from '../src/access.js'
import {places,place} from '../src/places.js'
import {details,framing} from '../src/details.js'
import {entries} from '../src/history.js'
import {settle,clearAt,visibleIn} from '../src/chronology.js'
import {walker,move} from '../src/walk.js'
import {readFileSync} from 'node:fs'
globalThis.matchMedia=()=>({matches:true})
const model=new Model()
basilica(model)
const grid=cityIndex(district(1453))
const eye={position:{set(x,y,z){this.x=x;this.y=y;this.z=z}},rotation:{set(){}},fov:73}
const actor=walker(model,eye,{step(){}})
const p=actor.p,room=model.bounds
function enter(year){
  configureWalk(room,year,grid)
  settle(actor,room)
  actor.step(0)
  assert.equal(cityOpen(year),!!room.city)
  assert.equal(visibleIn('solid/closed',year),!cityOpen(year))
  if(!cityOpen(year))assert(!outsideHall(p)&&!outsideHall(eye.position))
}
for(const k of entries)if(restrictedTarget(k.place))assert.equal(k.era,1453,k.id)
for(const item of details){
 const {id,lens}=item[7]
 assert(readFileSync('public/art/detail-'+id+'.jpg').length>30000)
 assert(Math.abs(framing(item,1.5)-lens)<1e-5)
 assert(framing(item,.55)>=lens)
}
for(const year of [537,2026]){
  for(const item of [...cityPlaces,...details]){
    enter(1453)
    place(actor,item);actor.step(0)
    const back={...p}
    assert(clearAt(p,room),item[0])
    assert(outdoor(p))
    if(item===details[0])assert(eye.position.y>36)
    enter(year)
    assert.equal(p.z,26)
    assert.equal(p.y,0)
    assert(!actor.follow(true))
    assert(!actor.detail)
    enter(year===537?2026:537)
    enter(1453)
    assert.deepEqual(p,back)
    if(item===details[0]){
       assert(eye.position.y>36)
       actor.keys.add('KeyW');actor.step(.13);actor.stop()
       assert(!actor.detail&&eye.position.y<2)
    }
    enter(year)
    place(actor,item)
    assert(!outsideHall(p))
    enter(1453)
    assert(!outsideHall(p))
  }
  place(actor,cityPlaces[0])
  assert(actor.follow(true));actor.step(.04)
  enter(year);assert(!actor.following)
  actor.keys.add('KeyW');actor.step(.10);actor.stop()
  enter(1453);assert(!outdoor(p))
  place(actor,0)
  move(p,0,4.72,room);assert(p.z>43.43)
  enter(year)
  for(let i=0;i<places.length;i++){
    place(actor,i)
    const anchor={...p}
    enter(1453);enter(year);assert.deepEqual(p,anchor)
  }
  place(actor,0)
  for(const x of [-1.4,-.4,0,.4,1.4]){
    p.x=x;p.z=39.27
    move(p,0,75,room)
    assert.equal(p.z,43.43)
    assert(!outdoor(p))
  }
  enter(1453)
  move(p,0,11,room)
  assert(outdoor(p))
}
console.log(`Verified closed doors, route cancellation, outdoor bookmarks, camera heights and all ${cityPlaces.length+details.length} street views in both restricted eras.`)
