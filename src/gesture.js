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

