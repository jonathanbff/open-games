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
export function household(m,w,y,seed,door,gallery){
  const tint=shades[seed%5]
  if(!gallery){
    // Shallow hanging balcony. No posts in the pedestrian lane.
    const x=(seed%2?1:-1)*w*.193,W=Math.min(3.72,.46*w)
    m.at(x,y,0,0,()=>{
      m.box(0,.019,.478,W,.137,1.042,'timber',wood)
      for(let i=0;i<4;i++){
        const X=W*(i/3-.5)*.951
        m.rod([X,-.779,0],[X,-.067,.886],.074,'timber',oak,4)
        m.box(X,.514,.969,.086,1.113,.103,'timber',wood)
        m.box(X,-.119,.466,.142,.137,1.148,'timber',oak)
      }
      for(const s of [-1,1]){
        m.box(s*W*.477,1.024,.465,.117,.104,1.058,'timber',wood)
        m.rod([s*.477*W,.142,.061],[s*.477*W,.974,.901],.047,'timber',oak,4)
      }
      for(const Y of [.142,.921,1.013])m.box(0,Y,.967,W+.057,.088,.127,'timber',oak)
      // Diagonal lattice between the uprights.
      for(let j=0;j<9;j++){
        const X=W*.951*(j/9-.5),D=W*.951/9
        for(const s of [-1,1])m.rod([X,.515+s*.38,.973],[X+D,.515-s*.38,.973],.019,'timber',oak,4)
      }
      for(const [a,b,c] of [[0,.087,tint],[.087,.109,bone],[.109,.158,tint],[.158,.192,bone],[.192,.82,tint],[.82,.843,bone],[.843,1,tint]]){
        m.surface(16,2,(u,v)=>{
          const t=a+(b-a)*v
          return [W*(u*.41-.324),1.087-.985*t+.028*sin(6*u)*t,1.08+.035*sin(32*u+t)+.037*t,u,2+t]
        },'linen',c)
      }
      pot(m,W*.29,.089,.73,1.8,0xa46039);herb(m,W*.29,.463,.73,22)
    })
  }
  if(seed%3!==1){
    // Herbs hung under the eaves, well above the opening.
    m.rod([door-.67,2.836,.239],[door+.67,2.797,.249],.014,'timber',wood,4)
    for(const s of [-1,1])m.rod([door+s*.671,2.828,.253],[door+s*.671,2.996,.013],.027,'iron',iron,4)
    for(let i=0;i<5;i++){
      const x=door+(i-2)*.224,d=.224+.132*sin(i*6.78+seed)
      for(let j=0;j<4;j++)m.rod([x,2.822,.25],[x+.064*sin(j*2.4),2.798-d,.246+.069*cos(j*2.4)],.012,'plain',j%2?0x87804b:0x63633a,5,.033)
      m.cyl(x,2.754,.25,.033,.041,'linen',0xb5a47b,.033,7,true)
    }
  }
}
