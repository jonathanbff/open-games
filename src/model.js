import * as T from 'three'
export const PI=Math.PI, TAU=2*PI, {sin,cos,sqrt,abs,max,min,hypot}=Math
export const G=12, R=15.935, H=24.1, WALL=35, END=44, HALF=33
export const sun=new T.Vector3(-.82,.215,-.58).normalize()
export const id={stone:0,green:1,purple:2,brass:3,gold:4,lace:5,band:6,door:7,
  virgin:8,christ:9,angel:10,leo:11,deesis:12,floor:13,glass:14,fire:15,cloth:16,
  face:17,skin:18,wood:19,brick:20,top:21,metal:22,saint:23,zoe:24,komnenos:25,roundel:26,honey:27,fret:28,cipollino:29,infant:30,brocade:31}
export function rng(seed){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
export const v=(...p)=>new T.Vector3(...p)
const axis=v(0,1,0), unitBox=new T.BoxGeometry(), defaultColor=0xffffff
export function grid(nx,ny,fn){
  const points=[],uv=[],index=[]
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
    const u=i/nx,w=j/ny,[x,y,z,s=u,t=w]=fn(u,w,i,j)
    points.push(x,y,z);uv.push(s,t)
    if(i<nx&&j<ny){const a=j*(nx+1)+i,b=a+nx+1;index.push(a,a+1,b,b,a+1,b+1)}
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index);g.computeVertexNormals()
  return g
}
// Local coordinates keep arch, wall, colonnade and collision footprints aligned.
export class Model {
  constructor(){
    this.frame=new T.Matrix4();this.parts=new Map();this.bounds=[];this.lights=[];this.flames=[];this.contacts=[];this.wicks=[];this.sockets=[]
  }
  at(x,y,z,a,fn){
    const saved=this.frame
    this.frame=saved.clone().multiply(new T.Matrix4().makeRotationY(a).setPosition(x,y,z))
    fn();this.frame=saved
  }
  point(x,y,z){return v(x,y,z).applyMatrix4(this.frame)}
  obstacle(x,z,w,d,y=0,height=3){
    const p=this.point(x,y,z),m=this.frame.elements
    this.bounds.push({x:p.x,z:p.z,w:w/2,d:d/2,c:m[0],s:m[8],y:p.y,height})
  }
  shade(x,y,z,rx,rz=rx,intensity=.9){
    const p=this.point(x,y,z),m=this.frame.elements
    this.contacts.push([p.x,p.y,p.z,rx,rz,Math.atan2(-m[8],m[0]),intensity])
  }
  light(x,y,z,power){
    const p=this.point(x,y,z);this.lights.push([...p.toArray(),power])
  }
  flare(x,y,z,size=1){this.flames.push([...this.point(x,y,z).toArray(),size])}
  box(x,y,z,w,h,d,k='stone',color,rot){
    this.put(unitBox,k,color,x,y,z,rot?new T.Quaternion().setFromEuler(new T.Euler(...rot)):null,v(w,h,d))
  }
  panel(x,y,z,w,h,k,color,a=0){
    this.put(new T.PlaneGeometry(w,h),k,color,x,y,z,new T.Quaternion().setFromAxisAngle(axis,a))
  }
  cyl(x,y,z,r,h,k,c,rt=r,n=24,open=false){
    this.put(new T.CylinderGeometry(rt,r,h,n,1,open),k,c,x,y,z)
  }
  ring(x,y,z,r,t,k,c,n=40,vertical=false){
    this.put(new T.TorusGeometry(r,t,6,n),k,c,x,y,z,vertical?null:new T.Quaternion().setFromAxisAngle(v(1,0,0),PI/2))
  }
  skin(x,y,z,rings,k,c,n=28){
    this.put(new T.LatheGeometry(rings.map(p=>new T.Vector2(...p)),n),k,c,x,y,z)
  }
  surface(n,m,f,k,c){this.put(grid(n,m,f),k,c)}
}

