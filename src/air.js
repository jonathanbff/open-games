import * as T from 'three'
import {rng} from './model'
function field(scene,positions,U,vertexShader,fragmentShader,order=1){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions.flatMap(a=>a.slice(0,3)),3))
 g.setAttribute('size',new T.Float32BufferAttribute(positions.map(a=>a[3]),1))
 const points=new T.Points(g,new T.ShaderMaterial({uniforms:U,vertexShader,fragmentShader,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 points.frustumCulled=false;points.renderOrder=order;scene.add(points)
 return points
}
