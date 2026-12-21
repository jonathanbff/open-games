import * as T from 'three'
import {Part,cloth,fixedArm,facePart,swaddle} from './people.js'
import {PI,TAU,cos,sin} from './model.js'

// Portrait, outer tunic, wrap, hands, cap. Muted madder, indigo, russet,
// undyed linen and wool. Body parts are shared across distant districts.
const cast=[
 [0,0x73332c,0xbb996c,'mother'],
 [1,0x425460,0x865031,'clasp',1],
 [2,0x785537,0x3f4544,'basket',2],
 [3,0x584353,0xa99579,'bundle'],
 [2,0x4f604e,0x985135,'loose'],
 [1,0x7c3827,0x594133,'bundle',2],
 [3,0x68343a,0x4b6071,'jar'],
 [0,0x334556,0x97402f,'clasp'],
 [1,0x422c21,0x302622,'clasp',3],
 [2,0x384650,0x654335,'loose',1],
 [1,0x6a4b34,0x344645,'jar'],
 [0,0x38504d,0xb39368,'basket']
]
const sides=[-1,1]
function load(m,pose){
  if(pose==='mother'){m.at(.014,-.056,.015,0,()=>swaddle(m));return}
  const z=.342
  if(pose==='basket'){
    m.skin(0,-.021,z,[[.106,0],[.159,.105],[.162,.159],[.148,.159],[.101,.034]],'cloth',0xb1804c,22)
    for(let i=0;i<9;i++)m.ring(0,-.014+.018*i,z,Math.min(.164,.11+i*.009),.008,'wood',0xd3a064,20)
    for(let i=0;i<20;i++){
      const a=i*TAU/20
      m.rod([.111*sin(a),-.018,z+.111*cos(a)],[.16*sin(a),.135,z+.16*cos(a)],.004,'wood',0xc88c4b,4)
    }
    m.sphere(0,.152,z,.18,.073,.133,'cloth',0xbfad8d,15)
    for(let i=0;i<3;i++)m.sphere(.078*sin(2.1*i),.192,z+.069*cos(2.1*i),.071,.044,.079,'cloth',0xad6c36,9)
  }else if(pose==='jar'){
    m.skin(0,-.034,z,[[.065,0],[.071,.021],[.084,.06],[.134,.155],[.14,.181],[.134,.225],[.082,.266],[.06,.282],[.051,.33],[.068,.337],[.068,.356],[.05,.358],[.044,.323]],'brick',0xb26744,26)
    for(const y of [.121,.133,.188])m.ring(0,y,z,y<.18?.137:.135,.004,'brick',0xd5a978,26)
    for(const s of sides)m.ring(.11*s,.229,z,.059,.014,'brick',0x9a553b,17,true)
    m.cyl(0,.294,z,.045,.003,'cloth',0x241611,.046,11)
  }else if(pose==='bundle'){
    m.sphere(0,.113,z,.221,.151,.157,'cloth',0xbca27e,18)
    for(const s of sides){
      m.sphere(.061*s,.234,z,.085,.078,.073,'cloth',0x9c8167,10,[0,.2,.6*s])
      m.surface(17,1,(u,v)=>[s*(.081+.015*v),.112+.147*sin(u*TAU),z+.151*cos(u*TAU)],'wood',0xb0844f)
    }
    m.sphere(0,.264,z,.069,.05,.058,'wood',0x8c5331,10)
  }
}
function atan2Local(dx,dz,yaw){
  const a=Math.atan2(dx,dz)-yaw
  return Math.atan2(sin(a),cos(a))
}
