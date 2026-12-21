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
  update(dt,walk=0,strafe=0,guided=false){
    if(dt<=0)return
    const k=1-exp(-dt*10)
    const final=blend(this.progress,26,31.95)
    const drive=this.lit?0:guided?pace:walk
    const drift=this.lit?0:guided?clamp((-.19-this.offset)*2.4,-.98,.98):strafe
    this.forward=clamp(this.forward+(drive-this.forward)*k,-sqrt(10*this.progress),sqrt(10*this.remaining))
    this.side+=(drift-this.side)*k
    const yaw=tangent(this.chapter,this.progress)
    const s=this.progress=clamp(this.progress+this.forward*dt*cos(yaw),0,length)
    // The path narrows near the shrine. Give the guide room to stand at its left.
    this.offset=clamp(this.offset+this.side*dt,-1.43+1.34*final,1.43-.61*final)
    const follow=s+3.18-2.88*blend(s,25.4,32)
    const lane=.67-1.87*blend(s,21.7,28.9)
    stride(this.player,dt,centre(this.chapter,s)+this.offset,-s,yaw,this.lit)
    stride(this.guide,dt,centre(this.chapter,follow)+lane,-follow,tangent(this.chapter,follow),s>29.5)
  }
}
