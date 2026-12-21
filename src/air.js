import * as T from 'three'
import {rng} from './model'
function field(scene,positions,U,vertexShader,fragmentShader,order=1){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions.flatMap(a=>a.slice(0,3)),3))
 g.setAttribute('size',new T.Float32BufferAttribute(positions.map(a=>a[3]),1))
 const points=new T.Points(g,new T.ShaderMaterial({uniforms:U,vertexShader,fragmentShader,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 points.frustumCulled=false;points.renderOrder=order;scene.add(points)
 return points
}
// Separate, steady coronas for the modern glass lamps. Move the sprites
// just to the front of the glass so nearer objects still occlude them.
export function electricHalos(scene,model,U){
 return field(scene,model.flames,U,`
 attribute float size;uniform float resolution;
 void main(){
   vec4 p=viewMatrix*vec4(position,1.);
   p.xyz-=normalize(p.xyz)*.112;
   gl_Position=projectionMatrix*p;
   gl_PointSize=clamp(676.*resolution*size*projectionMatrix[1][1]/(-p.z),5.,490.);
 }`,`
 uniform float oilLevel;
 void main(){
   float r=length(gl_PointCoord-.5);
   float glow=max(0.,.006/(.005+r*r)-.02354);
   gl_FragColor=vec4(vec3(1.,.483,.128)*.42*glow*oilLevel,1.);
 }`,3)
}
export function atmosphere(scene,m,U,withPeople=0){
 const fire=field(scene,[...m.flames,...m.wicks.map(p=>[...p.toArray(),0])],U,`
 attribute float size;uniform float time,resolution;
 varying float beat;varying float scale;
 void main(){
   float seed=position.x*6.42+position.z*10.5;
   beat=.90+.12*sin(time*8.+seed)+.09*sin(13.2*time+13.*seed)+.06*sin(time*21.+seed*2.6);
   vec3 pos=position;pos.x+=.006*sin(time*5.4+seed);pos.y+=.012*beat;
   vec4 p=viewMatrix*vec4(pos,1.);gl_Position=projectionMatrix*p;
   gl_PointSize=size==0.?0.:clamp(395.*resolution*size*projectionMatrix[1][1]/(-p.z),14.*resolution,560.);
   scale=size;
 }`,`
 varying float beat,scale;uniform float oilLevel,epoch;
 void main(){
   if(scale==0.)discard;
   vec2 d=gl_PointCoord-.5;
   float r=length(d);
   float glow=max(0.,.003/(.004+r*r)-.012);
   d.y/=beat;d.x+=sin(d.y*28.)*.002*beat;
   float f=length(vec2(d.x*(2.35-9.*d.y),d.y));
   vec3 c=vec3(1.,.208,.024)*glow*beat*(epoch<.5?.62:.35);
   c+=vec3(5.,1.53,.132)*(1.-smoothstep(.038,.083,f));
   c+=vec3(17.,11.,3.)*(1.-smoothstep(.018,.048,f));
   gl_FragColor=vec4(c*oilLevel,1.);
 }`,3)
 const dust=[],random=rng(674)
 for(let i=0;i<6800;i++)dust.push([64*random()-32,random()*24,random()*78-36,random()])
 field(scene,dust,U,`
 uniform float time;attribute float size;uniform mat4 sunSpace;uniform sampler2D shadowMapSun;
 varying float lum;
 void main(){
 vec3 p=position+vec3(.17*sin(position.z+time*.25),.26*sin(time*.27+position.x),.13*cos(time*.2+position.y));
 vec4 a=viewMatrix*vec4(p,1.);
 vec3 s=(sunSpace*vec4(p,1.)).xyz*.5+.5;
 lum=(.06+.74*step(s.z,texture2D(shadowMapSun,s.xy).r))*size*(1.-smoothstep(2.,22.,-a.z));
 gl_Position=projectionMatrix*a;gl_PointSize=clamp(13.*size/-a.z,1.,3.4);
 }`,`varying float lum;void main(){gl_FragColor=vec4(vec3(1.,.85,.69)*lum*(1.-smoothstep(.12,.5,length(gl_PointCoord-.5))),1.);}`)
 const smoke=[]
 for(const [x,y,z] of [[4,2,-7],[-6,1,25],[-11,2,1],[10,2,16],[-2.44,1.5,37],[3,1,32]])
   for(let i=0;i<30;i++)smoke.push([x,y,z,i/30+random()*.025])
 field(scene,smoke,U,`
 uniform float time;attribute float size;varying float phase;
 void main(){
 phase=fract(time*.058+size);
 vec3 p=position+vec3(phase*(sin(phase*12.-time*.42)+.15)*.83,phase*5.,.46*phase*cos(size*20.));
 vec4 a=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*a;
 gl_PointSize=clamp((.16+phase)*1180./-a.z,2.,720.);
 }`,`
 varying float phase;uniform float time;
 void main(){
 vec2 p=gl_PointCoord-.5;
 float a=exp(-22.*dot(p,p))*.010*(1.-phase)*smoothstep(0.,.13,phase);
 a*=.7+.3*sin(sin(p.x*12.+time*.3)*2.+p.y*9.+time*.4+phase);
 gl_FragColor=vec4(vec3(.65,.74,.86)*a,1.);
 }`,2)
 // Leave each wisp where it was emitted, even as the thurible swings away.
 const trail=field(scene,Array.from({length:80},(_,i)=>[0,0,0,i/80]),U,`
 uniform float time,resolution;attribute float size;
 varying float age,s;
 void main(){
   s=size;
   age=fract(time*.21+size);
   float t=age*4.76;
   vec3 drift=vec3(.038*t+.035*sin(t*5.-time),.34*t,.016*sin(t*3.)-.038*t);
   vec3 pos=position+drift+t*.029*vec3(sin(time*1.1+age*8.),0.,cos(time-.4+size*6.28));
   vec4 p=viewMatrix*vec4(pos,1.);
   gl_Position=projectionMatrix*p;
   gl_PointSize=clamp((.14+age*.86)*360.*projectionMatrix[1][1]*resolution/-p.z,2.,440.);
 }`,`
 varying float age,s;uniform float time;
 void main(){
   vec2 q=gl_PointCoord-.5;
   float strength=.021*exp(-21.*dot(q,q))*smoothstep(0.,.04,age)*(1.-age);
   strength*=.71+.29*sin(11.*q.x+6.*q.y+sin(age*9.-time)+s*13.);
   gl_FragColor=vec4(vec3(.83,.78,.73)*strength,1.);
 }`,2)
 const origins=trail.geometry.getAttribute('position'),mouth=new T.Vector3()
 let last=-1,seen=false
 const attr=fire.geometry.getAttribute('size')
 return {
   ignite(i){attr.setX(m.flames.length+i,1.18);attr.needsUpdate=true},
   emit(time,censer){
     if(!censer||!trail.visible)return
     const phase=time*.21
     if(seen&&Math.floor(phase*80)===Math.floor(last*80))return
     censer.localToWorld(mouth.set(0,-.406,0))
     for(let i=0;i<80;i++){
       if(!seen||Math.floor(phase+i/80)>Math.floor(last+i/80))origins.setXYZ(i,mouth.x,mouth.y,mouth.z)
     }
     origins.needsUpdate=true;last=phase;seen=true
   },
   people(visible){
     trail.visible=visible;seen=false
     for(let i=m.flames.length-withPeople;i<m.flames.length;i++)attr.setX(i,visible?m.flames[i][3]:0)
     attr.needsUpdate=true
   }
 }
}
