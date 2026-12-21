import * as T from 'three'

const {sin,cos,hypot,PI}=Math
export const tau=PI*2
export const spine=s=>1.65*sin(PI*T.MathUtils.clamp(s,0,32)/32)**2
export function seedRandom(seed) {
  return ()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
}

// Static geometry is grouped by finish, with metre-based UVs and locally
// baked contact colour. One frame can describe any face of the quadrangle.
export function courtBatch(group) {
  const data=new Map(), colors=new Map()
  let c=1,s=0,ox=0,oy=0,oz=0
  function frame(x=0,y=0,z=0,yaw=0){
    c=cos(yaw);s=sin(yaw);ox=x;oy=y;oz=z
  }
  function batch(mat){
    if(!data.has(mat))data.set(mat,{pos:[],uv:[],colors:[],indices:[]})
    return data.get(mat)
  }
  function vertex(b,p,tint,light,u,v) {
    const x=p[0],y=p[1],z=p[2]
    b.pos.push(ox+x*c+z*s,oy+y,oz+z*c-x*s)
    b.uv.push(p[3]??u,p[4]??v)
    const id=p[6]??tint
    if(!colors.has(id))colors.set(id,new T.Color(id))
    const col=colors.get(id),k=(p[5]??1)*light
    b.colors.push(col.r*k,col.g*k,col.b*k)
  }
  function quad(mat,a,b,c,d,tint=0xffffff,k=1){
    const buf=batch(mat),first=buf.pos.length/3
    const width=hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])*.49
    const height=hypot(a[0]-d[0],a[1]-d[1],a[2]-d[2])*.49
    vertex(buf,a,tint,k,0,0);vertex(buf,b,tint,k,width,0)
    vertex(buf,c,tint,k,width,height);vertex(buf,d,tint,k,0,height)
    buf.indices.push(first,first+1,first+2,first,first+2,first+3)
  }
  function grid(mat,n,m,fn,tint=0xffffff,k=1,flip=false) {
    const b=batch(mat),start=b.pos.length/3
    for(let j=0;j<=m;j++) for(let i=0;i<=n;i++) {
      const u=i/n,v=j/m
      vertex(b,fn(u,v,i,j),tint,k,u,v)
      if(j<m&&i<n){
        const a=start+j*(n+1)+i,d=a+n+1
        if(flip)b.indices.push(a,d,a+1,d,d+1,a+1)
        else b.indices.push(a,a+1,d,d,a+1,d+1)
      }
    }
  }
  function box(mat,x,y,z,w,h,d,tint=0xffffff,k=1) {
    const x0=x-w/2,x1=x+w/2,y0=y-h/2,y1=y+h/2,z0=z-d/2,z1=z+d/2
    quad(mat,[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],tint,k)
    quad(mat,[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],tint,k)
    quad(mat,[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],tint,k*.93)
    quad(mat,[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],tint,k*.93)
    quad(mat,[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],tint,k)
    quad(mat,[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],tint,k*.65)
  }
  function lathe(mat,x,y,z,rows,n=16,tint=0xffffff,k=1,aspect=1) {
    const size=rows.reduce((r,row)=>Math.max(row[0],r),0)
    grid(mat,n,rows.length-1,(u,v,i,j)=>{
      const [r,h,ao]=rows[j],a=(u-.5)*tau
      return [x+sin(a)*r,y+h,z+cos(a)*r*aspect,u*size*3,(h+.24*r)*.55,ao]
    },tint,k)
  }
  function oval(mat,x,y,z,rx,ry,rz,tint=0xffffff,k=1,n=10,m=7,tilt=0) {
    const C=cos(tilt),S=sin(tilt)
    grid(mat,n,m,(u,v)=>{
      const a=(u-.5)*tau,b=(v-.5)*PI
      const dx=sin(a)*cos(b)*rx,dy=sin(b)*ry
      return [x+dx*C-dy*S,y+dx*S+dy*C,z+cos(a)*cos(b)*rz,u*rx*3,v*ry*1.5,.65+.35*v]
    },tint,k)
  }
  // A rotation-minimising frame prevents twisting in curved branches,
  // filigree and water jets. Control points carry radius as a fourth value.
  function tube(mat,pts,n=6,tint=0xffffff,k=1) {
    const tangent=new T.Vector3(),axis=new T.Vector3(),cross=new T.Vector3()
    let distance=0
    grid(mat,n,pts.length-1,(u,v,i,j)=>{
      const p=pts[j],a=pts[Math.max(0,j-1)],b=pts[Math.min(pts.length-1,j+1)]
      if(!i) {
        tangent.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
        if(!j)axis.set(Math.abs(tangent.x)<.85?1:0,0,Math.abs(tangent.x)<.85?0:1)
        cross.crossVectors(tangent,axis).normalize()
        axis.crossVectors(cross,tangent).normalize()
        if(j)distance+=hypot(p[0]-a[0],p[1]-a[1],p[2]-a[2])
      }
      const h=cos(u*tau)*p[3],d=sin(u*tau)*p[3]
      return [p[0]+axis.x*h+cross.x*d,p[1]+axis.y*h+cross.y*d,p[2]+axis.z*h+cross.z*d,u*p[3]*5,distance*.73]
    },tint,k)
  }
  function finish() {
    const meshes=[]
    for(const [material,b] of data) {
      material.vertexColors=true
      material.side=T.DoubleSide
      const geom=new T.BufferGeometry()
      for(const [key,array,size] of [['position',b.pos,3],['color',b.colors,3],['uv',b.uv,2]])
        geom.setAttribute(key,new T.Float32BufferAttribute(array,size))
      geom.setIndex(b.indices)
      geom.computeVertexNormals()
      geom.computeBoundingSphere()
      const mesh=new T.Mesh(geom,material)
      mesh.name=material.name
      mesh.castShadow=material.userData.casts!==false
      mesh.receiveShadow=true
      group.add(mesh)
      meshes.push(mesh)
    }
    data.clear()
    return meshes
  }
  return {frame,quad,grid,box,lathe,oval,tube,finish}
}
