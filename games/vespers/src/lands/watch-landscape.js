import * as T from 'three'

const TAU=Math.PI*2,{sin,cos,floor}=Math
const mix=(a,b,x)=>a+(b-a)*x
const smooth=x=>x*x*(3-2*x)
const clamp=x=>Math.max(0,Math.min(1,x))

// Periodic noise used by the geology, cloud deck, fire and wind-packed snow.
export function weather(random) {
  const bytes=new Uint8Array(256*256)
  for(let i=0;i<bytes.length;i++)bytes[i]=random()*256
  const map=new T.DataTexture(bytes,256,256,T.RedFormat)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.needsUpdate=true
  function noise(x,y) {
    const i=floor(x),j=floor(y),u=smooth(x-i),v=smooth(y-j)
    const a=i&255,b=(i+1)&255,c=(j&255)<<8,d=((j+1)&255)<<8
    return mix(mix(bytes[c+a],bytes[c+b],u),mix(bytes[d+a],bytes[d+b],u),v)/255
  }
  return {map,noise}
}

const common=/*glsl*/`
  uniform sampler2D weatherMap;
  uniform vec3 daystar;
  float noise2d(vec2 p) {return texture2D(weatherMap,p/256.).r;}
  float fbm(vec2 p) {
    mat2 oct=mat2(1.76,1.14,-1.14,1.76);
    float a=.51 * noise2d(p); p=oct*p;
    a+=.25 * noise2d(p); p=oct*p;
    a+=.14 * noise2d(p); p=oct*p;
    a+=.07 * noise2d(p); p=oct*p;
    return a+.03 * noise2d(p);
  }
`
const output=/*glsl*/`
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`

function heavens(scene,uniforms) {
  const mesh=new T.Mesh(new T.SphereGeometry(395,40,24),new T.ShaderMaterial({
    uniforms,side:T.BackSide,depthWrite:false,
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      ${common}
      varying vec3 ray;
      uniform float hour;
      void main(){
        vec3 r=normalize(ray);
        float h=max(r.y,0.), ds=distance(daystar,r);
        vec3 horizon=vec3(1.66,.91,.68);
        vec3 haze=mix(horizon,vec3(.61,.56,.76),smoothstep(.01,.33,h));
        vec3 sky=mix(haze,vec3(.065,.19,.44),smoothstep(.12,.69,h));
        sky=mix(vec3(.44,.44,.63),sky,smoothstep(-.16,.075,r.y));
        // Two banks of stratocumulus, their lower edges catching the sunset.
        vec2 p=r.xz/max(.09,h+.14)*vec2(3.7,6.2)+vec2(29.+hour*.009,7.);
        float cloud=fbm(p+2.34*noise2d(p*.41));
        float edge=fbm(p+vec2(.08,.42)+2.34*noise2d(p*.41));
        float density=smoothstep(.43,.69,cloud)*smoothstep(.025,.19,h);
        float glow=clamp((cloud-edge)*2.6+.81-.86*cloud,0.,1.);
        vec3 clouds=mix(vec3(.29,.25,.385),vec3(1.66,.78,.52),glow);
        clouds+=vec3(1.72,.82,.35)*exp(-3.2*ds)*(.82+glow);
        sky=mix(sky,clouds,density);
        float wisps=fbm(r.xz/max(.1,h+.03)*vec2(6.,23.)-hour*.008);
        sky+=vec3(.54,.39,.29)*smoothstep(.49,.80,wisps)*smoothstep(.07,.23,h);
        sky+=vec3(2.2,.83,.25)*exp(-ds*6.3)+vec3(5.,1.95,.49)*exp(-ds*28.);
        sky+=vec3(18.,10.,4.6)*(1.-smoothstep(.014,.018,ds));
        gl_FragColor=vec4(sky,1.);
        ${output}
      }`
  }))
  mesh.name='Last light above the pass'
  mesh.renderOrder=-50
  mesh.frustumCulled=false
  scene.add(mesh)
  return mesh
}

function mountains(scene,uniforms,noise,random) {
  const crags = new T.ShaderMaterial({
    uniforms, side:T.DoubleSide,
    vertexShader:`
      varying vec3 pos,up;
      varying vec2 zone;
      void main(){
        pos=position;up=normal;zone=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
      }`,
    fragmentShader:`
      ${common}
      varying vec3 pos,up;
      varying vec2 zone;
      void main(){
        vec3 n=normalize(up),eye=normalize(pos-cameraPosition);
        float sunward=max(0.,dot(eye,daystar));
        float d=length(pos-cameraPosition);
        vec2 q=vec2(pos.x+.61*pos.z,pos.y+.13*pos.x-.25*pos.z);
        float rock=fbm(q*vec2(.68,1.46));
        float seam=fbm(q*vec2(.112,.26)+rock*.38);
        vec3 detail=normalize(n+vec3(rock-.5,.19*(seam-.5),.3*(rock-.5)));
        float ice=smoothstep(.31,.68,detail.y + .76*(seam-.52)+.56*(rock-.49)+.0014*pos.y);
        float edge=clamp(zone.y*.72+.35,0.,1.);
        float angle=max(dot(detail,normalize(vec3(.97,.28,-.16))),0.);
        float light=smoothstep(.025,.52,angle)*edge;
        vec3 slate=mix(vec3(.031,.044,.078),vec3(.19,.21,.27),seam)*(.37+.83*rock);
        vec3 snow=vec3(.28,.40,.64)*(.54+.57*rock+.18*detail.y);
        vec3 litSnow=vec3(1.94,.83,.53)*(.74+.38*rock);
        vec3 color=mix(slate*(1.+light*vec3(2.8,1.47,.81)),mix(snow,litSnow,light),ice);
        float haze=1.-exp(-.00265*d);
        float valley=(1.-smoothstep(-20.,17.+zone.x*.14,pos.y+10.*(seam-.5)));
        haze=clamp(haze*.81+valley*.66,0.,.94);
        vec3 fog=mix(vec3(.31,.375,.56),vec3(.91,.52,.49),sunward*sunward*sunward);
        color=mix(color,fog,haze);
        color+=vec3(1.62,.66,.21)*exp(-8.5*distance(daystar,eye))*min(1.,d*.009);
        gl_FragColor=vec4(color,1.);
        ${output}
      }`
  })
  // Profiles in azimuth, with lateral erosion down from each watershed.
  const profiles=[
    [[-2,62],[-1.23,100],[-.95,56],[-.8,93],[-.68,73],[-.53,124],[-.46,84],[-.39,109],[-.29,66],[-.2,87],[-.04,46],[.094,42],[.164,24],[.27,57],[.378,80],[.45,68],[.575,110],[.624,101],[.673,120],[.8,69],[.96,93],[1.2,75],[1.48,130],[2,94]],
    [[-2,52],[-1.3,32],[-.81,51],[-.6,33],[-.39,50],[-.17,24],[-.1,17],[.12,11],[.29,19],[.4,39],[.57,28],[.785,57],[1.01,34],[1.46,51],[2,44]],
    [[-2,4],[-1.5,13],[-.78,5],[-.6,14],[-.46,7],[-.15,-3],[.14,-7],[.38,4],[.53,9],[.73,1],[.95,8],[1.3,4],[2,9]]
  ]
  const forest=[]
  for(let layer=0;layer<3;layer++){
    const pos=[],uv=[],faces=[],profile=profiles[layer]
    const radius=[254,145,79][layer], cols=[458,373,291][layer],rows=[64,52,44][layer]
    const offset=layer*29
    function sample(i,j) {
      const a=(i/cols-.5)*3.95,k=j/rows
      const theta=a+.023*(noise(a*13,offset+k*5)-.5)+.057*(k-1)*sin(a*12)
      let m=1
      while(m<profile.length-1 && theta>profile[m][0])m++
      const [a1,y1]=profile[m-1],[a2,y2]=profile[m]
      const u=a*radius,v=k*radius*.51
      const f=(noise(.19*u+offset,.046*v)-.5)*.046
        +(noise(.39*u,.133*v+offset)-.5)*.021
        +(noise(.838*u,.575*v)-.5)*.011
      const crease=(noise(.087*u,.059*v+offset)-.5)*.073
      const ridge=mix(y1,y2,clamp((theta-a1)/(a2-a1)))
      const r=radius*(.48+.56*k+.083*(noise(a*13,offset+2)-.5))
      const drop=(1-k)*radius*(layer===2?.67:.63)
      const h=ridge-drop+radius*(crease+f)-Math.max(0,k-.974)*radius*1.4
      return [sin(a)*r,h,-19-cos(a)*r, k]
    }
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const [x,y,z,k]=sample(i,j)
      pos.push(x,y,z)
      uv.push(radius,k)
      if(i<cols && j<rows){
        const a=j*(cols+1)+i,b=a+cols+1
        faces.push(a,a+1,b,b,a+1,b+1)
      }
    }
    const geo=new T.BufferGeometry()
    geo.setIndex(faces)
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.computeVertexNormals()
    const mesh=new T.Mesh(geo,crags)
    mesh.name='Glacial watershed '+layer
    scene.add(mesh)
    if(layer>0){
      const n=layer===2?2400:1650
      for(let j=0;j<n;j++){
        const [x,y,z]=sample(random()*cols,rows*(.52+.47*random()))
        if(y>15 && layer===1)continue
        forest.push([x,y-.7,z,2.4+random()*(layer===2?5.6:3.7)])
      }
    }
  }
  return forest
}

// Needle clusters are baked once into cutout boughs. The crossed planes share
// one mesh even though every tree has its own height, rotation and mist tint.
function firs(scene,locations,random) {
  const w=192,h=384,pixels=new Uint8Array(w*h*4)
  const dot=(x,y,size,value)=>{
    const col=[value*.79,value*.92,value,255]
    for(let i=Math.floor(x-size);i<=x+size;i++)for(let j=Math.floor(y-size);j<=y+size;j++){
      if(i<0||j<0||i>=w||j>=h || (x-i)**2+(y-j)**2>size*size)continue
      const at=(j*w+i)*4
      for(let k=0;k<4;k++)pixels[at+k]=col[k]
    }
  }
  for(let y=0;y<h;y++)dot(w/2,y,1.2+3*(1-y/h),54)
  for(let j=0;j<170;j++) {
    const v=.103+.89*j/170,base=v*h,side=(j%2?1:-1)
    const length=side*(6+(1-v)*91)*(.49+.51*random())
    const slope=-.13-random()*.37
    for(let i=0;i<=38;i++) {
      const t=i/38, u=96+t*length,y=base+Math.abs(length)*(t*slope+.16*t*t*t)
      const x=u+(random()-.5)*4
      dot(u,y,1.4+1.66*(1-t),62)
      const l=(4+14*random())*(.41+.58*(1-v))*(1-.51*t)
      for(let n=0;n<l;n++)dot(x+side*.57*n,y-n,.88+random()*1.23,40+random()*51)
      if(random()>.46)dot(x,y+random()*3,.8+random()*1.8,158+random()*92)
    }
  }
  const map=new T.DataTexture(pixels,w,h,T.RGBAFormat)
  map.generateMipmaps=true
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.needsUpdate=true
  const pos=[],uv=[],colors=[],index=[]
  for(const [x,y,z,height] of locations) {
    const rot=random()*TAU, t=.47+.43*random()
    const mist=clamp(.0022*Math.hypot(x,z)+.43*clamp((2-y)/17))
    for(let k=0;k<2;k++){
      const a=rot+k*Math.PI/2,dx=cos(a)*height*.25,dz=sin(a)*height*.25
      const i=pos.length/3
      pos.push(x-dx,y,z-dz,x+dx,y,z+dz,x+dx,y+height,z+dz,x-dx,y+height,z-dz)
      uv.push(0,0,1,0,1,1,0,1)
      for(let j=0;j<4;j++)colors.push(t*(j<2?.55:1),mist,.57+.43*random())
      index.push(i,i+1,i+2,i,i+2,i+3)
    }
  }
  const g=new T.BufferGeometry()
  g.setIndex(index)
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('tint',new T.Float32BufferAttribute(colors,3))
  const mesh=new T.Mesh(g,new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{bough:{value:map}},
    vertexShader:`attribute vec3 tint;
      varying vec2 coord; varying vec3 shade;
      void main(){coord=uv;shade=tint;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D bough; varying vec2 coord; varying vec3 shade;
      void main(){
        vec4 pane=texture2D(bough,coord);
        if(pane.a<.38)discard;
        vec3 fir=vec3(.026,.067,.083)*shade.x+vec3(.56,.66,.84)*shade.z*pow(pane.g,3.)*shade.x;
        gl_FragColor=vec4(mix(fir,vec3(.4,.36,.46),shade.y),1.);
        ${output}
      }`
  }))
  mesh.name='White firs below the walls'
  scene.add(mesh)
}

export function landscape(scene,daystar,weather,random,trees) {
  const uniforms={daystar:{value:daystar},weatherMap:{value:weather.map},hour:{value:0}}
  const sky=heavens(scene,uniforms)
  const forest=mountains(scene,uniforms,weather.noise,random)
  firs(scene,forest.concat(trees),random)
  return (time,camera)=>{
    sky.position.copy(camera.position)
    uniforms.hour.value=time
  }
}
