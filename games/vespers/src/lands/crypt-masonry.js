import * as T from 'three'

const { PI,cos,sin,abs,hypot }=Math
const tau=PI*2

// Geometry is drafted in metres. Repeated bays share a vertex buffer and
// each unique furnishing is merged into its finish's draw call.
export class Mason {
  parts = new Map()
  frame(x=0,z=0,yaw=0,y=0) {
    this.x=x; this.z=z; this.y=y
    this.c=cos(yaw); this.s=sin(yaw)
  }
  constructor(){this.frame()}
  world(x,y,z) {return [this.x+x*this.c+z*this.s,this.y+y,this.z+z*this.c-x*this.s]}
  face(mat,points,tone=1,uv) {
    let b=this.parts.get(mat)
    if(!b)this.parts.set(mat,b={p:[],i:[],n:[],uv:[],c:[]})
    const [x,y,z]=points[0],[u,v,w]=points[1],[r,s,t]=points.at(-1)
    let nx=(v-y)*(t-z)-(w-z)*(s-y),ny=(w-z)*(r-x)-(u-x)*(t-z),nz=(u-x)*(s-y)-(v-y)*(r-x)
    const d=hypot(nx,ny,nz)
    if(d<1e-9)return
    nx/=d;ny/=d;nz/=d
    const first=b.p.length/3
    for(let j=0;j<points.length;j++){
      const [px,py,pz]=points[j]
      b.p.push(this.x+px*this.c+pz*this.s,py+this.y,this.z+pz*this.c-px*this.s)
      b.n.push(nx*this.c+nz*this.s,ny,nz*this.c-nx*this.s)
      const shade=Array.isArray(tone)?tone[j]:tone
      b.c.push(shade,shade,shade)
      if(uv)b.uv.push(uv[j][0]*.4,uv[j][1]*.4)
      else if(abs(ny)>.68)b.uv.push(px*.4,-pz*.4)
      else b.uv.push((abs(nx)>abs(nz)?pz:px)*.4,py*.4)
    }
    for(let j=1;j<points.length-1;j++)b.i.push(first,first+j,first+j+1)
  }
  box(mat,x,y,z,w,h,d,tone=1) {
    const a=x-w/2,b=x+w/2,c=y-h/2,e=y+h/2,f=z-d/2,g=z+d/2
    const p=[[a,c,g],[b,c,g],[b,e,g],[a,e,g],[a,c,f],[b,c,f],[b,e,f],[a,e,f]]
    for(const ids of [[0,1,2,3],[5,4,7,6],[3,2,6,7],[4,5,1,0],[1,5,6,2],[4,0,3,7]])this.face(mat,ids.map(i=>p[i]),tone)
  }
  // Turn a stone on the vertical axis, from foot to crown.
  lathe(mat,x,z,rings,steps=12,tone=1){
    let prev
    for(let i=0;i<rings.length;i++){
      const [r,y,k=1]=rings[i]
      const row=Array.from({length:steps},(_,j)=>[x+r*cos(tau*(j+.5)/steps),y,z-r*sin(tau*(j+.5)/steps)])
      if(i){
        const [pr,py]=rings[i-1],unit=PI*(pr+r)/steps
        const y1=py+hypot(y-py,r-pr)
        for(let j=0;j<steps;j++){
          const j1=(j+1)%steps
          this.face(mat,[prev[j],prev[j1],row[j1],row[j]],k*tone,[[unit*j,py],[unit*(j+1),py],[unit*(j+1),y1],[unit*j,y1]])
        }
      }
      prev=row
    }
  }
  rod(mat,p,q,r,n=5,k=1) {
    const axis=new T.Vector3().fromArray(q).sub(new T.Vector3().fromArray(p)).normalize()
    const a=new T.Vector3(0,abs(axis.y)>.96?0:1,abs(axis.y)>.96?1:0).cross(axis).normalize().multiplyScalar(r)
    const b=new T.Vector3().crossVectors(axis,a)
    function ring(c) {return Array.from({length:n},(_,j)=>{
      const f=cos(tau*j/n),g=sin(tau*j/n)
      return [c[0]+a.x*f+b.x*g,c[1]+a.y*f+b.y*g,c[2]+a.z*f+b.z*g]
    })}
    const start=ring(p),end=ring(q)
    for(let j=0;j<n;j++)this.face(mat,[start[j],start[(j+1)%n],end[(j+1)%n],end[j]],k)
  }
  orb(mat,x,y,z,rx,ry=rx,rz=rx,n=8,k=1) {
    const steps=Math.ceil(n*.5)
    let prev
    for(let i=0;i<=steps;i++){
      const phi=PI*(i/steps-.5),rad=Math.max(.04,cos(phi))
      const ring=Array.from({length:n},(_,j)=>[x+rx*rad*cos(tau*j/n),y+ry*sin(phi),z-rz*rad*sin(tau*j/n)])
      if(prev)for(let j=0;j<n;j++)this.face(mat,[prev[j],prev[(j+1)%n],ring[(j+1)%n],ring[j]],k)
      prev=ring
    }
  }
  // Revolve an architectural moulding in a vertical plane.
  arc(mat,x,y,z,profile,start=0,end=tau,steps=48,k=1) {
    let prev
    for(let j=0;j<=steps;j++){
      const a=start+(end-start)*j/steps
      const ring=profile.map(([r,d])=>[x+r*cos(a),y+r*sin(a),z+d])
      if(prev)for(let i=1;i<ring.length;i++){
        const u=profile[i][0]*(a-start),v=profile[i-1][0]
        const len=hypot(v-profile[i][0],profile[i-1][1]-profile[i][1]),base=u-profile[i][0]*(end-start)/steps
        this.face(mat,[prev[i-1],prev[i],ring[i],ring[i-1]],k*(profile[i][2]??1),[[base,v],[base,v+len],[u,v+len],[u,v]])
      }
      prev=ring
    }
  }
  hoop(mat,x,y,z,r,w,n=48) {
    this.arc(mat,x,y,z,[[r-w,z*0],[r-w*.6,w*.8],[r,w],[r+w*.6,w*.8],[r+w,0],[r,-w],[r-w,0]],0,tau,n)
  }
  finish(scene,name,materials,transforms=null) {
    for(const [id,b] of this.parts) {
      const g=new T.BufferGeometry()
      for(const [key,src,size] of [['position',b.p,3],['normal',b.n,3],['uv',b.uv,2],['color',b.c,3]])
        g.setAttribute(key,new T.Float32BufferAttribute(src,size))
      g.setIndex(b.i)
      g.computeBoundingSphere()
      const mat=materials[id]
      const mesh=transforms?new T.InstancedMesh(g,mat,transforms.length):new T.Mesh(g,mat)
      if(transforms){
        const m=new T.Matrix4()
        transforms.forEach(([x,z,a=0,y=0],i)=>mesh.setMatrixAt(i,m.makeRotationY(a).setPosition(x,y,z)))
        mesh.computeBoundingSphere()
      }
      mesh.castShadow=mesh.receiveShadow=mat.isMeshStandardMaterial
      mesh.matrixAutoUpdate=false
      mesh.name='Crypt · '+name+' · '+id
      scene.add(mesh)
    }
    this.parts.clear()
  }
}

const spring=3.36
function column(detailed) {
  const g=new Mason()
  g.lathe('basalt',0,0,[[.83,-.8],[.83,.04],[.75,.12],[.75,.22],[.654,.27],[.64,.31],[.46,.31]],8)
  g.lathe('edge',0,0,[[.61,.26],[.658,.36],[.605,.424],[.564,.43],[.53,.51],[.457,.51]],12)
  g.lathe('pillar',0,0,[[.508,.49],[.468,1.1],[.436,2.763]],detailed?18:10)
  g.lathe('edge',0,0,[[.427,2.67],[.50,2.709],[.50,2.79],[.453,2.824],[.619,3.098],[.719,3.12],[.717,3.18],[.632,3.22]],12)
  g.box('basalt',0,3.273,0,1.31,.19,1.31)
  if(detailed){
    g.lathe('bronze',0,0,[[.45,.614],[.513,.629],[.513,.686],[.451,.712]],16)
    g.lathe('bronze',0,0,[[.426,2.521],[.454,2.546],[.454,2.617],[.421,2.636]],16)
    for(let i=0;i<12;i++){
      g.frame(0,0,tau*i/12)
      for(const sign of [-1,1]){
        const fan=(p,k)=>g.face('edge',sign===1?p:p.reverse(),k)
        fan([[0,2.799,.469],[sign*.145,3.042,.58],[0,3.053,.722]],1.24)
        fan([[0,3.053,.722],[sign*.145,3.042,.58],[sign*.12,3.132,.653],[0,3.079,.746]],.84)
        fan([[0,3.079,.746],[sign*.12,3.132,.653],[0,3.154,.675]],1.1)
      }
      g.rod('edge',[0,.677,.491],[0,2.576,.437],.033,5)
      g.orb('bronze',0,2.578,.45,.035,.035,.04,5)
    }
  }
  return g
}
function arcade(detailed){
  const g=new Mason()
  const steps=detailed?25:16
  const band=(m,profile,k)=>g.arc(m,0,spring,0,profile,0,PI,steps,k)
  band('brick',[[3.151,-.407],[3.151,.407],[3.83,.407],[3.83,-.407],[3.151,-.407]],.62)
  if(!detailed)return g
  // Individual tapered voussoirs. Each block has both intrados and a
  // projecting arris on either side, with recessed dark mortar between.
  for(let i=0;i<steps;i++){
    const a=PI*i/steps+.002,b=PI*(i+1)/steps-.002
    const key=i===12
    const r=key?3.025:3.106
    const d=key?.515:.431
    g.arc('edge',0,spring,0,[[3.648,-d],[r+.05,-d],[r,-d+.052],[r,d-.052],[r+.05,d],[3.648,d]],a,b,1,i%2?.72:1.1)
  }
  band('basalt',[[3.586,-.458],[3.586,.458],[3.645,.486],[3.706,.467],[3.706,-.467],[3.645,-.486],[3.586,-.458]])
  for(const side of [-1,1]){
    const profile=[[3.451,.403],[3.451,.448],[3.474,.471],[3.5,.455],[3.5,.4]]
    g.arc('bronze',0,spring,0,side===1?profile:profile.map(([r,d])=>[r,-d]).reverse(),0,PI,steps)
  }
  return g
}

// A pendentive rises from each round arch to a shallow, eight-metre cupola.
// The circular oculus is a genuine hole through the vault and metal grille.
function cupola(open){
  const g=new Mason()
  const n=32
  const square=i=>{
    const t=tau*i/n,d=3.75/Math.max(abs(cos(t)),abs(sin(t)))
    const across=Math.min(abs(d*cos(t)),abs(d*sin(t)))
    return [d*cos(t),spring+Math.sqrt(3.75**2-across**2),d*sin(t)]
  }
  const ring=(r,h,i)=>[r*cos(tau*i/n),h,r*sin(tau*i/n)]
  const levels=open?[[3.51,7.165],[2.68,7.75],[1.63,8.183],[1.5,8.217]]:[[3.51,7.165],[2.68,7.75],[1.63,8.183],[.89,8.32],[.002,8.36]]
  for(let i=0;i<n;i++){
    let a=square(i),b=square(i+1)
    for(const [r,h] of levels){
      const c=ring(r,h,i+1),d=ring(r,h,i)
      const p=[a,b,c,d]
      g.face('brick',p,1,p.map(([x,y,z])=>[x,z+.316*y]))
      a=d;b=c
    }
  }
  g.lathe('edge',0,0,[[3.587,7.23],[3.406,7.052],[3.426,7.194]],32)
  if(open){
    g.lathe('basalt',0,0,[[1.628,8.36],[1.604,8.012],[1.472,8.012],[1.44,8.065],[1.44,8.42]],32)
    for(const axis of [0,PI/2]){
      g.frame(0,0,axis)
      for(let i=-2;i<=2;i++){
        const x=i*.55,l=Math.sqrt(1.5**2-x*x)
        g.box('bronze',x,8.135,0,.079,.071,l*2)
      }
    }
    g.frame()
    const disc=Array.from({length:n},(_,i)=>ring(1.52,8.414,i))
    g.face('sky',disc,1)
  }
  return g
}

export function buildCistern(scene,mats){
  const near=[],far=[],open=[],sealed=[],inner=[],outer=[],shafts=[]
  for(let i=-4;i<=3;i++){
    const x=i*7.5+3.75
    for(let j=0;j<=8;j++){
      const z=9.5-j*7.5
      ;(abs(x)<5&&j<8?near:far).push([x,z])
      if(i<3)(abs(x+3.75)<11&&j<8?inner:outer).push([x+3.75,z])
      if(j<8)(abs(x)<5?inner:outer).push([x,z-3.75,PI/2])
      if(i<3&&j<8){
        const oculus=(i===-2&&j>0&&j<7)||(i===-1&&j%2===0)||(Math.abs(i+1)===2&&j%2===1)
        const c=[x+3.75,z-3.75]
        ;(oculus?open:sealed).push(c)
        if(oculus&&Math.abs(c[0])<=8)shafts.push(c)
      }
    }
  }
  column(true).finish(scene,'Acanthus capitals',mats,near)
  column(false).finish(scene,'Outer piers',mats,far)
  arcade(true).finish(scene,'Carved archivolts',mats,inner)
  arcade(false).finish(scene,'Outer archivolts',mats,outer)
  cupola(true).finish(scene,'Skylights',mats,open)
  cupola(false).finish(scene,'Vaults',mats,sealed)
  const g=new Mason()
  for(const x of [-26.7,26.7])g.box('brick',x,4,-20,.92,10,61)
  for(const z of [9.93,-50.92])g.box('brick',0,4,z,55,10,.96)
  g.finish(scene,'Retaining walls',mats)
  return shafts
}
