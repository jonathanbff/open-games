import {rng,PI,sin,cos,Model} from './model.js'
import {banks,ws,world,level,ground,segments,westEdge,portW,portS,portAngle,coast} from './peninsula.js'
import * as T from 'three'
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

export function tile(lots,year,rich,emit){
 const m=new Model();m.patch=220
 for(const b of lots)if(b.type===1)plant(m,b,rich);else building(m,b,year,rich)
 m.finish(emit)
}

