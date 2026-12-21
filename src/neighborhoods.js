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

export function tile(lots,year,rich,emit){
 const m=new Model();m.patch=220
 for(const b of lots)if(b.type===1)plant(m,b,rich);else building(m,b,year,rich)
 m.finish(emit)
}

