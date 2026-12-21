// Bind-space conversion, articulated flexion and subdivision of the MIT
// WebXR reference right hand. See notes/webxr-hand.txt for the original license.
import {readFileSync,writeFileSync} from 'node:fs'
import {Vector3,Quaternion,BufferGeometry,Float32BufferAttribute} from 'three'
const b=readFileSync('checks/webxr-right.glb'),l=b.readUInt32LE(12)
const j=JSON.parse(b.subarray(20,20+l))
const [pos,,,bones,weights,tri]=j.accessors.map(a=>{
 const type={5126:Float32Array,5123:Uint16Array,5121:Uint8Array}[a.componentType],view=j.bufferViews[a.bufferView]
 return new type(b.buffer,b.byteOffset+28+l+view.byteOffset,view.byteLength/type.BYTES_PER_ELEMENT)
})
const V=(...a)=>new Vector3(...a),Q=()=>new Quaternion(),rad=Math.PI/180
const origin=j.nodes[0].translation
function xyz([x,y,z]){return V(origin[2]-z,origin[1]-y,origin[0]-x).multiplyScalar(1000)}
const joint=j.nodes.slice(0,25).map(n=>xyz(n.translation))
const p0=Array.from({length:pos.length/3},(_,i)=>xyz(pos.slice(i*3,i*3+3)))
const delta=(a,b)=>a.clone().sub(b)
const vec=(i)=>delta(joint[i+1],joint[i])
// Merge UV seams before smoothing so the knuckles have continuous normals.
const verts=[],weld=new Map(),frames=[0,.53,1].map(rig)
const ids=p0.map((p,i)=>{
 const key=p.toArray().map(x=>Math.round(x*500)).join('/')
 if(!weld.has(key)){
   weld.set(key,verts.length)
   verts.push([p,...frames.map(({pose})=>pose(p,i))])
 }
 return weld.get(key)
})
let faces=[]
for(let i=0;i<tri.length;i+=3)faces.push([ids[tri[i]],ids[tri[i+1]],ids[tri[i+2]]])
subdivide()
// Project the nail bed, joint creases and blood supply in rest space.
const rest=verts.map(v=>v[0]),output=[],indices=faces.flat()
const basis=[]
for(const k of [3,8,13,18,23]){
 const dir=vec(k).normalize(),side=k===3?V(1,-.72,-.15):V(0,0,-1)
 const tangent=V().crossVectors(dir,side).normalize(),up=V().crossVectors(tangent,dir).normalize()
 const cap=Math.max(...rest.filter(v=>v.distanceTo(joint[k+1])<17).map(v=>delta(v,joint[k]).dot(dir)))
 basis.push({dir,tangent,up,k,cap})
}
const geo=new BufferGeometry()
geo.setIndex(indices)
for(let j=0;j<4;j++){
 const raw=verts.flatMap(v=>v[j].toArray())
 geo.setAttribute('position',new Float32BufferAttribute(raw,3))
 geo.computeVertexNormals()
 const normals=geo.attributes.normal
 if(j===0){
   for(let i=0;i<verts.length;i++){
     const v=rest[i]
     const {k,dir,tangent,up,cap}=basis.reduce((a,b)=>v.distanceTo(joint[a.k+1])<v.distanceTo(joint[b.k+1])?a:b)
     const d=delta(v,joint[k]),scale=k===3?1.24:k===23?.83:1
     const width=d.dot(tangent)/(5.8*scale),height=(cap-8*scale-d.dot(dir))/(6.65*scale)
     const crease=Math.min(...[2,3,6,7,8,11,12,13,16,17,18,21,22,23].map(idx=>v.distanceTo(joint[idx])))
     output.push(...v.toArray(),width,height,d.dot(up)/scale,crease)
   }
 }else{
   const occ=accessibility(j,normals)
   for(let i=0;i<verts.length;i++)output.push(...verts[i][j].toArray(),occ[i]*normals.getX(i),occ[i]*normals.getY(i),occ[i]*normals.getZ(i))
 }
}
for(const [i,k] of [[3,8],[3,13],[8,13],[18,23]]){
 const a=verts.filter(v=>v[0].distanceTo(joint[i+1])<14)
 const c=verts.filter(v=>v[0].distanceTo(joint[k+1])<14)
 let best=99
 for(const u of a)for(const v of c)best=Math.min(best,u[3].distanceTo(v[3]))
 console.log(i,k,'closest pads (mm)',best.toFixed(2))
}
writeFileSync('public/gesture.bin',Buffer.concat([Buffer.from(new Uint32Array([verts.length,indices.length]).buffer),Buffer.from(new Float32Array(output).buffer),Buffer.from(new Uint16Array(indices).buffer)]))
console.log('Vertices',verts.length,'facets',indices.length/3)

