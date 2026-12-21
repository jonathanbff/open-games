const {sin,atan,atan2,cos,exp,PI,min,max,hypot,sqrt}=Math
const clamp=(x,a,b)=>min(b,max(a,x))
function blend(x,a,b){
  const k=clamp((x-a)/(b-a),0,1)
  return k*k*(3-2*k)
}
export const length=32
export const pace=1.42
export const centre=(chapter,s)=>chapter===0?1.65*sin(PI*clamp(s,0,length)/length)**2:0
export const tangent=(chapter,s)=>chapter===0?-atan(1.65*PI/length*sin(PI*clamp(s,0,length)/16)):0

function stride(actor,dt,x,z,yaw,attention){
  const dx=x-actor.x,dz=z-actor.z
  const d=hypot(dx,dz)
  actor.speed=d/dt
  actor.distance+=d
  if(actor.speed>.045)yaw=atan2(-dx,-dz)
  if(attention)yaw=atan2(x,z+35)
  const angle=yaw-actor.yaw
  const turn=clamp(atan2(sin(angle),cos(angle))*(1-exp(-10*dt)),-5.5*dt,5.5*dt)
  actor.yaw+=turn
  actor.turnRate=turn/dt
  actor.x=x
  actor.z=z
}
function pilgrim(chapter,s,x){
  return {x:centre(chapter,s)+x,z:-s,yaw:tangent(chapter,s),turnRate:0,distance:0,speed:0}
}

export class Trail{
  constructor(chapter){
    this.chapter=chapter
    this.progress=this.forward=this.side=0
    this.offset=-.19
    this.lit=false
    this.player=pilgrim(chapter,0,this.offset)
    this.guide=pilgrim(chapter,3.18,.67)
  }
  get remaining(){return length-this.progress}
  get canLight(){return !this.lit&&this.remaining<1.12}
  light(){
    if(!this.canLight)return false
    this.lit=true
    return true
  }
}
