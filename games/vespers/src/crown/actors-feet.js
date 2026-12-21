import {ankleLift} from './capture.js'
// World-space foot contacts. The root is driven by the simulation, so the
// planner measures its displacement (including collision response) instead
// of assuming a step takes the character a fixed distance.
const {abs,atan2,cos,exp,hypot,max,min,PI,sin,sqrt}=Math
const clamp=(n,a,b)=>max(a,min(n,b))
const sat=n=>clamp(n,0,1)
const mix=(x,y,t)=>x+(y-x)*t
const smooth=t=>t*t*(3-2*t)
const arc=a=>atan2(sin(a),cos(a))

function anchor(side) {
  return {side,x:0,z:0,yaw:0,progress:1,duration:0,age:0,lift:0}
}

// A sabaton has a slightly lower heel than toe. Keep the pivot still when
// rolling onto the toe for push-off, or down from a heel-first landing.
function rock(leg,f) {
  const a=f.pitch, pivot=a<0?-.228:.093, h=a<0?.0965:.1
  const dz=pivot*(1-cos(a))+h*sin(a)
  leg.pitch=a
  leg.y=max(.1*cos(a)-.032*sin(a),h*cos(a)+pivot*sin(a))+f.lift
  leg.x+=sin(leg.yaw)*dz
  leg.z+=cos(leg.yaw)*dz
}

export function footwork(root,scale,legs,hero) {
  const feet=[anchor(-1),anchor(1)]
  const pose={contact:0,impact:0,sx:0,cz:1,swing:0,transfer:0,tempo:0,bob:0,phase:0}
  let px=0,pz=0,yaw=0,vx=0,vz=0,spin=0,next=0,quiet=0,interval=0
  let leading=0,pushed=false,course=0
  const X=scale.x,Z=scale.z

  function step(dt,state,reset,brace,evade) {
    const {x,z}=root.position, angle=root.rotation.y
    const s=sin(angle),c=cos(angle)
    const dx=x-px,dz=z-pz,da=arc(angle-yaw)
    const dead=state.action==='dead',dodge=state.action==='dodge'
    const attack=state.action==='attack',phase=state.phase||0
    const actor=state.actor||state
    pose.contact=pose.impact=0
    if(reset || hypot(dx,dz)>.43 || abs(da)>.87) {
      vx=vz=spin=next=quiet=leading=0;interval=1
      pose.phase=pose.swing=pose.transfer=pose.sx=pose.bob=0
      pose.cz=1
      for(const f of feet){
        const k=f.side
        f.x=x+k*(c*.15*X+s*.083*Z)
        f.z=z+k*(c*.083*Z-s*.15*X)
        f.yaw=angle-.11*k
        f.progress=1
        f.age=1
        f.lift=f.pitch=0
      }
    } else if(dt>0){
      const alpha=1-exp(-26*dt)
      vx=mix(vx,dx/dt,alpha)
      vz=mix(vz,dz/dt,alpha)
      spin=mix(spin,clamp(da/dt,-5,5),alpha)
    }
    px=x;pz=z;yaw=angle

    // Only lateral travel needs a wide shuffle. Offset the leading foot
    // towards the outside while leaving the other on its own side of the hip.
    const ux=(c*vx-s*vz)/X,uz=(s*vx+c*vz)/Z
    const speed=hypot(ux,uz),moving=smooth(sat((speed-.06)/.64))
    const hx=ux/max(.001,speed),hz=uz/max(.001,speed)
    const lateral=abs(hx)*moving
    const run=smooth(sat((speed-1.8)/1.8))
    const width=mix(.15+.023*brace,.116,moving)+.17*lateral+.034*min(1,abs(spin)*.5)
    const stagger=mix(.083+.021*brace,0,max(moving,sat(abs(spin)*.83)))
    const lead=min(max(.113,.521-.161*speed),.39/max(.01,speed),.189/max(.01,abs(ux)))
    const sideStep=lateral*lateral
    const reach=max(.086,lead*speed)+.001*sideStep
    const turn=abs(spin)
    interval+=dt
    const still=speed<.15&&turn<.27
    quiet=still?quiet+dt:0
    pose.tempo=speed
    if(speed>.072){
      const k=1-exp(-15*dt)
      pose.sx=mix(pose.sx,-hx,k)
      pose.cz=mix(pose.cz,-hz,k)
    }

    // Choose the foot about to leave its comfortable support range.
    // In a turn take short, alternating pivot steps without spinning a
    // planted boot. In a sprint the trailing boot can leave before landing.
    let lift=null,best=0,other=0
    for(const f of feet) {
      const ax=f.x-x,az=f.z-z
      f.rx=(c*ax-s*az)/X
      f.rz=(s*ax+c*az)/Z
      const k=f.side
      f.lag=-(f.rx-k*width)*hx-(f.rz-k*stagger)*hz
      f.err=hypot(f.rx-k*width,max(0,abs(f.rz)-stagger))
      f.twist=abs(arc(f.yaw-angle+.11*k))
      if(f.progress<1){other=max(other,(1-f.progress)*f.duration);continue}
      f.age+=dt
      const margin=k*f.rx
      const radial=hypot(f.rx-.116*k,f.rz)
      const risk=max((radial-.395)*1.2,.064-margin)
      let score=max(speed>.15?f.lag-reach+speed*dt*.5:0,(f.twist-.567)*.29,risk)
      // Lead into a side step with the outside leg. At rest advance the
      // foot furthest from the landing position, then gather the rear foot.
      if(!next && speed>.19)score=max(score,.13+.085*(k*hx-k*hz*.72))
      if(quiet>.083)score=max(score,f.err-.197,(f.twist-.35)*.25)
      if(!next && turn>.66)score=max(score,.013-f.side*spin*.005)
      if(attack && phase>(hero?.075:.238) && phase<(hero?.17:.36) &&
          actor.stride>.1 && f.age>.3)score=max(score,.075+f.rz*.32)
      if(attack && phase<.81 && interval<.7 && radial<.414 && f.twist<.786)score=0
      if(next===k && score>0)score+=.012
      if(score>best && f.age>.061){best=score;lift=f}
    }
    if(quiet>.24)next=0
    // The evade is a single bounding step. Reach with the outside foot,
    // let the planted foot push, then gather it just behind the landing.
    if(!dodge)leading=0
    if(dodge && dt>0){
      let launch=0
      if(!leading && (actor.slide!=null || speed>.09)){
        course=actor.slide??atan2(-vx,-vz)
        const lateral=-sin(course-angle)
        leading=abs(lateral)>.35?Math.sign(lateral):cos(course-angle)>0?1:-1
        launch=leading
        pushed=false
      } else if(leading && !pushed){
        const rear=feet[leading===1?0:1]
        if(phase>.28 || hypot(rear.rx+.116*leading,rear.rz)>.364){
          launch=-leading
          pushed=true
        }
      }
      if(launch){
        const f=feet[launch===1?1:0]
        f.duration=max(.115,((launch===leading?.692:.971)-phase)*.68+dt)
        f.progress=0
        f.startX=f.x;f.startZ=f.z;f.startAngle=f.yaw
        f.height=launch===leading?.118:.096
        f.running=0;f.attacking=false
        f.fromLift=f.lift
        next=-launch
        interval=0
      }
    }else if(lift && !dead && dt>0){
      const partner=feet[lift.side===1?0:1]
      const flight=.166*run+.119*lateral
      const urgent=best>.064
      const minInterval=turn>.7&&speed<.32?.36:.324-.054*sideStep-.121*run
      if((other<=flight && interval>minInterval) || (urgent && other<.104 && interval>(still?.292:turn>.7?.315:.225))){
        const f=lift
        const supportTime=(reach-partner.lag)/max(.1,speed)
        let duration=mix(.474,.492,run)-.049*lateral+.143*sat(1.13-speed)
        if(still)duration=clamp(.188+.3*f.err,.222,.304)
        if(speed<.45 && turn>.36)duration=next?.407:.328
        if(attack && actor.stride>.1 && phase<(hero?.48:.64))
          duration=clamp(((hero?.444:.61)-phase)*(actor.period||.83),.152,.349)
        else if(other===0 && speed>.45)
          duration=min(duration,max(.213,supportTime+.173*run+.091*lateral+.024))
        f.duration=clamp(duration/(1+.052*turn),.189,.62)
        f.progress=0
        f.startX=f.x;f.startZ=f.z;f.startAngle=f.yaw
        interval=0
        f.height=.037+.029*moving+.059*run
        f.running=run;f.attacking=attack
        f.fromLift=0
        next=-f.side
      }
    }

    for(let i=0;i<2;i++){
      const f=feet[i],k=f.side,leg=legs[i]
      if(f.progress<1) {
        const partner=feet[1-i]
        if(!attack && !dodge && partner.progress===1 && speed>.64 && f.progress<.71){
          // Shorten the first swing on acceleration if the weight-bearing
          // foot will reach the end of its support before touchdown.
          const safeTime=(reach-partner.lag)/speed+.168*run+.081*lateral+.024
          const duration=max(.216,safeTime/(1-f.progress))
          f.duration=min(f.duration,max(f.duration*(1-3.75*dt),duration))
        }
        const t=f.progress=min(1,f.progress+dt/f.duration)
        const time=(1-t)*f.duration
        // Extrapolate the landing from current velocity. Keep correcting
        // during the swing, then commit the last few centimetres to avoid
        // a foot changing direction just as it touches down.
        const prediction=angle+spin*(time+.169-.09*moving)*.92
        const C=cos(prediction),S=sin(prediction)
        let tx=width*k+ux*lead,tz=stagger*k+uz*lead*.954
        const bend=spin*(.5*time+.032)
        let aheadX=(vx*cos(bend)+vz*sin(bend))*time
        let aheadZ=(vz*cos(bend)-vx*sin(bend))*time
        if(dodge && leading && (k===leading||pushed)){
          const remain=1.65*(1-smooth(phase))
          const carry=.68*phase*(1-phase)**2
          aheadX=-sin(course)*remain-carry*(actor.entryX||0)
          aheadZ=-cos(course)*remain-carry*(actor.entryZ||0)
          tx=(k===leading?.116:.161)*k
          tz=(k===leading?-.029:.112)*cos(course-angle)+.062*k*abs(sin(course-angle))
        } else if(f.attacking && attack && phase<(hero?.57:.69) && actor.stride>.01){
          const u=sat((phase-(hero?.1:.27))/(hero?.47:.42))
          const remain=actor.stride*(1-smooth(u))
          aheadX=-s*remain;aheadZ=-c*remain
          tx=.165*k
          tz=-.16
        }
        const endX=x+aheadX+C*tx*X+S*tz*Z,endZ=z+aheadZ+C*tz*Z-S*tx*X
        const endAngle=prediction-.11*k-.206*hx*moving
        if(t<=dt/f.duration+.00001) {
          f.endX=endX;f.endZ=endZ;f.endAngle=endAngle
        }else{
          const change=hypot(endX-f.endX,endZ-f.endZ)
          const rate=min(1-exp(-39*dt),(1.68+.48*speed)*dt/max(.0001,change))
          const follow=rate*(1-smooth(sat((t-.58)/.37)))
          f.endX=mix(f.endX,endX,follow)
          f.endZ=mix(f.endZ,endZ,follow)
          f.endAngle+=arc(endAngle-f.endAngle)*follow
        }
        // Sprinting feet cover more ground with a longer near-constant
        // velocity section between push-off and braking for contact.
        const blend=mix(smooth(t),t,2.16*f.running*t*(1-t))
        // Collision recovery or abrupt braking may have held a leg near
        // its reach limit. Catch up over several frames instead of snapping.
        const dx=mix(f.startX,f.endX,blend)-f.x
        const dz=mix(f.startZ,f.endZ,blend)-f.z
        const gain=min(1,(5.7+.61*speed)*dt/max(.00001,hypot(dx,dz)))
        f.x+=dx*gain
        f.z+=dz*gain
        f.yaw=f.startAngle+arc(f.endAngle-f.startAngle)*blend
        const arch=ankleLift(t,f.running)
        f.lift=f.height*arch+f.fromLift*(1-blend)
        if(t===1){
          f.age=0
          if(!dead){
            pose.contact=k
            pose.impact=clamp(.18+.24*speed+.32*evade+(attack?.31:0),.19,1)
          }
        }
      }
      leg.yaw=clamp(arc(f.yaw-angle),-.93,.93)
      leg.x=(c*(f.x-x)-s*(f.z-z))/X
      leg.z=(s*(f.x-x)+c*(f.z-z))/Z
      // A collision or a reversed input can interrupt mid-step. Keep a
      // boot out of the other leg's lane, and inside the reach of the hip.
      leg.x=k*max(.087,k*leg.x)
      const d=hypot(leg.x-k*.116,leg.z)
      const limit=f.progress<1||f.age===0?
        .379+.024*max(0,leg.z/.4)-.013*lateral+.037*run+.054*evade:.436
      if(d>limit){
        leg.x=k*.116+(leg.x-k*.116)*limit/d
        leg.z*=limit/d
      }
      if(f.progress<1 || f.age===0){
        f.x=x+c*leg.x*X+s*leg.z*Z
        f.z=z+c*leg.z*Z-s*leg.x*X
      }
      const lift=smooth(sat((leg.z-.158)/.22))
      const heel=smooth(sat((-leg.z-.185)/.188))
      f.pitch=(.206*heel-.272*lift)*(1-smooth(sat((quiet-.11)/.21)))-(.087+.114*run)*f.lift/.12
      rock(leg,f)
    }

    // The shoulder counter-swing follows the boots, including irregular
    // short steps and changes of direction, with some inertia in the mail.
    const a=legs[0],b=legs[1],blend=1-exp(-19*dt)
    const span=(a.x-b.x+.232)*hx+(a.z-b.z)*hz
    pose.swing=mix(pose.swing,clamp(span/.58,-1,1),blend)
    pose.transfer=mix(pose.transfer,clamp((feet[1].lift-feet[0].lift)/.065,-1,1),blend)
    pose.bob=mix(pose.bob,min(1,(feet[0].lift+feet[1].lift)/.07),blend)
    // Infer the recording phase from the actual world-space stride,
    // including short interrupted steps. Smooth the estimate across support.
    if(speed>.09 && hypot(pose.swing,pose.transfer)>.095){
      const angle=atan2(pose.transfer,pose.swing)
      const gap=arc(angle-pose.phase*2*PI)
      pose.phase=(1+pose.phase+clamp(gap*blend,-dt*12,dt*12)/(2*PI))%1
    }
    return pose
  }
  return {step,pose}
}

// Start bending before either knee reaches full extension. This rounded
// bound keeps the hip from popping abruptly when support changes feet.
export function supportHeight(leg,side,lean,drive,desired) {
  const reach=leg.y+sqrt(max(.3,.899**2-(leg.x-lean-side*.116)**2-(leg.z-drive)**2))
  return min(desired,reach)-max(0,.021-abs(desired-reach))**2/.084
}
