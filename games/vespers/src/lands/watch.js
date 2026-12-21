import * as T from 'three'
import { courtBatch, seedRandom, tau } from './court-batch.js'
import { weather, landscape } from './watch-landscape.js'
import { citadel } from './watch-fort.js'

const {sin,cos,exp,abs,max,min}=Math
const target=new T.Vector3(0,1.62,-35)

function signal(scene,metals,random) {
  const {iron,oak,gold,trim,dark,snow}=metals
  const b=courtBatch(scene), {frame,lathe,tube,oval}=b
  frame(0,0,-35)
  lathe(dark,0,0,0,[[.998,-.063],[.993,.123],[.967,.149],[.843,.149],
    [.843,.28],[.817,.296],[.716,.296],[.715,.379],[.001,.379]],12)
  lathe(trim,0,.383,0,[[.665,0],[.672,.078],[.562,.105],[.413,.205],[.374,.445],[.511,.528],[.54,.622],[.008,.637]],12)
  for(const [r,y] of [[.843,.268],[.683,.421],[.463,.55],[.521,.933]])
    lathe(gold,0,y,0,[[r-.04,-.027],[r,.001],[r,.026],[r-.05,.049]],24)
  lathe(iron,0,0,0,[[.296,.936],[.446,1.04],[.642,1.143],[.777,1.315],
    [.811,1.455],[.843,1.515],[.848,1.579],[.777,1.582],[.734,1.388],[.003,1.339]],48)
  for(const [r,y] of [[.443,1.042],[.772,1.306],[.808,1.451],[.859,1.558]]) {
    lathe(gold,0,y,0,[[r-.029,-.023],[r+.015,0],[r+.006,.031],[r-.064,.04]],48)
  }
  for(let k=0;k<32;k++) {
    const a=tau*k/32,s=sin(a),c=cos(a)
    tube(gold,[[.391*s,1.042,.391*c,.016],[.643*s,1.156,.643*c,.022],[.769*s,1.316,.769*c,.012]],6)
    oval(gold,.811*s,1.392,.811*c,.032,.035,.032,0xffdb83,1,7,5)
    if(k%2===0)oval(snow,.895*s,.155,.895*c,.086,.011+random()*.051,.094,0xffffff,1,8,4)
  }
  for(let j=0;j<2;j++)tube(gold,Array.from({length:129},(_,i)=>{
    const a=tau*i/128,y=1.394+.058*cos(a*16+j*Math.PI)
    return [(y*.19+.548)*sin(a),y,(y*.19+.548)*cos(a),.009]
  }),5)

  // Four lost-wax griffins: fluted tails, swept gilded pinions and hooked bills.
  for(let i=0;i<4;i++){
    frame(0,0,-35,(i+.5)*tau/4)
    tube(iron,[[0,.38,.478,.078],[0,.577,.486,.137],[0,.741,.517,.149],
      [0,.892,.668,.097],[0,1.015,.851,.091],[0,1.239,.918,.079],
      [0,1.432,.9,.105],[0,1.55,.903,.066]],12)
    tube(gold,[[0,.481,.58,.026],[0,.736,.654,.044],[0,.867,.766,.03],
      [0,1.018,.935,.024],[0,1.253,.993,.016],[0,1.452,.988,.01]],8)
    oval(iron,0,1.539,.914,.123,.149,.165)
    tube(gold,[[0,1.578,1.012,.088],[0,1.53,1.126,.052],[0,1.449,1.157,.009]],9)
    for(const side of [-1,1]) {
      oval(gold,side*.097,1.59,.996,.026,.027,.028)
      tube(gold,[[side*.103,1.558,.977,.012],[side*.101,1.649,.941,.029],[side*.123,1.76,.863,.006]],6)
      for(let j=0;j<6;j++) {
        const reach=1-j*.116
        const points=[
          [side*.045,.744,.611],
          [side*.219,.973-.033*j,.618+.025*j],
          [side*.338,1.062-.043*j,.818],
          [side*(.466-.026*j),1.009+.467*reach-.05*j,.886-.044*j]
        ]
        tube(iron,points.map((p,i)=>[...p,[.075,.048,.04,.002][i]]),7)
        tube(gold,points.map((p,i)=>[p[0],p[1],p[2]+[.05,.042,.039,0][i],[.014,.012,.011,.003][i]]),5)
      }
      tube(iron,[[.05*side,.606,.482,.068],[.151*side,.44,.47,.051],[.16*side,.401,.59,.034]],7)
      for(let k=-1;k<=1;k++)tube(gold,[[side*.15+k*.021,.412,.581,.017],[side*.149+k*.032,.395,.637,.006]],5)
    }
  }
  frame(0,0,-35)
  for(let i=0;i<21;i++) {
    const t=tau*random(),z=.184+random()*.417,s=sin(t),c=cos(t)
    tube(oak,[[s*z,1.413,c*z,.074],[s*z*.52+.117,1.513+random()*.16,c*z*.62,.078]],7,0x402c22)
    oval(iron,z*s,1.451,c*z,.103,.088,.092,0x564e52,1,7,5)
  }
  for(const mesh of b.finish())mesh.name='The four guardians of the winter fire'
}

function pennants(scene,flags) {
  const w=320,h=192,buf=new Uint8Array(w*h*4)
  for(let j=0;j<h;j++)for(let i=0;i<w;i++) {
    const x=(i-w*.359)/h,y=(j-h*.5)/h,a=Math.atan2(y,x),r=Math.hypot(x,y)
    const edge=min(i/h,j/h,1-j/h)
    const rays=r<.063+.061*Math.pow(abs(cos(4*a)),4)
    const halo=r>.157&&r<.175 || (r>.24&&r<.254)
    const pearls=abs(r-.207)<.015&&cos(24*a)>.33
    const band=(edge>.036&&edge<.051)||(edge>.079&&edge<.093)
    const scroll=abs(edge-.067)<.025*(.5+.44*sin((i+j)*.229))
    const weave=.9+.083*sin(i*tau*.38)+.058*sin(j*tau*.41)
    const tint=rays||halo||band||pearls||scroll?[244,177,77]:[148,21,29]
    const n=(i+j*w)*4
    for(let k=0;k<3;k++)buf[n+k]=min(255,tint[k]*weave)
    buf[n+3]=255
  }
  const textile=new T.DataTexture(buf,w,h,T.RGBAFormat)
  textile.colorSpace=T.SRGBColorSpace
  textile.generateMipmaps=true
  textile.minFilter=T.LinearMipmapLinearFilter
  textile.magFilter=T.LinearFilter
  textile.needsUpdate=true
  const geo=new T.BufferGeometry(),uv=[],faces=[],cols=23,rows=12
  let count=0
  for(const flag of flags)for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const u=i/cols,v=j/rows
    uv.push(u,v)
    const k=count++
    if(i<cols&&j<rows)faces.push(k,k+1,k+cols+1,k+1,k+cols+2,k+cols+1)
  }
  const position=new T.BufferAttribute(new Float32Array(3*count),3)
  position.setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position',position)
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(faces)
  const group=new T.Mesh(geo,new T.MeshStandardMaterial({
    side:T.DoubleSide,map:textile,roughness:.93,emissive:0x280204
  }))
  group.castShadow=group.receiveShadow=true
  group.frustumCulled=false
  group.name='The sun pennons'
  scene.add(group)
  function wave(t) {
    let n=0
    for(const [x,y,z,length] of flags) {
      const w=abs(length),a=t*3.2+z*.274
      for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++) {
        const u=i/cols,v=j/rows,edge=(1-abs(2*v-1))
        const f=u*(1-.29*edge),lift=sin(a-6.44*f),fold=cos(a*1.34-8.31*f+v*1.8)
        position.setXYZ(n++,x+length*f*(.91+.034*fold),
          y+w*(.591*(v-1)-f*.153+f*.049*lift),
          z+w*f*(.174+.09*lift+.066*fold)+w*.051*sin(f*11+v)*f)
      }
    }
    position.needsUpdate=true
    geo.computeVertexNormals()
  }
  wave(0)
  return wave
}

function winterAir(scene,renderer,lights,weather,random) {
  const uniforms={clock:{value:0},height:{value:800},ignition:{value:-1},clouds:{value:weather.map}}
  const color=`
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  `
  const fire=lights.concat([[target.x,target.y,target.z,3.36]])
  const vertices=[],uv=[],indices=[],scale=[]
  for(const [x,y,z,s] of fire) {
    const k=vertices.length/3
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      vertices.push(x,y,z)
      uv.push(u,v)
      scale.push(s)
    }
    indices.push(k,k+1,k+2,k,k+2,k+3)
  }
  const geo=new T.BufferGeometry()
  geo.setIndex(indices)
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('size',new T.Float32BufferAttribute(scale,1))
  const flames=new T.Mesh(geo,new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`
      attribute float size;
      varying vec2 coord;
      varying float phase,alive;
      uniform float clock,ignition;
      void main(){
        coord=uv;
        phase=position.z+1.65*position.x;
        bool large=size>1.;
        alive=large?smoothstep(0.,.47,ignition):1.;
        float burst=large?1.+.38*exp(-2.*abs(ignition-.58)):1.;
        vec4 p=modelViewMatrix*vec4(position,1.);
        p.x+=size*(uv.x-.5)*1.31*(.66+.34*alive);
        p.y+=size*(uv.y-.109)*alive*burst;
        p.z+=size*.068;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec2 coord;
      varying float phase,alive;
      uniform float clock;
      uniform sampler2D clouds;
      float n(vec2 p){return texture2D(clouds,p/256.).r;}
      void main(){
        vec2 q=(coord-vec2(.5,.109))*vec2(1.31,1.);
        vec2 p=q*vec2(6.8,3.7)+vec2(phase,-clock*3.7);
        float f=n(p)*.52+n(2.13*p)*.29+n(4.7*p)*.139+n(8.95*p)*.051;
        float x=q.x-.123*q.y+.065*sin(clock*4.2+phase-q.y*9.)*q.y;
        float swing=(f-.51)*(.131+.67*q.y);
        float core=1.12-length(vec2((x+swing)*4.47,(q.y-.117)*1.95));
        float hot=core+(f-.57)*1.42;
        float flame=smoothstep(.01,.29,hot)*smoothstep(-.081,.031,q.y);
        vec3 radiance=mix(vec3(2.6,.199,.021),vec3(6.1,1.53,.03),smoothstep(.01,.63,hot));
        radiance+=vec3(5.8,5.3,1.74)*smoothstep(.58,1.18,hot);
        float halo=exp(-6.*length(vec2(x,.87*(q.y-.24))));
        float falloff=smoothstep(-.108,-.048,q.y)*(1.-smoothstep(.74,.89,q.y));
        gl_FragColor=vec4(mix(vec3(1.9,.37,.044),radiance,flame),alive*max(flame,.54*halo)*falloff);
        ${color}
      }`
  }))
  flames.frustumCulled=false
  flames.renderOrder=4
  flames.name='Blown flames'
  scene.add(flames)

  function motes(embers){
    const geo=new T.BufferGeometry(),pos=[],seed=[]
    if(embers)for(const [x,y,z,s] of fire) {
      const n=s>1?187:33
      for(let i=0;i<n;i++){
        pos.push(x,y,z)
        seed.push(s,random(),random(),random())
      }
    } else for(let i=0;i<4970;i++){
      pos.push(27*random()-13.5,14*random()-1,-49*random()+6)
      seed.push(.006+random()*.021,random(),random(),random())
    }
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geo.setAttribute('seed',new T.Float32BufferAttribute(seed,4))
    const dots=new T.Points(geo,new T.ShaderMaterial({
      uniforms,transparent:true,depthWrite:false,blending:embers ? T.AdditiveBlending : T.NormalBlending,
      vertexShader:`
        attribute vec4 seed;
        varying float alpha;
        uniform float clock,height,ignition;
        void main(){
          vec3 p=position;
          float size=seed.x;
          ${embers?`
            bool lamp=size<1.;
            float age=lamp?clock:max(0.,ignition);
            float v=fract(age*(.46+seed.z*.48)+seed.y);
            float d=seed.w*6.28+age*2.2;
            p+=size*vec3(.22*v+.184*sin(d+v*2.51)*(.36+v),(v*1.42+.06),.18*cos(1.3*d+v*3.));
            alpha=(lamp?1.:smoothstep(0.,.28,ignition-v*.87))*sin(v*3.14159)*1.12;
            size*=.0037+.005*seed.z;
          `:`
            p.x=mod(p.x+clock*(.37+.61*seed.z)+13.5,27.)-13.5+.46*sin(clock+seed.y*6.28);
            p.y=mod(p.y-clock*(.47+.68*seed.w)+1.,14.)-1.;
            p.z+=.43*cos(1.16*clock+seed.z*9.);
            alpha=(.3+.52*seed.z)*smoothstep(-.089,.19,p.y);
          `}
          vec4 eye=modelViewMatrix*vec4(p,1.);
          alpha*=smoothstep(.32,1.55,-eye.z)*(1.-smoothstep(23.,47.,-eye.z));
          gl_Position=projectionMatrix*eye;
          gl_PointSize=clamp(size*height/max(.12,-eye.z),1.12,8.);
        }
      `,
      fragmentShader:`
        varying float alpha;
        void main(){
          float f=1.-smoothstep(.08,.494,length(gl_PointCoord-.5));
          gl_FragColor=vec4(${embers?'3.8,.741,.075':'.95,1.08,1.4'},f*alpha);
          ${color}
        }`
    }))
    dots.frustumCulled=false
    dots.renderOrder=5
    dots.name=embers?'Cinders':'Flurries'
    scene.add(dots)
  }
  motes(false)
  motes(true)
  return (time,age)=>{
    uniforms.clock.value=time
    uniforms.height.value=renderer?.domElement?.height || 900
    uniforms.ignition.value=age
  }
}

export function buildWatch(scene,materials,renderer) {
  const random=seedRandom(749251)
  const air=weather(random)
  const stonework=citadel(scene,materials,air,random)
  signal(scene,stonework,random)
  const banners=pennants(scene,stonework.flags)
  const atmosphere=winterAir(scene,renderer,stonework.flames,air,random)
  const axis=new T.Vector3(.185,.272,-1).normalize()
  const trees=stonework.trees.filter(([x,y,z])=>abs(x)>3.55||z<-40)
  const background=landscape(scene,axis,air,random,trees)

  scene.fog=new T.FogExp2(0xb69cad,.00642)
  scene.environmentIntensity=.255
  const sun=new T.DirectionalLight(0xffb679,7.85)
  sun.target.position.set(0,1.61,-16)
  sun.position.copy(sun.target.position).addScaledVector(axis,47)
  sun.castShadow=true
  sun.shadow.mapSize.set(2048,2048)
  Object.assign(sun.shadow.camera,{left:-12,right:12,bottom:-11,top:13,near:.3,far:87})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias=.017
  sun.shadow.bias=-.000119
  sun.shadow.radius=1.3
  const sky=new T.HemisphereLight(0xb4cdff,0x998892,1.71)
  const bounce=new T.DirectionalLight(0xb0cdff,.74)
  bounce.position.set(-5,6,3)
  scene.add(sun,sun.target,sky,bounce)

  const lamp=()=>{const p=new T.PointLight(0xff8126,0,6.64,1.89);scene.add(p);return p}
  const lamps=[lamp(),lamp()],blaze=lamp()
  blaze.position.copy(target)
  blaze.position.y=2.24
  blaze.distance=10
  let litAt=-1
  function update(time,dt,player,camera,lit) {
    if(!lit)litAt=-1
    else if(litAt<0||time<litAt)litAt=time
    if(camera.far<490){camera.far=500;camera.updateProjectionMatrix()}
    const age=litAt<0?-1:time-litAt
    const power=T.MathUtils.smoothstep(age,0,.5)
    blaze.intensity=power*(33+35*exp(-2.1*abs(age-.52)))*(1+.077*cos(time*8)+.042*sin(time*17))
    const {flames}=stonework
    flames.sort((a,b)=>abs(player.z-a[2])-abs(player.z-b[2]))
    for(let i=0;i<2;i++){
      const [x,y,z]=flames[i],light=lamps[i]
      light.position.set(x,y+.2,z)
      light.intensity=(4.83+.38*sin(11*time+z)+.23*cos(17*time+x))*(1-T.MathUtils.smoothstep(abs(player.z-z),3.2,5.98))
    }
    banners(time)
    atmosphere(time,age)
    background(time,camera)
  }
  return {sun,update,target:target.clone()}
}
