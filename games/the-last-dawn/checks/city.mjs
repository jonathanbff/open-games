import assert from 'node:assert/strict'
import {Model} from '../src/model.js'
import {basilica} from '../src/basilica.js'
import {cityPlaces,district,cityIndex,outdoor} from '../src/district.js'
import {clearAt,settle,years} from '../src/chronology.js'
import {move,spawn,walker} from '../src/walk.js'
import {place} from '../src/places.js'
import {entries} from '../src/history.js'
import {fromPort,gate,itinerary,roadWest,roads,segment,world} from '../src/peninsula.js'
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

// Walk the same continuous path as the visitor. move subdivides even the long
// legs into 12 cm steps. Never reset the visitor at intermediate waypoints.
function walk(b,line,label){
  const [x,z]=line[0],p={...spawn(),x,z}
  assert(clearAt(p,b),label+' start')
  for(const [X,Z] of line.slice(1)){
    move(p,X-p.x,Z-p.z,b)
    assert(Math.hypot(X-p.x,Z-p.z)<.05&&clearAt(p,b),
      b.city.year+' '+label+' wanted '+[X,Z]+' reached '+[p.x,p.z])
  }
}

const pilgrimage=[[0,39.27],[0,44.71],...itinerary]
for(const b of rooms){
  walk(b,pilgrimage,'imperial door to harbour')
  walk(b,pilgrimage.slice().reverse(),'harbour to imperial door')
  // These branches all start on the tested itinerary. Follow the approaches
  // to the gate openings, rather than trying to walk through a wall tower.
  walk(b,[...roads[4].slice(0,-1),world(4543,1319.5),world(4543,1330),gate],'land walls')
  walk(b,[...roads[5].slice(0,-1),world(4543,-1731),world(4543,-1765),world(4564,-1765)],'northwest gate')
  walk(b,[roadWest,world(1977,-206),world(1880,-582),world(2240,-572),world(2240,-645)],'under aqueduct')
  walk(b,[[0,148],...roads[8]],'Golden Horn')
}

// Simulate the same keyboard-controlled walk the map starts, including turns,
// pausing, manual look and a change of century halfway down the main street.
globalThis.matchMedia=()=>({matches:false})
for(const bounds of rooms){
  const model={bounds},eye={position:{set(x,y,z){assert(Number.isFinite(x+y+z))}},rotation:{set(){}}}
  const actor=walker(model,eye,{step(){}})
  place(actor,cityPlaces[0])
  assert(actor.follow(true))
  actor.look(.32,.13)
  let last=actor.p.yaw
  actor.step(.03)
  assert.equal(actor.p.yaw,last)
  actor.keys.add('KeyW')
  actor.step(.03)
  assert(!actor.following)
  actor.stop()
  assert(actor.follow(true))
  actor.keys.add('ShiftLeft')
  let i=0
  while(actor.following && i++<13500){
    if(i===3100||i===5220){
      model.bounds=i===3100?rooms[(rooms.indexOf(bounds)+1)%3]:bounds
      assert.equal(settle(actor,model.bounds),0)
    }
    actor.step(i%2?.052:.037)
    assert(clearAt(actor.p,model.bounds))
  }
  const [x,z]=itinerary.at(-1)
  assert(Math.hypot(x-actor.p.x,z-actor.p.z)<.02,'Guided walk failed in '+bounds.city.year+' at '+[actor.p.x,actor.p.z])
}
console.log('Hands-free walking, resuming, manual steering and in-motion era switches passed.')
let switches=0
function sameSpot(p,label){
  for(const start of rooms){
    const actor={p:{...p}}
    for(const b of [...rooms.filter(b=>b!==start),start]){
      assert.equal(settle(actor,b),0,label+' moved in '+b.city.year)
      assert.deepEqual(actor.p,p)
      assert(clearAt(actor.p,b))
      switches++
    }
  }
}
for(const stop of cityPlaces){
  const p=spawn()
  place({p,stop(){}},stop)
  sameSpot(p,stop[0])
}
for(let j=1;j<itinerary.length;j++){
  const leg=segment(itinerary[j-1],itinerary[j])
  // clearAt already includes the visitor radius. Sample both shoulders as
  // well as the centre so a clear but unusably narrow passage is caught.
  for(let t=0;t<leg.len;t+=.5){
    for(const side of [-.30,0,.30]){
      const [x,z]=leg.pos(t,side)
      const p={...spawn(),x,z,yaw:leg.a,pitch:-.13}
      for(const b of rooms)assert(clearAt(p,b),b.city.year+' walking clearance at '+[x,z])
      if(!side&&t%50===0)sameSpot(p,'route '+[x,z])
    }
  }
}

// Two historical waterlines lie inland of today's reclaimed waterfront.
// Repeated era changes without walking must keep the original modern anchor.
const today=rooms.find(b=>b.city.year===2026)
const past=rooms.filter(b=>b!==today)
for(const lateral of [-3,0,7]){
  const [x,z]=fromPort(lateral,50)
  const p={...spawn(),x,z,pitch:.075,yaw:2.43}
  assert(clearAt(p,today))
  for(const trip of [past,past.slice().reverse(),...past.map(b=>[b])]){
    const actor={p:{...p}}
    for(const b of trip){
      assert(!b.city.dry(x,z))
      assert(settle(actor,b)>0)
      assert(clearAt(actor.p,b))
      assert.equal(actor.p.pitch,p.pitch)
      assert.equal(actor.p.yaw,p.yaw)
    }
    settle(actor,today)
    assert.deepEqual(actor.p,p)
  }
}
console.log('City walks, route clearance and reclaimed waterfront round trips passed.',switches,'stationary era checks.')

