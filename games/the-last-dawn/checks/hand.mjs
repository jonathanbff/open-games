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
const holding=process.argv.includes('--candle')
function rig(t){
 const turns=joint.map(Q),anchor=joint.map(p=>p.clone())
 const flex=holding?[[0,40,69,11,96,146],[1,44,78,14,108,154],[3,48,85,18,110,162],[4,49,82,9,88,154]]:[[11,24,32,33,100,135],[14,27,38,34,104,139],[19,40,57,78,174,233],[21,46,59,80,176,235]]
 for(let f=0;f<4;f++){
   let k=6+5*f
   for(let i=0;i<3;i++){
     const id=k+i,bend=rad*(flex[f][i]*(1-t)+flex[f][i+3]*t)
     const spread=(holding?[.016,.04,.040,.03]:[.009,.104,.043,.123])[f]*t+[.105,.005,-.035,-.127][f]*(1-t)
     const d=V(spread,Math.cos(bend),Math.sin(bend)).normalize()
     // Apply flexion to a straightened bind segment before adding splay.
     // This avoids a half-turn at the folded intermediate phalanges.
     turns[id].setFromUnitVectors(vec(id).normalize(),V(0,1,0))
      .premultiply(Q().setFromAxisAngle(V(1,0,0),bend))
      .premultiply(Q().setFromUnitVectors(V(0,Math.cos(bend),Math.sin(bend)),d))
     anchor[id+1]=anchor[id].clone().addScaledVector(d,vec(id).length())
   }
 }
 const opposed=holding?[V(.49,.704,.504),V(-.035,.849,.526),V(-.44,.899,-.036)]:[V(.244,.796,.552),V(-.30,.78,.55),V(-.472,.855,.199)]
 const loose=holding?[V(.57,.52,.64),V(.14,.45,.88),V(-.31,.721,.63)]:[V(.55,.64,.5),V(.36,.79,.49),V(.18,.87,.49)]
 for(let k=1;k<=3;k++){
   const d=loose[k-1].clone().lerp(opposed[k-1],t).normalize()
   turns[k].setFromUnitVectors(vec(k).normalize(),d)
   anchor[k+1]=anchor[k].clone().addScaledVector(d,vec(k).length())
 }
 function pose(p,i){
   const sum=V()
   for(let k=4*i;k<4*i+4;k++){
     if(!weights[k])continue
     const id=bones[k]
     sum.addScaledVector(delta(p,joint[id]).applyQuaternion(turns[id]).add(anchor[id]),weights[k])
   }
   return sum
 }
 return {pose,anchor}
}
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
function subdivide(){
 const next=[],adj=verts.map(()=>new Set()),edges=new Map()
 const key=(i,k)=>i<k?i*100000+k:k*100000+i
 function edge(i,k,h){
   const id=key(i,k)
   adj[i].add(k);adj[k].add(i)
   if(!edges.has(id))edges.set(id,{i,k,h:[],id:verts.length+edges.size})
   edges.get(id).h.push(h)
   return edges.get(id).id
 }
 for(const [a,b,c] of faces){
   const x=edge(a,b,c),y=edge(b,c,a),z=edge(c,a,b)
   next.push([a,x,z],[x,b,y],[z,y,c],[x,y,z])
 }
 const moved=verts.map((p,i)=>p.map((pos,j)=>{
   const n=adj[i].size,k=n===3?.15:.295/Math.max(n,1)
   const a=pos.clone().multiplyScalar(1-n*k)
   for(const v of adj[i])a.addScaledVector(verts[v][j],k)
   return a
 }))
 for(const {i,k,h} of edges.values()){
   moved.push(verts[i].map((v,j)=>{
     const a=v.clone().add(verts[k][j]).multiplyScalar(h.length===2?.375:.5)
     if(h.length===2)for(const x of h)a.addScaledVector(verts[x][j],.125)
     return a
   }))
 }
 verts.splice(0,verts.length,...moved);faces=next
}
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
// Sum projected solid angle of facing patches for soft occlusion in each
// articulation. Encode accessibility in normal length to keep the mesh small.
function accessibility(j,n){
 const areas=new Float32Array(verts.length),result=new Float32Array(verts.length)
 const points=verts.map(v=>v[j])
 for(const [a,b,c] of faces){
   const area=delta(points[b],points[a]).cross(delta(points[c],points[a])).length()/6
   for(const idx of [a,b,c])areas[idx]+=area
 }
 const norm=n.array
 for(let i=0;i<verts.length;i++){
   const p=points[i],nx=norm[3*i],ny=norm[3*i+1],nz=norm[3*i+2]
   let energy=0
   for(let k=0;k<points.length;k++){
     const u=points[k],x=u.x-p.x,y=u.y-p.y,z=u.z-p.z
     const d2=x*x+y*y+z*z
     if(d2>3600)continue
     const a=nx*x+ny*y+nz*z
     if(a<=.05)continue
     const b=-(norm[k*3]*x+norm[k*3+1]*y+norm[k*3+2]*z)
     if(b>0)energy+=a*b*areas[k]*(1-d2/3600)/((d2+.8)*(d2+areas[k]/Math.PI))
   }
   result[i]=.18+.82*Math.exp(-energy*.52)
 }
 return result
}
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
if(!holding)for(const [i,k] of [[3,8],[3,13],[8,13],[18,23]]){
 const a=verts.filter(v=>v[0].distanceTo(joint[i+1])<14)
 const c=verts.filter(v=>v[0].distanceTo(joint[k+1])<14)
 let best=99
 for(const u of a)for(const v of c)best=Math.min(best,u[3].distanceTo(v[3]))
 console.log(i,k,'closest pads (mm)',best.toFixed(2))
}
if(holding){
 const center=V(0,100,35),axis=V(1,.31,.05).normalize()
 for(const k of [3,8,13,18,23]){
   const pads=verts.filter(v=>v[0].distanceTo(joint[k+1])<31)
   const distances=pads.map(v=>{
     const p=delta(v[3],center)
     return p.addScaledVector(axis,-p.dot(axis)).length()
   })
   const closest= Math.min(...distances)
   console.log(k,closest.toFixed(2),pads[distances.indexOf(closest)][3].toArray().map(Math.round))
 }
}
writeFileSync(holding?'public/grip.bin':'public/gesture.bin',Buffer.concat([Buffer.from(new Uint32Array([verts.length,indices.length]).buffer),Buffer.from(new Float32Array(output).buffer),Buffer.from(new Uint16Array(indices).buffer)]))
console.log('Vertices',verts.length,'facets',indices.length/3)

