import assert from 'node:assert/strict'
import {basilica,rampX,rampZ,rampR,arc} from '../src/basilica.js'
import {Model} from '../src/model.js'
import {dress} from '../src/furnish.js'
import {gather} from '../src/people.js'
import {move,spawn} from '../src/walk.js'
const m=new Model();basilica(m);dress(m);gather(m)
import {places,place,matches} from '../src/places.js'
for(const [i,[name,x,y,z]] of places.entries()){
 const target=spawn()
 place({p:target,stop(){}},i)
 assert.deepEqual([target.x,target.y,target.z],[x,y,z])
 for(const b of m.bounds){
   if(b.y>y+1.72||b.y+b.height<=y)continue
   const u=(x-b.x)*b.c-(z-b.z)*b.s,w=(x-b.x)*b.s+(z-b.z)*b.c
   assert.ok(Math.hypot(Math.max(0,Math.abs(u)-b.w),Math.max(0,Math.abs(w)-b.d))>.295,name+' intersects '+JSON.stringify(b))
 }
}
assert(matches('Deësis','/go deesis'))
assert(matches('Imperial donors','go to donors'))
console.log('All nine visit points clear of architecture, lamps and worshippers.')
let p=spawn()
function go(x,z){
 const dx=x-p.x,dz=z-p.z,n=Math.ceil(Math.hypot(dx,dz)*25)
 for(let i=0;i<n;i++)move(p,dx/n,dz/n,m.bounds)
 assert.ok(Math.hypot(x-p.x,z-p.z)<.16,JSON.stringify({x,z,p}))
}
go(0,-21.6)
move(p,0,-2,m.bounds);assert(p.z>-22.4)
go(0,0);go(-21,0);go(-21,3);go(-30,3);go(-30,32);go(-29.36,36.4)
p=spawn()
function spiral(up){
 for(let i=0;i<=900;i++){
   const a=arc*(up?i:900-i)/900
   go(rampX-rampR*Math.sin(a),rampZ+rampR*Math.cos(a))
 }
}
go(rampX,39.35);spiral(true);go(rampX+rampR,39.12)
assert.equal(p.y,12)
go(28.5,39.12);go(28.5,5);go(20,5);go(20,9.3)
go(20,5);go(28.5,5);go(28.5,39.12);go(rampX+rampR,39.12)
spiral(false);go(-29,39.25);assert.equal(p.y,0)
console.log('Nave, north aisle, both ramp directions, gallery crossing and Deësis approach verified.')

