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

function lanterns(scene,sites,starts,random) {
  const entries=sites.map((source,index)=>{
    const radius=min(17,4.5+3.27*source.size)
    return {source,index,radius,seed:random()*73,active:false,power:0,rank:0,
      watts:min(65,9.32*source.size**1.54),retained:false,winner:false}
  })
  const slots=Array.from({length:min(5,sites.length)},(_,i)=>{
    const light=new T.PointLight(0xff852b,0,7,1.91)
    light.name='Siege · Moving firelight '+i
    scene.add(light)
    return {light,target:null,weight:0}
  })
  const priority=(a,b)=>b.rank-a.rank
  return (time,dt,player,reset)=>{
    let dirty=false
    for(const e of entries){
      const site=e.source
      const on=site.active!==false
      if(reset||e.active!==on){
        e.active=on
        starts.setX(e.index,on?(reset?time-12:time):1e9)
        dirty=true
      }
      e.winner=false
      if(!on){e.rank=e.power=0;continue}
      const dx=player.x-site.x,dz=player.z-site.z
      const dy=site.y+min(.82,.27*site.size)-1.15
      const dist=sqrt(dx*dx+dy*dy+dz*dz)
      const falloff=1-smoothstep(dist,e.radius*.83,e.radius+4.15)
      const age=time-starts.getX(e.index)
      e.rank=falloff*sqrt(e.watts)/(3.26+dist*dist)*(e.retained?1.22:1)
      const pulse=1+.091*sin(time*8.74+e.seed)+.052*cos(time*13.67+e.seed*2)+.044*sin(time*3.71+site.x)
      const lightUp=smoothstep(age,0,.314)*(1+.72*exp(-4.48*Math.abs(age-.363)))
      e.power=e.watts*falloff*pulse*lightUp
    }
    if(dirty)starts.needsUpdate=true
    entries.sort(priority)
    for(let i=0;i<slots.length;i++)entries[i].winner=entries[i].rank>0
    // Keep selected lights in their original slot. A displaced light fades
    // before its slot moves, even when the two fires are on opposite walls.
    for(const slot of slots){
      if(reset){if(slot.target)slot.target.retained=false;slot.target=null;slot.weight=0}
      if(slot.target&&!slot.target.winner){
        slot.weight*=exp(-21*dt)
        if(slot.weight<.029||slot.target.power<.001){
          slot.target.retained=false
          slot.target=null
          slot.weight=0
        }
      }
    }
    for(const slot of slots){
      if(!slot.target){
        for(let i=0;i<slots.length;i++){
          const e=entries[i]
          if(!e.retained&&e.winner){
            slot.target=e
            e.retained=true
            slot.light.distance=e.radius
            break
          }
        }
      }
      const e=slot.target
      if(!e){slot.light.intensity=0;continue}
      if(e.winner)slot.weight=reset?1:1-(1-slot.weight)*exp(-12*dt)
      const site=e.source
      const d=min(1.29,site.size*.29),phase=time*6.94+e.seed
      slot.light.position.set(site.x+.093*d*sin(phase),site.y+d*(1+.071*sin(phase*1.43)),site.z+.078*d*cos(phase))
      slot.light.intensity=e.power*slot.weight
    }
  }
}

export function buildFire(scene,renderer,sites) {
  let seed=0xcaa71
  const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
  const uniforms={
    field:{value:flowVolume(random)},time:{value:0},pixels:{value:900},
    gale:{value:1},anchor:{value:new T.Vector2()}
  }
  const starts=fireColumns(scene,sites,random,uniforms)
  const lights=lanterns(scene,sites,starts,random)
  hearthGlow(scene,sites,uniforms,starts)
  scattering(scene,1420,uniforms,random)
  const fx=combat(scene,uniforms,random)
  let prev=null
  const pending=[]
  return {
    burst(kind,x,y,z,size=1){
      pending.push({kind,x,y,z,size})
    },
    update(t,dt,player,camera,chapter=0){
      const reset=prev===null||t<prev-.0001
      if(reset)fx.reset()
      prev=t
      const step=clamp(dt,0,.1)
      uniforms.time.value=t
      uniforms.anchor.value.set(player.x,player.z)
      uniforms.pixels.value=renderer?.domElement?.height||900
      uniforms.gale.value=(1+.12*chapter)*(.942+.137*sin(t*.763)+.08*sin(t*1.24))
      lights(t,step,player,reset)
      for(const e of pending)fx.launch(e.kind,e.x,e.y,e.z,e.size,t)
      pending.length=0
      fx.step(t)
    }
  }
}
