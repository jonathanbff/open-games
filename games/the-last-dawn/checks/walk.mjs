import assert from 'node:assert/strict'
import {basilica,rampX,rampZ,rampR,arc} from '../src/basilica.js'
import {Model} from '../src/model.js'
import {dress} from '../src/furnish.js'
import {gather} from '../src/people.js'
import {move,spawn} from '../src/walk.js'
import {justinian} from '../src/justinian.js'
import {mosque} from '../src/mosque.js'
import {plaques,lateAmbo,clearAt,settle} from '../src/chronology.js'
const m=new Model(),first=new Model(),late=new Model(),today=new Model()
basilica(m);dress(late);lateAmbo(late);gather(late);justinian(first);mosque(today);plaques(today)
const bare=m.bounds
const rooms=[first,late,today].map(room=>bare.concat(room.bounds))
assert.equal(first.wicks.length,14);assert.equal(late.wicks.length,30);assert.equal(today.wicks.length,0)
m.bounds=rooms[1]
import {places,place,matches,special} from '../src/places.js'
for(const [i,[name,x,y,z]] of [...places,...Object.values(special)].entries()){ 
 const target=spawn()
 place({p:target,stop(){}},i<places.length?i:Object.values(special)[i-places.length])
 assert.deepEqual([target.x,target.y,target.z],[x,y,z])
 for(const walls of rooms)assert(clearAt(target,walls),name)
 for(const b of m.bounds){
   if(b.y>y+1.72||b.y+b.height<=y)continue
   const u=(x-b.x)*b.c-(z-b.z)*b.s,w=(x-b.x)*b.s+(z-b.z)*b.c
   assert.ok(Math.hypot(Math.max(0,Math.abs(u)-b.w),Math.max(0,Math.abs(w)-b.d))>.295,name+' intersects '+JSON.stringify(b))
 }
}
assert(matches('Deësis','/go deesis'))
assert(matches('Imperial donors','go to donors'))
console.log('All',places.length+Object.keys(special).length,'viewpoints clear in all three eras.')
// Check the full transform after each change, including points immersed in furniture.
for(const home of rooms)for(const away of rooms){
 const eye={p:spawn()}
 let unchanged=0
 for(let x=-31;x<=31;x+=1.41)for(let z=-33;z<=42;z+=1.71){
   const origin={x,z,y:0,yaw:-.48,pitch:.753,angle:null}
   if(!clearAt(origin,home))continue
   eye.p={...origin};eye.anchor=null
   const d=settle(eye,away)
   assert(clearAt(eye.p,away))
   if(!d){unchanged++;assert.deepEqual(eye.p,origin)}
   settle(eye,home);assert.deepEqual(eye.p,origin)
 }
 assert(unchanged>1000)
}
console.log('Round trips, clear floor and return from occupied points checked.')
for(const room of rooms){
m.bounds=room
let p=spawn()
function go(x,z){
 const dx=x-p.x,dz=z-p.z,n=Math.ceil(Math.hypot(dx,dz)*25)
 for(let i=0;i<n;i++)move(p,dx/n,dz/n,m.bounds)
 assert.ok(Math.hypot(x-p.x,z-p.z)<.16,JSON.stringify({x,z,p}))
}
go(0,2);go(2.28,2);go(2.28,-11);go(0,-11);go(0,-21.6)
if(room===rooms[1]){move(p,0,-2,m.bounds);assert(p.z>-22.4)}
go(0,-11);go(2.28,-11);go(2.28,0);go(0,0);go(-4,0);go(-4,-1.5);go(-21,-1.5);go(-21,3);go(-30,3);go(-30,32);go(-29.36,36.4)
p=spawn()
function spiral(up){
 for(let i=0;i<=900;i++){
   const a=arc*(up?i:900-i)/900
   go(rampX-rampR*Math.sin(a),rampZ+rampR*Math.cos(a))
   if(i%10===0)for(const walls of rooms){
     const saved={...p};assert.equal(settle({p},walls),0);assert.deepEqual(p,saved)
   }
 }
}
go(rampX,39.35);spiral(true);go(rampX+rampR,39.12)
assert.equal(p.y,12)
go(28.5,39.12);go(28.5,5);go(20,5);go(20,9.3)
go(20,5);go(28.5,5);go(28.5,39.12);go(rampX+rampR,39.12)
spiral(false);go(-29,39.25);assert.equal(p.y,0)
}
console.log('All eras. Nave, north aisle, both ramp directions, gallery crossing and Deësis approach verified.')

import {readFileSync} from 'node:fs'
import {entries,eras,sources} from '../src/history.js'
import {morning,sunKeys,solarWeights} from '../src/sun.js'
const research=readFileSync('notes/research.md','utf8')+readFileSync('notes/city.md','utf8')+readFileSync('notes/peninsula.md','utf8')
const references=new Set()
assert.equal(eras.length,8)
assert.equal(new Set(entries.map(x=>x.id)).size,32)
for(const entry of [...eras,...entries]){
 assert(entry.sources.length)
 for(const key of entry.sources){
   assert(sources[key]?.url&&research.includes(sources[key].url),key)
   references.add(key)
 }
}
for(const e of entries){assert(Array.isArray(e.place)||places[e.place],e.title);assert([537,1453,2026].includes(e.era))}
console.log(entries.length,'notes,',eras.length,'exterior stages and',references.size,'cited references checked.')
for(let t=5;t<=285;t++){
 const sun=morning(t),weights=solarWeights(t)
 assert(Math.abs(sun.length()-1)<1e-6&&sun.y>morning(t-1).y)
 assert(weights.every(x=>x>=0&&x<=1))
 assert(Math.abs(weights.reduce((total,w,i)=>total+w*sunKeys[i],0)-t)<1e-6)
}
for(const file of ['transport.bin','transport-537.bin','transport-2026.bin']){
const volume=readFileSync('public/'+file)
const samples=84*60*92
assert.equal(volume.length,samples*8)
for(let i=0;i<8;i++){
 let total=0
 for(let j=0;j<samples;j++)total+=volume[(i>>2)*4*samples+j*4+i%4]
 assert(total>0)
}
}
console.log('All eras. Six sun positions, interpolated directions, sky and lamp probes verified.')

import {shrines, facingIcon, devotionalPose, cues} from '../src/devotion.js'
const pilgrim=spawn()
place({p:pilgrim,stop(){}},special.icons)
assert.equal(facingIcon(pilgrim,true),0)
assert.equal(facingIcon(pilgrim,false),-1)
assert.equal(shrines.length,4)
for(const [i,[x,z,a,name]] of shrines.entries()){
 const approach={x:x+1.38*Math.sin(a),y:0,z:z+1.38*Math.cos(a),pitch:-.18,yaw:a}
 assert(clearAt(approach,rooms[1]),name+' has no clear approach')
 assert.equal(facingIcon(approach,true),i,name)
 assert.equal(facingIcon({...approach,pitch:1.3},true),-1)
 assert.equal(facingIcon({...approach,y:12},true),-1)
 assert.equal(facingIcon({...approach,yaw:a+Math.PI},true),-1)
 assert.equal(facingIcon({...approach,x:2*x-approach.x,z:2*z-approach.z,yaw:a+Math.PI},true),-1)
}
assert.deepEqual(cues.slice(1,5).map(a=>a[1]),['Forehead','Chest','Right shoulder','Left shoulder'])
assert(devotionalPose(9.3,false).bow>.999)
assert.equal(devotionalPose(9.3,true).bow,0)
assert.equal(devotionalPose(12,false).bow,0)
assert(today.flames.length>320)
console.log('Four clear icon approaches, ritual order, reduced motion and electric lamps checked.')

import {wristKey} from '../src/handMotion.js'
import {devotion} from '../src/devotion.js'
const handBytes=readFileSync('public/gesture.bin')
const vertices=handBytes.readUInt32LE(0),elementCount=handBytes.readUInt32LE(4)
assert(vertices>4000&&elementCount>27000)
assert.equal(handBytes.length,8+vertices*25*4+2*elementCount)
assert(readFileSync('public/invocation.mp3').length>80000)
let lastHand=wristKey(0)
for(let i=1;i<=830;i++){
 const frame=wristKey(i*.01)
 assert(frame.every(Number.isFinite))
 assert(Math.hypot(...frame.slice(1,4).map((v,n)=>v-lastHand[n+1]))<6)
 assert(frame[7]>=0&&frame[7]<=1)
 lastHand=frame
}
const [brow,heart,right,left]=[1.83,3.3,4.78,6.54].map(wristKey)
assert(brow[2]>140&&heart[2]<-110&&right[1]>190&&left[1]<-190)
for(const key of [brow,heart,right,left])assert.equal(key[7],1)
const fakePanel={querySelector:()=>({}),classList:{add(){},remove(){},toggle(){},contains(){}},dataset:{},setAttribute(){}}
const fakeSound={begun:0,ended:0,beginPrayer(delay){this.begun++;this.delay=delay},endPrayer(){this.ended++}}
let reduced=false
globalThis.matchMedia=()=>({get matches(){return reduced}})
const test=devotion(fakePanel,fakeSound)
test.start(0,pilgrim,0,false,true)
test.start(0,pilgrim,0,false,true)
assert.equal(fakeSound.begun,1)
fakeSound.prayerTime=4.78
test.update(0,pilgrim,2,{})
assert.equal(test.handTime,4.78)
assert.equal(fakePanel.dataset.step,3)
reduced=true
test.update(0,pilgrim,3,{})
assert.equal(test.handTime,null)
test.update(-1,pilgrim,4,{})
assert(!test.active&&!fakeSound.praying&&fakeSound.ended===1)
import {PRAYER,SEATED,FLAME,taperPose,tray,source,socket} from '../src/offering.js'
import {PerspectiveCamera,Vector3} from 'three'
assert(readFileSync('public/grip.bin').length>300000)
const handCamera=new PerspectiveCamera(73,.46,.03,100)
const sample=t=>{fakeSound.prayerTime=t;test.update(0,pilgrim,t,handCamera)}
reduced=false
test.start(0,pilgrim,0,false)
assert.equal(fakeSound.delay,PRAYER)
sample(2.42)
assert(taperPose(2.42).foot.distanceTo(new Vector3(...tray))<1e-7)
for(let t=2.42;t<SEATED;t+=.02){
  const a=taperPose(t)
  assert(Math.abs(a.grip.distanceTo(a.foot)-.119)<.00001)
  assert(a.curl>.9999)
  assert(taperPose(t+.01).wick.distanceTo(a.wick)<.016)
}
assert.equal(taperPose(FLAME).power,0)
for(let t=FLAME;t<FLAME+.4;t+=.02)assert(taperPose(t).wick.distanceTo(new Vector3(...source))<.006)
sample(5)
assert(!test.hasCandle(0))
test.leave()
assert(!test.hasCandle(0)&&test.offering.index===-1)
test.start(0,pilgrim,0,false)
sample(SEATED)
assert(test.hasCandle(0)&&!test.hasCandle(1))
assert(taperPose(SEATED).foot.distanceTo(new Vector3(...socket))<1e-7)
assert.equal(test.handTime,undefined)
sample(PRAYER+1.54)
assert.equal(test.offering.index,-1)
assert(Math.abs(test.handTime-1.54)<.0001)
test.leave()
test.start(0,pilgrim,0,false)
assert.equal(fakeSound.delay,0)
test.leave()
reduced=true
test.start(1,pilgrim,0,false)
assert.equal(fakeSound.delay,0)
assert(test.hasCandle(1))
test.leave()
delete globalThis.matchMedia
console.log('Beeswax grip, flame transfer, placement, cancellation and prayer handover checked.')
console.log('Prayer mesh, movement continuity, right-to-left reach, voice clock, reduced motion and exit verified.')
