import * as T from 'three'
import fragmentShader from './city.frag?raw'
import {skin} from './shell.js'
import {district,cityIndex,outdoor} from './district.js'
import {rng} from './model.js'
const u=value=>({value})
const vertexShader=`
attribute vec4 tint;
varying vec3 P,N;varying vec2 U;varying vec4 shade;
uniform float epoch,time;
void main(){
  shade=tint;U=uv;N=normal;P=position;
  if(tint.a==66.)P.x+=.048*sin(.7*P.x+.6*P.z+time*1.32)*sin(.48*P.y);
  if(tint.a==65.&&epoch>1.5&&length(P.xz-vec2(103.,34.))<11.&&P.y>.8)
   P+=vec3(.064*sin(time*4.+P.z),.085*sin(time*7.+P.x+P.y),.04*cos(time*6.+P.y));
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
function sky(U){
 const mesh=new T.Mesh(new T.SphereGeometry(516,48,24),new T.ShaderMaterial({
  uniforms:U,side:T.BackSide,depthWrite:false,
  vertexShader:`varying vec3 ray;void main(){
    ray=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
    gl_Position.z=gl_Position.w*.99999994;
  }`,
  fragmentShader:`uniform sampler2D skyMap;uniform vec3 sun;
  uniform float daylight,inside,time;varying vec3 ray;
  float hash(vec2 x){
   vec3 a=fract(vec3(x.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);
  }
  float wisp(vec2 p){
   vec2 i=floor(p),v=fract(p);v*=v*(3.-2.*v);
   return mix(mix(hash(i),hash(i+vec2(1.,0.)),v.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),v.x),v.y);
  }
  float billow(vec2 p){
   float a=0.,w=.52;
   for(int i=0;i<6;i++){a+=w*wisp(p);p=mat2(1.91,.72,-.72,1.91)*p+vec2(17.,8.);w*=.49;}
   return a;
  }
  void main(){
    vec3 r=normalize(ray);
    if(inside>.5){
     vec3 p=cameraPosition+r*((44.73-cameraPosition.z)/r.z);
     if(r.z<0.||abs(p.x)>2.054||p.y<0.||p.y>5.38)discard;
    }
    float y=atan(r.x,r.z)-atan(sun.x,sun.z);
    float alt=smoothstep(.01,.68,sun.y);
    vec3 c=textureLod(skyMap,vec2(.5972+y*.159155,.5+asin(clamp(r.y,-1.,1.))*.31831),.74).rgb;
    c=c*c*c*3.36;
    c*=mix(vec3(1.25,.74,.61),vec3(.456,.792,1.25),alt);
    float d=max(0.,dot(r,sun));
    vec3 disk=vec3(1.,.656,.33)*(65.*smoothstep(.99992,.999974,d)+2.34*pow(d,195.)+.72*pow(d,29.));
    vec2 p=r.xz/(.041+max(.0,r.y));
    p=p*vec2(1.16,3.1)+vec2(.002*time,3.18);
    float vapor=billow(p);
    float cloud=smoothstep(.50,.788,vapor)*smoothstep(.012,.19,r.y);
    vec3 ice=mix(vec3(.88,.524,.294),vec3(1.22,1.19,1.18),alt);
    c=mix(c,ice*(.62+.64*smoothstep(.56,.63,vapor))+.46*pow(d,7.),.57*cloud);
    c+=disk*(1.-.39*cloud);
    // The far hills use azimuth, independent of the camera position.
    vec2 a=normalize(r.xz+vec2(.0001));
    float ridge=.062*billow(a*4.)+.004*wisp(a*118.)-.016;
    c=mix(c,vec3(.488,.458,.508)+pow(d,4.)*vec3(.362,.184,.125),.61*(1.-smoothstep(ridge-.012,ridge,r.y)));
    float fore=.058*billow(a*10.)+.006*wisp(a*361.)-.044;
    c=mix(c,vec3(.333,.352,.41)+.049*wisp(a*297.),.52*(1.-smoothstep(fore-.01,fore,r.y)));
    c=mix(vec3(.482,.494,.537),c,smoothstep(-.124,-.022,r.y));
    gl_FragColor=vec4(c*max(.48,daylight),1.);
  }`
 }))
 mesh.frustumCulled=false;mesh.renderOrder=6
 return mesh
}
function birds(U){
 const rnd=rng(143),vertices=[],times=[]
 for(let j=0;j<49;j++){
   const phase=rnd()*6.283,ht=rnd()*14,turn=rnd()*6.28,d=47+rnd()*48
   for(const s of [-1,1])for(const [x,y,z] of [[0,0,.186],[.37,.124,.06],[0,0,-.282],[.37,.124,.06],[.82,.018,-.168],[0,0,-.282]]){
     vertices.push(s*x,y,z)
     times.push(phase,ht,turn,d)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('orbit',new T.Float32BufferAttribute(times,4))
 const b=new T.Mesh(g,new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,
  vertexShader:`uniform float time;attribute vec4 orbit;varying float v;
   void main(){
    vec3 p=position;
    float spin=orbit.z+time*.095;
    float flap=sin(time*15.4+orbit.x)*smoothstep(-.62,.4,sin(time*1.6+orbit.z*7.));
    p.y+=abs(p.x)*(.1+.48*flap);
    vec3 loc=vec3(orbit.w,21.+orbit.y+2.1*sin(spin*3.),0.)+p;
    vec3 pt=vec3(loc.x*cos(spin)-loc.z*sin(spin),loc.y,loc.x*sin(spin)+loc.z*cos(spin)+25.);
    gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);
    v=.11+.09*flap+.00185*distance(pt,cameraPosition);
   }`,
  fragmentShader:`varying float v;uniform float inside;void main(){if(inside>.5)discard;gl_FragColor=vec4(v,v,v,1.);}`
 }))
 b.frustumCulled=false;return b
}
function occlusion(bounds){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=1536
 const c=canvas.getContext('2d')
 c.fillStyle='#000';c.fillRect(0,0,1536,1536)
 c.scale(1536/414,1536/414);c.translate(187,173)
 for(const [blur,alpha] of [[14,.57],[3,.89]]){
   c.shadowBlur=blur;c.fillStyle=c.shadowColor='rgba(255,255,255,'+alpha+')'
   for(const {x,z,c:cos,s,w,d,y} of bounds){
    if(y>2)continue
    c.save();c.translate(x,z);c.rotate(-Math.atan2(s,cos))
    c.fillRect(-w,-d,w*2,d*2);c.restore()
   }
 }
 const tex=new T.CanvasTexture(canvas);tex.flipY=false;return tex
}
function surface(body){
 const {color,fabric}=body.attributes
 const group=[50,52,55,65,56,53],tints=new Float32Array(4*color.count)
 for(let i=0;i<color.count;i++){
   for(let j=0;j<3;j++)tints[4*i+j]=Math.pow(color.array[3*i+j],1/2.2)
   tints[4*i+3]=fabric.array[i]===3&&color.array[3*i]<.03?57:group[fabric.array[i]]??65
 }
 body.setAttribute('tint',new T.BufferAttribute(tints,4))
 body.deleteAttribute('color');body.deleteAttribute('fabric')
 return body
}
function shadowTarget(n){
 return new T.WebGLRenderTarget(n,n,{depthTexture:new T.DepthTexture(n,n,T.UnsignedIntType),format:T.RedFormat})
}
export async function exterior(renderer,base){
 const scene=new T.Scene(),sets=new Map()
 const atlas=await Promise.all(['city.jpg','sky.jpg','foliage.png'].map(async file=>{
   const name='art/'+file
   const texture=await new T.TextureLoader().loadAsync(window.dawnFiles?.[name]??'./'+name)
   texture.anisotropy=4
   return texture
 }))
 atlas[1].wrapS=T.RepeatWrapping
 const broad=shadowTarget(4096),near=shadowTarget(2048)
 const U={sun:base.sun,stoneMap:base.stoneMap,daylight:base.daylight,epoch:base.epoch,time:base.time,inside:base.inside,
  streetsMap:u(atlas[0]),skyMap:u(atlas[1]),foliageMap:u(atlas[2]),contact:u(null),
  citySpace:u(new T.Matrix4()),closeSpace:u(new T.Matrix4()),shadowMapCity:u(broad.depthTexture),shadeNear:u(near.depthTexture)}
 const mat=new T.ShaderMaterial({vertexShader,fragmentShader,side:T.DoubleSide,uniforms:U})
 const depth=new T.ShaderMaterial({vertexShader,side:T.DoubleSide,colorWrite:false,uniforms:U,
   fragmentShader:`varying vec2 U;varying vec4 shade;uniform sampler2D foliageMap;
   void main(){if(shade.a>65.5&&shade.a<66.5&&texture2D(foliageMap,U).a<.52)discard;gl_FragColor=vec4(1.);}`})
 const vault=sky(U),gulls=birds(U);scene.add(vault,gulls)
 let active,dirty=true,focus=new T.Vector3(),prior=new T.Vector3(),activeYear
 function select(year){
   if(activeYear===year)return active.index
   activeYear=year
   if(active)scene.remove(active.group)
   if(!sets.has(year)){
     const group=new T.Group()
     function emit(g){group.add(new T.Mesh(g,mat))}
     const bounds=district(year,emit)
     for(const g of skin(year))emit(surface(g))
     sets.set(year,{group,index:cityIndex(bounds),shade:occlusion(bounds)})
   }
   active=sets.get(year);scene.add(active.group);U.contact.value=active.shade;dirty=true
   return active.index
 }
 function cast(center,radius,target,matrix){
    const cam=new T.OrthographicCamera(-radius,radius,radius,-radius,.4,750)
    cam.position.copy(center).addScaledVector(U.sun.value,368)
    cam.lookAt(center);cam.updateMatrixWorld()
    matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
    renderer.setRenderTarget(target);renderer.render(scene,cam)
 }
 function prepare(camera){
   const eye=camera.position
   const out=outdoor(eye)
   U.inside.value=out?0:1
   if(!out){
     if(eye.y>6.5||eye.z< -3||eye.x< -32.5)return 0
     const facing=camera.getWorldDirection(new T.Vector3())
     const gate=new T.Vector3(0,2.64,44.73).sub(eye)
     if(gate.length()>4.2&&gate.normalize().dot(facing)<-.05)return 0
   }
   const next=dirty||prior.distanceToSquared(U.sun.value)>.000003
   if(next||focus.distanceToSquared(eye)>81){
     scene.overrideMaterial=depth;vault.visible=gulls.visible=false
     if(next)cast(new T.Vector3(21,8,34),269,broad,U.citySpace.value)
     focus.copy(eye);cast(focus,37,near,U.closeSpace.value)
     prior.copy(U.sun.value);dirty=false
     scene.overrideMaterial=null;vault.visible=gulls.visible=true
   }
   return out?2:1
 }
 return {select,prepare,scene}
}
