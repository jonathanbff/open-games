import * as T from 'three'
import {bone, greatHelm, TAU, iron, brass, hide, mail, white, dark, black, edge, shade} from './actors-rig.js'

const {sin,cos,abs,sqrt,PI,max,min}=Math
const gold=[1.64,1.47,1.16], velvet=[.412,.033,.026], soot=[.14,.15,.163], cold=[.315,.347,.385]
const cut=[2.91,2.97,3.08]

// Tubular sections in an arbitrary plane. A transported frame keeps the
// facets of a wire or a guard continuous through bends.
function wire(b,mat,tint,rows,count=7){
  const d=new T.Vector3(),x=new T.Vector3(),y=new T.Vector3()
  b.surface(mat,tint,count,rows.length-1,(j,u)=>{
    if(!u) {
      const a=rows[max(j-1,0)],c=rows[min(j+1,rows.length-1)]
      d.set(c[0]-a[0],c[1]-a[1],c[2]-a[2]).normalize()
      if(!j)x.set(abs(d.x)<.81?1:0,0,abs(d.x)<.81?0:1)
      y.crossVectors(d,x).normalize()
      x.crossVectors(y,d).normalize()
    }
    const p=rows[j],a=p[3]*cos(u*TAU),r=p[3]*sin(u*TAU)
    return [p[0]+a*x.x+r*y.x,p[1]+a*x.y+r*y.y,p[2]+a*x.z+r*y.z]
  })
}
function ellipse(b,mat,tint,x,y,z,rx,ry,rz,n=12,m=7) {
  b.surface(mat,tint,n,m,(j,u,v)=>{
    const f=PI*v
    return [x+rx*sin(f)*sin(TAU*u),y+ry*cos(f),z+rz*sin(f)*cos(TAU*u)]
  })
}
function ring(b,mat,tint,x,y,z,rx,ry,width,n=24) {
  wire(b,mat,tint,Array.from({length:n+1},(_,i)=>{
    const a=i*TAU/n
    return [x+rx*sin(a),y+ry*cos(a),z,width]
  }),6)
}
function flare(parent,name,color) {
  const mat=new T.MeshBasicMaterial({color,side:T.DoubleSide})
  mat.color.multiplyScalar(3)
  const mesh=new T.Mesh(new T.SphereGeometry(1,10,7),mat)
  mesh.name=name
  parent.add(mesh)
  return mesh
}







