import * as T from 'three'
import skin from './skin.frag?raw'

import {wristKey} from './handMotion.js'
const vector=(...p)=>new T.Vector3(...p)
const rad=Math.PI/180
const vertex=`
attribute vec3 rest;
attribute vec4 detail;
attribute vec3 nearPose,nearNormal,closedPose,closedNormal;
uniform float curl;
varying vec3 point,base,ns;
varying vec4 info;
varying float openness;
void main(){
  vec3 w=vec3(1.-curl/.53,0.,0.);
  w.x=max(0.,w.x);w.z=max(0.,(curl-.53)/.47);w.y=1.-w.x-w.z;
  vec3 p=w.x*position+w.y*nearPose+w.z*closedPose;
  ns=normalize(normalMatrix*(w.x*normal+w.y*nearNormal+w.z*closedNormal));
  base=rest;info=detail;
  openness=dot(w,vec3(length(normal),length(nearNormal),length(closedNormal)));
  point=(modelViewMatrix*vec4(p,1.)).xyz;
  gl_Position=projectionMatrix*vec4(point,1.);
  // Match the cathedral's depth range (0.095 to 645 m) in millimetres.
  gl_Position.z=1.00029462*gl_Position.w-190.028;
}`
function hand(data){
 const [count,n]=new Uint32Array(data,0,2)
 const g=new T.BufferGeometry()
 let offset=8
 for(const fields of [[['rest',3],['detail',4]],[['position',3],['normal',3]],[['nearPose',3],['nearNormal',3]],[['closedPose',3],['closedNormal',3]]]){
   const stride=fields[0][1]+fields[1][1]
   const buf=new T.InterleavedBuffer(new Float32Array(data,offset,count*stride),stride)
   g.setAttribute(fields[0][0],new T.InterleavedBufferAttribute(buf,3,0))
   g.setAttribute(fields[1][0],new T.InterleavedBufferAttribute(buf,stride-3,3))
   offset+=4*stride*count
 }
 g.setIndex(new T.BufferAttribute(new Uint16Array(data,offset,n),1))
 return g
}
// Rolled edge, narrow woven bands and longitudinal wool folds, widening
// toward the elbow. Local +Y points along the arm to the wrist.
function cuff(){
 const g=new T.BufferGeometry(),p=[],index=[]
 const rings=[[9,23,15],[14,29,22],[15,34,27],[14,36,28],[12,39,31],[9,40,32],[5,39,31],[4,38,30],[-3,39,31],[-14,39,33],[-23,40,33],[-25,41,34],[-28,42,35],[-31,41,34],[-34,45,37],[-41,48,39],[-54,49,41],[-61,51,43],[-72,50,40],[-83,51,42],[-110,54,44],[-148,56,47],[-190,61,50],[-225,64,55],[-255,71,62],[-278,74,65],[-310,76,66],[-370,82,70],[-455,83,74]]
 const steps=96
 for(const [i,[y,w,d]] of rings.entries()){
  for(let j=0;j<steps;j++){
   const a=j*Math.PI*2/steps,s=a+.0011*y,fold=Math.min(1,Math.max(0,(-y-25)/50))
   const f=(.42+3.1*fold)*(Math.cos(11*s)+.6*Math.sin(7*a+y*.018)+.44*Math.sin(19*s))+fold*(3.35*Math.sin(y*.15+5*a)+1.63*Math.cos(y*.21+3*a)+1.72*Math.sin(7*a+.037*y))
   p.push((w+f)*Math.cos(a),y+fold*Math.sin(3*a+y*.013)*8,(d+f)*Math.sin(a))
   if(i){
    let m=i*steps+j,n=i*steps+(j+1)%steps
    index.push(m-steps,n-steps,m,m,n-steps,n)
   }
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(index);g.computeVertexNormals()
 return g
}
const fabric=`varying vec3 point,base,ns;varying vec4 info;
varying float openness;
void main(){
 openness=1.;
 base=position;ns=normalize(normalMatrix*normal);info=vec4(0.);
 point=(modelViewMatrix*vec4(position,1.)).xyz;
 gl_Position=projectionMatrix*vec4(point,1.);
  // Match the cathedral's depth range (0.095 to 645 m) in millimetres.
  gl_Position.z=1.00029462*gl_Position.w-190.028;
}`

