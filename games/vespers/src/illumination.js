import * as T from 'three'

const fixtures=[[0,3.5,-3],[0,3.5,-15],[0,3.5,-27],[15,3.5,-27],[24,3.5,-33],[24,3.5,-43]]
export function lighting(scene,stations){
  const sun=new T.DirectionalLight(0xffce91,7.65)
  sun.castShadow=true
  sun.shadow.mapSize.set(2048,2048)
  Object.assign(sun.shadow.camera,{near:.2,far:57,left:-17,right:17,bottom:-11,top:11})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias=.021
  sun.shadow.bias=-.00017
  sun.shadow.radius=1.35
  scene.add(sun,sun.target)
  scene.add(new T.HemisphereLight(0xd7e3ff,0xd8b393,.34))
  const bounce=new T.DirectionalLight(0xb6d0ff,.22)
  bounce.position.set(4,3,2)
  scene.add(bounce)
  const fill=()=>{const pt=new T.PointLight(0xff9c45,0,7.5,1.78);scene.add(pt);return pt}
  const candle=[fill(),fill()],votive=fill()
  const nearest=fixtures.map(([x,y,z])=>({x,y,z,d:0}))
  const direction=new T.Vector3(-12,10,-6.8).normalize().multiplyScalar(26)
  const aim=new T.Vector3()
  const right=new T.Vector3(),up=new T.Vector3()
  right.crossVectors(new T.Vector3(0,1,0),direction).normalize()
  up.crossVectors(direction,right).normalize()
  let count=0,flash=-10
  return {sun,update(t,route){
    const {x,z}=route.player
    const heading=route.heading
    aim.set(x-6*Math.sin(heading),2.65,z-6*Math.cos(heading))
    // Snap the orthographic projection in light space to prevent shadow crawl.
    const snap=(axis,pitch)=>{
      const s=aim.dot(axis)
      aim.addScaledVector(axis,Math.round(s/pitch)*pitch-s)
    }
    snap(right,34/2048);snap(up,22/2048)
    sun.target.position.copy(aim)
    sun.position.addVectors(aim,direction)
    for(const p of nearest)p.d=Math.hypot(p.x-x,p.z-z)
    nearest.sort((a,b)=>a.d-b.d)
    for(let i=0;i<2;i++){
      const p=nearest[i]
      candle[i].position.set(p.x,p.y,p.z)
      candle[i].intensity=(3.2+.16*Math.sin(t*6.4+i)+.16*Math.sin(t*3.8))*Math.min(1,Math.max(0,(10-p.d)/3))
    }
    if(count!==route.litCount){count=route.litCount;flash=t}
    let d=Infinity,idx=0
    for(let j=0;j<3;j++){
      const f=Math.hypot(x-stations[j].x,z-stations[j].z)
      if(f<d){idx=j;d=f}
    }
    votive.position.copy(stations[idx])
    votive.position.y+=.29
    const power=idx<count?4.5+11*Math.exp(-(t-flash)*2.6):.6
    votive.intensity=power*(1+.045*Math.cos(t*12))*Math.min(1,Math.max(0,(9-d)*.45))
  }}
}

export function dust(scene) {
  const n=2800,point=new Float32Array(n*3)
  let seed=11
  const random=()=>((seed=Math.imul(16807,seed)>>>0)/4294967296)
  for(let i=0;i<n;i++){
    const a=random()*13,b=random()*5.9-2.95
    point[i*3]=a<6?b:a<9?3+(a-6)*6:24+b
    point[i*3+1]=random()*6
    point[i*3+2]=a<6?6-6*a:a<9?-27+b:-24-(a-9)*6
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(point,3))
  const uniforms={t:{value:0},pixels:{value:720}}
  const mesh=new T.Points(geo,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float t, pixels;
      varying float brightness;
      void main(){
        vec3 p=position;
        float phase=p.x*14.+p.z*3.7;
        p.x+=.22*sin(phase+t*.4);
        p.z+=.27*cos(t*.65+phase*.2);
        p.y=mod(p.y+6.-mod(t*(.024+.012*sin(phase)),6.)+.08*sin(phase+t*.65),6.);
        vec4 v=modelViewMatrix*vec4(p,1.);
        float z=-v.z;
        gl_Position=projectionMatrix*v;
        float rand=fract(phase*5.27);
        gl_PointSize=clamp((.004+.012*rand)*pixels/z,1.,6.);
        brightness=(.15+.85*pow(.5+.5*sin(phase+t*1.45),3.))*(1.-smoothstep(6.,17.,z))*smoothstep(.45,2.,z)*smoothstep(0.,.45,p.y);
      }`,
    fragmentShader:`
      varying float brightness;
      void main(){
        float d=length(gl_PointCoord-.5);
        gl_FragColor=vec4(1.,.81,.52,brightness*(1.-smoothstep(.02,.49,d)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }))
  mesh.renderOrder=5
  scene.add(mesh)
  return (t,h)=>{uniforms.t.value=t; uniforms.pixels.value=h}
}
