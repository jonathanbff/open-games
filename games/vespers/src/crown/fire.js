import * as T from 'three'
import { fireColumns, flowVolume } from './fire-plume.js'
import { combat } from './fire-fx.js'

const {smoothstep,clamp}=T.MathUtils
const {min,max,sin,cos,exp,sqrt}=Math

function scattering(scene,n,uniforms,random) {
  // A toroidal field follows the playable area. World coordinates are
  // wrapped only beyond the fade radius, so the ash stays put on camera cuts.
  const data=new Float32Array(n*4)
  for(let i=0;i<data.length;i++)data[i]=random()
  const quad=new T.PlaneGeometry(2,2)
  const g=new T.InstancedBufferGeometry()
  g.setIndex(quad.index)
  g.setAttribute('position',quad.attributes.position)
  g.setAttribute('grit',new T.InstancedBufferAttribute(data,4))
  g.instanceCount=n
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:`
      attribute vec4 grit;
      uniform float time,gale,pixels;
      uniform vec2 anchor;
      varying vec2 local;
      varying vec4 tint;
      void main() {
        float seed=grit.w*61.;
        float v=time*(.45+.65*grit.y);
        float h=mod(grit.x*10.8-v*.49,10.8);
        vec2 drift=vec2(.927,-.375)*v*1.14*gale;
        vec2 wobble=vec2(cos(time*1.44+seed),sin(time*.893+seed))*vec2(.317,.562);
        vec2 xz=mod(grit.zw*42.+drift-anchor+21.,42.)-21.+wobble;
        float fade=(1.-smoothstep(13.,20.1,length(xz)))*smoothstep(.0,.32,h)*(1.-smoothstep(9.,10.8,h));
        xz+=anchor;
        vec4 eye=viewMatrix*vec4(xz.x,h+.155*sin(seed+time*1.33),xz.y,1.);
        float angle=v*3.18+seed;
        vec2 axis=vec2(cos(angle),sin(angle));
        local=position.xy;
        float scale=max(.004+.014*grit.y*grit.y,-eye.z*.88/pixels);
        float flutter=.21+.56*abs(cos(time*3.21+seed));
        eye.xy+=scale*(local.x*axis+flutter*local.y*vec2(-axis.y,axis.x));
        fade*=smoothstep(.33,1.97,-eye.z);
        vec3 c=mix(vec3(.038,.027,.024),vec3(.487,.419,.358),grit.z*flutter);
        if(grit.w>.917)c=vec3(1.71,.413,.057)*(.69+.25*sin(v*7.+seed));
        tint=vec4(c,fade*(.39+.413*grit.w));
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      varying vec2 local;
      varying vec4 tint;
      void main(){
        float d=length(local+vec2(.22*local.y*local.y,0.));
        gl_FragColor=vec4(tint.rgb,tint.a*(1.-smoothstep(.29,.997,d)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const mesh=new T.Mesh(g,material)
  mesh.name='Siege · Ashfall'
  mesh.frustumCulled=false
  mesh.renderOrder=4
  scene.add(mesh)
}

function hearthGlow(scene,sites,uniforms,starts) {
  // Low, unshadowed bounce from all hearths, including those outside the
  // point-light pool. This plane is just above the courtyard pavement.
  const quad=new T.PlaneGeometry(2,2).rotateX(-Math.PI/2)
  const geo=new T.InstancedBufferGeometry()
  const positions=new Float32Array(sites.length*4)
  sites.forEach((s,i)=>positions.set([s.x,s.y,s.z,s.size],4*i))
  geo.setIndex(quad.index)
  geo.setAttribute('position',quad.attributes.position)
  geo.setAttribute('hearth',new T.InstancedBufferAttribute(positions,4))
  geo.setAttribute('fired',starts)
  geo.instanceCount=sites.length
  const mat=new T.ShaderMaterial({
    uniforms,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`
      attribute vec4 hearth;
      attribute float fired;
      uniform float time;
      varying vec2 uvGlow;
      varying float power;
      void main(){
        float age=time-fired;
        if(hearth.y>3.35||age<=0.){gl_Position=vec4(3.,3.,3.,1.);return;}
        float width=min(5.9,1.14+hearth.w*1.19+hearth.y*.29);
        float pulse=.95+.046*sin(time*7.47+hearth.x)+.056*sin(time*11.75+hearth.z);
        power=pulse*smoothstep(0.,.37,age)*min(.19,.087*hearth.w)/(1.+hearth.y*.68);
        vec3 p=vec3(hearth.x,.019,hearth.z)+position*width;
        power*=1.-smoothstep(21.,47.,distance(cameraPosition,p));
        uvGlow=position.xz;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec2 uvGlow;
      varying float power;
      void main(){
        float r=dot(uvGlow,uvGlow);
        float halo=power*exp(-4.9*r)*(1.-smoothstep(.63,1.,r));
        gl_FragColor=vec4(1.,.237,.027,halo);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const mesh=new T.Mesh(geo,mat)
  mesh.renderOrder=1
  mesh.name='Siege · Low hearth bounce'
  mesh.frustumCulled=false
  scene.add(mesh)
}


