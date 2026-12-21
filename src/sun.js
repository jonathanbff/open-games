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
export function morning(minutes){
  const rad=Math.PI/180,lat=41*rad,dec=22.7*rad,axis=33.5*rad
  const angle=-Math.acos(-Math.tan(lat)*Math.tan(dec))+minutes*Math.PI/720
  const east=-Math.cos(dec)*Math.sin(angle)
  const north=Math.cos(lat)*Math.sin(dec)-Math.sin(lat)*Math.cos(dec)*Math.cos(angle)
  const up=Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(angle)
  return new Vector3(-east*Math.sin(axis)-north*Math.cos(axis),up,-east*Math.cos(axis)+north*Math.sin(axis)).normalize()
}
