import * as T from 'three'

const output=`
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`

function quad(){
  const g=new T.InstancedBufferGeometry()
  const shape=new T.PlaneGeometry(2,2)
  g.setIndex(shape.index)
  g.setAttribute('position',shape.attributes.position)
  return g
}
function particles(scene,name,geometry,uniforms,vertexShader,fragmentShader,order=8,blend=T.AdditiveBlending){
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,blending:blend,depthWrite:false,
    side:T.DoubleSide,forceSinglePass:true,vertexShader,fragmentShader
  })
  const mesh=new T.Mesh(geometry,material)
  mesh.name='Siege · '+name
  mesh.frustumCulled=false
  mesh.renderOrder=order
  scene.add(mesh)
  return mesh
}

// An atlas-free particle pool. Only new events touch the CPU-side attributes.
// Flight, drag, the bounce off the flagstones and the projected trail all
// share one analytic trajectory, so streaks point along the velocity.
function spray(scene,uniforms,random) {
  const capacity=1436
  const geometry=quad()
  const buffer=new T.InstancedInterleavedBuffer(new Float32Array(capacity*12),12,1)
  buffer.setUsage(T.DynamicDrawUsage)
  for(const [name,offset] of [['birth',0],['launch',4],['detail',8]])
    geometry.setAttribute(name,new T.InterleavedBufferAttribute(buffer,4,offset))
  geometry.instanceCount=0
  const mesh=particles(scene,'Sparks and splinters',geometry,uniforms,`
    attribute vec4 birth,launch,detail;
    uniform float time,pixels;
    varying vec2 local;
    varying vec4 tint;
    varying float mode;
    void main(){
      float age=time-birth.w;
      float u=age/launch.w;
      if(u<0.||u>=1.){gl_Position=vec4(3.,3.,3.,1.);return;}
      mode=detail.x;
      float radius=detail.y;
      float s=detail.z;
      float size=detail.w;
      vec3 p=birth.xyz;
      vec3 vel=launch.xyz;
      float brightness=1.;
      float streak=.014;
      vec3 white=vec3(8.,4.56,1.25);
      vec3 copper=vec3(5.54,1.03,.072);
      vec3 color=mix(white,copper,smoothstep(.0,.529,u));
      if(mode>=6.){
        // A flash at blade contact, shield break, ignition or healing.
        if(mode<7.)color=vec3(4.6,2.04,.43);
        else if(mode<8.)color=vec3(3.62,.39,.037);
        else if(mode<9.)color=vec3(.42,2.06,1.17);
        else color=vec3(3.45,1.42,.13);
        brightness=exp(-u*4.2);
        if(mode>=8.)brightness*=.315;
        vec4 eye=viewMatrix*vec4(p,1.);
        local=position.xy;
        eye.xy+=local*radius*(.77+.53*u);
        tint=vec4(color,brightness);
        gl_Position=projectionMatrix*eye;
        return;
      }
      if(mode<1.5){
        // Fragments slow in the air and deflect from the courtyard.
        float drag=exp(-1.84*age);
        p+=vel*(1.-drag)/1.84;
        p.y-=5.21*age*age;
        vel*=drag;
        vel.y-=10.42*age;
        if(p.y<.032){
          p.y=.032+(.032-p.y)*.174;
          vel.y*=-.174;
          brightness*=.38;
        }
        streak=.019;
        if(mode>.5) {
          color=mix(vec3(5.8,1.3,.106),vec3(1.89,.091,.008),s*.71+u*.29);
          streak=.012;
        }
      } else if(mode<2.5){
        // Two counter-rotating trails around the heal.
        float direction=sign(vel.z);
        float angle=vel.x+u*3.75*direction;
        vec2 unit=vec2(cos(angle),sin(angle));
        float r=size*(.21+.213*s+.081*sin(u*3.141593));
        p.y+=size*(-.71+u*vel.y);
        p.xz+=unit*r;
        vel=vec3(-unit.y*r*3.75*direction,vel.y*size,unit.x*r*3.75*direction)/launch.w;
        brightness*=smoothstep(.0,.097,u);
        color=mix(vec3(.63,4.24,2.03),vec3(4.5,3.52,.61),s);
        streak=.026;
      } else if(mode<4.5){
        float drag=exp(-1.7*age);
        p+=vel*(1.-drag)/1.7;
        float gust=4.1*age+s*6.28;
        float lift=mode<3.5?1.17:.57;
        p+=vec3(.19*age+.128*age*sin(gust),lift*age,-.09*age+.117*age*cos(gust));
        vel=vel*drag+vec3(.19+.41*age*cos(gust),lift,-.09-.41*age*sin(gust));
        if(mode>3.5){
          brightness*=.53+.39*cos(s*32.+age*12.);
          color=mix(copper,vec3(1.8,.087,.012),u);
        }
        streak=.016;
      } else {
        // Launched along the azimuth of the blast, then lifted off its lip.
        float q=1.-u;
        p.xz+=vel.xz*(1.-q*q*q);
        p.y+=vel.y*(u-u*u)+u*(.11+.43*s);
        vel.xz*=3.*q*q/launch.w;
        vel.y=(vel.y*(1.-2.*u)+.11+.43*s)/launch.w;
        color=mix(vec3(7.,3.2,.57),vec3(2.82,.394,.028),u);
        streak=.010;
      }
      vec4 eye=viewMatrix*vec4(p,1.);
      vec2 v=(viewMatrix*vec4(vel,0.)).xy;
      vec2 dir=normalize(v+vec2(.00001));
      float width=max(radius*(1.-u*.57),max(-eye.z,.01)*.79/pixels);
      float lengthPx=width+min(.31,length(v)*streak);
      local=position.xy;
      eye.xy+=vec2(dir.y,-dir.x)*width*local.x+dir*lengthPx*local.y;
      tint=vec4(color,brightness*(1.-smoothstep(.22,1.,u))*smoothstep(.16,.76,-eye.z));
      gl_Position=projectionMatrix*eye;
    }`,`
    varying vec2 local;
    varying vec4 tint;
    varying float mode;
    void main(){
      float radius=length(local);
      float f;
      if(mode>=6.){
        f=exp(-5.81*radius);
        if(mode<8.){
          float a=abs(local.y-.15*local.x);
          float b=abs(local.x+.23*local.y);
          f+=.38*exp(-a*68.)+.19*exp(-b*38.);
        }
        f*=1.-smoothstep(.37,.98,radius);
      }else{
        f=(1.-smoothstep(.045,1.,radius))*(.72+.28*local.y);
      }
      gl_FragColor=vec4(tint.rgb,f*tint.a);
      ${output}
    }`)
  let count=0,head=0,until=-1
  mesh.visible=false
  function put(x,y,z,start,kind,vx,vy,vz,life,width,size) {
    const i=head*12
    const a=buffer.array
    a[i]=x;a[i+1]=y;a[i+2]=z;a[i+3]=start
    a[i+4]=vx;a[i+5]=vy;a[i+6]=vz;a[i+7]=life
    a[i+8]=kind;a[i+9]=width;a[i+10]=random();a[i+11]=size
    head=(head+1)%capacity
    count=Math.min(capacity,count+1)
    until=Math.max(until,start+life)
  }
  function launch(kind,x,y,z,size,time){
    const n=[32,25,42,84,68,177][kind]
    if(kind!==4){
      const flash=[.78,.68,1.06,1.65,0,2.46][kind]*Math.min(1.45,size)
      const duration=[.169,.218,.77,.45,0,.42][kind]
      put(x,y,z,time,[6,7,8,9,0,9][kind],0,0,0,duration,flash,1)
    }
    for(let j=0;j<n;j++){
      const a=random()*Math.PI*2,dx=Math.cos(a),dz=Math.sin(a)
      if(kind===5){
        const r=size*(.78+.25*random())
        put(x,y+.067,z,time+.106*random(),5,r*dx,.8+random()*3.25,r*dz,.57+.34*random(),.006+.016*random(),size)
      }else if(kind===2){
        put(x,y,z,time+.56*random(),kind,a,1.3+random()*.76,j%2?-1:1,.62+.48*random(),.014+random()*.015,size)
      }else if(kind>=3){
        const r=(.24+1.46*random())*size
        const vy=kind===3?random()*4.4:.16+random()*1.96
        const height=(kind===4?(random()-.5)*1.07:0)*size
        put(x,y+height,z,time+.218*random(),kind,r*dx,vy*size,r*dz,.54+random()*.91,(.007+.016*random())*size,size)
      }else{
        const speed=(kind===0?7.25:4.18)*(.24+.83*random())*size
        const vy=kind===0?random()*1.255-.347:random()*1.2-.46
        const radial=speed*Math.sqrt(1-vy*vy)
        put(x,y,z,time+random()*.045,kind,dx*radial,vy*speed,dz*radial,.12+random()*.29,(.005+.008*random())*size,size)
      }
    }
    geometry.instanceCount=count
    buffer.needsUpdate=true
    mesh.visible=true
  }
  function reset(){head=count=geometry.instanceCount=0;until=-1;mesh.visible=false}
  return {launch,reset,step(time){if(mesh.visible&&time>until)reset()}}
}

// The two ribbons share the same advancing front: a pool of light on the
// ground and a broken wall of fire with its own upward velocity.
function shockwaves(scene,uniforms) {
  const geometry=new T.InstancedBufferGeometry()
  const coords=[],idx=[]
  const segments=128
  for(let mode=0;mode<2;mode++){
    for(let i=0;i<=segments;i++){
      const base=coords.length/3
      coords.push(i/segments,0,mode,i/segments,1,mode)
      if(i<segments)idx.push(base,base+2,base+1,base+1,base+2,base+3)
    }
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(coords,3))
  geometry.setIndex(idx)
  const origin=new T.InstancedBufferAttribute(new Float32Array(8*4),4)
  const radius=new T.InstancedBufferAttribute(new Float32Array(8),1)
  geometry.setAttribute('origin',origin);geometry.setAttribute('radius',radius)
  geometry.instanceCount=0
  const mesh=particles(scene,'Crown shockwave',geometry,uniforms,`
    uniform float time;
    attribute vec4 origin;
    attribute float radius;
    varying vec4 wave;
    varying vec2 polar;
    void main(){
      float u=(time-origin.w)/.766;
      if(u<0.||u>=1.){gl_Position=vec4(3.,3.,3.,1.);return;}
      float t=position.x*6.2831853;
      vec2 unit=vec2(cos(t),sin(t));
      float radiusNow=radius*(1.-pow(1.-u,2.8));
      float edge=2.*position.y-1.;
      float h=sin(t*13.+u*10.)*.085+.12*sin(t*19.-u*7.)+.16*sin(t*7.);
      float r=radiusNow+(.044+.16*u)*h;
      vec3 p=origin.xyz;
      if(position.z<.5){
        p.y+=.073;
        r+=edge*min(radiusNow,.94);
      }else{
        p.y+=.049+position.y*(.64+h)*min(1.,radius*.24);
        r-=.45*position.y;
      }
      p.xz+=unit*max(.002,r);
      polar=unit;
      wave=vec4(edge,position.z,u,t);
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,`
    precision highp sampler3D;
    uniform sampler3D field;
    varying vec4 wave;
    varying vec2 polar;
    void main(){
      vec4 f=texture(field,vec3(polar*1.45,wave.x*.326-wave.z*2.3));
      float d=abs(wave.x+.072*(f.r-.5));
      float energy;
      if(wave.y<.5){
        energy=1.12*exp(-21.*d)+.211*exp(-4.71*d);
        energy+=.216*exp(-51.*abs(wave.x+.24+.029*f.b));
        energy*=(1.-smoothstep(.79,1.,d));
      }else{
        float h=wave.x*.5+.5;
        energy=.81*(1.-smoothstep(.0,.79,h+.47*(f.b-.5)))*(.18+f.a*.691);
      }
      energy*=smoothstep(.0,.065,wave.z)*(1.-smoothstep(.39,1.,wave.z));
      gl_FragColor=vec4(4.84,1.723,.156,energy);
      ${output}
    }`,9)
  let head=0,until=-1
  mesh.visible=false
  function reset(){head=geometry.instanceCount=0;until=-1;mesh.visible=false}
  return {
    reset,
    launch(x,y,z,size,t){
      origin.setXYZW(head,x,y,z,t)
      radius.setX(head,size)
      geometry.instanceCount=Math.min(8,geometry.instanceCount+1)
      origin.needsUpdate=radius.needsUpdate=true
      head=(head+1)%8
      mesh.visible=true
      until=t+.77
    },
    step(time){if(mesh.visible&&time>until)reset()}
  }
}

export function combat(scene,uniforms,random) {
  const names=['spark','hit','heal','ignite','death','nova']
  const pool=spray(scene,uniforms,random),waves=shockwaves(scene,uniforms)
  const light=new T.PointLight(0xffa349,0,5,1.78)
  light.name='Siege · Impact flash'
  scene.add(light)
  let pulse=0,duration=.15,until=-1,priority=-1
  return {
    reset(){pool.reset();waves.reset();until=-1;light.intensity=0},
    launch(name,x,y,z,size,time){
      const kind=names.indexOf(name)
      if(kind<0)return
      pool.launch(kind,x,y,z,size,time)
      if(kind===5)waves.launch(x,y,z,size,time)
      if(time>=until||kind>=priority){
        priority=kind
        pulse=[2.85,2.23,2.94,9.98,1.3,17.05][kind]*Math.min(1.41,size)
        duration=[.122,.138,.76,.523,.19,.646][kind]
        light.color.setHex([0xffb559,0xff5523,0x70ffba,0xff9529,0xf56a2e,0xffbd50][kind])
        light.position.set(x,y+(kind===5?1.02:.163),z)
        light.distance=kind===5?size*1.43:4.26
        until=time+duration
      }
    },
    step(t){
      pool.step(t)
      waves.step(t)
      const v=(until-t)/duration
      light.intensity=pulse*Math.max(0,v)*Math.max(0,v)
    }
  }
}
