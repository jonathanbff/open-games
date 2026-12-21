import {PI,TAU,cos,sin} from './model.js'
export const years=[537,1453,2026]
export const eraName=year=>year===537?'537 · Justinian’s church':year===1453?'1453 · Constantinople':'Today · Ayasofya'
export const yearLabel=year=>year===2026?'Today':String(year)
export function visibleIn(name,year){
 const slot=name.split('/').at(-1)
 if(slot==='first')return year===537
 if(slot==='later')return year!==537
 if(slot==='middle')return year===1453
 if(slot==='today')return year===2026
 return true
}
// Preserve position, eye height, pitch and compass bearing on every change.
// When a new solid occupies the eye, find the nearest patch of clear pavement.
// The last free point is remembered for a round trip without walking.
export function clearAt(p,bounds){
 if(p.angle!=null)return true
 if(p.x>32.42||p.z>43.43||p.z< -34.22)return false
 return !bounds.some(b=>{
   if(b.y>p.y+1.72||b.y+b.height<=p.y)return false
   const x=p.x-b.x,z=p.z-b.z
   if(Math.abs(x)>b.w+b.d+.3||Math.abs(z)>b.w+b.d+.3)return false
   return Math.hypot(Math.max(0,Math.abs(x*b.c-z*b.s)-b.w),Math.max(0,Math.abs(x*b.s+z*b.c)-b.d))<.294999
 })
}
export function settle(player,bounds){
 const p=player.p,back=player.anchor
 if(back&&back.y===p.y&&Math.hypot(back.lastX-p.x,back.lastZ-p.z)<.02&&p.angle==null){
    p.x=back.x;p.z=back.z
 }
 player.anchor=null
 if(clearAt(p,bounds))return 0
 // A 4 cm search step is comfortably below the radius of a visitor.
 for(let r=.04;r<=13;r+=.04){
   const count=Math.ceil(34+r*23)
   for(let j=0;j<count;j++){
     const angle=j*TAU/count
     const x=p.x+r*sin(angle),z=p.z+r*cos(angle)
     if(x< -32.42||!clearAt({x,z,y:p.y},bounds))continue
     player.anchor={x:p.x,y:p.y,z:p.z,lastX:x,lastZ:z}
     p.x=x;p.z=z
     return r
   }
 }
 throw Error('Could not find a clear point near the visitor')
}

