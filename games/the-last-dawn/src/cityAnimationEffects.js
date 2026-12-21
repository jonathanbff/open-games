import * as T from 'three'
const {sin,cos,max,min,PI}=Math

// Long crossing ripples break up the reflection of the low sunlight.
export function strait(scene){
  const lightDir={value:new T.Vector3()},clock={value:0},haze={value:new T.Color(0xe1caa6)},near={value:3000},far={value:7900}
  const sea=new T.Mesh(new T.PlaneGeometry(40000,40000),new T.ShaderMaterial({
    uniforms:{lightDir,clock,haze,near,far},
    vertexShader:`varying vec3 p;void main(){
      p=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,
    fragmentShader:`
      varying vec3 p;
      uniform float clock,near,far;
      uniform vec3 haze,lightDir;
      float wave(vec2 st){
        return sin(st.x+clock*.76)+cos(st.y-clock)*.52+
          .21*cos(st.y*3.5+st.x*1.27-clock*2.)+.11*sin(st.y*6.8-st.x+clock);
      }
      void main(){
        vec2 uv=mat2(.033,-.042,.013,.022)*p.xz;
        vec3 view=normalize(cameraPosition-p);
        vec3 light=lightDir;
        float swell=wave(mat2(.48,.65,.97,-.48)*uv*.25);
        uv+=swell*.187+vec2(sin(uv.x*.12),cos(uv.y*.23));
        float low=wave(uv*.63);
        float high=wave(uv*1.4+low*.7)+.35*wave(uv*4.42+low*.14)+.2*wave(uv*7.11);
        float fade=1.-smoothstep(.27,1.95,fwidth(uv.x)+fwidth(uv.y));
        vec3 normal=normalize(vec3(.045*low+.073*high*fade,1.,.021*high+.075*low));
        float fres=pow(1.-max(0.,dot(view,normal)),3.);
        float gloss=pow(max(0.,dot(reflect(-view,normal),light)),56.);
        float tint=(.5+.5*sin(uv.x*.071+cos(uv.y*.044)))*.6+.2+.08*low+.06*high*fade;
        vec3 color=mix(vec3(.009,.074,.103),vec3(.033,.218,.25),tint);
        color=mix(color,vec3(.42,.59,.68),fres*.86)+vec3(1.9,1.43,.8)*gloss*(.42+1.64*abs(high));
        gl_FragColor=vec4(mix(color,haze,smoothstep(near,far,distance(cameraPosition,p))),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  }))
  sea.rotation.x=-PI*.5
  scene.add(sea)
  return (time,fog,dir)=>{lightDir.value.copy(dir);clock.value=time;near.value=fog.near;far.value=fog.far;haze.value.copy(fog.color)}
}

function vaporMaterial(fire){
  const material=new T.ShaderMaterial({
    uniforms:{burn:{value:fire?1:0},size:{value:1},seconds:{value:0},mineral:{value:0}},
    transparent:true,depthWrite:false,blending:T.NormalBlending,
    vertexShader:`attribute float alpha;attribute float radius;varying float opacity,seed;
      uniform float size;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=max(1.,radius*size/max(1.,-mv.z));
        opacity=alpha;
        seed=position.z+position.x*.014;
      }`,
    fragmentShader:`varying float opacity,seed;uniform float burn,seconds,mineral;
      void main(){
        vec2 d=(gl_PointCoord-.5)*2.;
        float f=dot(d,d);
        if(burn>.5){
          float v=1.-gl_PointCoord.y;
          float x=d.x+v*(.13*sin(seconds*9.+seed+v*10.)+.09*sin(seconds*16.+seed+v*18.)+.19*v);
          float tip=abs(x)/max(.015,.46*(1.-v)*smoothstep(0.,.21,v));
          float glow=smoothstep(.0,.13,v)*(1.-smoothstep(.58,1.,v));
          float flicker=.66+.24*sin(seed*33.+seconds*8.+d.y*9.)+.1*cos(21.*d.y-seconds*9.4+seed);
          glow*=flicker;
          vec3 c=mix(vec3(1.22,.085,.004),vec3(2.1,.95,.14),max(0.,1.-tip-v*.85));
          gl_FragColor=vec4(c,opacity*glow*(1.-smoothstep(.46,1.,tip)));
        }else{
          if(f>1.)discard;
          vec3 tint=mix(vec3(.11,.089,.078),vec3(.8,.72,.61),mineral);
          gl_FragColor=vec4(tint,opacity*pow(1.-f,2.));
        }
      }`
  })
  return material
}
function vapor(scene,fire){
  const count=fire?320:190
  const g=new T.BufferGeometry()
  for(const attr of ['position','radius','alpha']){
    const n=attr==='position'?3:1
    g.setAttribute(attr,new T.BufferAttribute(new Float32Array(count*n),n))
  }
  const p=new T.Points(g,vaporMaterial(fire))
  p.frustumCulled=false
  p.renderOrder=fire?3:2
  scene.add(p)
  return (time,sites,intensity,size,dust)=>{
    p.visible=sites.length>0&&intensity>.001&&(!dust||!fire)
    if(!p.visible)return
    p.material.uniforms.size.value=size
    p.material.uniforms.seconds.value=time
    p.material.uniforms.mineral.value=dust?1:0
    const {position,radius,alpha}=g.attributes
    for(let i=0;i<count;i++){
      const [x,y,z,k]=sites[i%sites.length]
      const u=(time*(fire?.77:.21)+i*.618)%1
      const a=i*2.413+sin(time*.73+i)*.25
      const r=(.11+.89*Math.abs(sin(i*9.451)))*(fire?33:23)
      const ember=fire&&i%5===0
      const drift=fire?(ember?u*u*22:0):u*u*91
      position.setXYZ(i,x+(sin(a)*r-drift)*k,y+(u*(ember?64:fire?16:139)+sin(i*.532)*5)*k,z+(cos(a)*r+drift*.46)*k)
      radius.setX(i,k*(ember?4:fire?(31+sin(i*1.9)*12)*(1-.74*u):40+104*u))
      alpha.setX(i,intensity*(fire?1.07:dust?.075:.32)*(1-u)**.72)
    }
    position.needsUpdate=alpha.needsUpdate=radius.needsUpdate=true
  }
}

export function atmosphere(scene){
  const flame=vapor(scene,true),smoke=vapor(scene,false)
  const chunks=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial({color:0xbf7850}),97)
  chunks.frustumCulled=false
  scene.add(chunks)
  const local=new T.Object3D()
  const light=new T.PointLight(0xff8d32,0,135,2)
  scene.add(light)
  return function update(e,t,pixels){
    const collapse=e.kind==='collapse',side=e.year===989?-1:1
    const sites=e.kind==='fire'?[[1,62-21*min(1,max(0,(t-2)/2.4)),1,1],[-61,52,67,.58]]:
      collapse?[[side*18,80,side*11,.59]]:e.kind==='conquest'?[[-4779,47,-341,2],[-4723,54,-930,2.8],[-4600,67,-85,1.72]]:
      e.kind==='sack'?[[-1440,37,-871,2.1],[-1711,60,-992,2],[-993,33,-830,1.76]]:[]
    const intensity=collapse?max(0,min(1,(t-1.4)*2,(5-t)*.49)):min(1,max(0,t-.94)*.67)
    flame(t,sites,intensity*(1-.8*min(1,max(0,(t-5.25)/3.2))),pixels,collapse)
    smoke(t,sites,intensity,pixels,collapse)
    chunks.visible=collapse&&t>1.37&&t<4.2
    if(chunks.visible){
      for(let j=0;j<chunks.count;j++){
        const a=2.415*j,p=max(0,t-1.43-j*.009)
        const r=(j%17+11)*min(1,p*5)
        local.position.set((21+sin(a)*r*.52)*side,111-r*.63-p*p*39,(13+cos(a)*r*.43)*side)
        local.rotation.set(a,p*j*.17,p*3+a)
        local.scale.setScalar(p>0?1+(j%6)*.6:0);local.updateMatrix()
        chunks.setMatrixAt(j,local.matrix)
      }
      chunks.instanceMatrix.needsUpdate=true
    }
    const golden=['mosaic','dedication','museum','rebuild'].includes(e.kind)
    light.visible=e.kind==='fire'||golden
    if(light.visible){
      if(golden)light.position.set(62,84,36)
      else light.position.set(10,87,11)
      light.intensity=golden?18500*min(1,t*.4):30000*(.86+sin(t*15)*.11+sin(5*t)*.15)*intensity
    }
  }
}
