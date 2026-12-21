// Painted face points along the stand's local +Z. The order also indexes
// the four quadrants of the tempera texture used in furnish.js.
export const shrines=[
  [-4.4,21.3,.38,'Mother of God'],
  [4.4,21.3,-.38,'Christ'],
  [-7.6,-9.7,.51,'Saint Nicholas'],
  [7.6,-9.7,-.51,'Archangel Gabriel']
]

export function facingIcon(p,service){
  if(!service||p.y>.4)return -1
  for(let i=0;i<shrines.length;i++){
    const [x,z,a]=shrines[i],dx=p.x-x,dz=p.z-z
    const d2=dx*dx+dz*dz
    if(d2>2.48**2)continue
    const d=Math.sqrt(d2)
    if(dx*Math.sin(a)+dz*Math.cos(a)<Math.max(.36,.54*d))continue
    const line=dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw)
    // Take the center of the painted board as the gaze target.
    if(line*Math.cos(p.pitch)-.265*Math.sin(p.pitch)>.86*Math.hypot(d,.265))return i
  }
  return -1
}

export const cues=[
  [0,'Sign of the cross'],
  [1.9,'Forehead'],
  [3.4,'Chest'],
  [4.9,'Right shoulder'],
  [6.4,'Left shoulder'],
  [8,'Bow'],
  [10.6,'The Jesus Prayer']
]
export function devotionalPose(age,reduced){
  const phase=cues.findLastIndex(([start])=>age>=start)
  const bow=phase===5&&!reduced?Math.sin(Math.PI*(age-8)/2.6)**2:0
  return {phase,bow}
}

