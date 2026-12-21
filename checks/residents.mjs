import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {streetside,motion,streetHeight} from '../src/streetLife.js'
import {residents} from '../src/residents.js'
import {district,cityIndex,occupied,cityPlaces} from '../src/district.js'
import {itinerary,segment} from '../src/peninsula.js'
import {details} from '../src/details.js'
import {move,spawn} from '../src/walk.js'

const index=cityIndex(district(1453)),cast=streetside(index)
const trails=itinerary.slice(1).map((p,i)=>segment(itinerary[i],p))
const walkers=cast.filter(b=>b.line)
assert.equal(new Set(cast.map(b=>b.kind)).size,12)
assert(walkers.length>=100)
for(const year of [537,2026])assert.deepEqual(streetside({year}),[])
for(const [label,x,,z] of cityPlaces){
  assert(cast.some(b=>Math.hypot(b.x-x,b.z-z)<25),label)
}
// Sample independently of the placement probes. Segment.dist is squared.
for(const b of cast){
  const n=Math.ceil(b.length/.1)
  for(let i=0;i<=n;i++){
    const [x,z]=b.line?b.line.pos(i*b.length/n):[b.x,b.z]
    assert(index.dry(x,z)&&Number.isFinite(streetHeight(x,z)))
    assert(!index(x,z).some(o=>occupied({x,z},o)),b.id+' in building')
    assert(!trails.some(t=>t.dist(x,z)<.88**2),b.id+' on route')
    for(const [,X,,Z] of [...cityPlaces,...details])assert(Math.hypot(x-X,z-Z)>1.5)
    for(const a of cast){
      if(a.id>=b.id)break
      const d2=a.line?a.line.dist(x,z):(a.x-x)**2+(a.z-z)**2
      assert(d2>.9**2,b.id+' overlaps '+a.id)
    }
  }
  if(!b.line)continue
  const run=b.length/b.pace+.62,half=run+3+4*b.seed,offset=b.start*run
  const end=motion(b,run+.1-offset),home=motion(b,half+run+.1-offset)
  const [x,z]=b.line.pos(b.length)
  assert.equal(end.stride,0);assert.equal(home.stride,0)
  assert(Math.hypot(end.x-x,end.z-z)<1e-5)
  assert(Math.hypot(home.x-b.x,home.z-b.z)<1e-5)
  const a=motion(b,1),c=motion(b,1+2*half)
  assert(Math.hypot(a.x-c.x,a.z-c.z,a.stride-c.stride)<1e-5)
}

const p={...spawn(),x:0,z:112}
move(p,0,-1,{city:Object.assign(()=>[],{residents:[{x:0,z:111}]})})
assert(Math.abs(p.z-111.655)<1e-5)
let passes=0
const renderer={setRenderTarget(){},render(scene){
  passes++
  scene.updateMatrixWorld()
  const roots=scene.children.filter(o=>o.visible)
  assert(roots.length>0&&roots.length<=30)
  scene.traverseVisible(o=>assert(o.matrixWorld.elements.every(Number.isFinite)))
}}
const U={floorAltitude:{value:0},sun:{value:new Vector3(1,.6,.25).normalize()}}
const crowd=residents(renderer,U,{},'void main(){ }')
const eye=new Vector3(0,1.65,112)
crowd.enable(true)
for(const [,x,,z] of cityPlaces){
  eye.set(x,streetHeight(x,z)+1.65,z)
  crowd.update(index,eye,true,passes+1)
  assert(crowd.scene.visible&&U.hasResidents.value===1)
  const [left,right]=U.feet.value
  assert(left.distanceTo(right)>.13&&left.distanceTo(right)<.75)
  assert(U.feet.value.every(v=>v.toArray().every(Number.isFinite)))
}
assert.equal(passes,cityPlaces.length)
const b=cast[0]
eye.set(b.x+.82,1.65,b.z)
crowd.update(index,eye,true,30)
assert(index.residents.length>0)
crowd.enable(false)
const hidden=()=>assert(!crowd.scene.visible&&!index.residents.length&&!U.hasResidents.value)
hidden()
crowd.update(index,eye,true,31);hidden()
crowd.enable(true)
crowd.update(index,eye,false,32);hidden()
for(const year of [537,2026]){crowd.update({year},eye,true,33);hidden()}
console.log('Verified',cast.length,'residents and',walkers.length,'walking paths, all map stops, collision, visibility and era limits.')
