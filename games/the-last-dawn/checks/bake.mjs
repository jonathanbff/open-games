// Offline diffuse transport, in metres. Trace packets through a half-metre
// voxelization. Accumulate incident fluence on a 1m probe lattice along
// the paths between impacts. Keep daylight and oil light separate.
import { writeFileSync } from 'node:fs'
import { Model, id, rng, v, TAU } from '../src/model.js'
import { basilica } from '../src/basilica.js'
import { morning, sunKeys } from '../src/sun.js'
import { justinian } from '../src/justinian.js'
import { mosque } from '../src/mosque.js'
import { visibleIn } from '../src/chronology.js'
const year=Number(process.argv[2]||1453)
import { dress } from '../src/furnish.js'
const W=84,H=60,D=92,N=W*D*H, S=W*2,T=H*2, random=rng(6461)
const occ=new Uint8Array(N*8), X=45,Y=2,Z=46
const daylight=new Float32Array(N),lamps=new Float32Array(N),windows=[]
const angles=sunKeys.map(t=>[morning(t),new Float32Array(N)])
const m=new Model();basilica(m)
function cell(x,y,z){return (x|0)+S*((y|0)+T*(z|0))}
m.finish((g,name)=>{
 if(!visibleIn(name,year))return
 const p=g.attributes.position, idx=g.index.array, col=g.attributes.tint
 for(let i=0;i<idx.length;i+=3){
   const a=v().fromBufferAttribute(p,idx[i]),b=v().fromBufferAttribute(p,idx[i+1]).sub(a),c=v().fromBufferAttribute(p,idx[i+2]).sub(a)
   const k=col.getW(idx[i]),ar=b.clone().cross(c),size=ar.length()
   if(k===id.glass){windows.push([a,b,c,ar.normalize(),size/2]);continue}
   if(size<.02||k===id.brass||k===id.metal)continue
   const n=Math.ceil(Math.max(b.length(),c.length())*4.6)
   for(let j=0;j<=n;j++)for(let l=0;l<=n-j;l++){
     const q=cell(2*(a.x+X+(j*b.x+l*c.x)/n),2*(a.y+Y+(j*b.y+l*c.y)/n),2*(a.z+Z+(j*b.z+l*c.z)/n))
     occ[q]=year===2026&&k===id.floor?61:k===id.gold||k===id.canopy||k===id.vault?167:k===id.green||k===id.purple?52:124
   }
 }
})
const dir=()=>{const h=random()*2-1,s=Math.sqrt(1-h*h),a=random()*TAU;return v(s*Math.cos(a),h,s*Math.sin(a))}
function shoot(p,d,power,field,skip=0){
 let x=(p.x+X)*2,y=(p.y+Y)*2,z=(p.z+Z)*2
 for(let j=0;j<234;j++){
   if(x<1||x>=S-1||y<1||y>=T-1||z<1||z>=D*2-1)return
   const nx=x+d.x,ny=y+d.y,nz=z+d.z,solid=occ[cell(nx,ny,nz)]
   if(j>=skip&&solid){
     if(power<.000006)return
     const normal=v()
     if(occ[cell(nx,y,z)])normal.x=-Math.sign(d.x)
     else if(occ[cell(x,ny,z)])normal.y=-Math.sign(d.y)
     else normal.z=-Math.sign(d.z)
     d=dir().add(normal).normalize()
     power*=solid/255
   }else{
     x=nx;y=ny;z=nz
     if(j>=skip)field[(x>>1)+W*((y>>1)+H*(z>>1))]+=power
   }
 }
}
for(const [a,b,c,n,area] of windows){
 const center=a.clone().addScaledVector(b,.333).addScaledVector(c,.333)
 if(n.dot(center)>0)n.negate()
 const count=Math.ceil(area*740)
 for(let i=0;i<count;i++){
   let s=random(),t=random();if(s+t>1){s=1-s;t=1-t}
   const p=a.clone().addScaledVector(b,s).addScaledVector(c,t)
   shoot(p,dir().add(n).normalize(),area/count,daylight,2)
   if(i%3!==0)continue
   for(const [sun,bounce] of angles){
     const direct=-n.dot(sun)
     if(direct<=.1)continue
     // Deposit direct sun only after its first collision.
     let q=p.clone().addScaledVector(sun,-1)
     for(let j=0;j<175;j++){
       const pt=q.clone().addScaledVector(sun,-.5)
       const x=(pt.x+X)*2,y=(pt.y+Y)*2,z=(pt.z+Z)*2
       if(x<1||x>=S-1||y<1||y>=T-1||z<1||z>=D*2-1)break
       const solid=occ[cell(x,y,z)]
       if(solid){
         const normal=v()
         if(occ[cell(x,(q.y+Y)*2,(q.z+Z)*2)])normal.x=Math.sign(sun.x)
         else if(occ[cell((q.x+X)*2,y,(q.z+Z)*2)])normal.y=Math.sign(sun.y)
         else normal.z=Math.sign(sun.z)
         shoot(q,dir().add(normal).normalize(),area/count*4.5*solid/255*direct,bounce,1);break
       }
       q=pt
     }
   }
 }
}
if(year===537)justinian(m)
else if(year===2026){m.lights=[];mosque(m)}
else dress(m)
for(const [x,y,z,power] of m.lights){
  const count=4800
  for(let i=0;i<count;i++)shoot(v(x,y,z),dir(),power/count,lamps,1)
}
function blur(arr,step){
 const src=arr.slice()
 for(let i=step;i<N-step;i++)arr[i]=(src[i-step]+2*src[i]+src[i+step])*.25
}
// Two slices of a single 3D texture share one WebGL sampler.
const result=new Uint8Array(N*8)
for(const [k,field] of [daylight,lamps,...angles.map(([,volume])=>volume)].entries()){
 for(let j=0;j<2;j++)for(const step of [1,W,W*H])blur(field,step)
 for(let i=0;i<N;i++)result[(k>>2)*4*N+i*4+(k%4)]=Math.min(255,Math.round(225*Math.sqrt(field[i]*(k===1?1.4:.65))))
}
for(const [x,y,z] of [[0,2,39],[0,2,0],[0,28,0],[0,42,0],[23,2,8],[18,14,8],[-10,2,-20],[0,4,-30],[1,1,36],[-40,4,36]]){
 let i=(x+X)+W*(y+Y+H*(z+Z));console.log(x,y,z,daylight[i].toFixed(3),lamps[i].toFixed(3))
}
writeFileSync(year===1453?'public/transport.bin':'public/transport-'+year+'.bin',result)

