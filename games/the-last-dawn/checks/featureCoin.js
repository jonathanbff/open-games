import * as T from 'three'
import {coins} from '../src/coins.js'
import {ease} from './epicPath.js'

// Photographs of 1968.55.a and .b, Cleveland Museum of Art, CC0.
// Trace the gold-to-grey boundary radially. The rim between the two
// photographs is an illustrative join, not a measurement of the object.
export async function coinRig(){
 const canvas=document.createElement('canvas')
 const web=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 const scene=new T.Scene(),obj=new T.Group(),camera=new T.PerspectiveCamera(23,9/16,.01,25)
 const item=coins.find(c=>c.year===537)
 const count=384,tau=2*Math.PI
 async function face(path,side){
   const map=await new T.TextureLoader().loadAsync('/'+path)
   map.colorSpace=T.SRGBColorSpace
   map.anisotropy=Math.min(8,web.capabilities.getMaxAnisotropy())
   const photo=document.createElement('canvas'),k=photo.width=photo.height=1024
   const ctx=photo.getContext('2d')
   ctx.drawImage(map.image,0,0,k,k)
   const pixels=ctx.getImageData(0,0,k,k).data
   const pos=[0,0,.043*side],uv=[.5,.5],tri=[],edge=[]
   const radius=Array.from({length:count},(_,i)=>{
     const a=i*tau/count
     const x=side*Math.cos(a),y=-Math.sin(a)
     for(let r=500;r>390;r--){
       const b=(Math.round(512+y*r)*k+Math.round(512+x*r))*4
       if(pixels[b]-pixels[b+2]>36&&pixels[b]>124)return r-1
     }
     return 442
   })
   for(let i=0;i<count;i++){
      const a=i*tau/count
      let r=0
      for(let j=-3;j<=3;j++)r+=radius[(i+j+count)%count]/7
      const x=r*Math.cos(a),y=r*Math.sin(a)
      pos.push(x/448,y/448,.043*side);edge.push([x/448,y/448,.043*side])
      uv.push(.5+side*x/k,.5+y/k)
      const j=(i+1)%count
      tri.push(0,1+(side>0?i:j),1+(side>0?j:i))
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   geo.setIndex(tri);geo.computeVertexNormals()
   const metal=new T.MeshPhongMaterial({map,bumpMap:map,bumpScale:.047,specular:0xd1a268,shininess:62})
   obj.add(new T.Mesh(geo,metal))
   return edge
 }
 const [front,back]=await Promise.all([face(item.image,1),face(item.reverse,-1)])
 const edge=[]
 for(let i=0;i<count;i++){
   const j=(i+1)%count
   edge.push(...front[i],...back[i],...front[j],...front[j],...back[i],...back[j])
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(edge,3));geo.computeVertexNormals()
 obj.add(new T.Mesh(geo,new T.MeshPhongMaterial({color:0xc08333,specular:0xffcb7c,shininess:27,side:T.DoubleSide})))
 const key=new T.DirectionalLight(0xfff4de,1.15),fill=new T.DirectionalLight(0xffe5ca,1.13)
 fill.position.set(2,-1,1)
 scene.add(obj,key,fill,new T.AmbientLight(0xfff9f0,1.53))
 return (t,w,h)=>{
   if(w!==canvas.width)web.setSize(w,h,false)
   const u=(t-21.75)/4.5,f=ease((t-23.58)/1.05)
   camera.position.z=11.87-.64*Math.sin(u*Math.PI)-1.67*(1-ease(u/.28))
   obj.position.y=.237
   obj.rotation.set(-.14+.24*u,Math.PI*f+.19-.4*u,.045*Math.sin(u*6),'YXZ')
   key.position.set(-1.75+2.86*u,1.42,2)
   web.render(scene,camera)
   return canvas
 }
}

