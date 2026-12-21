import {Vector3} from 'three'
// Geometric sunrise at 41° N and an approximate early-June declination
// (29 May Julian). Positive model x points to liturgical south.
export const sunKeys=[5,58,115,170,230,285]
export function solarWeights(minutes){
  const t=Math.max(5,Math.min(285,minutes))
  const hi=sunKeys.findIndex((x,i)=>i>0&&t<=x)
  const w=(t-sunKeys[hi-1])/(sunKeys[hi]-sunKeys[hi-1])
  return sunKeys.map((_,i)=>i===hi?w:i===hi-1?1-w:0)
}
