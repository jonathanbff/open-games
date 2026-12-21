import assert from 'node:assert/strict'
import {Model} from '../src/model.js'
import {basilica} from '../src/basilica.js'
import {cityPlaces,district,cityIndex,outdoor} from '../src/district.js'
import {clearAt,settle,years} from '../src/chronology.js'
import {move,spawn} from '../src/walk.js'
import {place} from '../src/places.js'
import {entries} from '../src/history.js'
const base=new Model()
basilica(base)
const rooms=years.map(year=>{
  const b=base.bounds.slice()
  b.city=cityIndex(district(year))
  for(const stop of [...cityPlaces,...entries.filter(e=>Array.isArray(e.place)&&year===e.era).map(e=>e.place)]){
    const p=spawn()
    place({p,stop(){}},stop)
    assert(outdoor(p)&&clearAt(p,b),year+' '+stop[0])
  }
  let p={...spawn(),z:120}
  for(const [x,z] of [[0,44.71],[0,39.27],[0,26],[0,44.5],[0,96],[-51,96],[-51,-57],[67.5,-57],[67.5,67.65],[0,67.65],[0,120]]){
    move(p,x-p.x,z-p.z,b)
    assert(Math.hypot(p.x-x,p.z-z)<.001,year+' wanted '+[x,z]+' reached '+[p.x,p.z])
    assert(clearAt(p,b))
  }
  // Closed portions of the west facade block travel in both directions.
  for(const [z,dir] of [[55,-1],[39,1]]){
    p={...spawn(),x:6,z}
    move(p,0,dir*18,b)
    assert.equal(outdoor(p),dir===-1)
  }
  return b
})
let stays=0,adjusted=0
for(const a of rooms)for(const b of rooms)if(a!==b){
 for(let x=-163;x<=205;x+=8.13)for(let z=-127;z<215;z+=7.91){
   let original={...spawn(),x,z,yaw:-1.684,pitch:.129}
   if(!outdoor(original)||!clearAt(original,a))continue
   let actor={p:{...original}}
   if(settle(actor,b))adjusted++
   else {stays++;assert.deepEqual(actor.p,original)}
   assert(clearAt(actor.p,b))
   assert.equal(actor.p.yaw,original.yaw)
   settle(actor,a)
   assert.deepEqual(actor.p,original)
 }
}
console.log('All exterior stops, entrance, exit, circuit and blocked facade checks passed.',stays,'exact matches and',adjusted,'obstacle round trips.')

