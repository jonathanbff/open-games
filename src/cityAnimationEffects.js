import * as T from 'three'
const {sin,cos,max,min,PI}=Math

// Long crossing ripples break up the reflection of the low sunlight.
export function strait(scene){
  const clock={value:0},haze={value:new T.Color(0xe1caa6)},near={value:3000},far={value:7900}
  const sea=new T.Mesh(new T.PlaneGeometry(40000,40000),new T.ShaderMaterial({
    uniforms:{clock,haze,near,far},
    vertexShader:`varying vec3 p;void main(){
      p=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,
    fragmentShader:`
      varying vec3 p;
      uniform float clock,near,far;
      uniform vec3 haze;
      float wave(vec2 st){
        return sin(st.x+clock*.76)+cos(st.y-clock)*.52+
          .21*cos(st.y*3.5+st.x*1.27-clock*2.)+.11*sin(st.y*6.8-st.x+clock);
      }
      void main(){
        vec2 uv=mat2(.033,-.042,.013,.022)*p.xz;
        vec3 view=normalize(cameraPosition-p);
        vec3 light=normalize(vec3(-.92,.53,-.48));
        float low=wave(uv*.51);
        float high=wave(uv*1.4+low*.7);
        float fade=1.-smoothstep(.27,1.95,fwidth(uv.x)+fwidth(uv.y));
        vec3 normal=normalize(vec3(.045*low+.073*high*fade,1.,.021*high+.075*low));
        float fres=pow(1.-max(0.,dot(view,normal)),3.);
        float gloss=pow(max(0.,dot(reflect(-view,normal),light)),56.);
        float tint=(.5+.5*sin(uv.x*.071+cos(uv.y*.044)))*.6+.2+.08*low+.06*high*fade;
        vec3 color=mix(vec3(.009,.074,.103),vec3(.033,.218,.25),tint);
        color=mix(color,vec3(.69,.79,.74),fres*.84)+vec3(1.5,1.04,.49)*gloss;
        gl_FragColor=vec4(mix(color,haze,smoothstep(near,far,distance(cameraPosition,p))),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  }))
  sea.rotation.x=-PI*.5
  scene.add(sea)
  return (time,fog)=>{clock.value=time;near.value=fog.near;far.value=fog.far;haze.value.copy(fog.color)}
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
          vec3 c=mix(vec3(1.,.24,.025),vec3(1.,.92,.38),max(0.,1.-tip-v*.85));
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
      const r=(.27+.73*Math.abs(sin(i*9.451)))*(fire?39:25)
      const ember=fire&&i%4===0
      const drift=fire?(ember?u*u*22:0):u*u*91
      position.setXYZ(i,x+(sin(a)*r-drift)*k,y+(u*(ember?78:fire?28:156)+sin(i*.532)*9)*k,z+(cos(a)*r+drift*.46)*k)
      radius.setX(i,k*(ember?4:fire?(33+sin(i*1.9)*9)*(1-.58*u):40+104*u))
      alpha.setX(i,intensity*(fire?1.6:dust?.075:.31)*(1-u)**.72)
    }
    position.needsUpdate=alpha.needsUpdate=radius.needsUpdate=true
  }
}

