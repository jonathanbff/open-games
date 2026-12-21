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
// Surviving stretches of portico include reused shafts and missing bays.
// Keep the existing collision and road footprint independent of ornament.
function porchDetails(m,X,Z,side,w,i,covered){
  const green=i%7===2,trim=green?0xb0b08b:ivory
  m.skin(X,0,Z,[[.53,.171],[.598,.219],[.53,.276],[.521,.482],[.54,.551],[.499,.633],[.426,.663],[.385,.71]],'ashlar',trim,10)
  m.skin(X,0,Z,[[.307,4.148],[.36,4.186],[.369,4.247],[.335,4.281],[.345,4.322]],'stone',ivory,9)
  // Striated baskets under the impost, with a hollow between each leaf.
  m.surface(24,2,(u,v,j)=>{
    const r=.374+.201*v+.028*(j%2)
    return [X+r*cos(u*2*PI),4.285+v*.46,Z+r*sin(u*2*PI)]
  },'ashlar',trim)
  if(!covered)return
  const p=Z-side*.478
  if(i%3===1){
    for(const edge of [-1,1]){
      m.rod([X+w*.5,4.905,p],[X+w*.5+edge*.392,5.19,p],.06,'masonry',stone,4)
      m.rod([X+w*.5,5.51,p],[X+w*.5+edge*.392,5.19,p],.06,'masonry',stone,4)
    }
  }
  // A framing member underneath each side of the clay tile canopy.
  for(const x of [X+w*.318,X+w*.679]){
    m.box(x,5.772,side*9.4,.125,.157,4.41,'timber',oakTone,[side*-.169,0,0])
  }
}
function avenue(m,year){
 const now=year===2026,early=year===537
 const line=segments[0],middle=Math.hypot(493-line.x,576-line.z)
 for(const [start,end] of [[0,middle-108],[middle+108,line.len]]){
   for(let t=start;t<end;t+=5){
     const w=min(5,end-t),[x,z]=line.pos(t+w/2)
     m.at(x,0,z,line.a,()=>{
       m.box(0,-.14,0,w+.009,.33,now?7.1:13.9,now?'asphalt':'flags',now?0xcbbda7:stone)
       for(const s of sides){
         // Leave an opening in the portico at cross streets.
         const [px,pz]=line.pos(t,7.68*s)
         if(t<16||segments.some(q=>q!==line&&q.dist(px,pz)<6.1**2))continue
         m.box(0,-.257,s*7.02,w+.013,.71,.31,'ashlar',ivory)
         m.box(0,-.185,s*8.71,w+.018,.47,3.36,'flags',now?0xb9b9ae:stone)
         if(now){
           for(const k of sides)m.box(0,.046,s*1.65+k*.7175,w+.02,.024,.068,'iron',0x81888b)
           m.box(0,5.57,s*1.65,w+.014,.036,.038,'iron',metal)
           if((t-start)%25===0){
             m.cyl(0,3.12,s*5.38,.115,6.28,'iron',metal,.078,9)
             m.obstacle(0,s*5.38,.24,.24)
             m.box(0,5.87,s*3.53,.08,.13,3.93,'iron',metal)
             m.rod([0,5.87,s*1.65],[0,5.56,s*1.65],.044,'iron',metal,5)
             m.rod([0,4.66,s*5.38],[0,5.87,s*2.83],.046,'iron',metal,5)
           }
         }else{
           if(early||cos((t-start)*.047+7*s)>.18){
             const X=-w/2,Z=s*7.68
             m.cyl(X,.34,Z,.564,.593,'ashlar',stone,.517,9)
             const i=Math.round((t-start)/5),covered=early||cos((t-start)*.047+7*s)>.43
             const stoneType=!early&&i%7===2?'green':!early&&i%13===5?'purple':'stone'
             m.cyl(X,2.483,Z,.373,3.81,stoneType,s===1?ivory:0xdbdbc9,.305,10)
             if(!early)porchDetails(m,X,Z,s,w,i,covered)
             m.obstacle(X,Z,1.02,1.02)
             m.cyl(X,4.529,Z,.342,.46,'ashlar',ivory,.568,9)
             m.box(X,4.854,Z,1.22,.25,1.06,'ashlar',ivory)
             if(covered){
               m.box(0,5.24,Z,w+.11,.576,.76,'ashlar',stone)
               m.box(0,5.93,s*9.4,w+.009,.21,4.6,'shingles',tile,[s*-.169,0,0])
               m.box(0,6.04,s*11.23,w+.024,.43,.23,'timber',oakTone)
               m.box(X,5.56,s*9.37,.19,.22,4.5,'timber',oakTone,[s*-.169,0,0])
               m.rod([X,4.87,s*7.72],[X,5.89,s*10.96],.091,'timber',oakTone)
               // Split the light along the portico with a projecting red
               // fascia, marble bands, and occasional suspended lamps.
               m.box(0,5.27,s*7.248,w+.009,.16,.068,'roman',red)
               m.box(0,5.49,s*7.274,w+.01,.128,.23,'ashlar',ivory)
               if(i%5===2){
                 const dz=s*7.27
                 m.cyl(0,4.56,dz,.022,.97,'iron',metal,.022,4)
                 m.cyl(0,4.04,dz,.31,.17,'brass',bronze,.158,9)
                 m.cyl(0,3.851,dz,.129,.26,'glass',0xdb7d44,.222,9)
                 m.cyl(0,3.716,dz,.106,.054,'brass',bronze,.164,9)
               }
               if(early&&((i+7*s)%21+21)%21<3){
                 const fabric=s===1?0x913d2c:0x344965
                 const pennant=(u,v)=>[(u-.5)*1.48,3.38+v*2.08+.34*Math.abs(u-.5)*(1-v),s*(6.97+.045*sin(u*18)+.24*v)]
                 m.surface(14,3,pennant,'linen',fabric)
                 for(const edge of [.067,.904])m.surface(1,3,(u,v)=>{const q=pennant(edge+u*.029,v);q[2]-=s*.026;return q},'linen',0xebbb77)
               }
               m.box(0,5.2,s*7.1,w+.011,.173,.212,'timber',bronze)
             }
           }
         }
       }
     })
   }
 }
}
export function infrastructure(m,year){
 avenue(m,year)
 walls(m,year)
 aqueduct(m,year)
}
// The vertical faces under the promenade stop just above the sea surface.
export function coastStone(m){
 // From the western gate the first terrace and the road lead into rolling countryside.
 const r=rng(179)
 for(const h of [1335,-1765]){
   const [x,z]=world(westEdge,h)
   const terrain=(u,v)=>level(westEdge,h+u)+v*(.053+.04*cos(u*.025))+.027*v*sin(.031*v-.007*u)
   m.at(x,0,z,portAngle-PI/2,()=>{
     m.surface(48,40,(a,b)=>[(a-.5)*740,terrain((a-.5)*740,b*535)-.018,b*535],'turf',0x829568)
     m.surface(6,42,(a,b)=>[(a-.5)*9,terrain((a-.5)*9,b*362)+.052,b*362],'plaster',0xb6a07e)
     for(let i=0;i<212;i++){
       const u=(r()-.5)*490,v=18+r()*272
       if(abs(u)<8)continue
       const y=terrain(u,v),h=5+r()*12
       m.cyl(u,y+h*.29-1,v,.28,.75*h,'timber',0x574639,.095,5)
       for(const a of [0,1.25,2.51])m.at(u,y,v,a,()=>m.surface(1,1,(s,t)=>[(s-.5)*h*.68,h*(.28+.82*t),0,.14+.39*s,.496+.392*t],'canopyLeaf',0xabaf8a))
     }
     for(const side of sides){
       for(let i=0;i<9;i++){
         const u=(i*10+10)*side,y=terrain(u,8)
         m.box(u,y-2,8,10,17,2.44,'roman',rock)
         m.box(u,y+6.5,8,10,.47,2.88,'ashlar',ivory)
         for(let n=0;n<4;n++)m.box(u-3.75+n*2.5,y+7.25,8,1.47,1.22,1.96,'ashlar',stone)
       }
       const y=terrain(0,8)
       m.box(8.8*side,y+5,8,7.4,13.5,6.44,'masonry',stone)
       m.box(8.8*side,y+11.76,8,8,.73,7,'roman',red)
     }
     fillArch(m,0,terrain(0,8)+3.38,8,5,2.46,stone)
   })
 }
 for(let i=1;i<coast.length;i++){
  for(let j=1;j<3;j++){
   const [from,to]=[coast[i-1],coast[i]],a=world(from[0],from[j]),b=world(to[0],to[j])
   const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/8)
   m.surface(n,1,(u,v)=>{
      const x=a[0]*(1-u)+b[0]*u,z=a[1]*(1-u)+b[1]*u
      return [x,-32+v*(32+ground(x,z)),z]
   },'masonry',stone)
  }
 }
}

