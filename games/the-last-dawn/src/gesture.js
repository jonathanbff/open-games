import * as T from 'three'
import skin from './skin.frag?raw'

import {source} from './offering.js'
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

export async function firstPerson(U){
 async function loadPose(file){
   const r=await fetch(window.dawnFiles?.[file]??'./'+file)
   if(!r.ok)throw Error('Missing hand geometry')
   return hand(await r.arrayBuffer())
 }
 const [blessing,grasp]=await Promise.all(['gesture.bin','grip.bin'].map(loadPose))
 const scene=new T.Scene(),lens=new T.PerspectiveCamera(64,1,34,1250)
 const uniforms={time:U.time,daylight:U.daylight,oilLevel:U.oilLevel,curl:{value:0},fire:{value:new T.Vector3()},movingWick:{value:new T.Vector4(0,0,0,0)}}
 const palm=new T.Mesh(blessing,new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:skin}))
 const arm=new T.Mesh(cuff(),new T.ShaderMaterial({uniforms,defines:{CLOTH:1},vertexShader:fabric,fragmentShader:skin,side:T.DoubleSide}))
 scene.add(palm,arm)
 const aim=vector(),contact=vector(),bone=vector(),up=vector(0,1,0),axis=vector(),rot=new T.Quaternion()
 const view=new T.Matrix4(),basis=new T.Quaternion()
 function render(renderer){
   renderer.autoClear=false
   renderer.render(scene,lens)
   renderer.autoClear=true
 }
 function reachForWax(renderer,camera,{group,pose}){
   const {t,grip,rotation,curl,wick,power}=pose
   if(t<1.09||t>8.75)return
   lens.aspect=camera.aspect;lens.fov=camera.fov;lens.updateProjectionMatrix()
   group.updateWorldMatrix(true,false)
   view.multiplyMatrices(camera.matrixWorldInverse,group.matrixWorld)
   basis.setFromRotationMatrix(view)
   // Transform both hand and wax into the same frame before projection.
   const toEye=p=>p.applyMatrix4(view).multiplyScalar(1000)
   palm.geometry=grasp;uniforms.curl.value=curl
   palm.quaternion.copy(basis).multiply(rotation)
   aim.set(0,100,35).applyQuaternion(palm.quaternion)
   palm.position.copy(toEye(contact.copy(grip))).sub(aim)
   const elbow=toEye(bone.set(.339+grip.x*.45,.774+.19*(grip.y-.97),.758))
   axis.subVectors(palm.position,elbow).normalize()
   arm.position.copy(palm.position).add(vector(0,4,5).applyQuaternion(palm.quaternion))
   arm.quaternion.setFromUnitVectors(up,axis)
   arm.quaternion.multiply(rot.setFromAxisAngle(up,-.56+.16*Math.cos(t*2.2)))
   toEye(uniforms.fire.value.fromArray(source))
   const flame=toEye(aim.copy(wick))
   uniforms.movingWick.value.set(flame.x,flame.y,flame.z,power)
   render(renderer)
 }
 function draw(renderer,camera,t,reach){
   if(reach)return reachForWax(renderer,camera,reach)
   if(t==null||t<0||t>8.27)return
   palm.geometry=blessing;uniforms.movingWick.value.w=0
   const [_,x,y,z,rx,ry,rz,c]=wristKey(t),aspect=camera.aspect
   const span=Math.min(1,aspect/1.16)
   lens.aspect=aspect;lens.fov=64+Math.max(0,1-aspect)*16;lens.updateProjectionMatrix()
   uniforms.curl.value=c
   const beat=.34*Math.sin(7*t)+.23*Math.sin(13.1*t)
   contact.set(x*span+beat,y+.62*Math.sin(3*t),z-12*(1-span)+beat)
   palm.rotation.set((rx+beat*.4)*rad,(ry+Math.sin(4.4*t)*.61)*rad,(rz+.21*Math.sin(5.5*t))*rad,'ZXY')
   aim.set(17,111,62).applyQuaternion(palm.quaternion)
   palm.position.copy(contact).sub(aim)
   // The shoulder is on the player's right. The elbow floats forward and
   // across on the final reach. The cuff lags the wrist's axial rotation.
   const across=Math.max(0,-x/205)
   bone.set(221*span-45*across,-370+.22*y+30*across,-154-82*across)
   axis.subVectors(palm.position,bone).normalize()
   arm.position.copy(palm.position).add(vector(0,3,3).applyQuaternion(palm.quaternion))
   arm.quaternion.setFromUnitVectors(up,axis)
   rot.setFromAxisAngle(up,(ry*.74+8*Math.sin(t*2.1))*rad)
   arm.quaternion.multiply(rot)
   uniforms.fire.value.set(-264+24*Math.sin(t*2.9),-310,-680)
   render(renderer)
 }
 return draw
}
