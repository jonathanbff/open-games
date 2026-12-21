import * as T from 'three'

// Periodic 3D turbulence. Two independent advection fields, a scalar fuel
// field and high-frequency detail share a trilinear texture lookup.
export function flowVolume(random) {
  const N=64, bytes=new Uint8Array(N*N*N*4)
  const data=new Float32Array(32*32*32)
  for(let i=0;i<data.length;i++)data[i]=2*random()-1
  const smooth=x=>x*x*(3-2*x)
  const mix=(a,b,t)=>a+(b-a)*t
  function field(scale,x,y,z,phase){
    const mask=scale-1
    x*=scale/N;y*=scale/N;z*=scale/N
    const i=x|0,j=y|0,k=z|0
    const a=i,b=(i+1)&mask,c=j<<5,d=((j+1)&mask)<<5
    const e=k<<10,f=((k+1)&mask)<<10
    const u=smooth(x-i),v=smooth(y-j),w=smooth(z-k)
    return mix(
      mix(mix(data[(e+c+a)^phase],data[(e+c+b)^phase],u),
          mix(data[(e+d+a)^phase],data[(e+d+b)^phase],u),v),
      mix(mix(data[(f+c+a)^phase],data[(f+c+b)^phase],u),
          mix(data[(f+d+a)^phase],data[(f+d+b)^phase],u),v),w)
  }
  const pack=v=>Math.min(255,Math.max(0,127.5+v*145))
  for(let z=0,i=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++) {
    bytes[i++]=pack(.77*field(4,x,y,z,17052)+.29*field(8,x,y,z,2751))
    bytes[i++]=pack(.78*field(4,x,y,z,6529)+.31*field(8,x,y,z,10914))
    bytes[i++]=pack(.58*field(8,x,y,z,103)+.31*field(16,x,y,z,26768)+.18*field(32,x,y,z,6271))
    bytes[i++]=pack(.72*field(16,x,y,z,13612)+.37*field(32,x,y,z,21234))
  }
  const map=new T.Data3DTexture(bytes,N,N,N)
  map.wrapS=map.wrapT=map.wrapR=T.RepeatWrapping
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  return map
}

const output=`
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`
const fireBase=`
  attribute vec4 hearth;
  attribute vec2 seed;
  attribute float fired;
  uniform float time;
  uniform float gale;
  uniform float pixels;
  const vec2 wind=vec2(.927,-.375);
  const float pi=3.14159265;
  float hash(float x){return fract(sin(x)*1547.7219);}
  float pulse(float s){return .945+.054*sin(time*8.77+s*2.)+.032*sin(time*14.2+s);}
  float life(float age){return smoothstep(0.,.34,age);}
  float grow(float age){
    return (.12+.88*life(age))*(1.+.31*exp(-4.1*abs(age-.37)));
  }
  float atten(vec3 at){return 1.-smoothstep(31.,89.,distance(cameraPosition,at));}
`

// A site is one instance. Each primitive stores its slice or particle index
// in position.z. The activation attribute is shared by all four passes.
function batch(count,rows=1) {
  const geo=new T.InstancedBufferGeometry(),v=[],idx=[]
  for(let i=0;i<count;i++)for(let j=0;j<=rows;j++){
    const a=v.length/3
    v.push(-1,j/rows,i,1,j/rows,i)
    if(j<rows)idx.push(a,a+1,a+2,a+2,a+1,a+3)
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
  geo.setIndex(idx)
  return geo
}

export function fireColumns(scene,sites,dice,uniforms) {
  const origin=[],variation=[]
  const start=new T.InstancedBufferAttribute(new Float32Array(sites.length),1)
  start.setUsage(T.DynamicDrawUsage)
  for(const site of sites){
    origin.push(site.x,site.y,site.z,site.size)
    variation.push(dice()*79.3,dice()*56.8)
  }
  const hearth=new T.InstancedBufferAttribute(new Float32Array(origin),4)
  const seed=new T.InstancedBufferAttribute(new Float32Array(variation),2)
  function add(name,geo,order,vertex,fragment,blend=T.AdditiveBlending){
    geo.setAttribute('hearth',hearth)
    geo.setAttribute('seed',seed)
    geo.setAttribute('fired',start)
    geo.instanceCount=sites.length
    const mat=new T.ShaderMaterial({
      uniforms,transparent:true,depthWrite:false,blending:blend,
      vertexShader:fireBase+vertex,fragmentShader:fragment
    })
    const obj=new T.Mesh(geo,mat)
    obj.name='Siege · '+name
    obj.frustumCulled=false
    obj.renderOrder=order
    scene.add(obj)
  }

  // Integrate a turbulent flame volume on nine world-space slices. The
  // sample planes turn with the eye but the turbulent fuel stays anchored
  // to the logs. Stone, limbs and weapons can cut through the flame.
  add('Combustion',batch(9,7),6,`
    varying vec3 gas;
    varying vec4 parcel;
    varying vec2 extent;
    void main(){
      float age=time-fired;
      float energy=life(age)*atten(hearth.xyz);
      if(energy<.001){gl_Position=vec4(3.,3.,3.,1.);return;}
      float h=mix(-.071,1.265,position.y);
      float large=smoothstep(.65,2.34,hearth.w);
      float width=mix(.192,.395,large);
      float duration=1./sqrt(max(.42,hearth.w));
      float clock=time*duration;
      float depth=position.z-4.;
      // Distant fires use three slices at the same integrated optical depth.
      float heightPx=pixels*hearth.w/max(1.,distance(hearth.xyz,cameraPosition));
      float thin=smoothstep(28.,69.,heightPx);
      bool anchor=abs(depth)<.01||abs(abs(depth)-3.)<.01;
      if(!anchor&&thin<.001){gl_Position=vec4(3.,3.,3.,1.);return;}
      float density=anchor?3.-2.*thin:thin;
      vec2 forward=normalize(cameraPosition.xz-hearth.xz+vec2(.000027));
      vec2 right=vec2(forward.y,-forward.x);
      float sampleDepth=depth*.315;
      float halfSpan=1.59-.34*abs(sampleDepth);
      vec2 local=forward*sampleDepth+right*(position.x*halfSpan);
      float gust=.75+.19*sin(.99*time+hearth.z*.23)+.16*sin(1.7*time+seed.x+h*3.);
      float bend=.238*gust*gale*h*h;
      vec2 swing=vec2(sin(h*8.3-clock*6.43+seed.x),cos(h*6.9-clock*5.1+seed.y));
      vec2 drift=wind*bend+.036*swing*h;
      vec3 p=vec3(local.x*width+drift.x,h*pulse(seed.x),local.y*width+drift.y);
      p=hearth.xyz+hearth.w*grow(age)*p;
      gas=vec3(local,h);
      parcel=vec4(clock,seed,large);
      extent=vec2(energy*density,position.x);
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,`
    precision highp sampler3D;
    uniform sampler3D field;
    varying vec3 gas;
    varying vec4 parcel;
    varying vec2 extent;
    void main(){
      float h=gas.z;
      float clock=parcel.x;
      float large=parcel.w;
      vec3 uv=vec3(gas.xy*.176,h*.537-clock*.531);
      uv+=vec3(parcel.yz,parcel.z)*.17;
      vec4 flow=texture(field,uv+vec3(.049*clock,-.027*clock,0.))-.5;
      vec2 offset=flow.xy*(.36+1.36*h);
      vec3 advected=uv*1.64+vec3(offset*.134,-clock*.17+flow.z*.103);
      vec4 curl=texture(field,advected)-.5;
      vec3 micro=texture(field,advected*2.31+vec3(curl.xy*.152,-clock*.079)).xyz-.5;
      vec2 eddy=gas.xy+offset+curl.xy*(.23+.674*h)+micro.xy*.146;
      float radius=length(eddy);
      float taper=1.027-1.123*h-.23*exp(-max(0.,h)*17.);
      // Radial clefts near the fuel divide the base into moving tongues.
      float split=sin(gas.x*8.7+flow.z*4.3+.61*clock)*sin(gas.y*7.6+curl.y*4.25);
      float plume=.78*flow.z+.48*curl.z+.24*micro.z+.095*curl.w;
      float fuel=taper-radius+plume*(.953+.177*large)+(.079+.312*large)*split;
      float edge=(1.-smoothstep(.927,1.,abs(extent.y)))*(1.-smoothstep(1.09,1.26,h));
      float emission=smoothstep(-.067,.08,fuel)*smoothstep(-.069,.025,h);
      float heat=clamp(.15+fuel*.89+.21*(1.-h)+curl.z*.14,0.,1.);
      vec3 rgb=mix(vec3(1.1,.036,.001),vec3(3.5,.43,.013),smoothstep(.09,.52,heat));
      rgb=mix(rgb,vec3(6.8,2.53,.174),smoothstep(.49,.88,heat));
      rgb+=vec3(2.31,2.62,1.62)*smoothstep(.78,1.,heat);
      float opacity=extent.x*edge*emission*(.19+.066*heat);
      gl_FragColor=vec4(rgb,opacity);
      ${output}
    }`)

  // Semi-transparent soot rolls upward, mixes with cold air and blows
  // out along the same gust as the flames. Lower smoke is lit from below.
  add('Rising soot',batch(9),3,`
    varying vec2 uvSmoke;
    varying vec4 drift;
    void main(){
      float age=time-fired;
      float large=smoothstep(.68,2.45,hearth.w);
      float idx=position.z;
      float count=hearth.w<.94?4.:9.;
      if(age<0.||idx>=count){gl_Position=vec4(3.,3.,3.,1.);return;}
      float s=seed.x+idx*12.75;
      float seconds=2.34+1.31*large;
      float v=fract((idx+.42*hash(s))/count+time/seconds+seed.y);
      float hot=time-v*seconds;
      float t=hot*1.44;
      float h=.46+v*(2.89+large);
      vec2 spread=vec2(sin(t+seed.x),cos(t*.84+seed.y))*(.16+.39*v);
      vec2 delta=spread+wind*(.085+h*h*.133)*gale;
      vec3 p=hearth.xyz+hearth.w*vec3(delta.x,h,delta.y);
      float scale=(.31+v*1.29)*(.78+large*.31);
      vec4 eye=viewMatrix*vec4(p,1.);
      vec2 local=vec2(position.x,position.y*2.-1.);
      eye.xy+=hearth.w*scale*local;
      vec2 rot=vec2(cos(s+.22*time),sin(s+.22*time));
      uvSmoke=mat2(rot.x,rot.y,-rot.y,rot.x)*local;
      float power=smoothstep(.0,.20,age-v*seconds)*smoothstep(.0,.142,v)*(1.-smoothstep(.44,1.,v));
      power*=atten(p)*smoothstep(.26,1.14,-eye.z);
      drift=vec4(s,time,v,power*(.141+.302*large));
      gl_Position=projectionMatrix*eye;
    }`,`
    precision highp sampler3D;
    uniform sampler3D field;
    varying vec2 uvSmoke;
    varying vec4 drift;
    void main(){
      vec3 uv=vec3(uvSmoke*.196+drift.x,drift.y*.134+drift.x*.279);
      vec4 clouds=texture(field,uv)-.5;
      vec4 fine=texture(field,uv*2.34+vec3(clouds.xy*.096,clouds.z*.054))-.5;
      float d=length(uvSmoke+.28*clouds.xy+.096*fine.xy);
      float opacity=1.-smoothstep(.08,.968,d+.24*clouds.z);
      opacity*=clamp(.63+clouds.z+.63*fine.z+.26*clouds.w,.04,1.);
      opacity*=1.-smoothstep(.82,1.,length(uvSmoke));
      vec3 soot=mix(vec3(.031,.02,.018),vec3(.073,.089,.124),smoothstep(.14,.821,drift.z));
      soot+=vec3(.87,.168,.015)*exp(-9.*drift.z)*(.61+fine.z);
      gl_FragColor=vec4(soot,opacity*drift.w);
      ${output}
    }`,T.NormalBlending)

  add('Firelight haze',batch(1),5,`
    varying vec2 q;
    varying float intensity;
    void main(){
      float age=time-fired;
      if(age<=0.){gl_Position=vec4(3.,3.,3.,1.);return;}
      vec4 eye=viewMatrix*vec4(hearth.xyz,1.);
      q=vec2(position.x,position.y*2.-1.);
      eye.xy+=hearth.w*(vec2(.0,.317)+q*vec2(1.19,1.36));
      eye.z+=.05*hearth.w;
      intensity=life(age)*atten(hearth.xyz)*pulse(seed.x)*smoothstep(.15,1.3,-eye.z);
      gl_Position=projectionMatrix*eye;
    }`,`
    varying vec2 q;
    varying float intensity;
    void main(){
      float d=length(q);
      float glow=(.294*exp(-6.*d)+.037*exp(-2.45*d))*(1.-smoothstep(.68,.985,d));
      gl_FragColor=vec4(1.,.228,.022,glow*intensity);
      ${output}
    }`)

  // Each spark is projected as a short curved-flight streak, not a screen-
  // fixed point. The tiny screen-space minimum preserves distant embers.
  add('Lifted coals',batch(61),7,`
    varying vec2 streak;
    varying vec2 brightness;
    void main(){
      float age=time-fired;
      float size=hearth.w;
      float i=position.z;
      float large=smoothstep(.72,2.34,size);
      if(age<=0.||i>13.+48.*large){gl_Position=vec4(3.,3.,3.,1.);return;}
      float s=seed.x*4.5+i*2.451;
      vec3 dice=vec3(hash(s),hash(s*1.33),hash(s*1.719));
      float period=(1.05+.98*dice.z)*sqrt(size);
      float u=fract(dice.y+time/period);
      float angle=s+u*(4.+dice.z*4.);
      float rise=(.71+1.39*dice.x);
      float spread=.084+.18*large+.24*u;
      vec2 drift=wind*(u*.23+u*u*.77)*gale;
      vec2 spin=vec2(sin(angle),cos(angle));
      vec2 move=spin*spread+drift;
      vec3 p=hearth.xyz+size*vec3(move.x,.093+u*rise,move.y);
      vec4 eye=viewMatrix*vec4(p,1.);
      vec2 tangent=wind*gale*(.23+1.54*u)+vec2(spin.y,-spin.x)*spread*(4.+dice.z*4.);
      vec2 vel=(viewMatrix*vec4(tangent.x,rise,tangent.y,0.)).xy;
      vec2 axis=normalize(vel+vec2(.0001));
      streak=vec2(position.x,position.y*2.-1.);
      float minSize=max(-eye.z,.01)/pixels;
      float w=max(minSize*.81,(.0017+.004*dice.z)*size);
      float h=w+(.004+.014*dice.y)*size*length(vel)/period;
      eye.xy+=vec2(axis.y,-axis.x)*(streak.x*w)+axis*(streak.y*h);
      float fade=smoothstep(.048,.164,u)*(1.-smoothstep(.26,.998,u));
      fade*=smoothstep(0.,.17,age-u*period)*atten(p)*smoothstep(.14,1.2,-eye.z);
      brightness=vec2(fade*(.47+.53*hash(s+.55)),u);
      gl_Position=projectionMatrix*eye;
    }`,`
    varying vec2 streak;
    varying vec2 brightness;
    void main(){
      float r=length(streak);
      vec3 hot=mix(vec3(7.,2.31,.25),vec3(2.63,.174,.001),brightness.y);
      gl_FragColor=vec4(hot,brightness.x*(1.-smoothstep(.017,.974,r)));
      ${output}
    }`)
  return start
}
