import assert from 'node:assert/strict'
import * as T from 'three'
import {livingCity} from '../src/livingCity.js'
import {cityPlaces,dry} from '../src/district.js'
import {cityOpen} from '../src/access.js'
import {world,fromPort,banks} from '../src/peninsula.js'

const simulation=livingCity({})
const {group,update}=simulation
const mesh=name=>group.getObjectByName(name)
const gulls=mesh('Gulls'),birds=mesh('Rock doves')
const boat=mesh('Coastal sailboat'),wake=mesh('Bow waves')
const visitor=(x,z,y=1.65)=>new T.Vector3(x,y,z)
const instance=(m,i=0)=>{
  const mat=new T.Matrix4()
  m.getMatrixAt(i,mat)
  assert(mat.elements.every(Number.isFinite))
  return new T.Vector3().setFromMatrixPosition(mat)
}
const road=visitor(0,112)
update(road,true,0)
assert(group.visible&&gulls.visible&&birds.visible)
for(const year of [537,2026]){
  update(road,cityOpen(year),.5)
  assert(!group.visible)
}
for(const [,x,y,z] of cityPlaces){
  update(visitor(x,z,y+1.65),true,1)
  assert(group.children.filter(child=>child.visible).length<=3,'extra draw calls')
  for(const m of [birds,gulls]){
    assert(m.count<=m.instanceMatrix.count,'instance buffer overflow')
    for(let i=0;i<m.count;i++)instance(m,i)
  }
}
for(const [x,z] of [[0,102],[.42,59],[29,148],[361,221]]){
  // Observe the same group at rest, in the air, waiting for a clear patch,
  // then settling. Looking away does not strand a looping flock.
  const near=visitor(x,z+1.3),far=visitor(x,z+8)
  update(far,true,0)
  const index=Array.from({length:birds.count},(_,i)=>i)
    .find(i=>Math.abs(instance(birds,i).z-z)<1)
  assert(index!==undefined)
  const start=instance(birds,index)
  update(near,true,.1)
  for(let i=2;i<90;i++){
    update(near,true,.1*i)
    if(i>17)assert(instance(birds,index).y>3,'landed on the visitor')
  }
  for(let i=90;i<180;i++)update(far,true,.1*i)
  assert(instance(birds,index).distanceTo(start)<.01,'did not return to roost')
}
const north=(x,z)=>world(682+x,banks(682)[0]-z)
const ports=[
  [fromPort,-9,[[-4,32.84,7.36],[22,40.12,8.58],[-34,68,13.5],[74,121,14.9]]],
  [north,-13,[[-27,22,9],[-78,6,17],[19,79,23],[-98,133,24]]]
]
for(const [local,view,moored] of ports){
  const eye=visitor(...local(0,view),-24.35)
  let previous
  // Sample an entire crossing, its turn and return. A swept circle around
  // the hull includes both stems, mast stays, rudder and seated figure.
  for(let step=0;step<=2100;step++){
    update(eye,true,step*.1)
    assert(boat.visible&&wake.visible&&gulls.visible)
    const p=boat.position
    assert(Math.abs(p.y+27.1)<.08)
    assert(Math.hypot(p.x-wake.position.x,p.z-wake.position.z)<.001)
    for(let i=0;i<12;i++)assert(!dry(p.x+5*Math.cos(i*.524),p.z+5*Math.sin(i*.524),1453))
    for(const [u,v,length] of moored){
      const [x,z]=local(u,v)
      assert(Math.hypot(p.x-x,p.z-z)>length*.55+5,'crossing another hull')
    }
    if(previous)assert(p.distanceTo(previous)<.25,'jump in path')
    previous=p.clone()
  }
}
console.log('Living city passed. Four responsive flocks, two clear shipping lanes, at most three draws per city view.')
