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



