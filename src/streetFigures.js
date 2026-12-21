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
function atan2Local(dx,dz,yaw){
  const a=Math.atan2(dx,dz)-yaw
  return Math.atan2(sin(a),cos(a))
}
