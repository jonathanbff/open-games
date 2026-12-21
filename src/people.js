import * as T from 'three'
import {Model,PI,TAU,sin,cos,rng,v} from './model.js'
const fabric='cloth',flesh='skin',skin=0xc28c69
const dye=[0x603634,0x59504a,0x413833,0x533331,0x2a363e,0x312624,0x423b35,0x5b5950,0x44302e,0x384642]
const mantle=[0x997457,0x3f3935,0x723730,0x584e47,0x323236,0xb5a18a,0x3d302b,0x4c5457,0x574237]
const signs=[-1,1]
// Cross sections of the robes. Pleat amplitude increases towards the hem.
function drape(m,rings,color,phase,steps=32,opening=0){
 m.surface(steps,rings.length-1,(u,t,i,j)=>{
   const [y,rx,rz,z,a,lean=0]=rings[j]
   const theta=opening+u*(TAU-2*opening)
   const f=theta+.11*sin(t*3.+phase)
   const fold=(.65*sin(f*9+phase)+.34*cos(f*15+phase)+.15*sin(f*6+2*t))*a
   return [lean+sin(theta)*(rx+fold),y+.011*cos(theta*3+phase)*a/.04,z+cos(theta)*(rz+fold),u,t]
 },fabric,color)
}
