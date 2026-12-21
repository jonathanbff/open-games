// Local +Z faces the street. Details above head height do not replace the
// ground-floor bounds. The same workshop can have a shuttered, occupied
// or screened window. Choices use plot coordinates to survive streaming.
import {PI,sin,cos} from './model.js'
const wood=0x653821,oak=0x895538,iron=0x3f3730,bone=0xe5c9a7,brick=0xbb6d47
const paints=[0x566258,0xb8a06d,0x794534,0x455653,0x984938]
const shades=[0x8d3d2f,0x485c5d,0xb78d5f,0x6b3b43,0xd6bd94]
function pot(m,x,y,z,scale,c){
  m.skin(x,y,z,[[.066,0],[.086,.025],[.12,.124],[.106,.192],[.131,.201],[.131,.225],[.105,.226],[.094,.201]].map(row=>row.map(v=>v*scale)),'plaster',c,10)
  m.cyl(x,y+.205*scale,z,.104*scale,.007,'plain',0x2e1f16,.1*scale,9)
}
function herb(m,x,y,z,n=15){
  for(let i=0;i<n;i++){
    const a=i*2.4,h=.162+.136*sin(i*21)**2,r=.146+.083*cos(i*34)
    m.surface(2,3,(u,v)=>{
      const b=a+v*.266,w=.044*(2*u-1)*sin(v*PI*.97)
      return [x+r*v*sin(b)+w*cos(b),y+h*sin(v*2.18)-Math.abs(w)*.36,z+r*v*cos(b)-w*sin(b)]
    },'plain',i%3===1?0x576036:i%3===2?0x6a7046:0x899056)
  }
}
export function windowDress(m,x,y,w,h,style,detailed,blind){
  const world=m.point(x,y,0),seed=Math.abs(Math.floor(221*world.x+91*world.z+41*y))
  const type=seed%7
  const color=paints[seed%paints.length]
  const base=y-h/2
  if(!blind&&(type===1||type===3||type===5)){
    // A lamp deeper in the room lights only the inner reveal and fabric.
    m.panel(x,y,-.168,w-.012,h-.024,'lamplit',0xd88c4b)
    for(const s of [-1,1])m.surface(7,4,(u,v)=>{
      const drape=.217+.129*cos(PI*v*2)+.118*v
      return [x+s*w*(.5-u*drape),base+h*v,-.13+.018*cos(13*u+v*2)+.008*sin(39*u)]
    },'linen',type===5?0x81504a:0xc4a37c)
    if(type===1){
      // Small timber screen over translucent cloth.
      for(let a=-3;a<=3;a++)for(const t of [-1,1]){
        const u=a*.228
        const x0=Math.max(-.49,-.49-u),x1=Math.min(.49,.49-u)
        m.rod([x+w*x0,y+(x0+u)*t*h,-.062],[x+w*x1,y+(x1+u)*t*h,-.062],.017,'timber',wood,4)
      }
    }
  }
  if(!detailed)return
  for(const s of [-1,1]){
    m.box(x+s*(w/2+.043),y,.031,.086,h+.056,.132,'timber',wood)
    m.box(x+s*.331*w,base-.19,.057,.107,.247,.217,'ashlar',bone)
    if(blind)for(let j=0;j<3;j++)m.panel(x+s*w*(j+.5)/6,y,-.15,w*.155,h-.017,'timber',color)
  }
  if(style===1||style===4){
    for(let i=0;i<11;i++){
      m.surface(2,1,(u,v)=>{
        const a=PI*(i+.03+u*.94)/11
        return [x+(w*.51+.16*v)*cos(a),y+h*.5+(.421+.154*v)*sin(a),.083+.014*sin(i)]
      },i%3===2?'ashlar':'roman',i%3===2?bone:brick)
    }
  }
  if(type===4||type===3){
    m.box(x,base-.038,.158,w+.183,.089,.447,'ashlar',bone)
    pot(m,x-.256,base,.209,1,0xb46944)
    herb(m,x-.256,base+.194,.209)
    pot(m,x-.01,base,.214,.712,0xc88156)
  }
  if(type===6&&style!==0){
    // One narrow wooden cage, joined at the head and resting on corbels.
    m.box(x,base+.563,.293,w+.236,.072,.089,'timber',oak)
    for(let i=0;i<8;i++)m.box(x+w*(i/7-.5),base+.257,.291,.047,.568,.048,'timber',wood)
    for(const s of [-1,1])m.box(x+s*w*.501,base+.56,.167,.069,.065,.327,'timber',oak)
  }
}
export function tiledEave(m,w,h,seed){
  const n=Math.ceil((w+.575)/.29),step=(w+.575)/n
  const clay=[0xb25237,0xb46742,0xa95835,0xc16f48,0x9a4c39]
  m.box(0,h-.116,.298,w+.551,.087,.159,'timber',wood)
  for(let j=0;j<n;j++){
    const x=(j-(n-1)/2)*step
    const c=clay[(j+seed)%5],d=.434+.024*sin(j*13.287+seed)
    m.surface(5,1,(u,v)=>[x+.076*cos(u*PI),h+.047+.076*sin(u*PI)+.134*v,d-.42*v],'shingles',c)
    m.surface(5,1,(u,v)=>[x+(.076-.018*v)*cos(u*PI),h+.047+(.076-.018*v)*sin(u*PI),d+.004],'plain',c)
  }
}
