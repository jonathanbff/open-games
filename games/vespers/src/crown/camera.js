import { arc, bearing, clamp, distance } from './simulation.js'

const {sin,cos,abs,min,max,exp,hypot,sqrt,atan2,sign,PI}=Math
const ease=(a,b,rate,dt)=>a+(b-a)*(1-exp(-rate*dt))
function smooth(x,lo,hi){
  const t=clamp((x-lo)/(hi-lo),0,1)
  return t*t*(3-2*t)
}

// Exact horizontal sweep from the knight to the eye. Distances are fractions
// of the boom. The inner sweep protects the near plane at walls and columns,
// while a wider sweep gives the arm room to shorten before reaching a corner.
export function boomLimit(p,dx,dz,obstacles,padding,eyeHeight=0) {
  let far=1
  if(dx>0)far=min(far,(13-padding-p.x)/dx)
  if(dx<0)far=min(far,(-13+padding-p.x)/dx)
  if(dz>0)far=min(far,(12-padding-p.z)/dz)
  if(dz<0)far=min(far,(-76+padding-p.z)/dz)
  const len2=dx*dx+dz*dz
  if(len2<1e-8)return 1
  for(const b of obstacles) {
    const x=b.x-p.x,z=b.z-p.z
    if(abs(x)>abs(dx)+padding+(b.r??b.w*.5)||abs(z)>abs(dz)+padding+(b.r??b.d*.5))continue
    let near
    if(b.r!==undefined) {
      const dot=x*dx+z*dz
      if(dot<=0)continue
      const r=b.r+padding
      const discriminant=dot*dot-len2*(x*x+z*z-r*r)
      if(discriminant<0)continue
      near=(dot-sqrt(discriminant))/len2
    } else {
      const w=b.w*.5+padding,d=b.d*.5+padding
      if((abs(dx)<1e-8&&abs(x)>w)||(abs(dz)<1e-8&&abs(z)>d))continue
      const a=abs(dx)<1e-8?-Infinity:(x-sign(dx)*w)/dx
      const c=abs(dz)<1e-8?-Infinity:(z-sign(dz)*d)/dz
      const u=abs(dx)<1e-8?Infinity:(x+sign(dx)*w)/dx
      const v=abs(dz)<1e-8?Infinity:(z+sign(dz)*d)/dz
      near=max(a,c)
      if(min(u,v)<near)continue
    }
    if(near<0||near>=far)continue
    const low=b.type==='relic'?1.36:b.type==='altar'?1.83:b.type==='crown'?1.97:Infinity
    if(min(eyeHeight,1.42+(eyeHeight-1.42)*near)>low)continue
    far=near
  }
  return clamp(far,0,1)
}

const initial=()=>({visor:false,yaw:0,pitch:.14,arm:4.08,aim:0,shoulder:.58,fov:55})

export function createCameraRig(camera,reduced=false) {
  const focus=initial()
  let fresh=true,locked=false,rate=0,trackX=0,trackZ=0,raise=0,compression=1
  let subject=null,candidate=null,age=0,shot=0
  let lastX=0,lastZ=0,lastYaw=0
  const predicted={x:0,z:0}

  function reset(){
    Object.assign(focus,initial())
    inVisor=false
    fresh=true
    locked=false
    rate=raise=age=shot=0
    subject=candidate=null
    compression=1
  }

  // Only tracking shots use a motor. Mouse, stick and touch input keep their
  // own response. A committed turn carries through the backwards bearing.
  function turn(goal,dt,demo) {
    const limit=(demo?1.02:2.42)*(reduced ? .77 : 1)
    const acceleration=(demo?2.48:9.1)*(reduced ? .77 : 1)
    const gain=demo?2.78:5.18
    let error=arc(goal-focus.yaw)
    if(abs(error)>PI-.27&&error*rate<-.2)error-=sign(error)*2*PI
    const wanted=clamp(error*gain,-limit,limit)
    const previous=rate
    rate+=clamp(wanted-rate,-acceleration*dt,acceleration*dt)
    focus.yaw=arc(focus.yaw+(rate+previous)*dt*.5)
  }

  // The demonstration keeps the same side of the action when a fighter
  // circles behind the player. Reframe a duel with lateral travel instead of
  // repeatedly orbiting the knight as the opponent crosses the sight line.
  function direct(p,target,dt) {
    // The path waypoint is regenerated each simulation step.
    const key=target?.type==='path'?'path':target
    if(candidate!==key){candidate=key;age=0}
    age+=dt
    if(key!==subject&&(fresh||age>.19)) {
      subject=key
      shot=focus.yaw
      if(target?.kind){
        const offset=arc(bearing(p,target)-shot)
        // Stay on the nearer shoulder, including when the next attacker
        // comes from behind. Never spin through the full target bearing.
        shot+=offset+(offset>.07?-.67:.67)
        shot=clamp(shot,-1.12,1.12)
      }
    }
    if(!target||subject!==key||target.hp<=0){
      turn(focus.yaw,dt,true)
      return
    }
    const x=p.x-target.x,z=p.z-target.z
    const route=target.type==='gate'||target.type==='path'
    const course=atan2(x,max(route?4.2:1.68,z))
    let goal=clamp(course,-1.19,1.19)
    if(target.kind){
      const follow=smooth(hypot(x,z),3.31,8.7)
      goal=shot+(goal-shot)*follow
    }else if(route){
      goal*=.64
    }
    turn(goal,dt,true)
  }

  // Estimate when the boom will encounter a pillar, including during a pan.
  // Spread the correction over the time still available. The final sweep is
  // authoritative even if a sudden change of direction defeats prediction.
  function clearView(p,dx,dz,yaw,height,dt,colliders,cut) {
    const hard=boomLimit(p,dx,dz,colliders,.185,height)
    if(!cut&&!dt)return min(compression,hard)
    let next=hard
    if(!cut&&dt>0) {
      const soft=min(hard,boomLimit(p,dx,dz,colliders,.284,height)+.036)
      next=ease(compression,soft,soft<compression?9:3.67,dt)
      const vx=clamp((p.x-lastX)/dt,-6,6),vz=clamp((p.z-lastZ)/dt,-6,6)
      const omega=clamp(arc(yaw-lastYaw)/dt,-3.4,3.4)
      if(abs(omega)+abs(vx)+abs(vz)>.03) {
        const horizon=.358
        const stop=horizon*boomLimit(p,vx*horizon,vz*horizon,colliders,.365)
        for(let i=1;i<=7;i++){
          const t=horizon*i/7,angle=t*omega
          predicted.x=p.x+vx*min(stop,t)
          predicted.z=p.z+vz*min(stop,t)
          const x=cos(angle)*dx+sin(angle)*dz,z=cos(angle)*dz-sin(angle)*dx
          const ahead=boomLimit(predicted,x,z,colliders,.218,height)
          if(ahead<compression)next=min(next,compression+(ahead-compression)*min(1,1.44*dt/t))
        }
      }
    }
    lastX=p.x
    lastZ=p.z
    lastYaw=yaw
    return min(hard,next)
  }

  // Hold both feet and the weapon arm in the same plane for a bout.
  // A fixed azimuth avoids circling the fighters as they trade places.
  function profile(game,dt,foe){
    const p=game.p
    const side=1.845
    const midX=foe?(foe.x+p.x)/2:p.x
    const midZ=foe?(foe.z+p.z)/2:p.z-.31
    trackX=fresh?midX:ease(trackX,midX,7,dt)
    trackZ=fresh?midZ:ease(trackZ,midZ,7,dt)
    const gap=foe?distance(p,foe):1.75
    const arm=max(4.32,(min(5,gap)+1.93)*1.39/camera.aspect)
    const dx=sin(side)*arm,dz=cos(side)*arm
    const limit=boomLimit({x:trackX,z:trackZ},dx,dz,game.colliders,.19,1.33)
    compression=fresh?limit:min(limit,ease(compression,limit,5,dt))
    focus.arm=arm*compression
    focus.yaw=side
    focus.aim=0
    camera.position.set(trackX+dx*compression,1.35,trackZ+dz*compression)
    camera.lookAt(trackX,1.249,trackZ)
    if(camera.fov!==39){camera.fov=39;camera.updateProjectionMatrix()}
    camera.updateMatrixWorld()
    fresh=false
  }
  // Aim from a stable point between the eyes. Let the weapons track
  // the actual arms while keeping head recoil out of the horizon.
  let inVisor=false
  function eyes(game,dt){
    const p=game.p,k=focus,foe=game.lock?.hp>0?game.lock:null
    if(!inVisor){k.yaw=p.yaw;k.aim=0;rate=0;raise=.206}
    inVisor=true;locked=false;fresh=true
    if(foe){
      const target=bearing(p,foe)
      const err=arc(target-k.yaw)
      k.yaw=arc(k.yaw+clamp(err*(1-exp(-13*dt)),-dt*4.5,dt*4.5))
    }else if(game.practice){
      k.yaw=arc(k.yaw+arc(p.yaw-k.yaw)*(1-exp(-11*dt)))
    }
    const range=foe?max(1,distance(p,foe)):0
    const look=foe?clamp(atan2(foe.kind==='king'?.022:.396,range),.065,.275):game.practice?.195:k.pitch
    raise=ease(raise,look,9,dt)
    const back=.072
    camera.position.set(p.x+back*sin(k.yaw),1.588,p.z+back*cos(k.yaw))
    camera.rotation.set(-raise,k.yaw,0,'YXZ')
    k.arm=0
    k.fov=76+14*(1-smooth(camera.aspect,.69,1.5))
    if(camera.fov!==k.fov){camera.fov=k.fov;camera.updateProjectionMatrix()}
    camera.updateMatrixWorld()
  }
  function move(game,elapsed,mode,director) {
    if(mode==='play'&&focus.visor&&!director&&game.p.hp>0)return eyes(game,clamp(elapsed,0,.1))
    inVisor=false
    if(game.practice||director?.profile)return profile(game,elapsed,game.lock||director?.target)
    const dt=clamp(elapsed,0,.1)
    const p=game.p,k=focus,menu=mode==='title',demo=!menu&&!!director
    const foe=!demo&&!menu&&game.lock?.hp>0?game.lock:null
    const narrow=1-smooth(camera.aspect,.54,1.35)
    const target=demo?director.target:foe
    const close=target?.kind&&target.hp>0?1-smooth(distance(p,target),2.12,6.34):0

    // Keep the last visible heading on release. During lock the movement
    // heading and the small compositional angle remain independent.
    if(locked){k.yaw=arc(k.yaw+k.aim);k.aim=0}
    locked=!!foe
    if(demo)direct(p,target,dt)
    else if(foe){
      const direction=bearing(p,foe)
      const bias=close*(.51-.23*narrow)
      turn(arc(direction+bias),dt,false)
      k.aim=bias*(1-smooth(abs(arc(direction+bias-k.yaw)),.06,1.06))
      k.yaw=arc(k.yaw-k.aim)
    }else if(abs(rate)>.001){
      const next=rate*exp(-dt*15)
      k.yaw=arc(k.yaw+(rate-next)/15)
      rate=next
    }else rate=0
    const yaw=menu?-.525:k.yaw+k.aim
    const c=cos(yaw),s=sin(yaw)
    const headroom=demo ? .053+.044*close : .041*close
    raise=ease(raise,headroom,3.4,dt)
    const pitch=menu?-.059:k.pitch+raise
    const arm=menu ? 3.06+narrow : 4.08+.57*narrow
    let side=(.58-.29*narrow)+close*(.41-.21*narrow)
    if(demo&&target&&target.hp!==0) {
      const across=(target.x-p.x)*c-(target.z-p.z)*s
      const width=1.18-.23*narrow
      side=clamp(.34*(1-.59*narrow)+across*(target.kind ? .42 : .224),-width,width)
    }
    if(demo&&subject!==candidate)side=k.shoulder
    if(menu)side=-.94*(1-.94*narrow)
    k.shoulder=fresh||menu?side:ease(k.shoulder,side,demo||locked?3.8:5.6,dt)
    // Filter the ground track, never the character's head or weapon bones.
    // Limit the trailing distance so an evade cannot outrun the framing.
    const lag=menu||fresh||reduced?0:exp(-dt*(demo?9.8:15.5))
    const lx=(trackX-p.x)*lag,lz=(trackZ-p.z)*lag
    const factor=min(1,(demo ? .38 : .25)/max(.001,hypot(lx,lz)))
    trackX=p.x+lx*factor
    trackZ=p.z+lz*factor
    const reach=arm*cos(pitch)
    const dx=trackX-p.x+s*reach+c*k.shoulder,dz=trackZ-p.z+c*reach-s*k.shoulder
    const height=1.52+sin(pitch)*arm
    compression=clearView(p,dx,dz,yaw,height,dt,game.colliders,fresh||menu)
    k.arm=arm*compression
    const tight=menu?0:1-smooth(k.arm,.82,3.38)
    const y=max(.31,1.52+sin(pitch)*k.arm+.265*tight)
    camera.position.set(p.x+dx*compression,y,p.z+dz*compression)
    const viewPitch=menu?atan2(y-1.38,reach)+.054:pitch+.079*tight
    camera.rotation.set(-viewPitch,yaw,0,'YXZ')
    k.fov=(menu?46:55)+7*narrow
    if(camera.fov!==k.fov){camera.fov=k.fov;camera.updateProjectionMatrix()}
    camera.updateMatrixWorld()
    fresh=false
  }
  return {focus,move,reset}
}
