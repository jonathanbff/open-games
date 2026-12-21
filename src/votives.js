import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {shrines} from './devotion.js'
import {taperPose,PRAYER,WAX} from './offering.js'

const beeswax=`
varying vec3 xyz,norm,toEye;
uniform float time,daylight,oilLevel,burning,height;
void main(){
 vec3 n=normalize(norm),v=normalize(toEye);
 float h=height-xyz.y,base=xyz.y;
 float a=atan(xyz.x,xyz.z);
 float layers=sin(h*1543.+.86*sin(h*293.+a*3.)+.43*sin(a*6.));
 float grain=fract(sin(dot(floor(2300.*xyz),vec3(.347,4.75,7.351)))*23457.);
 float f=.96+.043*sin(time*9.5)+.036*sin(time*14.);
 vec3 gold=mix(vec3(.477,.214,.048),vec3(.99,.625,.21),.62+.05*layers+.09*grain);
 vec3 l=normalize(vec3(-.67,.55,-.47));
 float side=.61+.39*dot(n,l),spec=pow(max(0.,dot(n,normalize(l+v))),18.);
 float rim=pow(1.-max(0.,dot(n,v)),3.);
 vec3 color=gold*(vec3(.122,.164,.232)*daylight+vec3(.72,.452,.213)*oilLevel*side);
 color+=vec3(.92,.39,.101)*oilLevel*(spec*.28+rim*.12);
 // A small pool of softened wax around the wick and longer red scatter below.
 float heat=burning*f*oilLevel;
 color+=vec3(2.5,.65,.051)*heat*exp(-max(0.,h)*49.);
 color+=vec3(2.6,1.43,.37)*heat*exp(-abs(h)*260.);
 color*=.58+.42*smoothstep(.002,.034,base);
 gl_FragColor=vec4(color,1.);
}`
const waxVertex=`
varying vec3 xyz,norm,toEye;
void main(){
 xyz=position;norm=mat3(modelMatrix)*normal;vec4 wp=modelMatrix*vec4(position,1.);
 toEye=cameraPosition-wp.xyz;
 gl_Position=projectionMatrix*viewMatrix*wp;
}`
const flameVertex=`
uniform float time,seed,burning,drift;
varying vec2 v;
void main(){
  float t=time+seed;
  float beat=1.+.079*sin(t*10.7)+.07*sin(t*19.2)+.04*sin(t*35.);
  v=position.xy;
  vec4 eye=modelViewMatrix*vec4(0.,0.,0.,1.);
  float s=.6+.4*burning;
  eye.xy+=vec2(v.x*.2,v.y*.2+.021*beat)*s;
  gl_Position=projectionMatrix*eye;
}`
const flameFrag=`
uniform float time,seed,burning,oilLevel,drift;
varying vec2 v;
void main(){
 float t=time+seed;
 float beat=.98+.066*sin(t*10.7)+.064*sin(t*19.2)+.035*sin(t*35.);
 vec2 p=v;
 p.y=p.y/beat+.108;
 float r=length(v);
 float bend=.016*sin(t*7.1)+.012*sin(t*13.5)+drift*.043;
 p.x-=bend*smoothstep(.008,.226,p.y);
 float height=clamp(p.y/.245,0.,1.);
 float width=.043*pow(1.-height,.72)*smoothstep(-.019,.049,p.y);
 float aa=max(.002,fwidth(p.x));
 float body=(1.-smoothstep(width-aa,width+aa,abs(p.x)))*smoothstep(-.012,.017,p.y)*(1.-smoothstep(.202,.253,p.y));
 float inner=1.-smoothstep(.001,.024,length(vec2(p.x,(p.y-.078)*.39)));
 float halo=max(0.,.0053/(.0034+r*r)-.02095);
 vec3 color=vec3(1.,.26,.025)*halo*.48+body*(vec3(6.9,2.03,.17)+vec3(13.,8.,2.16)*inner);
 color+=vec3(.084,.21,.84)*body*(1.-smoothstep(.015,.052,p.y));
 gl_FragColor=vec4(color*burning*oilLevel*beat,1.);
}`
const v=(...p)=>new T.Vector3(...p)
function body(h,r,seed){
 const points=[[.89,0],[1,.003],[.979,h*.34],[.977,h*.62],[.963,h-.035],[.936,h-.004],[.88,h],[.53,h-.001],[.19,h-.002],[0,h-.002]]
 const shell=new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x*r,y)),36)
 const a=shell.attributes.position
 for(let i=0;i<a.count;i++){
   const x=a.getX(i),z=a.getZ(i),y=a.getY(i),theta=Math.atan2(x,z)
   const s=1+.012*Math.sin(y*138+seed+2*theta)+.009*Math.cos(y*275+3*theta)
   a.setXYZ(i,x*s,y+.0009*(y/h)**7*Math.sin(theta*3+seed),z*s)
 }
 shell.computeVertexNormals()
 const parts=[shell]
 for(let i=0;i<6;i++){
   const angle=i*2.4+seed,L=(.104+.036*Math.sin(12.2*i+seed))*(i%2?.34:.69)
   const start=v(.91*r*Math.sin(angle),h-.003,.91*r*Math.cos(angle))
   const end=start.clone().add(v(.00055,-L,.00025))
   const mid=start.clone().lerp(end,.48).multiply(v(1.044,1,1.044))
   const drip=new T.TubeGeometry(new T.CatmullRomCurve3([start,mid,end]),9,.00145,7)
   parts.push(drip,new T.SphereGeometry(.0019,8,6).scale(1,1.45,1).translate(...end.toArray()))
 }
 const g=mergeGeometries(parts)
 for(const p of parts)p.dispose()
 return g
}
const glowGeometry=new T.PlaneGeometry(1,1)
function taper(parent,U,h,r,seed){
 const wax=new T.Group()
 parent.add(wax)
 const uniforms={time:U.time,daylight:U.daylight,oilLevel:U.oilLevel,burning:{value:1},height:{value:h},seed:{value:seed},drift:{value:0}}
 const shell=new T.Mesh(body(h,r,seed),new T.ShaderMaterial({uniforms,vertexShader:waxVertex,fragmentShader:beeswax}))
 wax.add(shell)
 const cotton=new T.TubeGeometry(new T.CatmullRomCurve3([v(0,h-.003,0),v(.0005,h+.007,0),v(-.0014,h+.015,0)]),9,.00132,9)
 const wick=new T.Mesh(cotton,new T.ShaderMaterial({uniforms,vertexShader:waxVertex,fragmentShader:`
  varying vec3 xyz;uniform float burning,height;
  void main(){gl_FragColor=vec4(mix(vec3(.18,.113,.047),vec3(.007,.003,.001)+vec3(1.85,.14,.015)*smoothstep(.01,.015,xyz.y-height),burning),1.);}`}))
 wax.add(wick)
 // The flame is a sibling so that gravity keeps it vertical when the taper tilts.
 const glow=new T.Mesh(glowGeometry,new T.ShaderMaterial({uniforms,vertexShader:flameVertex,fragmentShader:flameFrag,
  transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 glow.renderOrder=3;glow.frustumCulled=false;parent.add(glow)
 function set(foot,q,power,drift=0){
   wax.position.copy(foot);wax.quaternion.copy(q)
   glow.position.set(0,h+.008,0).applyQuaternion(q).add(foot)
   glow.visible=power>.001;uniforms.burning.value=power;uniforms.drift.value=drift
 }
 return {set,glow}
}

export function votives(particles,U){
 const still=new T.Quaternion()
 const rows=shrines.map(([x,z,a],i)=>{
   const group=new T.Group()
   group.position.set(x,0,z);group.rotation.y=a;particles.add(group)
   for(const s of [-1,1]){
     const height=s<0?.153:.221
     taper(group,U,height,.015,9*i+s).set(v(s*.341,1.014,.208),still,1)
   }
   const wax=taper(group,U,WAX,.0109,8.5+i)
   return {group,wax}
 })
 const waiting=taperPose(0),seated=taperPose(PRAYER)
 let flags=0
 return (state,eye)=>{
   U.offering.value.set(0,0,0,0)
   if(!particles.visible)return
   if(state)flags=state.lit
   let best=25,reach
   for(const [i,{group,wax}] of rows.entries()){
     const held=state?.index===i
     const pose=held?taperPose(state.age):flags&(1<<i)?seated:waiting
     const {foot,q,power}=pose
     wax.set(foot,q,power,held?Math.sin((state.age-4.8)*4)*Math.max(0,1-Math.abs(state.age-5.51)):0)
     if(held)reach={group,pose}
     if(power<=0)continue
     const p=group.localToWorld(wax.glow.position.clone())
     const d=eye.distanceToSquared(p)
     if(d<best){
       best=d
       U.offering.value.set(p.x,p.y+.024,p.z,.091*power)
     }
   }
   return reach
 }
}

