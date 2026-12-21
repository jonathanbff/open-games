import {sampleMotion} from './handMotion.js'
import {Vector3,Quaternion,Euler} from 'three'

// Metres, measured in the icon stand's local coordinate system. The same
// path drives the grip, the beeswax mesh, the burning wick and its light.
export const WAX=.300,WICK=.315,FLAME=4.46,SEATED=7.17,PRAYER=9.56
export const source=[-.341,1.206,.208]
export const tray=[.140,.852,.278],socket=[-.065,.916,.244]
const rad=Math.PI/180
const rot=(incline,tilt)=>new Quaternion().setFromEuler(new Euler(incline*rad,0,tilt*rad,'ZXY'))
// The cotton touches the edge of the existing flame for half a second.
const match=new Vector3(...source).add(new Vector3(.003,0,.004))
 .sub(new Vector3(0,WICK,0).applyQuaternion(rot(-11,62))).toArray()
const path=[
 [0,...tray,0,0,0],
 [2.42,...tray,0,0,0],
 [2.81,.14,.947,.278,0,0,0],
 [3.29,.108,1.086,.38,-2,4,.8],
 [3.66,.044,1.133,.399,-7,23,1],
 [4.08,-.037,1.112,.328,-10,51,.4],
 [4.38,...match,-11,62,0],
 [4.91,...match,-11,62,0],
 [5.25,-.027,1.116,.327,-13,50,.24],
 [5.74,.021,1.124,.397,-6,15,1],
 [6.08,.015,1.097,.38,-1,-2,.6],
 [6.35,-.018,1.071,.318,0,1,.25],
 [6.79,socket[0],.987,socket[2],0,0,0],
 [SEATED,...socket,0,0,0],
 [PRAYER,...socket,0,0,0]
]
const arm=[
 // Grip, approach offset and wrist roll. The contact stays locked from
 // grasp through seating, then the fingers release before withdrawal.
 [0,0,.26,-.36,.414,-74],
 [1.12,0,.26,-.36,.414,-74],
 [1.57,.08,.126,-.083,.216,-62],
 [1.87,.14,.038,.002,.074,-44],
 [2.1,.38,0,0,0,-37],
 [2.40,1,0,0,0,-37],
 [3.32,1,0,0,0,-44],
 [4.44,1,0,0,0,-64],
 [4.93,1,0,0,0,-64],
 [5.84,1,0,0,0,-42],
 [7.26,1,0,0,0,-37],
 [7.59,.34,0,0,0,-37],
 [7.92,.19,.064,.028,.095,-48],
 [8.33,.07,.219,-.089,.259,-54],
 [8.71,0,.28,-.35,.414,-66],
 [PRAYER,0,.28,-.35,.414,-66]
]
const smooth=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
const axisCorrection=new Quaternion().setFromUnitVectors(new Vector3(1,.31,.05).normalize(),new Vector3(1,0,0))
export function taperPose(t){
 const [,x,y,z,rx,rz,drift]=sampleMotion(path,t)
 const q=rot(rx+drift*.75*Math.sin(8*t),rz+drift*.54*Math.sin(11*t))
 const foot=new Vector3(x+drift*.0014*Math.sin(15*t),y+drift*.0015*Math.cos(12*t),z)
 const along=d=>new Vector3(0,d,0).applyQuaternion(q).add(foot)
 const wick=along(WICK),power=smooth(FLAME,FLAME+.27,t)
 const [,curl,dx,dy,dz,roll]=sampleMotion(arm,t)
 const grip=along(.119).add(new Vector3(dx,dy,dz))
 const rotation=q.clone().multiply(rot(roll,90)).multiply(axisCorrection)
 return {foot,q,wick,power,curl,grip,rotation,t}
}

// The player initiates the reach and remains free to turn or leave. The
// visitor's walk position, pitch, yaw and era transfer are never overwritten.
export function leanToStand(camera,stand,start,t){
 const [x,z,a]=stand
 const u=smooth(0,1.62,t)*(1-smooth(8.01,PRAYER,t))
 const narrow=Math.max(0,Math.min(1,(1-camera.aspect)*2.04))
 const d=.812+.217*narrow+.115*Math.max(0,Math.min(1,(.565-camera.aspect)*6))
 // A small glance follows the wick in tall windows. A fixed centre
 // would hide the source flame behind the left edge on narrow phones.
 const glance=narrow*(.134*smooth(3,4.38,t)*(1-smooth(4.92,6.02,t))
                    -.049*smooth(1,2.76,t)*(1-smooth(3.01,3.87,t)))
 const head=-.037-.02*Math.sin(t*.97)
 const target=new Vector3(x+Math.sin(a)*d+head*Math.cos(a),1.394+.007*Math.cos(t*2.34),z+Math.cos(a)*d-head*Math.sin(a))
 camera.position.lerp(target,u)
 const delta=a+glance-start.yaw
 camera.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*u
 camera.rotation.x+=(-.412+.074*narrow+.034*Math.sin((t-2.77)*1.24)-start.pitch)*u
}

