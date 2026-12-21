import * as T from 'three'
import {courtBatch,seedRandom,tau,spine} from './court-batch.js'
import {paving,cloister,skyline} from './court-stone.js'
import {garden} from './court-garden.js'
import {fountain} from './court-fountain.js'

function palette(materials) {
  function surface(name,source,tint,roughness,casts=true) {
    const material=materials[source].clone()
    material.name=name
    material.color.set(tint)
    material.roughness=roughness
    material.userData.casts=casts
    return material
  }
  const palette={
    stone:surface('Quarried sandstone','stone',new T.Color(1.92,1.72,1.51),.92),
    plaster:surface('Limewash','trim',new T.Color(1.36,1.39,1.43),.82),
    trim:surface('Pale limestone','trim',new T.Color(1.47,1.49,1.55),.73),
    paving:surface('Travertine','marble',new T.Color(1.17,1.18,1.18),.69),
    earth:surface('Moss and loam','stone',0x86735e,1,false),
    border:surface('Serpentine','marble',0xf3f4f1,.5,false),
    wood:surface('Walnut','wood',0xffffff,.74),
    bark:surface('Citrus bark','wood',0xc5b69a,.99),
    clay:surface('Fired clay','trim',new T.Color(1.23,.39,.21),.83),
    gold:surface('Hammered brass','gold',0xf3bd57,.38),
    green:surface('Verdigris','marble',0x8db6aa,.55),
    carved:surface('Carved Carrara marble','marble',new T.Color(1.81,1.94,2.03),.57),
    gilt:surface('Gold leaf','gold',0xffbf47,.347),
    leaf:new T.MeshLambertMaterial({name:'Foliage shade'}),
    fruit:new T.MeshStandardMaterial({name:'Oranges and petals',roughness:.63})
  }
  palette.paving.normalScale.setScalar(.46)
  palette.gilt.metalness=.685
  palette.gilt.emissive.setHex(0x472707)
  palette.carved.normalScale.setScalar(.17)
  palette.fruit.userData.casts=false
  return palette
}

function daylight(scene) {
  scene.background=new T.Color(0xc0e0ea)
  scene.fog=new T.FogExp2(0xe9d8ae,.0131)
  scene.environmentIntensity=.344
  const sun=new T.DirectionalLight(0xffe2b4,5.28)
  sun.target.position.set(0,2.53,-16)
  sun.position.set(-22,30,-28)
  sun.shadow.mapSize.set(2048,2048)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{near:.5,far:78,left:-25,right:25,bottom:-20,top:20})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias=-.00017
  sun.shadow.normalBias=.019
  sun.shadow.radius=1.28
  const skylight=new T.HemisphereLight(0xcfecff,0xffdca5,1.214)
  const bounce=new T.DirectionalLight(0xffedd1,.582)
  bounce.position.set(4.23,6.2,8.6)
  scene.add(sun,sun.target,skylight,bounce)
  const dome=new T.Mesh(new T.SphereGeometry(110,32,18),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,name:'Clouds over the cloister',
    uniforms:{toward:{value:sun.position.clone().sub(sun.target.position).normalize()}},
    vertexShader:`
      varying vec3 direction;
      void main(){
        direction=position;
        gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
        gl_Position.z=gl_Position.w*.9999999;
      }`,
    fragmentShader:`
      uniform vec3 toward;
      varying vec3 direction;
      float random2(vec2 p){
        vec3 s=fract(p.xyx*vec3(.1147,.1055,.0931));
        s+=dot(s,s.yzx+33.91);
        return fract((s.x+s.y)*s.z);
      }
      float softNoise(vec2 p) {
        vec2 i=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(random2(i),random2(i+vec2(1.,0.)),f.x),
                   mix(random2(i+vec2(0.,1.)),random2(i+1.),f.x),f.y);
      }
      void main(){
        vec3 d=normalize(direction);
        float h=max(d.y,0.);
        float glow=max(0.,dot(d,toward));
        vec3 sky=mix(vec3(1.36,1.19,.852),vec3(.186,.515,.864),smoothstep(.014,.44,h));
        sky=mix(sky,vec3(.055,.236,.575),smoothstep(.34,1.,h));
        vec2 p=d.xz/(h+.192)*2.52+vec2(4.38,9.52);
        float n=0.,amp=.542;
        for(int i=0;i<5;i++){
          n+=amp*softNoise(p);
          amp*=.51;
          p=mat2(1.68,-1.18,1.18,1.68)*p+9.47;
        }
        float mist=smoothstep(.501,.754,n)*smoothstep(.012,.267,h);
        vec3 c=mix(sky,vec3(1.44,1.461,1.355)*(.76+.43*n),mist);
        c+=vec3(1.,.726,.414)*(.491*pow(glow,7.)+2.7*pow(glow,161.)+8.*smoothstep(.99978,.99991,glow));
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }))
  dome.name='Sky'
  dome.frustumCulled=false
  dome.renderOrder=4
  scene.add(dome)
  return sun
}

function petals(group) {
  const rand=seedRandom(612)
  const mesh=new T.InstancedMesh(new T.PlaneGeometry(1,1),
    new T.MeshLambertMaterial({side:T.DoubleSide}),285)
  mesh.name='Falling petals'
  mesh.frustumCulled=false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  const matrix=new T.Object3D()
  const bits=Array.from({length:mesh.count},(_,i)=>{
    const z=rand()*38-4
    mesh.setColorAt(i,new T.Color([0xffd6cd,0xe28784,0xffc969,0xfff7cf][i%4]))
    return {x:spine(z)+(rand()-.5)*9,z:-z,y:rand()*5.3,k:rand(),r:rand()*.028+.009}
  })
  group.add(mesh)
  return time=>{
    for(let i=0;i<bits.length;i++) {
      const {x,y,z,k,r}=bits[i]
      const t=time*(.53+.73*k)+z
      const h=5.3-(y+time*(.261+k*.208))%5.3
      matrix.position.set(x+.713*Math.sin(t+5*k),h,z+.512*Math.cos(t+k))
      matrix.rotation.set(t*1.5,k+t*.61,t*2.57)
      matrix.scale.set(r*.71,r,1)
      matrix.updateMatrix()
      mesh.setMatrixAt(i,matrix.matrix)
    }
    mesh.instanceMatrix.needsUpdate=true
  }
}

export function buildCourt(scene,materials,renderer) {
  const sun=daylight(scene)
  const m=palette(materials)
  const group=new T.Group()
  group.name='The Sun Court'
  scene.add(group)
  const building=courtBatch(group)
  paving(building,m)
  cloister(building,m)
  skyline(building,m)
  building.finish()
  const grounds=courtBatch(group)
  const wind=garden(grounds,m)
  grounds.finish()
  const water=fountain(group,m)
  const drift=petals(group)
  const target=new T.Vector3(0,2.035,-34.58)
  return {sun,target,update(time,dt,player,camera,lit) {
    wind(time)
    drift(time)
    water(time,dt,lit)
  }}
}
