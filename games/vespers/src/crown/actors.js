import * as T from 'three'
import {performancePose} from './capture.js'
import {footwork,supportHeight} from './actors-feet.js'
import {breastplate, sleeve, leg, mantle, LEG, TAU} from './actors-rig.js'
import {blade, shield, face, regalia} from './actors-smith.js'

const {min,max,sin,cos,sqrt,abs,exp,atan2,hypot}=Math
const down=new T.Vector3(0,-1,0)
const up=new T.Vector3(0,1,0)
const sat=x=>min(1,max(0,x))
const mix=(a,b,t)=>a+(b-a)*t
const ease=(x,a,b)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)}
const bell=(x,a,b,c,d)=>ease(x,a,b)*(1-ease(x,c,d))
const approach=(x,y,k,dt)=>mix(x,y,1-exp(-k*dt))
const lineIndex={right:0,left:1,high:2,thrust:3}
const oppositeSide=line=>line==='left'?'right':line==='right'?'left':line

const temp=new T.Vector3(),delta=new T.Vector3(),pole=new T.Vector3()
const first=new T.Vector3(),last=new T.Vector3(),bind=new T.Vector3()
const q1=new T.Quaternion(),q2=new T.Quaternion(),twist=new T.Quaternion()
const origin=new T.Vector3(),end=new T.Vector3(),mat=new T.Matrix4()
const axes=[new T.Vector3(),new T.Vector3(),new T.Vector3()]

// Solve knee or elbow from the intersection of two spheres. The pole lies
// ahead of a knee, or outward and behind an elbow, in the local actor frame.
function solve(a,b,relative,facing,L,M,tw=0) {
  const d=min(L+M-.0005,max(.083,relative.length()))
  delta.copy(relative).normalize()
  pole.copy(facing).addScaledVector(delta,-delta.dot(facing))
  if(pole.lengthSq()<.0001)pole.set(0,0,1).addScaledVector(delta,-delta.z)
  pole.normalize()
  const split=(d*d+L*L-M*M)/(2*d)
  first.copy(delta).multiplyScalar(split).addScaledVector(pole,sqrt(max(0,L*L-split*split)))
  last.copy(delta).multiplyScalar(d).sub(first)
  twist.setFromAxisAngle(up,tw)
  a.quaternion.setFromUnitVectors(down,temp.copy(first).normalize()).multiply(twist)
  q1.setFromUnitVectors(down,temp.copy(last).normalize()).multiply(twist)
  b.quaternion.copy(a.quaternion).invert().multiply(q1)
}

function aimArm(arm,body,side,hand,fallen,elbow,pose) {
  // Grip requests are in actor coordinates, independent of chest twist.
  const inv=q2.copy(body.quaternion).invert()
  origin.copy(arm.upper.position)
  end.copy(hand).applyQuaternion(inv).sub(origin)
  // The captured upper arm guides the elbow. Retain a small lateral
  // bias so the inner vambrace clears the breastplate in a close guard.
  bind.set(side*.71,-.842+1.06*fallen,.593)
    .lerp(elbow,.49*(1-fallen)).applyQuaternion(inv)
  if(pose){
    // Leave a little bend at full reach. The elbow stays on the outside
    // of the blade plane so the pommel can pass the vambrace during a cut.
    const reach=end.length()
    end.setLength(reach-.076*(1-fallen)*ease(reach,.45,.67))
    const a=pose[12],e=pose[13],b=pose[14]
    temp.set(sin(a)*sin(e)*cos(b)-cos(a)*sin(b),-cos(e)*cos(b),-cos(a)*sin(e)*cos(b)-sin(a)*sin(b))
    bind.lerp(temp.applyQuaternion(inv),.86*(1-fallen))
  }
  solve(arm.upper,arm.arm,end,bind,.32,.353,side*.04)
  hand.copy(origin).add(first).add(last).applyQuaternion(body.quaternion).add(body.position)
  arm.lift=max(0,first.z/.32)
}

// During the catch and first part of the rebound the shield can still
// move under the blade. Limit the blade to a tangent of the curved face.
// Work in the attacker's frame, so the grip and blade length stay fixed.
function meetBuckler(frame,target,grip,pose,strength){
  const toward=frame.worldToLocal(target.localToWorld(temp.set(0,0,.20))).sub(grip)
  const length=toward.length()
  strength*=ease(length,.31,.47)*(1-ease(length,1,1.13))
  if(!strength)return
  const yaw=pose[12],tilt=pose[13],r=min(.999,.382/length)
  toward.normalize()
  const blade=delta.set(sin(yaw)*cos(tilt),sin(tilt),-cos(yaw)*cos(tilt))
  const dot=blade.dot(toward),limit=sqrt(max(0,1-r*r))
  if(dot<=limit)return
  const corrected=pole.copy(blade).addScaledVector(toward,-dot).setLength(r).addScaledVector(toward,limit)
  blade.lerp(corrected,strength)
  pose[12]=atan2(blade.x,-blade.z)
  pose[13]=atan2(blade.y,hypot(blade.x,blade.z))
}

function pointBlade(weapon,pos,yaw,elevation,roll,arm,body,fallen){
  const [x,y,z]=axes
  x.set(cos(yaw),0,sin(yaw))
  y.set(sin(yaw)*cos(elevation),sin(elevation),-cos(yaw)*cos(elevation))
  z.crossVectors(x,y)
  weapon.joint.quaternion.setFromRotationMatrix(mat.makeBasis(x,y,z))
  weapon.joint.rotateY(roll)

  // Roll the forearm into the cutting plane, then flex the glove about
  // the cuff. The positive bias keeps pronation bounded when the blade
  // points straight down the arm and its projection becomes ambiguous.
  q1.copy(body.quaternion).multiply(arm.upper.quaternion).multiply(arm.arm.quaternion)
  q2.copy(q1).invert().multiply(weapon.joint.quaternion)
  temp.copy(up).applyQuaternion(q2)
  delta.set(1,0,0).applyQuaternion(q2)
  const turn=atan2(-temp.x+.24*delta.z,.52-.23*temp.z)*(1-fallen)
  twist.setFromAxisAngle(up,turn)
  arm.arm.quaternion.multiply(twist)
  q1.multiply(twist)
  q2.copy(q1).invert().multiply(weapon.joint.quaternion)
  delta.set(0,0,1).applyQuaternion(q2)
  const flex=.445*(1-fallen)
  arm.wrist.rotation.set(-flex*delta.z,0,flex*delta.x)
  // Recompute the grip centre, exactly 8 cm beyond the cuff. Blade,
  // guard and pommel stay rigidly attached through the follow-through.
  temp.set(0,-.08,0).applyQuaternion(arm.wrist.quaternion)
  temp.y+=.08
  weapon.joint.position.copy(pos).add(temp.applyQuaternion(q1))
}

// Height of a rigid part's origin when the lowest point of its shell
// touches a flat surface. Used only during the collapse, as the boots roll
// from their soles onto their heels and the buckler settles on its boss.
function support(part,rotation) {
  const p=part.children[0].geometry.attributes.position.array
  const m=mat.makeRotationFromQuaternion(rotation).elements
  let low=Infinity
  for(let i=0;i<p.length;i+=3) low=min(low,p[i]*m[1]+p[i+1]*m[5]+p[i+2]*m[9])
  return .001-low
}

function placeLeg(leg,side,x,y,z,dying) {
  const {thigh,shin,boot}=leg
  thigh.position.set(x+side*.116,y,z)
  const direction=leg.yaw
  q2.setFromAxisAngle(up,direction).multiply(twist.setFromAxisAngle(temp.set(1,0,0),leg.pitch))
  if(dying>0) {
    // Keep solving the limbs against the moving ankles throughout the
    // fall. Interpolating joint rotations can arc the heels underground.
    q2.slerp(twist.setFromEuler(new T.Euler(1.351+side*.097,-side*.348,.094*side,'YXZ')),dying)
    leg.y=support(boot,q2)
    leg.x=mix(leg.x,side*(.305+side*.017),dying)
    leg.z=mix(leg.z,z-(side<0?.833:.857),dying)
  }
  end.set(leg.x,leg.y,leg.z).sub(thigh.position)
  bind.set(mix(.137*side-.67*sin(direction),.297*side,dying),.287*dying,-1)
  solve(thigh,shin,end,bind,LEG,LEG,direction)
  const strideAngle=atan2(-first.z,-first.y)
  boot.quaternion.copy(q1).invert().multiply(q2)
  return mix(strideAngle,.255,dying)
}

// Unobtrusive local light source on a hand-held flask, or an ember that
// grows in the sovereign's palm before the ground spell lands.
function votive(parent) {
  const glass=new T.Mesh(new T.IcosahedronGeometry(.071,2),new T.MeshBasicMaterial({color:0xffb63b}))
  const halo=new T.Mesh(new T.IcosahedronGeometry(.096,1),new T.MeshBasicMaterial({
    color:0xff7a23,transparent:true,depthWrite:false,blending:T.AdditiveBlending
  }))
  glass.add(halo); parent.add(glass)
  glass.name='Heart coal'
  glass.position.y=.185
  glass.visible=false
  return (pos,intensity,time,heal)=>{
    glass.visible=intensity>.003
    if(!glass.visible){glass.position.set(0,.185,0);return}
    glass.position.copy(pos)
    glass.position.y+=.097
    glass.scale.setScalar((.18+intensity*1.43)*(heal?.79:1))
    glass.material.color.setHex(heal?0x91ffb5:0xffac51).multiplyScalar(2+5*intensity)
    halo.rotation.set(1.4*time,time,2*time)
    halo.material.color.setHex(heal?0x5bffba:0xff4822)
    halo.material.opacity=.61*intensity
    halo.scale.setScalar(1.22+.32*sin(time*16))
  }
}

// Inertialize only the discontinuity on a change of action. Carry a little
// incoming momentum, then decay the residual in pose space. Hand targets
// are blended before solving the elbows so grips stay attached to weapons.
// Unlike filtering the whole animation this adds no lag at sword contact.
function transitionPose(){
  const previous=new Float64Array(26), velocity=previous.slice()
  const offset=previous.slice(), carry=previous.slice()
  let age=1,duration=0,shieldDuration=0,prior='',index=-1,lastLine,lastPhase=0
  const shieldChannel=i=>i>=9&&i<=11||i===18||i===19||i>=23
  return (dt,state,p,changed,body,head,r,l,v)=>{
    const q=v
    q[0]=body.rotation.x;q[1]=body.rotation.y;q[2]=body.rotation.z
    q[3]=head.rotation.x;q[4]=head.rotation.y;q[5]=head.rotation.z
    r.toArray(q,6);l.toArray(q,9)
    const line=state.action==='prepare'||state.action==='attack'?state.line:state.guardLine
    const redirected=lastLine!==line
    // A fresh strike can start on the same line between display frames.
    const repeat=(state.action==='attack'||state.action==='prepare')&&p<lastPhase-.03
    const switched=prior!==(state.action||'idle')||redirected||repeat||
      state.action==='attack'&&index!==state.combo
    lastPhase=p
    const start=!prior||changed||dt<=0
    if(start||switched){
      age=0;duration=start?0:prior==='attack'&&state.action==='idle'?.185:
        prior==='attack'&&state.action==='attack'?
          (index===state.combo?min(.21,(state.period||.54)*.41):.154):
        state.action==='prepare'?.142:
        prior==='prepare'&&state.action==='attack'?.085:
        prior==='prepare'&&state.action==='idle'?.155:
        prior==='idle'&&state.action==='idle'?.148:
        prior==='block'&&state.action==='idle'?.125:
        state.kind==='king'&&state.action==='attack'?.245:
        (state.kind==='king'||state.kind==='guard')&&state.action==='stun'?.216:
        state.action==='block'?(prior==='attack'?.164:.122):state.action==='dead'?.21:
        state.action==='attack'?.121:
        state.action==='hit'||state.action==='stun'?.145:.128
      // A short gap between inputs can leave the edge on the far side
      // of a cut even if the action has already returned to idle. Scale
      // the pickup by that remaining arc, ending before contact.
      if(!start&&state.action==='attack'){
        const arc=hypot(q[12]-previous[12],q[13]-previous[13])
        const travel=hypot(r.x-previous[6],r.y-previous[7],r.z-previous[8])
        duration=max(duration,min(.405*(state.period||.54),.083*(arc+travel)))
      }
      // The buckler has less distance to travel and can intercept an
      // incoming cut before the sword has recovered to the same guard.
      shieldDuration=state.action==='block'||state.action==='parry'?min(duration,.098):duration
      if(!start)for(let i=0;i<q.length;i++){
        offset[i]=previous[i]-q[i]
        const limit=i>=6&&i<12?1.4:3.7
        carry[i]=min(limit,max(-limit,velocity[i]))*(shieldChannel(i)?shieldDuration:duration)
      }
      prior=state.action||'idle';index=state.combo;lastLine=line
    }
    age+=dt
    const arm=duration?sat(age/duration):1,shield=shieldDuration?sat(age/shieldDuration):1
    for(let i=0;i<q.length;i++){
      const x=shieldChannel(i)?shield:arm
      if(x<1)q[i]+=(1-x)**2*((1+2*x)*offset[i]+x*carry[i])
      velocity[i]=start?0:(q[i]-previous[i])/dt
      previous[i]=q[i]
    }
    body.rotation.set(q[0],q[1],q[2],'YXZ')
    head.rotation.set(q[3],q[4],q[5],'XYZ')
    r.fromArray(q,6);l.fromArray(q,9)
  }
}

export function makeFighter(kind='hero') {
  const hero=kind==='hero', king=kind==='king', agile=kind==='hound'
  const root=new T.Group(), frame=new T.Group()
  root.name={hero:'The bearer',guard:'Keep guard',hound:'Hound of ash',king:'The Ashen King'}[kind]
  root.add(frame)
  const scale=king?1.237:agile?.942:hero?1.014:1.003
  frame.scale.set(king?1.441:agile?.819:scale,scale,king?1.323:agile?.907:scale)
  const {body,drape}=breastplate(frame,!hero)
  const {head,eyes}=face(body,kind)
  regalia(body,kind)
  const arms=[sleeve(body,-1,!hero),sleeve(body,1,!hero)]
  const legs=[leg(frame,-1,!hero),leg(frame,1,!hero)]
  if(agile) {
    // The fast outrider wears dark boiled leather over steel lames.
    // Narrow the armour, leaving bone lengths and the solver's frame intact.
    for(const a of arms){
      a.upper.children[0].scale.set(.834,1,.881)
      a.arm.children[0].scale.set(.91,1,.937)
    }
    for(const leg of legs)leg.thigh.children[0].scale.set(.939,1,.96)
    frame.traverse(obj=>{
      if(!obj.isMesh)return
      const {color,uv}=obj.geometry.attributes
      if(!color||!uv)return
      for(let i=0;i<color.count;i++)if(uv.getX(i)<.5&&uv.getY(i)<.5){
        uv.setY(i,uv.getY(i)+.5)
        color.setXYZ(i,color.getX(i)*1.54,color.getY(i)*1.67,color.getZ(i)*1.76)
      }
    })
  }
  const cloth=mantle(body,kind)
  const main=blade(frame,kind),offhand=agile?blade(frame,kind):null
  const buckler=hero||kind==='guard'?shield(frame,kind):null
  const orb=hero||king?votive(frame):null
  const motion=performancePose(),left=new T.Vector3(),right=new T.Vector3()
  const lPole=new T.Vector3(),rPole=new T.Vector3()
  const pose=new Float64Array(26),blend=transitionPose()
  let owner, closeRange=0, linked=0, rebound=0
  const startPhase=hero?0:king?1.2:agile?2.5:.46
  const feet=footwork(root,frame.scale,legs,hero)
  let lateralShift=0,pelvis=0,extension=.976
  let walk=0,run=0,gait=startPhase,turn=0,lastDistance=0,guard=0,ready=0
  let lastAction='idle',lastTime=-1,fallen=false

  function update(dt,t,state={},target=null,measure=Infinity,protectedByShield=false) {
    const {distance=0,turnRate=0,action='idle',alert=false}=state
    const changed=owner!==(state.actor||state)||t<lastTime||distance<lastDistance-.01
    owner=state.actor||state
    const p=sat(state.phase||0)
    const line=hero&&action!=='block'&&action!=='parry'?state.guardLine:oppositeSide(state.guardLine)
    const stance=action==='idle'&&lineIndex[line]!=null
    const chambering=action==='prepare'||hero&&stance
    const anticipating=!hero&&stance
    const combo=action==='attack'&&state.combo!=null?state.combo%4:lineIndex[stance?line:state.line]??0
    const dead=action==='dead'
    if(dead && p===1 && fallen&&!changed)return
    const reset=changed||(!dead&&lastAction==='dead')
    if(reset) {
      lastDistance=distance
      walk=run=guard=ready=turn=closeRange=linked=0
      gait=startPhase
    }
    fallen=dead&&p===1
    if(kind==='guard'&&(action!=='stun'||lastAction!=='stun'||reset))rebound=reset?0:linked
    lastTime=t;lastAction=action
    dt=min(.061,max(0,dt))
    const attack=action==='attack', evading=action==='dodge', parry=action==='parry'
    const casting=action==='cast',healing=action==='heal'
    const contact=hero?.44:.64
    // A differentiable time warp keeps edge speed continuous through contact.
    const cutTime=attack?p+(.5-contact)*p*(1-p)/(contact*(1-contact)):0
    // The longer, heavier axe accelerates earlier. Spend more time in the
    // striking arc, with the blade still crossing its target at exactly .64.
    const freeTime=king?cutTime+.33*sin(TAU*cutTime)/TAU:cutTime
    // A caught cut recoils along the incoming performance. A miss can
    // complete the entire arc, including the follow-through.
    const caught=attack&&state.blocked
    const a=caught?.5-.135*ease(p,contact,.93):freeTime
    // Gameplay controls distance, timing and interruptions. Pose shape and
    // the order of the joints come from the aligned recording for that act.
    const evade=evading?bell(p,0,.22,.78,1):0
    const death=dead?ease(p,0,.239):0
    const spell=casting?bell(p,.009,.32,.675,1):0
    const drink=healing?bell(p,.011,.26,.702,1):0
    const deflect=parry?bell(p,0,.234,.428,1):0
    const guarding=action==='block'||parry
    guard=guarding?max(parry?1:0,guard+(guard<1?dt/.102:dt)):anticipating?.655:0
    const brace=sat(guard)
    const engaged=alert||attack||state.engaged||chambering
    ready=approach(ready,engaged?1:0,engaged?5.8:2.25,dt)
    const {tempo,sx,cz,swing,transfer,phase}=feet.step(dt,state,reset,brace,evade)
    walk=approach(walk,sat(tempo/1.24),10,dt)
    run=approach(run,ease(tempo,1.84,3.62),7,dt)
    turn=approach(turn,Math.tanh(turnRate*.33),7,dt)
    gait+=TAU*dt*min(tempo/(1.35+.94*run),1.76)
    lastDistance=distance
    closeRange=approach(closeRange,1-ease(measure/(king?1.22:1),1.06,1.89),20,dt)
    linked=approach(linked,protectedByShield?1:0,22,dt)
    const weight=stance?(hero?.591:.747)*(1-.28*walk):chambering?.814+.147*ease(p,0,.77):
      caught?1-ease(p,.746,1):attack?(combo===2?1-ease(a,.698,1):1):guarding?1:dead?death:action==='hit'?1-ease(p,.61,1):
      action==='stun'?1-ease(p,.81,1):max(evade,spell,drink)
    const u=chambering?0:attack?a:dead?min(1,p/.946):p
    const poseAction=chambering?'prepare':anticipating?'block':action
    const draw=chambering||state.charge>0||state.riposte||state.counter||
      hero&&lineIndex[line]!=null?1:0
    const intercept=attack&&state.counter?1-ease(p,.245,.46):0
    const perf=motion(t+startPhase,ready,walk,run,phase,cz,poseAction,combo,u,weight,sx,guard,deflect,line,draw,intercept)
    const collapse=dead?max(perf.drop*.938,ease(p,.631,.948)):0
    const finality=dead?ease(p,.469,.953):0
    const w=walk*(1-weight),r=run*w
    const breath=perf.gazeX*(1-death)
    const strafe=w*sx
    // Preserve a planted foot under the measured change of weight. A
    // faster change of support still respects the length of both greaves.
    const shift=-.031*transfer*(1-.53*r)+.008*(1-w)-.032*evade*sx
    const thrust=perf.drive-.021*evade*cz
    const height=.979-perf.dip-w*.023*abs(sx)-(agile?.041:0)
    lateralShift=reset?shift:approach(lateralShift,shift,15,dt)
    pelvis=reset?thrust:approach(pelvis,thrust,21,dt)
    const lean=lateralShift*(1-collapse),drive=mix(pelvis,.043,collapse)
    const supported=supportHeight(legs[0],-1,lean,drive,
      supportHeight(legs[1],1,lean,drive,height))
    extension=reset?supported:min(approach(extension,supported,18,dt),
      supportHeight(legs[0],-1,lean,drive,supportHeight(legs[1],1,lean,drive,1.24)))
    const hip=mix(extension,.225,collapse)
    const leftLeg=placeLeg(legs[0],-1,lean,hip,drive,collapse)
    const rightLeg=placeLeg(legs[1],1,lean,hip,drive,collapse)

    const yaw=perf.yaw+turn*.077*(1-weight)
    const pitch=perf.pitch-(agile?.062:0)
    const roll=perf.roll+turn*.054*(1-weight)+.039*strafe
    body.rotation.set(mix(pitch,1.625,finality),
      mix(yaw,-.159,finality),mix(roll,-.122,finality),'YXZ')
    const shellHeight=hero?.204:agile?.267:.235
    body.position.set(mix(lean,0,death),hip-.049+(shellHeight-.176)*collapse,drive)
    head.rotation.set(mix(-pitch*.58-.025+perf.gazeX,king?.025:agile?.108:.274,finality),
      mix(-yaw*.79+perf.gazeY+.131*turn,.43,finality),mix(-roll*.62+perf.gazeZ,-.161,finality))

    const atRest=(1-weight)*(1-ready)
    right.set(perf.rx,perf.ry,perf.rz)
    left.set(perf.lx,perf.ly,perf.lz)
    right.lerp(temp.set(.781,(king?.097:.065)-shellHeight,.472),finality)
    left.lerp(temp.set(-.708,(buckler?.233:.068)-shellHeight,.613),finality)
    let az=mix(perf.az,1.834,finality)
    let elevation=mix(perf.elev+(king?.36:agile?.73:0)*atRest,king?-.006:-.078,finality)
    const edge=mix(perf.edge,0,finality)
    const reach=attack?ease(-perf.rz,.411,.762):0
    // The hound reverses its stance for the return cut, driving the offhand
    // fang instead of swinging both weapons through the same plane.
    const reverse=agile&&attack&&combo===1
    if(guarding||intercept){
      // Give ground at the elbow in a bind, keeping the shield in front
      // of the vest even when crowded against a wall.
      const compress=closeRange*(guarding?1:intercept)
      left.z+=compress*.157
      left.y-=compress*.038
    }
    if(attack&&target&&measure<3.4&&(!hero||linked>.001)){
      // Shorten the approach inside measure. Guide the forte toward the
      // boss of an active guard through the same IK as the captured grip.
      // Corrections taper off outside contact and never change damage.
      const overlap=bell(a,.199,.487,.533,.809)*weight
      const contactWeight=overlap*linked
      const shorten=closeRange*(combo===3?.236:.174)
      right.z+=overlap*shorten*(hero?linked:1)
      if(contactWeight>.001&&kind==='guard'){
        // Carry the forte across the front of the shield. The grip trails
        // the boss by a third of a metre so the rim catches steel rather
        // than the hand. Transform both points before solving the elbow.
        const bindWeight=ease(linked,0,1)*bell(a,.19,.43,.56,.85)
        const z=-.254-max(0,measure-1.65)*.57
        target.localToWorld(temp.set(-.207,-.265,z))
        frame.worldToLocal(temp)
        target.localToWorld(delta.set(0,0,-.148))
        frame.worldToLocal(delta).sub(temp)
        const path=atan2(delta.x,-delta.z)
        const tilt=atan2(delta.y,hypot(delta.x,delta.z))
        right.lerp(temp.sub(body.position),bindWeight)
        az=mix(az,path,bindWeight)
        elevation=mix(elevation,tilt,bindWeight)
      }else if(contactWeight>.001){
        target.localToWorld(temp.set(0,0,-.113))
        frame.worldToLocal(temp).sub(body.position)
        if(reverse)temp.x*=-1
        const point=combo===3
        const x=temp.x-(point?.157:.183),y=temp.y-(point?.365:.409),z=point?.841:.772
        const retreat=min(.267,max(0,temp.z+z+.142-shorten))
        right.z+=contactWeight*retreat
        right.x+=contactWeight*max(-.162,min(.143,.66*x))
        right.y+=contactWeight*max(-.17,min(.111,.69*y))
        const depth=max(.325,-temp.z-z+shorten+retreat)
        az+=contactWeight*max(-.418,min(.418,atan2(.34*x,depth)+(point?.096:0)))
        elevation+=contactWeight*max(-.29,min(.29,atan2(.31*y,depth)-(point?.041:0)))
      }
    }
    if(reverse){
      body.rotation.y*=-1
      body.rotation.z*=-1
      head.rotation.y*=-1
      temp.copy(left)
      left.set(-right.x,right.y,right.z)
      right.set(-temp.x,temp.y,temp.z)
    }
    pose[12]=reverse?.721:az
    pose[13]=reverse?.243:elevation
    pose[14]=edge
    pose[15]=reverse?-az:mix(-.79,-1.825,collapse)
    pose[16]=reverse?elevation:mix(.172+.216*ready-.212*reach+.052*swing,-.067,collapse)
    pose[17]=reverse?-edge:mix(-.41,-.023,collapse)
    pose[18]=perf.shield
    pose[19]=.122+.216*deflect-.42*perf.roll
    pose[20]=reverse?-perf.fx:perf.ex;pose[21]=reverse?perf.fy:perf.ey;pose[22]=reverse?perf.fz:perf.ez
    pose[23]=reverse?-perf.ex:perf.fx;pose[24]=reverse?perf.ey:perf.fy;pose[25]=reverse?perf.ez:perf.fz
    blend(dt,state,p,changed,body,head,right,left,pose)
    if(kind==='guard'&&action==='stun'&&rebound>.01){
      pose[13]+=rebound*.96*bell(state.elapsed||0,0,.083,.107,.237)
    }
    rPole.fromArray(pose,20);lPole.fromArray(pose,23)
    drape(max(-.52,min(1.13,leftLeg-body.rotation.x)),max(-.52,min(1.13,rightLeg-body.rotation.x)),collapse)
    aimArm(arms[0],body,-1,left,finality,lPole)
    aimArm(arms[1],body,1,right,finality,rPole,pose)
    if(kind==='guard'&&target){
      const press=attack?ease(linked,.62,.87)*bell(a,.32,.44,.57,.73):
        action==='stun'?rebound*(1-ease(state.elapsed||0,.084,.169)):0
      if(press>0)meetBuckler(frame,target,right,pose,press)
    }
    const restClearance=mix(king?.262:.041,king?.085:.008,finality)
    const groundAngle=-Math.asin(sat((right.y-restClearance)/main.length))
    pointBlade(main,right,pose[12],max(groundAngle,pose[13]),pose[14],arms[1],body,finality)
    if(offhand)pointBlade(offhand,left,pose[15],pose[16],pose[17],arms[0],body,finality)
    if(buckler){
      buckler.rotation.set(mix(.053+.11*brace,-1.532,finality),pose[18],pose[19],'YXZ')
      temp.set(0,0,-.113).applyQuaternion(buckler.quaternion)
      buckler.position.copy(left).add(temp)
      buckler.position.y=max(buckler.position.y,mix(.321,.162,finality))
      if(finality>0)buckler.position.y=max(buckler.position.y,support(buckler,buckler.quaternion))
    }
    if(orb)orb(left,max(spell,drink),t,healing)
    const warning=.398*spell
    main.material.emissiveIntensity=warning
    if(offhand)offhand.material.emissiveIntensity=warning
    for(const eye of eyes){
      const hot=(1-death)*(.751+.115*breath+.791*ready+2.49*warning)
      eye.material.color.setRGB(3.65*hot,.257*hot,.011*hot)
      eye.visible=death<.978
    }
    const clothTurn=turnRate-.45*body.rotation.y
    cloth(dt,t,gait,w,r,clothTurn,max(0,legs[0].z),max(0,legs[1].z),arms,
      max(0,-body.rotation.x),body.rotation.y*(1-death),collapse,strafe)
  }
  update(0,0,{})
  return {root,update,buckler,tip:main.socket,boots:legs.map(leg=>leg.boot),
    get contact(){return feet.pose.contact},
    get impact(){return feet.pose.impact}
  }
}
