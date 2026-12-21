// A single rule for the live walk. The historical maquettes and the film
// camera have their own world coordinates, independent of the visitor.
export const cityYear=1453
export const cityOpen=year=>year===cityYear
export const outdoor=p=>p.angle==null&&(p.z>44.73||p.z< -34.3||p.x>32.5||p.x< -44.39||(p.x< -32.46&&(p.z<30.24||p.z>40.86)))
// The narrow doorway joins two collision systems. Treat it as part of the
// city when closing the doors. Never mistake the spiral for a street.
export const outsideHall=p=>p.angle==null&&(outdoor(p)||p.z>43.43)
export function restrictedTarget(target){
  if(!Array.isArray(target))return false
  const [,x,y,z]=target
  return outsideHall({x,y,z})
}
export function configureWalk(bounds,year,index){
  bounds.indoors=!cityOpen(year)
  bounds.city=bounds.indoors?null:index
}
// A time jump outside returns to a clear patch of the nave. If the visitor
// comes straight back we can recover the exact street view. Looking around
// is allowed, but a walk or explicit destination clears the bookmark.
export function crossThreshold(player,bounds){
 const p=player.p
 if(bounds.indoors&&outsideHall(p)){
   player.stop?.()
   player.anchor=null
   player.streetView={...p}
   player.streetDetail=player.detail
   player.detail=null
   Object.assign(p,{x:0,y:0,z:26,pitch:.43,yaw:0,angle:null})
   return true
 }
 if(bounds.city&&player.streetView){
   const back=player.streetView
   player.streetView=null
   if(p.y===0&&Math.hypot(p.x,p.z-26)<.02){
     player.stop?.()
     player.anchor=null
     Object.assign(p,back)
     player.detail=player.streetDetail
   }
   player.streetDetail=null
 }
 return false
}
