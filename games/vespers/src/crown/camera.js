import { arc, bearing, clamp, distance } from './simulation.js'

const {sin,cos,abs,min,max,exp,hypot,sqrt,atan2,sign,PI}=Math
const ease=(a,b,rate,dt)=>a+(b-a)*(1-exp(-rate*dt))
function smooth(x,lo,hi){
  const t=clamp((x-lo)/(hi-lo),0,1)
  return t*t*(3-2*t)
}

// Exact horizontal sweep from the knight to the eye. Distances are fractions
// of the boom. The inner sweep protects the near plane at walls and columns,
// while a wider sweep gives the arm room to shorten before reaching a corner.
export function boomLimit(p,dx,dz,obstacles,padding,eyeHeight=0) {
  let far=1
  if(dx>0)far=min(far,(13-padding-p.x)/dx)
  if(dx<0)far=min(far,(-13+padding-p.x)/dx)
  if(dz>0)far=min(far,(12-padding-p.z)/dz)
  if(dz<0)far=min(far,(-76+padding-p.z)/dz)
  const len2=dx*dx+dz*dz
  if(len2<1e-8)return 1
  for(const b of obstacles) {
    const x=b.x-p.x,z=b.z-p.z
    if(abs(x)>abs(dx)+padding+(b.r??b.w*.5)||abs(z)>abs(dz)+padding+(b.r??b.d*.5))continue
    let near
    if(b.r!==undefined) {
      const dot=x*dx+z*dz
      if(dot<=0)continue
      const r=b.r+padding
      const discriminant=dot*dot-len2*(x*x+z*z-r*r)
      if(discriminant<0)continue
      near=(dot-sqrt(discriminant))/len2
    } else {
      const w=b.w*.5+padding,d=b.d*.5+padding
      if((abs(dx)<1e-8&&abs(x)>w)||(abs(dz)<1e-8&&abs(z)>d))continue
      const a=abs(dx)<1e-8?-Infinity:(x-sign(dx)*w)/dx
      const c=abs(dz)<1e-8?-Infinity:(z-sign(dz)*d)/dz
      const u=abs(dx)<1e-8?Infinity:(x+sign(dx)*w)/dx
      const v=abs(dz)<1e-8?Infinity:(z+sign(dz)*d)/dz
      near=max(a,c)
      if(min(u,v)<near)continue
    }
    if(near<0||near>=far)continue
    const low=b.type==='relic'?1.36:b.type==='altar'?1.83:b.type==='crown'?1.97:Infinity
    if(min(eyeHeight,1.42+(eyeHeight-1.42)*near)>low)continue
    far=near
  }
  return clamp(far,0,1)
}

const initial=()=>({yaw:0,pitch:.14,arm:4.08,aim:0,shoulder:.58,fov:55})

