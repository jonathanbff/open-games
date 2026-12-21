import {restrictedTarget} from './access.js'
// User-selected viewpoints. Each is a walkable position at normal eye height.
export const places=[
  ['Imperial Door',0,0,39.27,.115,0,'entrance narthex'],
  ['Nave',0,0,26,.43,0,'church central'],
  ['Dome',0,0,0,1.56,0,'ceiling'],
  ['Sanctuary',0,0,-11,.31,0,'altar apse bema'],
  ['Omphalion',8.2,0,-7.06,-.6,0,'pavement floor omphalos'],
  ['Ramp',-30,0,39,.015,Math.PI/2,'stairs north'],
  ['West gallery',0,12,33.4,.29,0,'balcony'],
  ['Deësis',20,12,3.2,.234,Math.PI,'south gallery mosaic'],
  ['Imperial donors',25,12,-29.18,.214,0,'zoe komnenos irene john constantine east mosaics']
]
export const special={
  ambo:['Ambo',2.7,0,1.4,.23,.47],
  clavijo:['The later ambo',2.7,0,1.4,.23,.47],
  roundels:['Calligraphy',-6.1,0,3,.49,-.72],
  icons:['Painted icons',-3.7,0,23,-.1,.38],
  service:['Service',0,0,-17.6,.125,0],
  door:['Imperial Door mosaic',0,0,42.63,.808,0],
  apse:['Apse',.2,0,-20,.77,0]
}
export function place(player,i){
  if(player.indoors&&restrictedTarget(i))i=1
  player.detail=i?.[7]?.lens?i:null
  const [,x,y,z,pitch,yaw]=typeof i==='number'?places[i]:i
  player.stop();player.anchor=null;player.streetView=player.streetDetail=null
  Object.assign(player.p,{x,y,z,pitch,yaw,angle:null})
}
export function matches(name,query){
  const simple=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
  return simple(name).includes(simple(query).replace(/^\/?(?:go (?:to )?)?/,''))
}
