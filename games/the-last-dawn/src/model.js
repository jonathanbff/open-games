import * as T from 'three'
import {morning} from './sun.js'
export const PI=Math.PI, TAU=2*PI, {sin,cos,sqrt,abs,max,min,hypot}=Math
export const G=12, R=15.935, H=24.1, WALL=35, END=44, HALF=33
export const sun=morning(58)
export const id={stone:0,green:1,purple:2,brass:3,gold:4,lace:5,band:6,door:7,
  virgin:8,christ:9,angel:10,leo:11,deesis:12,floor:13,glass:14,fire:15,cloth:16,
  face:17,skin:18,wood:19,brick:20,top:21,metal:22,saint:23,zoe:24,komnenos:25,roundel:26,honey:27,fret:28,cipollino:29,infant:30,brocade:31,panelIcon:32,flesh:33,ivory:34,ottoman:35,electric:36,rug:37,tablet:38,seal:39,canopy:40,vault:41,veil:42,earlyGold:43,earlyFloor:44,modernWing:45,
  ashlar:50,masonry:51,roman:52,plaster:53,shingles:54,lead:55,timber:56,pane:57,iron:58,linen:59,turf:60,pool:61,hedge:62,flags:63,asphalt:64,plain:65,canopyLeaf:66,street:67,land:68,house:69,shop:70,sea:71,lamplit:72,granite:73}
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
  put(g,k,c=defaultColor,x=0,y=0,z=0,q=null,scale=null){
    const transform=this.frame.clone().multiply(new T.Matrix4().compose(v(x,y,z),q||new T.Quaternion(),scale||v(1,1,1)))
    const norm=new T.Matrix3().getNormalMatrix(transform),e=transform.elements
    const key=[this.hypothesis?'hypothesis':k==='glass'?'window':k==='floor'?'paving':k==='top'?'gallery':'solid',Math.floor(e[12]/(this.patch||14)),Math.floor(e[13]/(this.patch||14)),Math.floor(e[14]/(this.patch||14)),this.period||"shared"].join('/')
    if(!this.parts.has(key))this.parts.set(key,{positions:[],normal:[],uv:[],col:[],index:[]})
    const a=this.parts.get(key),offset=a.positions.length/3,att=g.attributes
    const p=v(),color=new T.Color(c).convertLinearToSRGB()
    for(let i=0;i<att.position.count;i++){
      p.fromBufferAttribute(att.position,i).applyMatrix4(transform)
      a.positions.push(p.x,p.y,p.z)
      p.fromBufferAttribute(att.normal,i).applyMatrix3(norm).normalize()
      a.normal.push(p.x,p.y,p.z)
      a.uv.push(att.uv.getX(i),att.uv.getY(i))
      a.col.push(color.r,color.g,color.b,id[k])
    }
    if(g.index)for(const n of g.index.array)a.index.push(n+offset)
    else for(let n=0;n<att.position.count;n++)a.index.push(n+offset)
  }
  box(x,y,z,w,h,d,k='stone',color,rot){
    this.put(unitBox,k,color,x,y,z,rot?new T.Quaternion().setFromEuler(new T.Euler(...rot)):null,v(w,h,d))
  }
  panel(x,y,z,w,h,k,color,a=0){
    this.put(new T.PlaneGeometry(w,h),k,color,x,y,z,new T.Quaternion().setFromAxisAngle(axis,a))
  }
  cyl(x,y,z,r,h,k,c,rt=r,n=24,open=false){
    this.put(new T.CylinderGeometry(rt,r,h,n,1,open),k,c,x,y,z)
  }
  sphere(x,y,z,w,h,d,k,c,n=12,rot){
    this.put(new T.SphereGeometry(1,n,Math.ceil(n*.72)),k,c,x,y,z,rot?new T.Quaternion().setFromEuler(new T.Euler(...rot)):null,v(w,h,d))
  }
  rod(a,b,r,k,c,n=6,r2=r){
    const A=v(...a),B=v(...b),p=A.clone().lerp(B,.5)
    this.put(new T.CylinderGeometry(r2,r,A.distanceTo(B),n,1,true),k,c,...p.toArray(),new T.Quaternion().setFromUnitVectors(axis,B.sub(A).normalize()))
  }
  ring(x,y,z,r,t,k,c,n=40,vertical=false){
    this.put(new T.TorusGeometry(r,t,6,n),k,c,x,y,z,vertical?null:new T.Quaternion().setFromAxisAngle(v(1,0,0),PI/2))
  }
  skin(x,y,z,rings,k,c,n=28){
    this.put(new T.LatheGeometry(rings.map(p=>new T.Vector2(...p)),n),k,c,x,y,z)
  }
  surface(n,m,f,k,c){this.put(grid(n,m,f),k,c)}
  // Convert the static parts to indexed meshes. Attributes are also used by the offline light baker.
  finish(visit){
    for(const [name,a] of this.parts){
      const g=new T.BufferGeometry()
      for(const [key,source,size] of [['position','positions',3],['normal','normal',3],['uv','uv',2],['tint','col',4]])
        g.setAttribute(key,new T.Float32BufferAttribute(a[source],size))
      g.setIndex(a.index)
      visit(g,name);this.parts.delete(name)
    }
  }
}


