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
function walls(m,year){
 const r=rng(907)
 for(let i=-28;i<20;i++){
   const start=-2770+(i+28)*100
   const [x,z]=world(westEdge-13,start+50)
   const gate=abs(start-1330)<3||abs(start+1770)<3
   const now=year===2026
   const h=now?7.9+4*r():12.41
   m.at(x,0,z,portAngle-PI/2,()=>{
     const base=ground(x,z)
     for(let j=-5;j<5;j++){
       const u=j*10+5
       if(gate&&j===-5)continue
       const y=level(westEdge-13,start+50+u)-base
       const cap=h-(now&&r()<.21?3.2:0)
       m.box(u,y+(cap-9)/2,0,10.03,cap+9,5.1,'roman',rock)
       m.obstacle(u,0,10,5.1)
       for(const b of [3.51,7.38,cap-.58])if(b<cap)m.box(u,y+b,0,10.06,.53,5.35,'ashlar',stone)
       for(let n=0;n<4;n++)if(!now||r()>.43)m.box(u+2.5*n-3.75,y+cap+.61,-1.75,1.42,1.45,1.6,'masonry',stone)
     }
     const rise=year===537?21:year===1453?18:13+5*r()
     m.box(0,(rise-7)/2,1,14,rise+7,14,'masonry',stone)
     m.obstacle(0,1,14,14)
     for(let k=0;k<3;k++)m.box(0,rise-1.05-k*5,1,14.57,.52,14.57,'roman',red)
     for(let k=-2;k<3;k++)for(const s of sides){
       m.box(k*2.83,rise+.74,1+6*s,1.62,1.65,1.81,'ashlar',stone)
       m.box(6*s,rise+.74,1+k*2.83,1.82,1.6,1.61,'ashlar',stone)
       m.panel(k*2.19,rise-4.19,1+7.04*s,.45,1.91,'plain',0x2a2119)
     }
     if(!gate)return
     fillArch(m,-45,4,0,5,5.1,stone)
     m.box(-45,10,0,10,2,5.2,'roman',stone)
     for(const s of sides){
       m.box(-45+s*6.2,6,0,2.29,15,7,'ashlar',ivory)
       m.obstacle(-45+s*6.2,0,2.29,7)
       m.box(-45+s*6.2,12.8,0,2.62,1.1,7.28,'masonry',rock)
     }
   })
 }
}
export function infrastructure(m,year){
 avenue(m,year)
 walls(m,year)
 aqueduct(m,year)
}

