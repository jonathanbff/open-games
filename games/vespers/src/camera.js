const clamp=(x,min,max)=>Math.max(min,Math.min(max,x))

// Project the camera off each interior corner continuously. Snapping to the
// closest aisle switches sides abruptly when both walls are equally close.
export function confine(x,z) {
  x=clamp(x,-1.7,25.7)
  z=clamp(z,-44.5,5.2)
  const dir=z>-27?1:-1
  const dx=dir>0?x-1.7:22.3-x
  const dz=dir*(z+27)-1.76
  if(dx>0&&dz>0){
    x-=dir*clamp(2*dz-dx,0,dx)
    z-=dir*clamp(2*dx-dz,0,dz)
  }
  return [x,z]
}
