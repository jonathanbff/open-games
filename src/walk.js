import {outdoor} from './district.js'
import {ground,itinerary,segment} from './peninsula.js'
import {TAU,PI,G,abs,sin,cos,hypot,max,min} from './model.js'
import {rampX as cx,rampZ as cz,rampR as r,arc} from './basilica.js'
const clip=(n,l,h)=>min(h,max(l,n))
const radius=.295,inside=2.49+radius,outside=4.88-radius
// Resolve a moving disk against oriented stone and furniture footprints.
export function move(p,dx,dz,bounds){
 const steps=Math.max(1,Math.ceil(hypot(dx,dz)/.12))
 for(let i=0;i<steps;i++)advance(p,dx/steps,dz/steps,bounds)
}
function advance(p,dx,dz,bounds){
 let x=p.x+dx,z=p.z+dz
 const deck=p.y>6?G:0
 const street=bounds.city&&outdoor(p)
 if(street){
   if(bounds.city.dry&&!bounds.city.dry(x,z)){
     if(bounds.city.dry(x,p.z))z=p.z
     else if(bounds.city.dry(p.x,z))x=p.x
     else return
   }
   if(bounds.city.residents)for(const other of bounds.city.residents){
     const u=x-other.x,v=z-other.z,d=hypot(u,v)
     if(d>0&&d<.655){x+=u*(.655/d-1);z+=v*(.655/d-1)}
   }
   bounds=bounds.city(x,z)
 }else if(p.angle!=null){
   let a=Math.atan2(cx-x,z-cz)
   a+=TAU*Math.round((p.angle-a)/TAU)
   if(a<=0||a>=arc){
     p.angle=null
     p.y=a<=0?0:G
     if(a<=0){x=max(x,cx);z=clip(z,38.52,40.19)}
     else {z=max(z,cz);x=clip(x,cx+inside,cx+outside)}
   }else{
     p.angle=a
     const rad=clip(hypot(x-cx,z-cz),inside,outside)
     p.y=a*G/arc;x=cx-sin(a)*rad;z=cz+cos(a)*rad
   }
 }else if(x<-32.42&&z>=35.1){
   if(p.x>=-32.42&&(z<38.54||z>39.42))x=-32.42
   if(x< -32.42){
     if(deck&&x<cx+outside){
       x=clip(x,cx+inside,cx+outside)
       z=min(z,40.19)
       if(z<cz){p.angle=arc;z=cz}
     }else{
       if(deck&&p.z<38.52)x=min(x,cx+outside-.001)
       z=clip(z,38.52,x< -34.46?40.19:39.42)
       if(!deck&&x<cx){x=cx;p.angle=0}
     }
   }
 }else{
   x=clip(x,-32.42,32.42);z=clip(z,-34.22,bounds.city&&!deck&&Math.abs(x)<1.75?44.89:43.43)
   if(p.z>43.43&&bounds.city&&!deck&&Math.abs(p.x)<1.751){x=clip(x,-1.749,1.749);z=clip(p.z+dz,-34.22,44.89)}
 }
 if(street||p.angle==null&&x>=-32.43){
   for(let n=0;n<2;n++)for(const b of bounds){
     if(b.y>p.y+1.72||b.y+b.height<=p.y)continue
     const vx=x-b.x,vz=z-b.z
     if(abs(vx)>b.w+b.d+radius||abs(vz)>b.w+b.d+radius)continue
     const u=vx*b.c-vz*b.s,w=vx*b.s+vz*b.c
     let q=u-clip(u,-b.w,b.w),s=w-clip(w,-b.d,b.d)
     const dd=q*q+s*s
     if(dd>=radius**2||dd<1e-12)continue
     const correction=radius/Math.sqrt(dd)-1
     x+=(q*b.c+s*b.s)*correction;z+=(s*b.c-q*b.s)*correction
   }
 }
 p.x=x;p.z=z
}
export const spawn=()=>({x:0,y:0,z:39.27,angle:null,yaw:0,pitch:.115})
const trail=itinerary.slice(1).map((q,i)=>segment(itinerary[i],q))
export function trailStart(p){
 if(!outdoor(p))return -1
 let d=25,k=-1
 for(let i=0;i<trail.length;i++){
   const a=trail[i],v=a.dist(p.x,p.z)
   if(v<=d){d=v;k=i}
 }
 return k
}
export function walker(m,camera,audio){
 let p=spawn(),stride=0,walked=0,dx=0,dz=0
 const keys=new Set()
 const touch={x:0,z:0}
 const motion=matchMedia('(prefers-reduced-motion: reduce)').matches?0:1
 let leg=-1,freeLook=0
 function leaveStudy(){
   if(player.detail?.[7].lift)p.pitch=.565
   player.detail=null
 }
 function look(x,y){
   if(x||y)freeLook=4
   p.yaw-=x;p.pitch=clip(p.pitch-y,-1.52,1.566)
 }
 function follow(active){
   dx=dz=freeLook=0
   leg=active&&!m.bounds.indoors?trailStart(p):-1
   return leg>=0
 }
 function walkingStep(distance,dt){
   freeLook=Math.max(0,freeLook-dt)
   while(leg>=0&&distance>1e-6){
     const [x,z]=itinerary[leg+1]
     const vx=x-p.x,vz=z-p.z,L=hypot(vx,vz)
     if(L<.005){
       leg=leg<trail.length-1?leg+1:-1
       continue
     }
     if(!freeLook){
       // Look slightly ahead into a turn. Any manual look takes precedence.
       const next=trail[leg+1],blend=next ? .67*clip(1-L/3,0,1) : 0
       const turn=Math.atan2(-(vx/L*(1-blend)+(next?.u||0)*blend),-(vz/L*(1-blend)+(next?.v||0)*blend))-p.yaw
       p.yaw+=clip(Math.atan2(sin(turn),cos(turn))*(1-Math.exp(-dt*4.7)),-2.2*dt,2.2*dt)
       p.pitch+=(-.042-p.pitch)*(1-Math.exp(-dt*1.7))
     }
     const amount=min(distance,L)
     const X=p.x+amount*vx/L,Z=p.z+amount*vz/L
     move(p,X-p.x,Z-p.z,m.bounds)
     if(hypot(p.x-X,p.z-Z)>.018)leg=-1
     distance-=amount
   }
 }
 function step(dt){
   const turn=dt*(camera.fov?Math.min(1,camera.fov/73):1)
   look(((+keys.has('ArrowRight'))-keys.has('ArrowLeft'))*turn*1.61,(+keys.has('ArrowDown')-keys.has('ArrowUp'))*turn*1.28)
   let right=+keys.has('KeyD')-keys.has('KeyA')+touch.x
   let front=+keys.has('KeyW')-keys.has('KeyS')-touch.z
   const speed=(keys.has('ShiftLeft')||keys.has('ShiftRight')?(outdoor(p)?6.35:3.56):1.87)/max(1,hypot(right,front))*(p.angle==null?1:.84)
   const blend=1-Math.exp(-dt*14)
   dx+=((right*cos(p.yaw)-front*sin(p.yaw))*speed-dx)*blend
   dz+=((-front*cos(p.yaw)-right*sin(p.yaw))*speed-dz)*blend
   const x=p.x,z=p.z
   if(front||right)leg=-1
   if(leg>=0)walkingStep(dt*speed,dt)
   else move(p,dx*dt,dz*dt,m.bounds)
   const dist=hypot(p.x-x,p.z-z)
   if(dist>.00001){player.streetView=player.streetDetail=null;if(player.detail)leaveStudy()}
   const length=outdoor(p)&&speed>4?1.44:.79
   stride+=dist*PI/length;walked+=dist
   if(walked>length){walked-=length;audio.step(p.angle!=null,p)}
   const bob=min(1,dist/max(.00001,dt*1.8))*motion
   camera.position.set(p.x,p.y+(player.detail?.[7]?.lift||0)+(outdoor(p)?ground(p.x,p.z):0)+1.65+.021*bob*sin(2*stride),p.z)
   camera.rotation.set(p.pitch,p.yaw,.0047*bob*sin(stride),'YXZ')
 }
 const player={keys,look,touch,step,p,follow,leaveStudy,get indoors(){return !!m.bounds.indoors},get following(){return leg>=0},stop(){leg=-1;keys.clear();dx=dz=touch.x=touch.z=0}}
 return player
}

