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
function birds(group,U){
 const random=rng(1463)
 const gulls=flock(U,true,48),doves=flock(U,false,16),shade=shadows(16)
 group.add(gulls,doves,shade)
 const patterns=airborne.map(([[x,z],n,w,d,h,dy,speed,chart,offset])=>{
   const start=random()*TAU
   const members=Array.from({length:n},(_,i)=>({
     phase:start-i*.19+random()*.07,beat:random()*TAU,
     altitude:h+(random()-.5)*dy*.54,radius:w+random()*3,scale:1.61+random()*.49
   }))
   return {x,z,d,dy,speed,chart,offset,members}
 })
 const roosts=feeding.flatMap(([x,z,y,n])=>Array.from({length:n},(_,i)=>({
   x:x+(i-(n-1)/2)*.58,z:z+random()*1.58-.79,y,
   turn:random()*TAU,phase:random()*TAU,scale:.85+random()*.16,
   launch:null,landing:1,dir:0,radius:2.3+random()*.66,side:i%2?1:-1,
   height:3.4+random()*2.4,period:3.3+random()*1.12
 })))
 const frame=new T.Object3D()
 function instance(mesh,x,y,z,yaw,pitch,bank,size){
   frame.position.set(x,y,z)
   frame.rotation.set(pitch,yaw,bank,'YXZ')
   frame.scale.setScalar(size)
   frame.updateMatrix()
   mesh.setMatrixAt(mesh.count++,frame.matrix)
 }
 return (eye,t)=>{
   gulls.count=doves.count=shade.count=0
   for(const f of patterns){
     if((eye.x-f.x)**2+(eye.z-f.z)**2>225**2)continue
     for(const b of f.members){
       const a=b.phase+t*f.speed,r=b.radius
       const u=r*sin(a),v=f.d*cos(a),rise=2*a+b.beat
       const [x,z]=f.chart?f.chart(u,f.offset+v):[f.x+u,f.z+v]
       const dx=r*cos(a)*f.speed,dz=-f.d*sin(a)*f.speed
       const [px,pz]=f.chart?f.chart(u+dx,f.offset+v+dz):[x+dx,z+dz]
       const yaw=Math.atan2(px-x,pz-z)
       const flap=smooth(.12+1.36*sin(t*1.34+b.beat))
       const phase=t*16.6+b.beat,roll=Math.sign(f.speed)*(.1+.46*sin(a)**4)
       gulls.geometry.attributes.pose.setXYZW(gulls.count,1,.08+flap*.62*sin(phase),
         -.21+flap*.42*sin(phase-1.6),.72)
       instance(gulls,x,b.altitude+f.dy*sin(rise),z,yaw,-.16*cos(rise),-roll,b.scale)
     }
   }
   for(const b of roosts){
     const dx=b.x-eye.x,dz=b.z-eye.z,d2=dx*dx+dz*dz
     if(d2>46**2){b.launch=null;continue}
     if(b.launch===null&&d2<(2.75+b.phase*.1)**2&&eye.y<4){
       b.launch=t+.027*b.phase
       b.landing=1
       b.dir=Math.atan2(dx,dz)
     }
     let x=b.x,y=b.y,z=b.z,yaw=b.turn,pitch=0,bank=0,open=0
     const dt=b.launch===null?0:Math.max(0,t-b.launch)
     if(dt>0){
       const u=dt/b.period
       // Continue circling rather than settling on the visitor.
       if(u>b.landing-.35&&d2<5**2)b.landing=Math.floor(u+.35)+1
       const left=Math.max(0,b.landing-u)
       const a=left>0?u*TAU*b.side:0,dir=b.dir
       const forward=b.radius*sin(a)*b.side,side=b.radius*(1-cos(a))*b.side
       x+=forward*sin(dir)+side*cos(dir)
       z+=forward*cos(dir)-side*sin(dir)
       const air=smooth(Math.min(u,left)*3.1)
       open=smooth(Math.min(u,left)*18)
       y+=b.height*air
       pitch=-.45*sin(PI*Math.min(1,u*3.1))+.32*sin(PI*Math.min(1,left*3.1))
       const turn=dir-b.turn
       yaw=dir+a-(1-smooth(dt*9))*Math.atan2(sin(turn),cos(turn))
       bank=-.55*air*b.side
       if(left<=0){b.launch=null;b.turn=dir}
     }
     const beat=t*34+b.phase
     const peck=1.48*smooth(5*(sin(t*3+b.phase)-.8))
     doves.geometry.attributes.pose.setXYZW(doves.count,open,.06+.88*sin(beat),-.25+.44*sin(beat-1.8),peck*(1-open)+open*.58)
     instance(doves,x,y,z,yaw,pitch,bank,b.scale)
     if(y-b.y<.35)instance(shade,x,b.y+.003,z,yaw,0,0,b.scale*smooth(1-(y-b.y)/.35))
   }
   for(const m of [gulls,doves,shade]){
     m.visible=m.count>0
     if(!m.visible)continue
     m.instanceMatrix.needsUpdate=true
     if(m.geometry.attributes.pose)m.geometry.attributes.pose.needsUpdate=true
   }
 }
}

// A modest double-ended vessel with a raking yard. Its passenger stays
// seated within the coaming. Sources for the shore are in notes/port.md.
function boat(U){
 const hull=model(m=>{
   const tar=0x3c2920,oak=0x90603a,red=0x963e27
   const point=(u,v,side)=>{
     const t=2*u-1,h=.62+.63*t**4
     return [side*1.29*(1-t*t)*(.53+.47*Math.sin(v*1.78)),v*(h+.8)-.8,t*(4.24+.55*v)]
   }
   for(const side of [-1,1]){
     for(const [lo,hi,c] of [[0,.57,tar],[.57,.76,oak],[.76,.92,red],[.92,.965,0xe2be8d],[.965,1,tar]])
       m.surface(18,1,(u,v)=>point(u,lo+v*(hi-lo),side),'timber',c)
     m.rod([0,-.28,4.4*side],[0,1.52,4.88*side],.098,'timber',tar,6,.061)
   }
   m.surface(18,1,(u,v)=>point(u,.89,2*v-1),'timber',0x66432f)
   // Steering oar and cloak, head and cap of the seated boatman.
   m.rod([.18,1.23,-2.8],[1.11,-.42,-4.81],.041,'timber',oak,5,.088)
   m.sphere(.35,.97,-3.01,.25,.41,.21,'plain',0x786150,7)
   m.sphere(.35,1.39,-2.96,.114,.15,.116,'plain',0x935733,6)
   m.sphere(.35,1.49,-2.96,.141,.088,.14,'plain',0x624039,6)
   const head=[0,6.7,-.05]
   m.rod([0,.32,.75],head,.09,'timber',tar,7,.044)
   for(const side of [-1,1]){
     m.rod([0,1.25,side*4.76],head,.024,'timber',tar,4)
     m.rod([side*1.24,.61,.2],head,.021,'timber',tar,4)
   }
   // Reef seams are cut in local coordinates. Vertex displacement dies
   // away along all edges, so the foot, yard and sheets stay attached.
   const sail=(u,v)=>[.105+.81*sin(PI*u)*sin(PI*v),2.1+u*5.86-v*(.73+u*5.49),
      4.25-u*8.4+v*(-.88+u*2.4),u,v]
   m.rod(sail(-.046,0).slice(0,3),sail(1.045,0).slice(0,3),.068,'timber',oak,8,.054)
   for(const u of [0,1])m.rod(sail(u,1).slice(0,3),[0,1.26,4.63-9.26*u],.02,'timber',tar,4)
   for(let i=0;i<14;i++)
     m.surface(2,8,(u,v)=>sail((i+u)/14,v),'linen',
        i===1||i===12?red:i%2?0xe7d6b7:0xf3e0bd)
 })
 const material=new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,
   vertexShader:`
   uniform float time;
   varying vec3 P,pigment;
   varying float linen;
   attribute vec4 tint;
   void main(){
     vec3 p=position;
     linen=step(58.5,tint.a)*(1.-step(59.5,tint.a));
     float t=time*2.5;
     float ripple=sin(uv.x*19.+uv.y*3.-t*1.8);
     if(linen>.5)p.x+=sin(uv.x*3.141593)*sin(uv.y*3.141593)*(.22*sin(t-uv.x*3.)+.067*ripple);
     pigment=tint.rgb;
     P=(modelMatrix*vec4(p,1.)).xyz;
     gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }`,
   fragmentShader:light+`
   varying float linen;
   void main(){
     vec3 n=normalize(cross(dFdx(P),dFdy(P)));
     gl_FragColor=vec4(tintAt(n,.58*linen,1.),1.);
   }`
 })
 const mesh=new T.Mesh(hull,material)
 mesh.name='Coastal sailboat'
 return mesh
}

function wake(U){
 const g=new T.PlaneGeometry(16,26).rotateX(-PI/2).translate(0,0,-6)
 const mesh=new T.Mesh(g,new T.ShaderMaterial({
   uniforms:U,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetUnits:-1,
   vertexShader:`varying vec2 p;void main(){
     p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
   fragmentShader:`
   uniform float time,daylight;
   varying vec2 p;
   void main(){
     float crest=sin(p.y*5.+sin(p.x*7.)+time*3.);
     float wave=sin(p.x*17.-p.y*8.-time*5.+crest);
     float dist=4.5-p.y,along=smoothstep(.0,1.,dist)*(1.-smoothstep(6.,23.,dist));
     float side=abs(p.x)-.3*dist+.13*wave;
     float ridge=exp(-4.*abs(side))+.45*exp(-5.*abs(side+.83));
     float wash=along*(ridge+.15*exp(-.7*abs(p.x)))*(.44+.18*crest+.17*wave);
     float contact=max(0.,1.-dot(p*vec2(.41,.154),p*vec2(.41,.154)));
     gl_FragColor=vec4(mix(vec3(.012,.027,.029),vec3(.69,.79,.8)*max(.36,daylight),smoothstep(.0,.46,wash)),
                       .69*max(wash,contact*contact));
   }`
 }))
 mesh.name='Bow waves'
 return mesh
}

// Separate lanes avoid the surviving breakwater, shoal, and anchored craft.
// Both are in open water, beyond the walkable mesh and its collision index.
const lanes=[[fromPort,fromPort(0,102),102,0],[fromHorn,fromHorn(0,127),127,.74]]
function crossing(group,U){
 const vessel=boat(U),foam=wake(U)
 group.add(vessel,foam)
 return (eye,t)=>{
   const lane=lanes.find(([, [x,z]])=>(x-eye.x)**2+(z-eye.z)**2<316**2)
   vessel.visible=foam.visible=!!lane
   if(!lane)return
   const [map,,depth,slope]=lane
   const a=.031*t-.18
   const x=51*sin(a),z=depth+slope*x-14*cos(a)
   const [X,Z]=map(x,z),dx=51*cos(a)
   const [nextX,nextZ]=map(x+dx,z+dx*slope+14*sin(a))
   const heading=Math.atan2(nextX-X,nextZ-Z)
   vessel.position.set(X,sea+.054*sin(t*1.54)+.019*sin(t*3.33),Z)
   vessel.rotation.set(.014*sin(t*1.71),heading,.043*sin(t*1.23+.54),'YXZ')
   foam.position.set(X,sea+.014,Z)
   foam.rotation.y=heading
 }
}

export function livingCity(U){
 const group=new T.Group()
 group.name='City life'
 group.visible=false
 const flight=birds(group,U),sail=crossing(group,U)
 return {group,update(eye,active,t){
   group.visible=active
   if(!active)return
   flight(eye,t)
   sail(eye,t)
 }}
}

