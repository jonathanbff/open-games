import * as T from 'three'
import { courtBatch,seedRandom,tau } from '../lands/court-batch.js'
import { galleryGlass } from '../glass.js'
import { weather } from '../lands/watch-landscape.js'
import { ground,passage } from './keep-masonry.js'
import { emberCourt } from './keep-ember.js'
import { cloisterCourt,royalCourt } from './keep-cathedral.js'

const {abs,sin,cos,max,min,PI}=Math
const clamp=x=>max(0,min(1,x))

function brocade(){
  const w=256,h=512,pixels=new Uint8Array(w*h*4)
  for(let i=0;i<w;i++)for(let j=0;j<h;j++){
    const x=abs(i/w-.5),y=j/h,t=j/w-1.14
    const edge=min(.5-x,min(y,1-y)*2)
    const ray=Math.atan2(t,x),r=Math.hypot(t,x)
    const crown=x<.294&&t>-.15&&t<.055+.188*abs(cos(10.7*x))**6
    const spire=(x<.028&&t>.12&&t<.309)||(abs(t-.261)<.024&&x<.069)
    const ring=abs(r-.365)<.013||(abs(r-.398)<.012&&cos(ray*50)>.09)
    const decoration=edge<.019||abs(edge-.065)<.011||
      (abs(edge-.041)<.02&&cos(j*.25+i*.23)>.4)
    const color=crown||spire||ring||decoration?.98:.01
    const v=.84+.063*sin(j*2.63)+.069*cos(i*2.61)+.057*sin(tau*x*4)
    const k=4*(j*w+i)
    pixels[k]=(151+101*color)*v
    pixels[k+1]=(19+174*color)*v
    pixels[k+2]=(29+72*color)*v
    pixels[k+3]=255
  }
  const map=new T.DataTexture(pixels,w,h)
  map.colorSpace=T.SRGBColorSpace
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true
  return new T.MeshStandardMaterial({map,roughness:.97,emissive:0x200203})
}

function palette(source){
  const mat=(key,color,roughness,scale=.55)=>{
    const m=source[key].clone()
    m.name=key
    m.color.set(color)
    m.roughness=roughness
    m.normalScale.setScalar(scale)
    return m
  }
  const m={
    stone:mat('stone',0xd0c7bf,.94,1.17),trim:mat('trim',0xd3c8bb,.81,.94),
    dark:mat('dark',0x797580,.69),plaster:mat('trim',0xffead6,.98),
    cobble:mat('marble',0xd9d6d2,.67,.91),polished:mat('marble',0xc8bfbb,.39,.157),
    slate:mat('marble',0x606d8b,.81,.72),maroon:mat('marble',0xb2483a,.6,.24),
    oak:mat('wood',0xa6927d,.84),wood:mat('wood',0xe3c19e,.68),
    iron:mat('dark',0x605457,.428,.52),gold:mat('gold',0xe1a556,.39),banner:brocade(),
    leaf:new T.MeshLambertMaterial({color:0xffffff}),
    rich:new T.MeshStandardMaterial({color:0xffffff,roughness:.73}),
    light:new T.MeshBasicMaterial({color:new T.Color(3.91,1.161,.23)}),
    coal:new T.MeshBasicMaterial({color:new T.Color(3.28,1.14,.228)}),
    void:new T.MeshBasicMaterial({color:0x0d0d16}),
    jewel:new T.MeshBasicMaterial({color:new T.Color(2.7,2.1,2.23)}),
    glass:typeof document==='undefined'?new T.MeshBasicMaterial():galleryGlass()
  }
  m.iron.metalness=.6
  m.gold.metalness=.72
  m.gold.emissive.setHex(0x241004)
  m.glass.fog=true
  m.glass.color.multiplyScalar(.62)
  for(const k of ['light','coal','void','glass','jewel','polished','cobble'])m[k].userData.casts=false
  return m
}

function dusk(scene,sunward,m) {
  const random=seedRandom(9824), {map,noise}=weather(random)
  const uniforms={daystar:{value:sunward},clouds:{value:map},time:{value:0},wrath:{value:0},dusk:{value:0}}
  const dome=new T.Mesh(new T.SphereGeometry(2,36,15),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms,
    vertexShader:`varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
        gl_Position.z=gl_Position.w*.999999;
      }`,
    fragmentShader:`
      uniform sampler2D clouds;
      uniform vec3 daystar;
      uniform float time,wrath,dusk;
      varying vec3 ray;
      float fogbank(vec2 p){
        float n=0.,k=.503;
        for(int i=0;i<5;i++){
          n+=k*texture2D(clouds,p/256.).r;
          p=mat2(1.51,1.41,-1.41,1.51)*p+7.6;
          k*=.506;
        }
        return n;
      }
      void main(){
        vec3 r=normalize(ray);
        float h=max(r.y,0.), d=length(r-daystar);
        vec2 p=r.xz/(h+.17)*vec2(4.7,8.41)+vec2(2.1-time*.027,6.19);
        float n=fogbank(p),m=fogbank(p*1.413+3.26*n);
        vec3 fire=mix(vec3(1.85,.622,.341),vec3(2.3,.198,.053),wrath);
        vec3 dark=mix(vec3(.071,.101,.198),vec3(.082,.044,.117),wrath);
        vec3 c=mix(fire,dark,smoothstep(.02,.638,h));
        vec3 smoke=mix(dark*.387,mix(fire*.515,vec3(.508,.391,.567),dusk),clamp(1.38-1.118*n,0.,1.));
        c=mix(c,smoke,smoothstep(.31,.714,m*.27+n*.73));
        c+=fire*(.816*exp(-d*2.)*(1.09-.818*n)+1.648*exp(-d*8.));
        c=mix(c,c*vec3(.42,.639,.98),dusk*.82);
        c+=vec3(6.5,3.,1.46)*(1.-smoothstep(.041,.049,d))*(1.-.79*n);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }))
  dome.name='Cinders over the valley'
  dome.frustumCulled=false
  dome.renderOrder=4
  scene.add(dome)
  const b=courtBatch(scene)
  const ridge=new T.MeshBasicMaterial()
  for(let i=0;i<2;i++) {
    b.grid(ridge,475,6,(u,v)=>{
      const a=tau*u,dx=sin(a),dz=cos(a)
      const f=noise(14*dx+v,14*dz+i*3),n=noise(35*dx,35*dz+v)
      const d=(i?135:179)+v*31+8*f
      const h=(i?21:44)+43*f+n*16+16*sin(5*a+i)
      return [dx*d,-12+v*h,-32+dz*d,u,v,.53+.41*v+.19*n,i?0x443c54:0x846069]
    })
  }
  for(const mesh of b.finish()){
    mesh.material.fog=false;mesh.castShadow=mesh.receiveShadow=false
    mesh.name='Distant ridges'
  }
  // Layered high keeps continue past the enclosing walls at every compass point.
  for(let k=0;k<35;k++){
    const a=k*2.4,d=42+random()*51
    const x=sin(a)*d,z=-32+cos(a)*d
    if(abs(x)<26&&z>-107&&z<41)continue
    const h=11+random()*18,r=1.76+random()*2.44
    b.frame(x,0,z)
    b.box(m.stone,0,h*.35,0,r*3.8,h*.67,r*2.49,0x9c9593)
    b.lathe(m.stone,0,0,0,[[r,0],[r,h-.91],[r*1.13,h],[r*1.13,h+.53]],11,0xb5ada4)
    b.lathe(m.slate,0,h,0,[[r*1.27,.43],[r,1.81],[.098,2.54*r],[.03,r*2.84]],11)
    for(let i=0;i<11;i++){
      b.frame(x,0,z,tau*i/11)
      if(random()>.27)b.box(m.light,0,h-2,r-.085,.272,1.117,.261,0xffdcaa,.57)
      b.box(m.trim,0,h-.65,r,.441,.79,.412)
    }
  }
  for(const mesh of b.finish()){
    mesh.castShadow=mesh.receiveShadow=false
    mesh.name='High bastions'
  }
  return (time,dusk,wrath)=>{
    uniforms.dusk.value=dusk
    uniforms.wrath.value=wrath
    uniforms.time.value=time
  }
}

function lighting(scene,m) {
  const sun=new T.DirectionalLight(0xffac74,5.95)
  sun.castShadow=true
  sun.shadow.mapSize.set(2048,2048)
  Object.assign(sun.shadow.camera,{near:.4,far:84,left:-18,right:18,bottom:-17,top:17})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias=.024
  sun.shadow.bias=-.000157
  const sky=new T.HemisphereLight(0xb2c9ff,0xc28270,.926)
  const fill=new T.DirectionalLight(0xb2c6ff,.45)
  fill.position.set(4,7,5)
  scene.add(sun,sun.target,sky,fill)
  scene.fog=new T.FogExp2(0x806675,.0184)
  scene.environmentIntensity=.172
  const dir=new T.Vector3(-.315,.721,-1).normalize(),v=new T.Vector3()
  const u=new T.Vector3().crossVectors(sun.up,dir).normalize()
  const w=new T.Vector3().crossVectors(dir,u).normalize()
  const updateSky=dusk(scene,dir,m)
  const amber=new T.Color(0xffac74),red=new T.Color(0xff7741),ash=new T.Color(0xffc6a6)
  const violet=new T.Color(0x655366),blue=new T.Color(0x52637d),ember=new T.Color(0x865461)
  function update(t,p){
    const z=-p.z
    const wrath=T.MathUtils.smoothstep(z,44,53)
    const evening=T.MathUtils.smoothstep(z,12,22)-wrath
    sky.intensity=1.126+.11*evening-.14*wrath
    sun.color.copy(amber).lerp(ash,evening).lerp(red,wrath)
    sun.intensity=6.02-2.16*evening-.63*wrath
    scene.fog.color.copy(violet).lerp(blue,evening).lerp(ember,wrath)
    updateSky(t,evening,wrath)
    v.set(p.x,2.88,p.z)
    for(const axis of [u,w]) {
      const d=v.dot(axis),size=axis===u?36/2048:34/2048
      v.addScaledVector(axis,Math.round(d/size)*size-d)
    }
    sun.target.position.copy(v)
    sun.position.copy(v).addScaledVector(dir,43)
  }
  update(0,{x:0,z:6})
  return {sun,update}
}

export function buildKeep(scene,materials,renderer) {
  const m=palette(materials),{sun,update:updateSky}=lighting(scene,m)
  const obstacles=[],fires=[],regions=[]
  for(const [i,build,zone] of [[0,emberCourt,0],[1,passage,3],[2,cloisterCourt,1],[3,passage,3],[4,royalCourt,2]]) {
    const group=new T.Group(),offset=-16*i
    group.name=['Ember Court','Gate of salt','Silent cloister','Gate of thorns','Crown Keep'][i]
    group.position.z=offset
    scene.add(group)
    regions.push(group)
    const g=courtBatch(group)
    const r={g,m,random:seedRandom(14158+i*151),group,
      fire(x,y,z,size){fires.push({x,y,z:z+offset,size})},
      block(x,z,w,d){obstacles.push(d?{x,z:z+offset,w,d}:{x,z:z+offset,r:w})}}
    if(zone!==3)ground(r,zone)
    build(r)
    g.finish()
  }
  function update(time,dt,player,camera,chapter) {
    if(camera.far<285){camera.far=315;camera.updateProjectionMatrix()}
    updateSky(time,player)
    for(let i=0;i<regions.length;i++) {
      const gap=abs(camera.position.z+16*i)
      regions[i].visible=gap<(i%2?30:36)
    }
  }
  return {sun,update,obstacles,fires}
}
