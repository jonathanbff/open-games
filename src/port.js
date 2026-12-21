// Local +Z looks out across the Propontis, +X runs east along the wharf.
// The advancing shore is a diagram of sedimentation and land reclamation.
import {PI,TAU,sin,cos,rng} from './model.js'
import {banks} from './peninsula.js'
const {abs,pow,max,min}=Math, signs=[-1,1]
const bone=0xe7d2ad,chalk=0xf3ead2,ash=0xcbb696,sand=0xaf926f,plaster=0xe2ceac
const oak=0x8c5836,tar=0x3c2921,nut=0x6d422e,pine=0xc59860,clay=0xb44b2f,linen=0xe7d5ab
const ochre=0xca893d,indigo=0x334958,rope=0xb19160,iron=0x373437
const ink=0x25221e,white=0xfff8ed,steel=0x788992,blue=0x1b485d

export function portEdge(x,year){
  const fade=min(1,max(0,(264-abs(x))/96))
  return fade*(year===537?0:year===1453?29:65)
}
export function port(m,year){
  waterfront(m,year,false)
}
// Golden Horn frame faces north. Its +X runs west, opposite Yenikapı.
export function hornTraffic(m,year){
  waterfront(m,year,true)
}
function waterfront(m,year,horn){
  const first=year===537,late=year===1453,today=year===2026
  const rnd=rng(7987+year),pick=xs=>xs[Math.floor(rnd()*xs.length)]
  const edge=x=>portEdge(x,year),end=edge(0)
  const at=m.at.bind(m),box=m.box.bind(m),rod=m.rod.bind(m),cyl=m.cyl.bind(m)
  const panel=m.panel.bind(m),face=m.surface.bind(m),block=m.obstacle.bind(m)
  const bar=(a,b,r,c=nut,n=6,t=r)=>rod(a,b,r,'timber',c,n,t)
  const cord=(a,b,r=.027,c=rope)=>rod(a,b,r,'linen',c,4)
  const beam=(x,y,z,w,h,d,c=oak)=>box(x,y,z,w,h,d,'timber',c)
  function solid(x,z,w,d){block(x,z,w,d);m.shade(x,.015,z,w*.64,d*.63,.75)}
  function swag(a,b,sag,r=.026){
    let p=a
    for(let i=1;i<=8;i++){
      const u=i/8,q=a.map((v,k)=>v+(b[k]-v)*u-(k===1?4*u*(1-u)*sag:0))
      cord(p,q,r);p=q
    }
  }

  function coil(x,z){
    for(let i=0;i<6;i++){
      m.ring(x,.061+(i>3?.047:0),z,.236+.041*(i%4),.024,'linen',rope,12)
    }
  }

  if(horn){
    // Alongshore coordinates follow the steep face of the inlet at Eminönü.
    // Keep the piles and lines wholly in the water, away from the walking mesh.
    const w=682,angle=Math.atan((banks(w+1)[0]-banks(w-1)[0])/2)
    function berth(offset,L,paint,rig=0){
      at(offset*cos(angle),0,-offset*sin(angle),angle,()=>{
        const gap=1.74+L*.139
        coaster(0,gap,0,L,rig,paint,true)
        for(const s of signs){
          const x=s*L*.489,t=.89*s
          cyl(x,-.81,.8,.147,2.55,'timber',tar,.132,8)
          cyl(x,.365,.8,.144,.069,'iron',iron,.145,8)
          cyl(x,.226,.8,.15,.112,'linen',rope,.15,9)
          const y=L*((.056+.067*pow(abs(t),3)+.009*t)*.958-.0036)
          swag([x,.23,.8],[.498*L*t,y-1.1,gap-L*.128*(1-t*t)*(.99-.065*t)],.14,.037)
        }
      })
    }
    if(today){
      berth(-4,6.3,white)
      berth(8,8.2,0x197891)
      // One double-decker tied up alongshore and two crossing the inlet.
      at(0,0,0,angle,()=>{
        ferry(41,8.1,0,38,0xb6392b)
        for(const s of signs){
          cyl(41+s*18,-.76,.91,.3,2.67,'iron',iron,.3,9)
          swag([41+s*18,.44,.91],[41+s*16,1.68,2.58],.331,.063)
        }
      })
      ferry(-36,72,PI+.25,46,0xe6a728)
      ferry(73,184,-.52,39)
      coaster(-23,34,.57,7.6,0,white)
    }else if(first){
      berth(-11,17.5,ochre,'furled')
      berth(4,6.8,indigo)
      berth(25,19,clay,'furled')
      coaster(-51,8,.47,21,'settee',indigo)
      coaster(-7,47,-.21,23.7,'settee',clay)
      coaster(41,87,PI-.74,15,'settee',ochre)
      coaster(-115,95,.52,18,'settee',nut)
      coaster(72,173,-.43,25,'settee',indigo)
    }else{
      // Fewer raised sails during the siege, with craft lying close inshore.
      berth(-15,7.8,clay)
      berth(4,18.6,0x7a2e26,'furled')
      berth(29,22,indigo,'furled')
      coaster(-27,22,.73,9,0,nut)
      coaster(-78,6,.27,17,'furled',ochre)
      coaster(19,79,PI+.15,23,'settee',0x8e3429)
      coaster(-98,133,-.18,24,'furled',indigo)
    }
    return
  }
  // The y=0 promenade continues where the old basin once began.
  if(!first){
    const pigment=today?0xd6d0bf:0x99805c
    for(const [a,b] of [[-264,-168],[-168,168],[168,264]]){
      face(1,1,(u,v)=>{const x=a+(b-a)*u;return [x,.007,v*max(.001,edge(x))]},today?'flags':'plaster',pigment)
      face(1,1,(u,v)=>{const x=a+(b-a)*u;return [x,.006-v*2.88,edge(x)]},'masonry',sand)
    }
  }
  curtain()
  if(first)merchantPort()
  else if(late)silt()
  else terminal()
}
