import {rng,PI,sin,cos,Model} from './model.js'
import {banks,ws,world,level,ground,segments,westEdge,portW,portS,portAngle,coast} from './peninsula.js'
import * as T from 'three'
import {laneFront,chapel} from './workshops.js'
const {min,max,sqrt,abs,hypot,floor}=Math
const tileSize=84
export const cell=(x,z)=>floor(x/tileSize)*1024+floor(z/tileSize)
export const tileCenter=i=>(i+.5)*tileSize
const frontColors=[
 [0xecd5ad,0xeacba3,0xe2ab78,0xd2b285,0xf3dfc1,0xe8b886,0xc19873],
 [0xcaaa85,0xcb9972,0xc8af8e,0xce9a73,0xb58d76,0xa5977f,0xd5bba4],
 [0xe3cd9c,0xd8937c,0xc9bc9a,0xc5cbd0,0xe8d4bc,0xa4b3ab,0xe5b683]
]
const terra=[0xa14730,0xb45e41,0xc0613d,0x914632,0x934337,0xbd6747]
const grove=[0xa4b670,0x788d58,0x96a866,0xafb980,0xc6c979]
const red=0x973b28,stone=0xcebf9e,ivory=0xf7e7c6,oak=0x704a2d,metal=0x3a3836
const signs=[-1,1]
function reserved(x,z,r,w,h,year){
  if(w<-428||w>westEdge-r-31)return true
  let [north,south]=banks(w)
  if(h<north+20+r||h>south-20-r)return true
  if(x>-169-r&&x<205+r&&z>-133-r&&z<214+r)return true
  if(abs(x-447)<225+r&&abs(z-205)<74+r||hypot(x-493,z-576)<110+r)return true
  if(abs(w-portW)<274+r&&h>portS-145-r)return true
  if(abs(w-2240)<398+r&&abs(h+610)<43+r)return true
  if(year===2026&&x>184-r&&x<340+r&&z>-4-r&&z<152+r)return true
  if(abs(x-82)<3+r&&z<230+r&&z>209-r)return true
  if(abs(x-211)<4+r&&z<225+r&&z>196-r)return true
  return false
}
export function neighborhoods(year,bounds){
  const today=year===2026,early=year===537
  const map=new Map(),taken=new Map()
  const slot=(x,z)=>floor(x/32)*1024+floor(z/32)
  function add(x,z,w,d,a,type,seed,main=false){
    const r=hypot(w,d)*.5,[west,south]=ws(x,z)
    if(reserved(x,z,r,west,south,year))return
    const ca=cos(a),sa=sin(a),key=slot(x,z)
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const others=taken.get(key+i*1024+j)
      if(!others)continue
      for(const b of others){
        const dx=x-b.x,dz=z-b.z
        if(abs(dx)+abs(dz)>44)continue
        const u=abs(ca*b.ca+sa*b.sa),v=abs(ca*b.sa-sa*b.ca)
        if(abs(dx*ca-dz*sa)>(w+b.w*u+b.d*v)/2+.42||abs(dx*sa+dz*ca)>(d+b.d*u+b.w*v)/2+.42)continue
        if(abs(dx*b.ca-dz*b.sa)>(b.w+w*u+d*v)/2+.42||abs(dx*b.sa+dz*b.ca)>(b.d+d*u+w*v)/2+.42)continue
        return
      }
    }
    const r1=rng(seed+year),palette=frontColors[early?0:today?2:1]
    const floors=1+floor(r1()*(today?5:early?3:2))+(main&&r1()>.26?1:0)
    const h=type===1?4+r1()*8:type===2?9.4:3.14*floors+.7
    const tint=palette[floor(r1()*palette.length)]
    // Seat hillside houses on the ground at the door. On steep sections
    // the lower end of the wall continues down as a retaining plinth.
    const y=year===1453&&type!==1?ground(x+sa*d*.5,z+ca*d*.5):ground(x,z)
    const b={x,z,y,w,d,a,ca,sa,type,seed,main,h,tint,roof:terra[floor(r1()*terra.length)],floors}
    if(!taken.has(key))taken.set(key,[])
    taken.get(key).push(b)
    const id=cell(x,z)
    if(!map.has(id))map.set(id,[])
    map.get(id).push(b)
    if(type!==1||w>2.5)bounds.push({x,z,w:type===1?.16:w*.5,d:type===1?.16:d*.5,c:ca,s:sa,y:0,height:h})
  }
  // Frontages share lot lines across eras. First draw contiguous shops and
  // gardens on the long walks, then infill behind with smaller winding lanes.
  for(const line of segments){
    if(line.i>14||line.i===1&&line.j===3)continue
    const main=line.i<=1
    for(const side of signs){
      const rand=rng(23512+line.i*71+line.j*501+side*3)
      for(let t=5;t<line.len-7;){
        const w=8+rand()*6,d=8+rand()*5,seed=floor(rand()*1e6)
        const setback=main?10.6:7.3
        const [x,z]=line.pos(t+w/2,side*(setback+d*.5+rand()*.88))
        t+=w+(rand()<.19?6.4:1.27)
        if(segments.some(l=>l!==line&&l.dist(x,z)<(hypot(w,d)*.5+7.5)**2))continue
        const omit=(seed%100)/100
        const vacant=today?.032:early?.117:.225
        if(omit<vacant)add(x,z,4.3,4.3,0,1,seed)
        else add(x,z,w,d,line.a+(side===1?PI:0),0,seed,main)
      }
    }
  }
  const rand=rng(9867)
  for(let i=-98;i<219;i++){
    const band=sin(i*.26)
    for(let j=-85;j<244;j++){
      const x=i*19+band*8+sin(j*.13)*26+rand()*3,z=j*19+sin(i*.077)*42+cos(i*.28+j*.23)*6+rand()*3
      const [west,south]=ws(x,z)
      if(west< -445||west>4550)continue
      const [n,l]=banks(west)
      if(south<n+18||south>l-18)continue
      const w=8+rand()*7,d=7+rand()*7,a=-.1+.22*cos(i*.077)+.095*band+floor(rand()*4)*PI/2
      const seed=floor(rand()*1e6)
      if(segments.some(line=>line.dist(x,z)<(hypot(w,d)*.5+6.1)**2))continue
      const waves=.17*sin(south*.009+west*.004)+.13*cos(west*.018)+.14*cos(south*.017)
      const density=today?.9:west<1510?(early?.81:.64):west<2950?(early?.65:.4):(early?.4:.174)
      const plant=seed%997/997>density+waves
      if(plant&&seed%3===0)continue
      if(plant)add(x,z,4,4,0,1,seed)
      else add(x,z,w,d,a,!today&&seed%71===0||today&&seed%67===0?2:0,seed)
    }
  }
  map.year=year
  return map
}

// Terrain follows transverse sections. A single, unbroken surface runs
// from one waterfront to the other, including beneath all open gates.
export function terrain(){
 // Distinct index buffers refer to one continuous grid. The frustum test
 // can skip the rest of the peninsula without cracks between the tiles.
 const n=480, columns=[]
 for(let i=1;i<coast.length;i++){
   const start=coast[i-1][0],len=coast[i][0]-start,steps=Math.ceil(len/9)
   for(let j=0;j<steps;j++)columns.push(start+len*j/steps)
 }
 columns.push(westEdge)
 const count=columns.length*(n+1)
 const pos=new T.BufferAttribute(new Float32Array(count*3),3)
 const color=new T.BufferAttribute(new Float32Array(count*4),4)
 const normal=new T.BufferAttribute(new Float32Array(count*3),3)
 const uv=new T.BufferAttribute(new Float32Array(count*2),2)
 let k=0
 for(const w of columns){
   const [lo,hi]=banks(w)
   for(let i=0;i<=n;i++,k++){
     const h=lo+(hi-lo)*i/n,[x,z]=world(w,h)
     pos.setXYZ(k,x,level(w,h),z)
     normal.setXYZ(k,0,1,0)
     color.setXYZW(k,.925,.87,.787,68)
   }
 }
 const result=[],p=new T.Vector3()
 for(let c=0;c<columns.length-1;c+=26)for(let j=0;j<n;j+=48){
   const geometry=new T.BufferGeometry(),box=new T.Box3()
   geometry.setAttribute('position',pos).setAttribute('normal',normal).setAttribute('uv',uv).setAttribute('tint',color)
   const end=Math.min(c+26,columns.length-1),index=new Uint32Array(6*48*(end-c))
   let offset=0
   for(let u=c;u<=end;u++)for(let i=j;i<=j+48;i++){
     const b=(n+1)*u+i,a=b-n-1
     box.expandByPoint(p.fromBufferAttribute(pos,b))
     if(i===j||u===c)continue
     index[offset++]=a-1;index[offset++]=b-1;index[offset++]=a
     index[offset++]=a;index[offset++]=b-1;index[offset++]=b
   }
   geometry.setIndex(new T.BufferAttribute(index,1))
   geometry.boundingBox=box
   geometry.boundingSphere=box.getBoundingSphere(new T.Sphere())
   result.push(geometry)
 }
 return result
}
function plant(m,b,rich){
 const {x,z,y,h,seed}=b,slim=seed%5===0
 m.at(x,y,z,0,()=>{
   m.cyl(0,h*.26-.48,0,.19,h*.52+1,'timber',0x67503a,.083,6)
   const rnd=rng(seed),paint=grove[seed%grove.length]
   function leaf(a,j=0){
     const [u,v,w,d]=slim?[.139,.496,.208,.499]:[.392,.574,.606,.39]
     const width=h*(slim?.77:.88)*(j?.52:1)
     const Y=h*(slim?.06:.29)+j*h*.21,H=h*(slim?1:.76)*(j?.65:1)
     m.at(j?sin(a)*h*.26:0,0,j?cos(a)*h*.26:0,a,()=>m.surface(1,1,(s,t)=>[(s-.5)*width,Y+H*t,0,u+w*s,v+d*t],'canopyLeaf',paint))
   }
   for(let j=0;j<4;j++)leaf(j*PI/4+.07)
   if(rich&&!slim)for(let j=0;j<5;j++){
     const a=j*2.4+rnd()
     m.rod([0,h*.23,0],[h*.227*sin(a),h*.61,h*.227*cos(a)],.057,'timber',oak,5,.02)
     leaf(a,1)
   }
 })
}
function roof(m,w,d,h,r,tint,hip=.46){
 const e=w*.5+.37,f=d*.5+.34
 for(const k of signs){
   m.surface(1,1,(u,t)=>[(2*u-1)*e*(1-t*hip),h+r*t,k*f*(1-t)],'shingles',tint)
   m.surface(1,1,(u,t)=>[k*e*(1-t*hip),h+r*t,(2*u-1)*f*(1-t)],'shingles',tint)
 }
}
function building(m,b,year,rich){
 const {w,d,h,seed,tint,main,floors}=b
 const today=year===2026,flat=today&&seed%4!==0
 const roll=rng(seed+year),half=w*.5
 m.at(b.x,b.y,b.z,b.a,()=>{
   // Windows and lintels at all distances use metres on the local face.
   for(let i=0;i<4;i++){
     if(!i&&year===1453&&rich&&!b.type)continue
     const sx=i%2?d:w,sz=i%2?w:d
     const count=max(2,Math.round(sx/3.15))
     m.at(0,0,0,i*PI/2,()=>{
       const drop=year===1453?11:4
       m.surface(1,1,(s,t)=>[(s-.5)*sx,-drop+(h+drop)*t,.5*sz,s*count,(t*(h+drop)-drop)/3.14],main&&i===0?'shop':'house',tint)
     })
   }
   m.box(0,h-.08,0,w+.59,.22,d+.59,'timber',flat?stone:oak)
   if(year===1453){
     const rise=min(d*.242,2.31)*(.74+.29*roll()),hip=.166+.75*roll()
     roof(m,w,d,h+.03,rise,b.roof,hip)
     if(rich){
       const e=(w+.74)*.5*(1-hip),Y=h+.05+rise
       m.rod([-e,Y,0],[e,Y,0],.09,'shingles',b.roof,5)
     }
     if(b.type===2)chapel(m,b,rich)
     else if(rich)m.at(0,0,d*.5,0,()=>laneFront(m,b))
     return
   }
   if(!flat)roof(m,w,d,h+.03,min(d*.31,2.84),b.roof)
   if(b.type===2){
     m.cyl(0,h+1.84,0,2.83,4,'masonry',stone,2.83,16)
     m.sphere(0,h+3.8,0,2.94,2.31,2.94,'lead',0xa09f9c,12)
     if(today){
       m.cyl(half-1,h*.88,0,.79,h*2,'ashlar',ivory,.67,12)
       m.cyl(half-1,2.14*h,0,1.04,5.3,'lead',0x708086,.03,12)
     }else{
       m.box(0,h+6.9,0,.14,1.8,.14,'brass',0xdfb86e)
       m.box(0,h+7.22,0,1.06,.14,.14,'brass',0xdfb86e)
     }
   }
   if(!rich)return
   const paint=[0x754633,0x554732,0x375756,0x414b52,0x79483c][seed%5]
   for(const k of signs){
      m.box(0,.39,k*(d*.5+.02),w+.1,1.01,.2,'ashlar',stone)
      m.box(k*(w*.5+.018),.39,0,.22,1.01,d+.1,'ashlar',stone)
   }
   const z=d*.5+.12
   const count=max(2,Math.round(w/3.15)),gap=w/count
   for(let i=0;i<count;i++){
     const x=(i+.5)*gap-half
     for(let j=0;j<floors;j++){
       const y=3.14*(j+.51)
       const door=j===0&&i===floor(count/2)
       if(door){
         m.box(x,1.09,z,1.61,2.65,.19,'timber',paint)
         m.box(x,2.53,z,1.95,.25,.49,'ashlar',ivory)
         for(const side of signs)m.box(x+side*.89,1.11,z,.17,2.64,.24,'ashlar',stone)
         m.sphere(x+.53,1.1,z+.114,.062,.066,.064,'brass',ivory,5)
       }else if(j<4){
         const market=main&&!today&&j===0
         if(market){
           const width=gap*.72
           m.box(x,1.28,z,width,2.53,.124,'timber',0x231b17)
           m.box(x,2.62,z,width+.36,.224,.31,'timber',oak)
           for(const side of signs)m.box(x+side*width/2,1.31,z,.135,2.61,.17,'timber',paint)
           m.box(x,.856,z+.16,width+.086,.109,.47,'timber',oak)
           m.box(x,1.44,z+.084,width,.079,.28,'timber',paint)
           const stock=[0xa24e36,0xcfa052,0xb98852,0xcfa783,0x9c6353]
           for(let a=0;a<4;a++){
             const u=x+width*(a-1.5)*.218
             const height=.245+roll()*.165
             m.cyl(u,.91+height*.44,z+.198,.081,height*.88,'plaster',stock[(seed+a)%5],.152,7)
             m.cyl(u,.91+height,z+.198,.151,.24*height,'plaster',stock[(seed+a)%5],.088,7)
             m.box(u,1.53,z+.163,width*.186,.12,.19,'linen',stock[(seed*2+a)%5])
           }
           continue
         }
         m.box(x,y-.805,z,1.61,.12,.39,'ashlar',stone)
         if(main&&!today&&j>0){
           m.box(x,y+.876,z-.04,1.734,.174,.35,'ashlar',ivory)
           m.cyl(x,y,z-.023,.064,1.66,'masonry',stone,.061,6)
           m.box(x,y+.666,z,.27,.156,.196,'ashlar',stone)
         }
         for(const side of signs){
           if(seed%3!==0)m.box(x+side*.874,y,z,.475,1.48,.079,'timber',paint,[0,side*.276,0])
           if(today)m.box(x+side*.54,y,z,.081,1.51,.09,'plaster',ivory)
         }
       }
     }
   }
   for(let i=1;i<floors;i++)m.box(0,3.14*i,z-.086,w+.12,.15,.224,'timber',today?stone:paint)
   if(main&&seed%7!==0||seed%4===0){
     const cloth=[0x995833,0x91352c,0x345951,0x938164,0xd8ac7a,0x87432f][seed%6]
     const deep=main?1.31+(seed%8)*.173:1.04
     m.surface(7,3,(u,v)=>[(u-.5)*w,3.16-v*.62-.1*sin(PI*v),z+v*deep],'linen',cloth)
     m.box(0,2.45,z+deep,w,.19,.053,'linen',cloth)
     for(const side of signs)m.rod([side*(half-.31),2.11,z],[side*(half-.31),2.56,z+deep],.044,'timber',oak)
   }
   if(main&&!today){
     if(seed%3===0)for(const k of signs){
       const u=k*(half-.27)
       m.box(u,1.68,z,.245,3.4,.282,'ashlar',stone)
       m.box(u,3.03,z,.46,.312,.532,'masonry',ivory)
     }
     for(const dir of signs){
       if(seed%4===0&&dir===1)continue
       const px=dir*(w*.5-1.2)
       for(let i=0;i<1+seed%3;i++){
         const r=.17+roll()*.22,hh=(1.8+roll()*.66)*r
         m.skin(px+i*.58-.56,.01,z+.48+roll()*.39,[[r*.44,0],[r,hh*.55],[r*.74,hh],[r*.34,hh*1.27],[r*.42,hh*1.38],[r*.23,hh*1.38],[r*.24,hh]],'plaster',b.roof,9)
       }
     }
   }
 })
}
export function tile(lots,year,rich,emit){
 const m=new Model();m.patch=220
 for(const b of lots)if(b.type===1)plant(m,b,rich);else building(m,b,year,rich)
 m.finish(emit)
}

