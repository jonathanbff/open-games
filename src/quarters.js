// Local +Z faces the street. Details above head height do not replace the
// ground-floor bounds. The same workshop can have a shuttered, occupied
// or screened window. Choices use plot coordinates to survive streaming.
import {PI,sin,cos} from './model.js'
const wood=0x653821,oak=0x895538,iron=0x3f3730,bone=0xe5c9a7,brick=0xbb6d47
const paints=[0x566258,0xb8a06d,0x794534,0x455653,0x984938]
const shades=[0x8d3d2f,0x485c5d,0xb78d5f,0x6b3b43,0xd6bd94]
function pot(m,x,y,z,scale,c){
  m.skin(x,y,z,[[.066,0],[.086,.025],[.12,.124],[.106,.192],[.131,.201],[.131,.225],[.105,.226],[.094,.201]].map(row=>row.map(v=>v*scale)),'plaster',c,10)
  m.cyl(x,y+.205*scale,z,.104*scale,.007,'plain',0x2e1f16,.1*scale,9)
}
function herb(m,x,y,z,n=15){
  for(let i=0;i<n;i++){
    const a=i*2.4,h=.162+.136*sin(i*21)**2,r=.146+.083*cos(i*34)
    m.surface(2,3,(u,v)=>{
      const b=a+v*.266,w=.044*(2*u-1)*sin(v*PI*.97)
      return [x+r*v*sin(b)+w*cos(b),y+h*sin(v*2.18)-Math.abs(w)*.36,z+r*v*cos(b)-w*sin(b)]
    },'plain',i%3===1?0x576036:i%3===2?0x6a7046:0x899056)
  }
}
