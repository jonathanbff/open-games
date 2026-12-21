import * as T from 'three'

// Short-range occlusion complements the directional light in the shade.
// Sample the underside of each articulated boot. Heel and toe soften and
// separate independently as weight rolls forward. The seven patches per
// fighter share one unlit, depth-tested batch just above the brass inlays.
export function groundShadows(scene){
  const geometry=new T.PlaneGeometry(2,2)
  geometry.rotateX(-Math.PI/2)
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,toneMapped:false,
    vertexShader:`
      varying vec2 offset;
      varying float weight;
      void main(){
        offset=uv*2.-1.;
        weight=instanceColor.r;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 offset;
      varying float weight;
      void main(){
        float falloff=max(0.,1.-dot(offset,offset));
        gl_FragColor=vec4(0.,0.,0.,weight*falloff*falloff*falloff);
      }`
  })
  const mesh=new T.InstancedMesh(geometry,material,7*8)
  mesh.name='Ground contact'
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.frustumCulled=false
  mesh.renderOrder=-2
  const tint=new T.Color(),spot=new T.Vector3(),matrix=new T.Matrix4()
  mesh.setColorAt(0,tint)
  mesh.instanceColor.setUsage(T.DynamicDrawUsage)
  scene.add(mesh)
  let count=0
  function patch(x,z,r,d,alpha,yaw=0){
    if(alpha<.003||count>=mesh.instanceMatrix.count)return
    const c=Math.cos(yaw),s=Math.sin(yaw)
    matrix.set(r*c,0,d*s,x, 0,1,0,.014, -r*s,0,d*c,z, 0,0,0,1)
    mesh.setMatrixAt(count,matrix)
    mesh.setColorAt(count++,tint.setRGB(alpha,0,0))
  }
  const points=[.035,-.069,-.172]
  return active=>{
    count=0
    for(const [actor,model] of active){
      if(!model.root.visible)continue
      const fallen=actor.action==='dead'?T.MathUtils.smoothstep(actor.phase,.22,.87):0
      const fade=1-T.MathUtils.smoothstep(-model.root.position.y,0,1)
      if(!fade)continue
      const k=actor.kind==='king'?1.31:actor.kind==='hound'?.92:1
      patch(actor.x,actor.z,.78*k,(.84+.77*fallen)*k,(.28+.23*fallen)*fade,actor.yaw)
      for(const boot of model.boots){
        boot.updateWorldMatrix(true,false)
        for(const z of points){
          spot.set(0,-.096,z).applyMatrix4(boot.matrixWorld)
          const height=Math.max(0,spot.y)
          const radius=(.169+height*.76)*k
          const alpha=.492*fade/(1+13*height)**1.6
          patch(spot.x,spot.z,radius,radius*1.19,alpha,actor.yaw)
        }
      }
    }
    mesh.count=count
    mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
  }
}
