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
function aqueduct(m,year){
  const modern=year===2026
  const top=29
  for(let j=-30;j<30;j++){
    const w=2240+(j+.5)*12
    const [x,z]=world(w,-610)
    m.at(x,0,z,portAngle,()=>{
      const base=level(w,-610),r=4.18
      const end=Math.min(j+30,29-j)
      const lost=(!modern&&year===1453&&j>17&&j<22)||(modern&&j>24)
      const crest=top-(!lost?0:10.6)-max(0,2-end)*2
      const H=max(9.5,crest-base)
      m.box(0,(H-9)*.5,0,3.63,H-2,4.39,'roman',rock)
      m.obstacle(0,0,3.66,4.41)
      m.box(0,1.6,0,4.26,3.32,5.08,'masonry',stone)
      m.obstacle(0,0,4.26,5.08)
      for(const k of [5.8,6.44,H-1.21]){
        if(k<H)m.box(0,k,0,3.72,.35,4.65,'ashlar',stone)
      }
      if(j===29||lost&&j===21||!lost&&(j===17&&year===1453||modern&&j===24))return
      for(let row=0;row<2;row++){
        if(row&&H<16)break
        let y=H-5.4-row*10.32
        fillArch(m,-6,y,0,r,4.32,row?stone:rock)
        m.box(0,y-.16,0,4.18,.6,4.78,'ashlar',stone)
        // The impost moulding is confined to the piers.
        if(row===1){
          m.box(0,y-.45,0,4.07,.54,4.55,'masonry',rock)
        }
        for(const side of sides){
          m.surface(12,1,(u,v)=>[-6+(r+.62*v)*cos(PI*u),y+(r+.62*v)*sin(PI*u),side*2.19],'roman',tile)
          m.box(-6,y+r+.49,side*2.18,12,.47,.19,'roman',tile)
        }
        m.box(-6,y+4.77,0,12,.64,4.73,'ashlar',stone)
      }
    })
  }
}
export function infrastructure(m,year){
 avenue(m,year)
 walls(m,year)
 aqueduct(m,year)
}

