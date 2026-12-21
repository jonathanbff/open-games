import {Model,PI,TAU,rng,sin,cos} from './model.js'
import {shell} from './shell.js'
import {streets} from './streets.js'
import {square} from './square.js'
import {hippodrome} from './hippodrome.js'
import {forum} from './forum.js'
import {port,portEdge} from './port.js'
import {horn} from './horizon.js'
import {infrastructure} from './boulevard.js'
import {neighborhoods} from './neighborhoods.js'
import {hipCenter,forumCenter,portCenter,portAngle,monuments,westEdge,banks,ws,world,portW} from './peninsula.js'
export const limits=[-1800,4800,-1650,5600]
export const outdoor=p=>p.angle==null&&(p.z>44.73||p.z< -34.3||p.x>32.5||p.x< -44.39||(p.x< -32.46&&(p.z<30.24||p.z>40.86)))
export const cityPlaces=[
 ['West approach',0,0,112,.306,0,'west entrance church exterior'],
 ['Forecourt',0,0,68,.31,0,'atrium fountain'],
 ['Southern square',82,0,73,.239, .84,'Augustaion Augustaeum Sultanahmet palace'],
 ['East apse',-65,0,-70,.27,-2.395,'east end'],
 ['Market',37,0,148,.09,1.72,'shopping street market shops'],
 ['North lane',-74,0,-13,.31,-1.74,'north flank'],...monuments
]
export function precinct(m,year){
  // Solid core, ramp and western passage. Interior collisions are handled
  // separately on the other side of the outer threshold.
  m.obstacle(0,3.6,67.2,79.2)
  for(const s of [-1,1])m.obstacle(s*17.825,43.95,31.55,1.56)
  m.obstacle(-39,35.55,10.78,10.63)
  shell(m,year)
  square(m,year)
  streets(m,year)
}
export function district(year,emit){
 const m=new Model();m.patch=43
 precinct(m,year)
 const today=year===2026,first=year===537
 // The terrain is shared by all three reconstructions.
 if(emit)m.finish(emit)
 const rnd=rng(year*193)
 function leaf(x,y,z,w,h,a,type,slope=0,tint=0xffffff){
   const rect=[[.139,.496,.208,.499],[.392,.574,.606,.39],[.01,.026,.426,.45],[.502,.029,.482,.441]][type]
   m.at(x,y,z,a,()=>m.surface(1,1,(u,v)=>[(u-.5)*w,v*h,-slope*v,rect[0]+u*rect[2],rect[1]+v*rect[3]],'canopyLeaf',tint))
 }
 function tree(x,z,h,slender=false){
   if(m.bounds.some(b=>Math.abs(b.x-x)<b.w+.51&&Math.abs(b.z-z)<b.d+.51))return
   const a=rnd()*PI
   m.obstacle(x,z,.058*h,.058*h)
   if(Math.abs(x)<175&&Math.abs(z-38)<158){
     m.cyl(x,.017,z,.91,.034,'timber',0x504736,.898,12)
     m.cyl(x,.019,z,1,.038,'street',0x977f6b,.987,12)
     m.cyl(x,.028,z,.90,.04,'timber',0x52462e,.89,12)
     for(let i=0;i<4;i++)leaf(x,.044,z,1.62,.26,a+i*PI/4,2,-.26,0xa3a370)
   }
   m.cyl(x,h*.31,z,h*.026,.62*h,'timber',0x736152,.013*h,8)
   if(slender)for(let j=0;j<4;j++)leaf(x,.08*h,z,h*.83,h,a+j*PI*.25,0)
   else{
     for(let j=0;j<7;j++){
       const b=a+j*TAU/7,y=(.39+rnd()*.21)*h
       const X=x+h*.249*sin(b),Z=z+h*.249*cos(b)
       m.rod([x,.25*h,z],[X,y+.09*h,Z],.014*h,'timber',0x705542,6,.004*h)
       leaf(X,y-.076*h,Z,h*.54,h*.425,b,1,-.08*h)
       leaf(X,y,Z,h*.43,h*.26,b+.86,2,.174*h,0xb1ac84)
     }
     for(let j=0;j<4;j++)leaf(x,h*.48,z,h*.885,h*.55,a+j*PI*.25,1)
   }
 }
 for(const s of [-1,1]){
   for(let i=0;i<8;i++){
     tree(s*(36+rnd()*19),105+5*i,5+rnd()*9,i%3===0)
     if(s===1&&i>0&&i!==3)tree(-62+rnd()*5,-64+i*19,5+rnd()*9,rnd()>.61)
     if(s===1&&i>2)tree(-59+i*17,-63-rnd()*6,6+rnd()*8,rnd()>.57)
   }
   if(today){
     for(const z of [55,72,86,92]){
       tree(s*26.9,z,10+rnd()*5,true)
       tree(s*34.3,z+1.3,9+rnd()*6,false)
     }
     for(const z of [-56,-34,-12,9,57,80,111,126]){
       if(s===1||z!==57)tree(103+s*23,z,10+rnd()*4,rnd()>.6)
       tree(103+s*13,z+1,7+rnd()*4,false)
     }
     for(const z of [-5,5,15,65,75,95])for(let j=0;j<12;j++){
       const x=103+s*(7+rnd()*9)
       leaf(x,0,z+rnd()*3,1.31,.72+rnd()*.34,rnd()*PI,3)
     }
   }else{
     for(const z of [-17,12,34,78,97])tree(58+rnd()*5,z,8+8*rnd(),true)
   }
   for(let j=0;j<13;j++)tree(s*(11+rnd()*53),115+rnd()*23,5+rnd()*7,rnd()>.59)
 }
 if(today)for(let j=0;j<54;j++)tree(145+rnd()*56,j%2?1+rnd()*22:77+rnd()*43,7+rnd()*12,rnd()>.6)
 if(emit)m.finish(emit)
 else m.parts.clear()
 function place(x,z,a,make,kind='flat'){
   const layer=new Model()
   layer.patch=68
   layer.at(x,0,z,a,()=>make(layer,year))
   m.bounds.push(...layer.bounds)
   if(emit)layer.finish((g,name)=>emit(g,kind))
 }
 place(...hipCenter,0,hippodrome)
 place(...forumCenter,-PI/4,forum)
 place(...portCenter,portAngle,port,'port')
 if(emit)place(...world(682,banks(682)[0]),portAngle-PI,horn,'port')
 place(0,0,0,infrastructure,'relief')
 m.bounds.lots=neighborhoods(year,m.bounds)
 m.bounds.year=year
 return m.bounds
}
export function dry(x,z,year){
 const [w,h]=ws(x,z)
 if(w>westEdge-1||w< -464)return false
 const [n,s]=banks(w)
 return h>=n+.73&&h<=s+portEdge(portW-w,year)-.73
}
export function occupied(p,b){
  const x=p.x-b.x,z=p.z-b.z
  if(Math.abs(x)>b.w+b.d+.3||Math.abs(z)>b.w+b.d+.3)return false
  const dx=Math.max(0,Math.abs(x*b.c-z*b.s)-b.w),dz=Math.max(0,Math.abs(x*b.s+z*b.c)-b.d)
  return dx*dx+dz*dz<.294999**2
}
export function cityIndex(bounds){
 const index=new Map()
 for(const b of bounds){
  const r=Math.abs(b.w*b.c)+Math.abs(b.d*b.s)+.45,q=Math.abs(b.d*b.c)+Math.abs(b.w*b.s)+.45
  for(let i=Math.floor((b.x-r)/16);i<=Math.floor((b.x+r)/16);i++)
   for(let j=Math.floor((b.z-q)/16);j<=Math.floor((b.z+q)/16);j++){
     const key=i*1024+j;if(!index.has(key))index.set(key,[]);index.get(key).push(b)
   }
 }
 return Object.assign((x,z)=>index.get(Math.floor(x/16)*1024+Math.floor(z/16))||[],{bounds,year:bounds.year,dry:(x,z)=>dry(x,z,bounds.year)})
}
