import {PI,cos,sin,Model,rng} from './model.js'
import {segments,ground,ws,world,portAngle,level,westEdge,coast,banks} from './peninsula.js'
const {abs,min,max}=Math
const rock=0xb7a387,ivory=0xf3e1bf,stone=0xdac59e,metal=0x494441,tile=0xb5623e,red=0x965039,bronze=0x635035
const sides=[-1,1],oakTone=0x684430
function fillArch(m,x,y,z,r,depth,stone){
  const h=r+.5
  for(const s of sides)m.surface(13,1,(u,v)=>{
    const a=PI*u
    return [x+r*cos(a),y+r*sin(a)*(1-v)+v*h,z+s*depth/2]
  },'ashlar',stone)
  m.surface(13,1,(u,v)=>[x+r*cos(u*PI),y+r*sin(u*PI),z+(v-.5)*depth],'masonry',rock)
}
export function infrastructure(m,year){
 avenue(m,year)
 walls(m,year)
 aqueduct(m,year)
}

