import * as T from 'three'
import {buildCistern} from './crypt-masonry.js'
import {buildPool,mist} from './crypt-water.js'
import {dressCrypt,sanctuary} from './crypt-tombs.js'

function palette(source,pool) {
  function stone(reference,color,roughness,depth){
    const mat=source[reference].clone()
    mat.color.set(color)
    mat.roughness=roughness
    mat.normalScale.setScalar(depth)
    mat.vertexColors=true
    mat.shadowSide=T.DoubleSide
    return pool.wet(mat)
  }
  const bronze=source.gold.clone()
  bronze.color.setHex(0x9d652e)
  bronze.vertexColors=true
  bronze.metalness=.73
  bronze.roughness=.41
  bronze.emissive.setHex(0x261406)
  const gilt=bronze.clone()
  gilt.color.setHex(0xffca67)
  gilt.emissive.setHex(0x542405)
  gilt.metalness=.83
  gilt.roughness=.28
  const unlit=(value,multiplier)=>new T.MeshBasicMaterial({color:new T.Color(value).multiplyScalar(multiplier),vertexColors:true})
  return {
    brick:stone('stone',0xaec9bb,.92,1.27),
    edge:stone('trim',0xc2bfaa,.84,1.04),
    pillar:stone('marble',0x667e72,.73,.59),
    basalt:stone('dark',0x475751,.76,.41),
    road:stone('marble',0x82857a,.61,.36),
    bronze,gilt,
    wax:new T.MeshStandardMaterial({color:0xf5cf8d,emissive:0x6c3012,vertexColors:true}),
    bone:new T.MeshStandardMaterial({color:0xe8d4b4,roughness:.91,vertexColors:true}),
    void:new T.MeshStandardMaterial({color:0x1b170f,roughness:.95}),
    sky:unlit(0x96ffff,6.8),ember:unlit(0xff680a,6.0),
    opal:unlit(0xffad3e,2.38),awakening:unlit(0xff730e,1.22)
  }
}

function buildLights(scene,target){
  const sun=new T.DirectionalLight(0x76edff,7.95)
  sun.castShadow=true
  sun.target.position.set(0,2.5,-19.5)
  sun.position.set(-28,30.5,-26.5)
  sun.shadow.mapSize.set(2048,2048)
  Object.assign(sun.shadow.camera,{left:-34,right:34,bottom:-24,top:24,near:.5,far:84})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias=-.000157
  sun.shadow.normalBias=.022
  const dome=new T.HemisphereLight(0x9ac2db,0x3f9aa8,.428)
  const fill=new T.DirectionalLight(0x8bbdef,.257)
  fill.position.set(4,6,3)
  scene.add(sun,sun.target,dome,fill)
  const light=(r,power)=>new T.PointLight(0xff8127,power,r,1.85)
  const lamps=Array.from({length:4},()=>light(7.26,0))
  const heart=light(9.7,3.46)
  heart.position.copy(target)
  heart.position.z+=1.351
  const high=light(6.2,4.6)
  high.position.set(0,3.484,-34.31)
  scene.add(heart,high,...lamps)
  return {sun,lamps,heart,high}
}

// The oil flames, individual candle halos and flying sparks are billboarded
// from world coordinates, also when the scene is viewed by the water camera.
function lightsInAir(scene,flames,rand){
  const rows=[]
  for(const [x,y,z,size,kind] of flames)rows.push(x,y,z,size,kind,rand()*61)
  for(let j=0;j<158;j++)rows.push(0,1.524,-34.237,.011+rand()*.031,4,rand()*71)
  for(let j=0;j<1180;j++)rows.push(rand()*17-8.5,rand()*6,5-rand()*43,.003+.011*rand(),5,rand()*63)
  const plane=new T.PlaneGeometry()
  const geometry=new T.InstancedBufferGeometry()
  geometry.setAttribute('position',plane.attributes.position)
  geometry.setIndex(plane.index)
  const buffer=new T.InstancedInterleavedBuffer(new Float32Array(rows),6,1)
  geometry.setAttribute('origin',new T.InterleavedBufferAttribute(buffer,3,0))
  geometry.setAttribute('spec',new T.InterleavedBufferAttribute(buffer,3,3))
  geometry.instanceCount=rows.length/6
  const uniforms={time:{value:0},age:{value:-1}}
  const mat=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float time,age;
      attribute vec3 origin,spec;
      varying vec2 q;
      varying vec4 phase;
      void main(){
        float k=spec.y;
        float seed=spec.z;
        float wave=.946+.1*sin(time*8.+seed)+.04*sin(time*14.2+seed*3.);
        vec3 p=origin;
        float fade=1.;
        float size=spec.x;
        if(k>1.5&&k<4.5){
          fade=smoothstep(0.,.44,age);
          if(k>3.5){
            float t=fract(seed+age*.415);
            float a=seed*8.+t*3.;
            float radius=(.3+fract(seed*17.))*t;
            p+=vec3(sin(a)*radius,t*2.92,cos(a)*radius*.68);
            fade*=sin(3.14159*t)*smoothstep(.0,.19,age-t*1.8);
          }
        }
        if(k>4.5){
          p.x+=.24*sin(seed+time*.6);
          p.z+=.12*sin(time*.9+seed);
          p.y=mod(origin.y-mod(time*(.059+.015*sin(seed)),6.)+6.,6.);
          fade=(.18+.39*pow(.5+.5*sin(seed+time*1.5),4.))*smoothstep(.03,.62,p.y);
        }
        vec4 eye=viewMatrix*vec4(p,1.);
        float range=-eye.z;
        if(fade<.001||range<.05){gl_Position=vec4(2.,2.,2.,1.);return;}
        fade*=1.-smoothstep(k>4.5?5.:16.,k>4.5?14.:49.,range);
        q=position.xy*5.;
        eye.xy+=q*size*(k<1.5?vec2(1.,wave):vec2(1.));
        phase=vec4(k,seed,wave,fade);
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      uniform float time;
      varying vec2 q;
      varying vec4 phase;
      float tongue(vec2 p,float width,float seed){
        float h=clamp(p.y,0.,1.);
        float curl=.073*sin(h*7.+time*5.+seed)*h+.15*sin(time*3.71+seed)*h*h;
        float d=length(vec2((p.x+curl)/(width*(1.-.89*h)),(p.y-.39)*1.85));
        return 1.-smoothstep(.36,1.,d);
      }
      void main(){
        float kind=phase.x,seed=phase.y;
        float r=length(q);
        vec3 light=vec3(0.);
        if(kind<1.5){
          float oil=step(.5,kind);
          float core=tongue(q,mix(.146,.351,oil),seed);
          if(kind>.5){
            core+=.62*tongue(vec2(q.x-.214,q.y*1.63),.154,seed+3.);
            core+=.66*tongue(vec2(q.x+.246,q.y*1.47),.13,seed+6.);
          }
          float halo=.71*exp(-2.7*r)+.068*exp(-1.1*r);
          light=vec3(1.,.201,.017)*(halo+core*2.84)+vec3(4.5,2.9,.89)*core*core;
        }else if(kind<3.5){
          light=vec3(1.,.267,.025)*exp(-3.73*r)*(kind<2.5?1.33:.69);
        }else if(kind<4.5){
          light=vec3(6.,2.9,.66)*exp(-1.69*length(q*vec2(1.9,.79)));
        }else{
          light=vec3(.42,.94,1.)*exp(-2.4*r);
        }
        gl_FragColor=vec4(light*phase.z,phase.w*(1.-smoothstep(1.57,2.47,r)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const sparks=new T.Mesh(geometry,mat)
  sparks.name='Crypt · Oil, embers and mineral dust'
  sparks.frustumCulled=false
  sparks.renderOrder=4
  scene.add(sparks)
  return (time,age)=>{uniforms.time.value=time;uniforms.age.value=age}
}

export function buildCrypt(scene,materials,renderer){
  let seed=19311
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  scene.background=new T.Color(0x112e36)
  scene.fog=new T.FogExp2(0x194454,.039)
  scene.environmentIntensity=.114
  const target=new T.Vector3(0,1.527,-35)
  const pool=buildPool(scene,renderer)
  const mats=palette(materials,pool)
  const shafts=buildCistern(scene,mats)
  const fog=mist(scene,shafts)
  const {lamps,flames}=dressCrypt(scene,mats,rand)
  sanctuary(scene,mats,flames,rand)
  const glow=lightsInAir(scene,flames,rand)
  const lights=buildLights(scene,target)
  const amber=new T.Color(0xff851a)
  let start=null
  function update(time,dt,player,camera,lit){
    if(lit){if(start===null||time<start)start=time}
    else start=null
    const age=start===null?-1:time-start
    const rise=T.MathUtils.smoothstep(age,0,.33)
    const surge=rise*(1+1.34*Math.exp(-Math.max(0,age-.33)*1.45))
    pool.update(time,player)
    fog(time)
    glow(time,age)
    mats.awakening.color.copy(amber).multiplyScalar(.95+surge*6.2)
    lights.heart.intensity=3.9+surge*17.5+.214*Math.sin(time*7.22)
    lights.high.intensity=3.55+surge*5.5
    for(const p of lamps)p.distance=Math.abs(player.z-p.z)
    lamps.sort((a,b)=>a.distance-b.distance)
    for(let i=0;i<lights.lamps.length;i++){
      const light=lights.lamps[i],p=lamps[i]
      light.position.set(p.x,p.y,p.z)
      light.intensity=(8.2+.59*Math.sin(8.31*time+p.x)+.24*Math.sin(17*time+p.z))*(1-T.MathUtils.smoothstep(p.distance,5.2,7.42))
    }
  }
  return {sun:lights.sun,update,target}
}
