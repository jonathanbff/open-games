import {crossThreshold,outsideHall} from './access.js'
import {PI,TAU,cos,sin} from './model.js'
import {occupied,outdoor} from './district.js'
import {ws,world,portW,portS} from './peninsula.js'
import {portEdge} from './port.js'
export const years=[537,1453,2026]
export const eraName=year=>year===537?'537 · Justinian’s church':year===1453?'1453 · Constantinople':'Today · Ayasofya'
export const yearLabel=year=>year===2026?'Today':String(year)
export function visibleIn(name,year){
 const slot=name.split('/').at(-1)
 if(slot==='closed')return year!==1453
 if(slot==='first')return year===537
 if(slot==='later')return year!==537
 if(slot==='middle')return year===1453
 if(slot==='today')return year===2026
 return true
}
// Preserve position, eye height, pitch and compass bearing on every change.
// When a new solid occupies the eye, find the nearest patch of clear pavement.
// The last free point is remembered for a round trip without walking.
export function clearAt(p,bounds){
 if(p.angle!=null)return true
 if(bounds.indoors&&outsideHall(p))return false
 if(bounds.city&&outdoor(p)){
   const {x,z}=p
   return (!bounds.city.dry||bounds.city.dry(x,z))&&!bounds.city(x,z).some(b=>occupied(p,b))
 }
 if(bounds.city&&p.y<1&&p.z>43.43&&p.z<=44.73&&Math.abs(p.x)<=1.75)return true
 if(p.x>32.42||p.z>43.43||p.z< -34.22)return false
 return !bounds.some(b=>{
   if(b.y>p.y+1.72||b.y+b.height<=p.y)return false
   const x=p.x-b.x,z=p.z-b.z
   if(Math.abs(x)>b.w+b.d+.3||Math.abs(z)>b.w+b.d+.3)return false
   return Math.hypot(Math.max(0,Math.abs(x*b.c-z*b.s)-b.w),Math.max(0,Math.abs(x*b.s+z*b.c)-b.d))<.294999
 })
}
export function settle(player,bounds){
 if(crossThreshold(player,bounds))return 1
 const p=player.p,back=player.anchor
 if(back&&back.y===p.y&&Math.hypot(back.lastX-p.x,back.lastZ-p.z)<.02&&p.angle==null){
    p.x=back.x;p.z=back.z
 }
 player.anchor=null
 if(clearAt(p,bounds))return 0
 // A 4 cm search step is comfortably below the radius of a visitor.
 const field=bounds.city&&outdoor(p)
 const origin={x:p.x,y:p.y,z:p.z}
 // The historical shore lies inland of the reclaimed park. Begin the
 // clearance search at the matching quay when the old point is now sea.
 if(field&&bounds.city.dry&&!bounds.city.dry(p.x,p.z)){
   const [w,h]=ws(p.x,p.z)
   const [x,z]=world(w,Math.min(h,portS+portEdge(portW-w,bounds.city.year)-1.2))
   p.x=x;p.z=z
 }
 for(let r=.04;r<=(field?80:13);r+=r<2?.04:r<15?.1:.24){
   const count=Math.ceil(34+r*23)
   for(let j=0;j<count;j++){
     const angle=j*TAU/count
     const x=p.x+r*sin(angle),z=p.z+r*cos(angle)
     if((!field&&x< -32.42)||!clearAt({x,z,y:p.y},bounds))continue
     player.anchor={...origin,lastX:x,lastZ:z}
     p.x=x;p.z=z
     return Math.hypot(origin.x-x,origin.z-z)
   }
 }
 throw Error('Could not find a clear point near the visitor')
}
// Eight gilt inscriptions on hoops. Project each into the nave on the face
// of its corresponding pier, with the far pair returned towards the east.
export function plaques(m){
 for(const sign of [-1,1]){
   for(const [i,x,z,a] of [[0,8.5,-28.46,-.19],[2,15.08,-15.49,-1.31],[4,15.08,15.49,-1.86],[6,8.5,28.45,-PI+.21]]){
     const id=i+(sign>0?0:1)
     m.at(sign*x,16.88,z,sign*a,()=>{
       m.surface(108,6,(u,t)=>{
         const b=u*TAU,X=cos(b)*t,Y=sin(b)*t
         return [3.69*X,3.69*Y,.088,id+.5+.494*X,.5+.494*Y]
       },'tablet')
       for(const [r,w,d,k] of [[3.7,.111,-.013,'wood'],[3.673,.087,.075,'brass'],[3.578,.019,.091,'brass'],[3.79,.027,.081,'brass']])
         m.ring(0,0,d,r,w,k,0xffde94,112,true)
       for(let j=0;j<128;j++){
         const b=j*TAU/128
         m.sphere(cos(b)*3.672,sin(b)*3.672,.162,.037,.037,.018,'brass',0xffef9a,5)
       }
       for(const s of [-1,1])m.rod([s*1.08,2.51,-.02],[s*1.07,2.76,-1.8],.095,'wood')
     })
   }
 }
 // Three hanging screens in front of the apse mosaic. Pleats are geometry.
 for(let i=-1;i<2;i++){
  const center=i*2.66,tilt=i*.17
  m.at(center,24.05-Math.abs(i)*.45,-35.12,tilt,()=>{
    m.rod([-1.38,0,0],[1.38,0,0],.038,'metal')
    m.surface(82,24,(u,t)=>{
     let x=(u-.5)*2.69
     let fall=(7.02-Math.abs(i)*.44)*t
     return [x*(1-.016*t),-fall+.08*cos(u*PI*2)*t,.07*sin(u*PI*22)+.065*sin(t*3+4*u)-t*2.98,u,t]
    },'veil',0xfff3da)
  })
 }
 // A low glazed surround keeps the original Omphalion visible in the carpet.
 m.at(8.2,0,-10.44,0,()=>{
    for(let i=0;i<4;i++)m.at(0,0,0,i*PI/2,()=>{
      m.box(0,.022,2.85,5.78,.052,.06,'brass',0xffdf8c)
      m.box(0,.011,2.91,5.85,.024,.07,'wood')
    })
 })
 // Brass star covers on the other three pendentive portraits.
 for(let j=0;j<4;j++)if(j!==1)m.at(0,0,0,j*PI/2,()=>{
   const t=.712,d=15.935*Math.sqrt(2-t*t)/Math.SQRT2
   m.at(d-.15,24.1+15.935*t,-d+.15,-PI/4,()=>{
     m.surface(64,4,(u,b)=>{
       const r=b*(1.17+.19*cos(u*PI*24)),dy=r*sin(u*TAU)
       return [r*cos(u*TAU),dy*.84,dy*.546+.05*(1-b),.5+r*cos(u*TAU)/2.8,.5+dy/2.8]
     },'modernWing')
   })
 })
}
// Clavijo's much later covered ambo, expressed as a separate conjecture.
export function lateAmbo(m){
 m.at(0,0,-5.13,0,()=>{
   m.shade(0,0,0,2.2,2.14,.92);m.obstacle(0,0,2.73,2.73)
   m.cyl(0,.066,0,1.5,.135,'ivory',0xffefdc,1.49,8)
   for(let i=0;i<4;i++)m.at(0,0,0,(i+.5)*PI/2,()=>{
      m.skin(0,0,1,[[.29,.11],[.26,.25],[.16,.29],[.15,.86],[.25,.95],[.26,1.06]],'green')
   })
   m.cyl(0,1.11,0,1.47,.19,'ivory',0xffead1,1.47,8)
   for(let i=0;i<8;i++)m.at(0,0,0,(i+.5)*PI/4,()=>{
      m.cyl(0,2.55,1.39,.071,2.72,'purple',0xfff1dd,.058,10)
      for(const h of [1.26,2.13,3.82])m.cyl(0,h,1.39,.103,.122,'brass')
      if(i===0||i===4)return
      m.at(0,0,0,PI/8,()=>{
        m.box(0,1.65,1.268,1.07,.92,.11,'ivory',0xeaddc1)
        m.panel(0,1.66,1.33,.929,.693,i%2?'purple':'green')
        m.panel(0,1.66,1.334,.562,.562,'roundel')
        m.box(0,2.115,1.268,1.085,.071,.173,'brass')
      })
   })
   for(const s of [-1,1]){
     m.obstacle(0,s*2.12,1.05,1.75)
     for(let k=0;k<7;k++)m.box(0,.086*(k+1),s*(2.85-k*.242),1,.172*(k+1),.258,'ivory',0xf1e0c9)
   }
   m.cyl(0,3.95,0,1.57,.18,'band',0xfffbd9,1.57,8)
   m.skin(0,4,0,[[1.56,0],[1.51,.13],[1.18,.43],[.67,.79],[.126,1.154]],'brass',0xe2c082,8)
   for(let i=0;i<8;i++)m.at(0,0,0,i*PI/4,()=>m.rod([0,4.08,1.57],[0,5.21,0],.04,'brass'))
   m.rod([0,5.04,0],[0,5.74,0],.043,'brass')
   m.rod([-.17,5.52,0],[.17,5.52,0],.042,'brass')
 })
}

