// A few plausible, unrecorded moments in the 1453 streetscape.
// All animation follows the simulation clock. No timers, downloads or physics bodies.
import * as T from 'three'
import {Model,rng,PI,TAU,sin,cos} from './model.js'
import {world,banks,fromPort} from './peninsula.js'

const sea=-27.1
const hornBank=banks(682)[0]
const fromHorn=(x,z)=>world(682+x,hornBank-z)
const clamp=x=>Math.max(0,Math.min(1,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))

// Reuse the city's authoring primitives. Keep a single patch for each rig,
// then recenter the vertices at its pivot so a whole flock can be instanced.
function model(build){
 const m=new Model()
 m.patch=64
 m.at(16,16,16,0,()=>build(m))
 let mesh
 m.finish(g=>{mesh=g.translate(-16,-16,-16)})
 return mesh
}

// Local +Z is the direction of flight. The pigment attribute's spare fourth
// component names rigid parts. 65 is the body, 56 head, 58 legs, 59 primaries.
function bird(gull){
 return model(m=>{
   const belly=gull?0xf4f3e8:0x81838d,cap=gull?0xfffcf4:0x434352
   const back=gull?0xa8b4bc:0x686b7a,dark=gull?0x292d39:0x30313b
   const feet=gull?0xc79342:0x924544
   m.sphere(0,.112,0,.063,.068,.129,'plain',belly,8,[-.22,0,0])
   m.sphere(0,.139,-.023,.065,.045,.128,'plain',back,7)
   m.sphere(0,.166,.078,.048,.074,.052,'timber',gull?belly:0x39615e,7,[.32,0,0])
   m.sphere(0,.217,.103,.042,.043,.05,'timber',cap,8)
   m.rod([0,.21,.14],[0,.203,gull?.212:.176],.014,'timber',gull?0xdea73b:dark,6,.004)
   for(const s of [-1,1]){
     m.sphere(s*.037,.224,.116,.006,.007,.007,'timber',gull?dark:0xdb9240,5)
     m.sphere(s*.041,.224,.117,.004,.004,.004,'timber',0x161623,4)
     m.rod([s*.021,.078,0],[s*.027,.008,.005],.005,'iron',feet,4)
     for(const k of [-1,1])m.rod([s*.027,.008,.005],[s*.027+k*.012,.003,.033],.003,'iron',feet,3)
     // Inner vanes, swept hand, and splayed dark flight feathers.
     const wing=(u,v)=>[s*(.031+u*.35),.14+.022*sin(u*PI),
       .069+.042*sin(PI*u)-.168*u*u-v*(.196-.071*u)]
     for(let k=0;k<3;k++)m.surface(6,1,(u,v)=>wing(.8*u,(k+v)/3),'linen',k===2&&!gull?dark:back)
     for(let i=0;i<6;i++)m.surface(2,1,(u,v)=>{
       const p=wing(.73+.27*u*(1-.044*i),.166*(i+v*(1.24-.63*u)))
       p[1]+=.001*i
       return p
     },'linen',i<2&&!gull?back:dark)
   }
   m.surface(5,1,(u,v)=>[(u-.5)*(.07+.041*v),.109-.028*v,-.071-.143*v+.019*(u-.5)**2],'plain',gull?belly:dark)
 })
}

const light = `
uniform float daylight;
uniform vec3 sun;
varying vec3 P,pigment;
vec3 tintAt(vec3 n,float transmission,float direct){
 vec3 ray=P-cameraPosition;
 float d=length(ray),a=smoothstep(.01,.36,sun.y);
 float facing=clamp(dot(normalize(ray),sun),0.,1.);
 vec3 lightColor=mix(vec3(1.45,.567,.252),vec3(1.14,.951,.747),a);
 vec3 sky=mix(vec3(.181,.153,.136),vec3(.366,.487,.709),.5+.5*n.y);
 float incident=max(0.,dot(n,sun))+transmission*max(0.,-dot(n,sun));
 vec3 rgb=pow(pigment,vec3(2.16))*(sky+lightColor*(.83+1.34*a)*incident*direct);
 vec3 haze=vec3(.287,.371,.49)+vec3(.37,.187,.088)*pow(facing,3.);
 float mist=1.-exp(-(.00054+.0011*smoothstep(91.,339.,d))*d*(1.+.25*facing));
 return mix(rgb,haze,mist)*max(.36,daylight);
}
`

function flock(U,gull,count){
 const g=bird(gull)
 const pose=new T.InstancedBufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage)
 g.setAttribute('pose',pose)
 const material=new T.ShaderMaterial({
   side:T.DoubleSide,uniforms:U,
   vertexShader:`
   attribute vec4 tint,pose;
   varying vec3 P,pigment;
   // Rotate around the shoulder first. The wrist bends independently,
   // trailing the humerus through each power stroke and recovery.
   mat2 rot(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
   void main(){
     vec3 p=position;
     float spread=pose.x,beat=pose.y,flex=pose.z;
     if(tint.a==59.){
       float span=abs(p.x)-.031;
       float hand=max(0.,span-.187);
       vec2 v=rot(beat)*(vec2(span-hand,p.y-.14)+rot(flex)*vec2(hand,0.));
       vec3 open=vec3(sign(p.x)*(.031+v.x),.14+v.y,p.z);
       vec3 shut=vec3(sign(p.x)*(.055+.014*sin(7.*span)),.151+p.z*.21,.06-span*.78);
       p=mix(shut,open,spread);
     }
     if(tint.a==56.)p.yz=vec2(.119,.05)+rot(pose.w)*(p.yz-vec2(.119,.05));
     if(tint.a==58.)p.yz=vec2(.081,0.)+rot(1.27*spread)*(p.yz-vec2(.081,0.));
     pigment=tint.rgb*(.91+.09*fract(float(gl_InstanceID)*.752));
     P=(instanceMatrix*vec4(p,1.)).xyz;
     gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }`,
   fragmentShader:light+`
   uniform mat4 closeSpace;
   uniform sampler2D shadeNear;
   void main(){
     vec3 n=normalize(cross(dFdx(P),dFdy(P)));
     vec3 c=(closeSpace*vec4(P,1.)).xyz*.5+.5;
     float shadow=1.;
     if(all(lessThan(abs(c-.5),vec3(.495))))
       shadow=smoothstep(-.00018,.00018,texture2D(shadeNear,c.xy).r-c.z);
     gl_FragColor=vec4(tintAt(n,.14,shadow),1.);
   }`
 })
 const mesh=new T.InstancedMesh(g,material,count)
 mesh.name=gull?'Gulls':'Rock doves'
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 mesh.frustumCulled=false // dynamically compact the nearby subset below
 return mesh
}

function shadows(count){
 const g=new T.PlaneGeometry(.37,.48).rotateX(-PI/2)
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,
   polygonOffsetFactor:-1,polygonOffsetUnits:-1,
   vertexShader:`varying vec2 at;void main(){
     at=uv*2.-1.;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);
   }`,
   fragmentShader:`varying vec2 at;void main(){
     gl_FragColor=vec4(.019,.014,.016,.58*pow(max(0.,1.-dot(at,at)),2.2));
   }`})
 const mesh=new T.InstancedMesh(g,m,count)
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 mesh.name='Dove contact shadows'
 mesh.frustumCulled=false
 return mesh
}

const airborne=[
 // point, population, ellipse axes, height, vertical excursion, angular speed
 [[0,26],12,64,85,41,5,.151],[[4,123],5,34,15,20,2,.27],
 [[447,205],7,77,41,40,5,-.155],[[493,576],9,54,48,32,6,.184],
 [fromPort(0,52),7,28,6,sea+5.6,3.1,.387,fromPort,52],
 [fromHorn(-5,47),8,24,5,sea+7,4.2,.417,fromHorn,47],
 [fromPort(0,79),8,71,37,sea+24,4,.169,fromPort,79],
 [fromHorn(0,86),9,74,29,sea+26,4,-.153,fromHorn,86]
]
const feeding=[
 // centres on open pavement along the approach, in the forecourt,
 // in the market and on the edge of the Hippodrome
 [0,102,0,6],[.42,59,.018,5],[29,148,0,4],[361,221,.016,5]
]



// Separate lanes avoid the surviving breakwater, shoal, and anchored craft.
// Both are in open water, beyond the walkable mesh and its collision index.
const lanes=[[fromPort,fromPort(0,102),102,0],[fromHorn,fromHorn(0,127),127,.74]]


