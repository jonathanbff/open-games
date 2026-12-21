// World-space foot contacts. The root is driven by the simulation, so the
// planner measures its displacement (including collision response) instead
// of assuming a step takes the character a fixed distance.
const {abs,atan2,cos,exp,hypot,max,min,PI,sin,sqrt}=Math
const clamp=(n,a,b)=>max(a,min(n,b))
const sat=n=>clamp(n,0,1)
const mix=(x,y,t)=>x+(y-x)*t
const smooth=t=>t*t*(3-2*t)
const arc=a=>atan2(sin(a),cos(a))

function anchor(side) {
  return {side,x:0,z:0,yaw:0,progress:1,duration:0,age:0,lift:0}
}

// A sabaton has a slightly lower heel than toe. Keep the pivot still when
// rolling onto the toe for push-off, or down from a heel-first landing.
function rock(leg,f) {
  const a=f.pitch, pivot=a<0?-.228:.093, h=a<0?.0965:.1
  const dz=pivot*(1-cos(a))+h*sin(a)
  leg.pitch=a
  leg.y=max(.1*cos(a)-.032*sin(a),h*cos(a)+pivot*sin(a))+f.lift
  leg.x+=sin(leg.yaw)*dz
  leg.z+=cos(leg.yaw)*dz
}


// Start bending before either knee reaches full extension. This rounded
// bound keeps the hip from popping abruptly when support changes feet.
export function supportHeight(leg,side,lean,drive,desired) {
  const reach=leg.y+sqrt(max(.3,.899**2-(leg.x-lean-side*.116)**2-(leg.z-drive)**2))
  return min(desired,reach)-max(0,.021-abs(desired-reach))**2/.084
}
