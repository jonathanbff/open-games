import * as T from 'three'
import fragmentShader from './city.frag?raw'
import {skin} from './shell.js'
import {district,cityIndex,outdoor} from './district.js'
import {rng,Model} from './model.js'
import {segments,ws,ground,segment,itinerary} from './peninsula.js'
import {terrain,tile,tileCenter} from './neighborhoods.js'
import {northShore} from './horizon.js'
import {coastStone} from './boulevard.js'
const u=value=>({value})
const vertexShader=`
attribute vec4 tint;
varying vec3 P,N;varying vec2 U;varying vec4 shade;
uniform float epoch,time;
void main(){
  shade=tint;U=uv;N=normal;P=position;
  if(tint.a==59.&&U.y>1.99){
    float flap=clamp(U.y-2.,0.,1.);
    float phase=1.67*time+.37*P.x+.23*P.z;
    float wind=(.091*sin(phase)+.032*sin(phase*2.3+6.*U.x-3.*flap))*flap;
    P.xz+=N.xz*wind;
    P.y+=.42*wind*wind;
  }
  if(tint.a==59.&&P.y>-21.6&&length(P.xz-vec2(2078.8,1238.34))<289.)P.x+=.057*sin(P.z*1.91+P.y*1.21+time*2.6);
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
    if(distance(cameraPosition.xz,vec2(2078.8,1238.34))<413.)pt+=vec3(2078.,-25.,1213.);
    gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);
    v=.11+.09*flap+.00185*distance(pt,cameraPosition);
   }`,
  fragmentShader:`varying float v;uniform float inside;void main(){if(inside>.5)discard;gl_FragColor=vec4(v,v,v,1.);}`
 }))
 b.frustumCulled=false;return b
}
function occlusion(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=768
 const ctx=canvas.getContext('2d')
 const tex=new T.CanvasTexture(canvas);tex.flipY=false
 const focus=new T.Vector2(-999,-999)
 function rebuild(index,x,z){
   focus.set(x,z)
   ctx.setTransform(1,0,0,1,0,0)
   ctx.shadowBlur=0
   ctx.fillStyle='#000';ctx.fillRect(0,0,768,768)
   ctx.scale(4,4);ctx.translate(96-x,96-z)
   const local=new Set()
   for(let i=-7;i<=7;i++)for(let j=-7;j<=7;j++)for(const b of index(x+i*16,z+j*16))local.add(b)
   // Draw all footprints as a compound path to run each blur only once.
   ctx.beginPath()
   for(const b of local){
    if(b.y>2||b.w+b.d<.33)continue
    ctx.save();ctx.translate(b.x,b.z);ctx.rotate(-Math.atan2(b.s,b.c))
    ctx.rect(-b.w,-b.d,2*b.w,2*b.d);ctx.restore()
   }
   for(const [blur,alpha] of [[15,.61],[3,.84]]){
    ctx.shadowBlur=blur;ctx.fillStyle=ctx.shadowColor='rgba(255,255,255,'+alpha+')';ctx.fill()
   }
   tex.needsUpdate=true
 }
 return {tex,focus,rebuild}
}
function roadMap(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=3072
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='black';ctx.fillRect(0,0,3072,3072)
 ctx.scale(3072/5400,3072/5400);ctx.translate(600,3000)
 ctx.lineCap='round';ctx.lineJoin='round'
 for(const line of segments){
    ctx.beginPath()
    ctx.moveTo(...ws(line.x,line.z));ctx.lineTo(...ws(...line.pos(line.len)))
    for(const [offset,color] of [[6,'#714200'],[2,'#db7500'],[0,'#ffe300']]){
      ctx.lineWidth=(line.i===0?18:line.i<3?13:9)+offset;ctx.strokeStyle=color;ctx.stroke()
    }
 }
 const image=new T.CanvasTexture(canvas);image.flipY=false
 return image
}
function routes(){
  // Directional marks on the paving only when explicitly requested.
  const points=[]
  let d=1
  for(let i=1;i<itinerary.length;i++){
    const line=segment(itinerary[i-1],itinerary[i])
    for(;d<line.len;d+=4.5){
      const [x,z]=line.pos(d)
      const height=ground(x,z)+.154
      for(const k of [-1,1])for(const [u,v] of [[0,0],[-.43,k*.31],[-.25,k*.31],[0,0],[-.25,k*.31],[.18,0]]){
        points.push(x+line.u*u-line.v*v,height,z+line.v*u+line.u*v)
      }
    }
    d-=line.len
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  const strip=new T.Mesh(g,new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:false,
    vertexShader:`varying vec3 at;
      void main(){at=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 at;void main(){
      float d=distance(at,cameraPosition);
      gl_FragColor=vec4(2.6,1.42,.28,.93*smoothstep(.75,2.4,d)*(1.-smoothstep(16.,39.,d)));
    }`
  }))
  strip.renderOrder=11
  strip.visible=false
  return strip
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
 const ao=occlusion()
 const lanterns=Array.from({length:3},()=>new T.Vector3(0,-500,0))
 const U={lanterns:u(lanterns),contactCenter:u(ao.focus),roadMap:u(roadMap()),floorAltitude:u(0),sun:base.sun,stoneMap:base.stoneMap,daylight:base.daylight,epoch:base.epoch,time:base.time,inside:base.inside,
  streetsMap:u(atlas[0]),skyMap:u(atlas[1]),foliageMap:u(atlas[2]),contact:u(ao.tex),
  citySpace:u(new T.Matrix4()),closeSpace:u(new T.Matrix4()),shadowMapCity:u(broad.depthTexture),shadeNear:u(near.depthTexture)}
 // The downsampled atmospheric pass shares the street depth maps.
 base.streetShadow=U.shadeNear
 base.streetSpace=U.closeSpace
 const mat=new T.ShaderMaterial({vertexShader,fragmentShader,side:T.DoubleSide,uniforms:U})
 const depth=new T.ShaderMaterial({vertexShader,side:T.DoubleSide,colorWrite:false,uniforms:U,
   fragmentShader:`varying vec2 U;varying vec4 shade;uniform sampler2D foliageMap;
   void main(){if(shade.a>65.5&&shade.a<66.5&&texture2D(foliageMap,U).a<.52)discard;gl_FragColor=vec4(1.);}`})
 const vault=sky(U),gulls=birds(U);scene.add(vault,gulls)
 const landscape=new T.Group()
 for(const g of terrain())landscape.add(new T.Mesh(g,mat))
 const arrows=routes()
 const sea=new T.PlaneGeometry(13200,13200,1,1)
 sea.rotateX(-Math.PI/2);sea.translate(1400,-27.1,1520)
 sea.setAttribute('tint',new T.Float32BufferAttribute(Array(4).fill([.3,.4,.6,71]).flat(),4))
 const ocean=new T.Mesh(sea,mat)
 scene.add(landscape,ocean,arrows)
 const stone=new Model()
 coastStone(stone)
 stone.finish(g=>scene.add(new T.Mesh(g,mat)))
 let active,dirty=true,focus=new T.Vector3(),prior=new T.Vector3(),activeYear
 const shadowOrigin=new T.Vector3(-800,0,-900)
 const stream=new Map(),quarters=new T.Group()
 scene.add(quarters)
 function free(key){
   const batch=stream.get(key)
   for(const mesh of batch.group.children)mesh.geometry.dispose()
   quarters.remove(batch.group)
   stream.delete(key)
 }
 function select(year){
   if(activeYear===year)return active.index
   activeYear=year
   if(active)scene.remove(active.group,active.shore)
   for(const key of stream.keys())free(key)
   if(!sets.has(year)){
     const group=new T.Group()
     function emit(g,kind){
        if(kind==='port')g.translate(0,-26,0)
        if(kind==='relief'){
          const p=g.attributes.position
          for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+ground(p.getX(i),p.getZ(i)))
        }
        group.add(new T.Mesh(g,mat))
     }
     const bounds=district(year,emit)
     for(const g of skin(year))emit(surface(g))
     sets.set(year,{group,index:cityIndex(bounds),lots:bounds.lots,shore:northShore(year,U)})
   }
   active=sets.get(year);scene.add(active.group,active.shore);dirty=true
   return active.index
 }
 let nextWork=[],streamX=1e4,streamZ=1e4
 function populate(x,z){
    const d=Math.hypot(x-streamX,z-streamZ)
    if(d>15||dirty){
      streamX=x;streamZ=z;nextWork=[]
      const cx=Math.floor(x/84),cz=Math.floor(z/84)
      for(const [id,b] of stream)if(Math.hypot(x-b.x,z-b.z)>471)free(id)
      for(let i=cx-5;i<=cx+5;i++)for(let j=cz-5;j<=cz+5;j++){
        const id=i*1024+j,lots=active.lots.get(id)
        if(!lots)continue
        const px=tileCenter(i),pz=tileCenter(j),dist=Math.hypot(x-px,z-pz)
        if(dist>421)continue
        const current=stream.get(id),rich=dist<(current?.rich?181:125)
        if(current&&current.rich===rich)continue
        nextWork.push({id,lots,x:px,z:pz,dist,rich})
      }
      nextWork.sort((a,b)=>b.dist-a.dist)
    }
    const until=performance.now()+3.6
    while(nextWork.length){
      if(nextWork.at(-1).dist>183&&performance.now()>until)break
      const b=nextWork.pop()
      if(stream.has(b.id))free(b.id)
      const group=b.group=new T.Group()
      tile(b.lots,activeYear,b.rich,g=>group.add(new T.Mesh(g,mat)))
      stream.set(b.id,b);quarters.add(group)
    }
 }
 function cast(center,radius,target,matrix){
    const cam=new T.OrthographicCamera(-radius,radius,radius,-radius,.4,750)
    cam.position.copy(center).addScaledVector(U.sun.value,368)
    cam.lookAt(center);cam.updateMatrixWorld()
    matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
    renderer.setRenderTarget(target);renderer.render(scene,cam)
 }
 let closed=false
 function prepare(camera){
   if(closed){U.inside.value=1;return 0}
   const eye=camera.position
   const out=outdoor(eye)
   U.inside.value=out?0:1
   if(!out){
     if(eye.y>6.5||eye.z< -3||eye.x< -32.5)return 0
     const facing=camera.getWorldDirection(new T.Vector3())
     const gate=new T.Vector3(0,2.64,44.73).sub(eye)
     if(gate.length()>4.2&&gate.normalize().dot(facing)<-.05)return 0
   }
   populate(eye.x,eye.z)
   U.floorAltitude.value=out?ground(eye.x,eye.z):0
   if(dirty||Math.hypot(eye.x-ao.focus.x,eye.z-ao.focus.y)>53)ao.rebuild(active.index,eye.x,eye.z)
   const next=dirty||prior.distanceToSquared(U.sun.value)>.000003||eye.distanceToSquared(shadowOrigin)>3600
   if(next||focus.distanceToSquared(eye)>81){
     const lights=active.index.bounds.glows
     if(lights?.length){
       for(const l of lights)l.dist=(eye.x-l.x)**2+(eye.z-l.z)**2
       lights.sort((a,b)=>a.dist-b.dist)
     }
     for(let j=0;j<3;j++){
       const l=lights?.[j]
       if(l)lanterns[j].set(l.x,l.y,l.z)
       else lanterns[j].set(0,-500,0)
     }
     scene.overrideMaterial=depth;vault.visible=gulls.visible=false
     active.shore.visible=landscape.visible=ocean.visible=arrows.visible=false
     if(next){
       shadowOrigin.copy(eye)
       cast(shadowOrigin,240,broad,U.citySpace.value)
     }
     focus.copy(eye);cast(focus,37,near,U.closeSpace.value)
     prior.copy(U.sun.value);dirty=false
     scene.overrideMaterial=null;vault.visible=gulls.visible=landscape.visible=ocean.visible=true
   }
   const [w,h]=ws(eye.x,eye.z)
   active.shore.visible=out&&h<(-210-w*.235)
   arrows.visible=guided&&out
   return out?2:1
 }
 let guided=false
 return {select,prepare,scene,shut(value){closed=value},get guided(){return guided},guide(value){guided=value}}
}
