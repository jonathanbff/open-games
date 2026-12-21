import * as T from 'three'
import {breastplate, sleeve, leg, mantle, LEG, TAU} from './actors-rig.js'
import {blade, shield, face, regalia} from './actors-smith.js'

const {min,max,sin,cos,sqrt,abs,PI,exp,atan2}=Math
const down=new T.Vector3(0,-1,0)
const up=new T.Vector3(0,1,0)
const sat=x=>min(1,max(0,x))
const mix=(a,b,t)=>a+(b-a)*t
const ease=(x,a,b)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)}
const bell=(x,a,b,c,d)=>ease(x,a,b)*(1-ease(x,c,d))
const approach=(x,y,k,dt)=>mix(x,y,1-exp(-k*dt))

// Hand position relative to the lower breastplate, blade azimuth, elevation
// and edge roll, then chest turn, pitch, roll, drive and knee compression.
// The strike passes through key .5 with continuous velocity. The simulator's
// hit phase is remapped separately for the player and each opponent.
const cuts=[
  [
    [0,   .43,.193,-.29, .84,-.37,.25,-.14,-.08,.01,0,0],
    [.27, .73,.646, .15, 2.33,.495,.12,-.84,.051,-.109,.074,.051],
    [.38, .77,.687, .171,2.38,.461,.15,-.882,.02,-.133,.083,.043],
    [.5,  .142,.474,-.786,0,-.083,.35,.498,-.236,.109,-.166,.079],
    [.631,-.316,.269,-.491,-1.558,-.39,.68,.947,-.312,.16,-.17,.113],
    [.752,-.23,.215,-.482,-1.306,-.51,.76,.79,-.261,.119,-.14,.094],
    [1,   .43,.193,-.29, .84,-.37,.25,-.14,-.08,.01,0,0]
  ],[
    [0,   .43,.193,-.29, .84,-.37,.25,-.14,-.08,.01,0,0],
    [.27,-.231,.217,-.522,-1.58,-.452,-.46,.809,-.221,.153,.055,.097],
    [.38,-.255,.232,-.508,-1.743,-.416,-.41,.822,-.239,.144,.064,.129],
    [.5, .168,.39,-.766,0,.105,-.276,.311,-.225,.048,-.188,.055],
    [.65,.782,.646,-.066,1.92,.532,-.15,-.769,-.144,-.197,-.089,.031],
    [.75,.711,.582,.031,2.01,.541,-.14,-.658,-.082,-.139,-.052,.026],
    [1,  .43,.193,-.29, .84,-.37,.25,-.14,-.08,.01,0,0]
  ],[
    [0,   .43,.193,-.29, .84,-.37,.25,-.14,-.08,.01,0,0],
    [.21,.548,.808,-.23,.424,1.39,1.23,-.46,.106,-.03,.073,.035],
    [.34,.369,1.11,.013,.211,2.468,1.55,-.373,.184,-.11,.096,.014],
    [.399,.352,1.094,.016,.15,2.48,1.54,-.315,.145,-.102,.067,.012],
    [.5,.116,.497,-.804,-.044,-.177,1.56,.461,-.361,.089,-.195,.141],
    [.604,.039,.204,-.669,-.172,-.771,1.41,.679,-.634,.17,-.237,.23],
    [.756,.02,.221,-.682,-.29,-.696,1.258,.657,-.524,.157,-.216,.198],
    [1,.43,.193,-.29, .84,-.37,.25,-.14,-.08,.01,0,0]
  ]
]

// Monotone cubic interpolation limits wrist overshoot on the short reversal
// between winding a cut and accelerating its edge toward the target.
function slope(a,b,c,i) {
  const x=(b[i]-a[i])/(b[0]-a[0]),y=(c[i]-b[i])/(c[0]-b[0])
  return x*y<=0?0:2*x*y/(x+y)
}
function track(keys,u,out) {
  let i=1
  while(i<keys.length-1 && keys[i][0]<u)i++
  const a=keys[i-1],b=keys[i],span=b[0]-a[0]
  const t=sat((u-a[0])/span),w=t*t*(3-2*t)
  for(let j=1;j<a.length;j++){
    const m=i===1?0:slope(keys[i-2],a,b,j)
    const n=i===keys.length-1?0:slope(a,b,keys[i+1],j)
    out[j]=mix(a[j],b[j],w)+span*t*(1-t)*((1-t)*m-t*n)
  }
}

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

function aimArm(arm,body,side,hand,fallen) {
  // Grip requests are in actor coordinates, independent of chest twist.
  const inv=q2.copy(body.quaternion).invert()
  origin.copy(arm.upper.position)
  end.copy(hand).applyQuaternion(inv).sub(origin)
  bind.set(side*.71,-.842+1.06*fallen,.593).applyQuaternion(inv)
  solve(arm.upper,arm.arm,end,bind,.32,.353,side*.04)
  hand.copy(origin).add(first).add(last).applyQuaternion(body.quaternion).add(body.position)
  arm.lift=max(0,first.z/.32)
}

function pointBlade(weapon,pos,yaw,elevation,roll){
  const [x,y,z]=axes
  x.set(cos(yaw),0,sin(yaw))
  y.set(sin(yaw)*cos(elevation),sin(elevation),-cos(yaw)*cos(elevation))
  z.crossVectors(x,y)
  weapon.joint.position.copy(pos)
  weapon.joint.quaternion.setFromRotationMatrix(mat.makeBasis(x,y,z))
  weapon.joint.rotateY(roll)
}

function plant(leg,side,phase,stride,walk,run,strike,drive,brace,sx,cz,evade) {
  const p=phase/TAU-Math.floor(phase/TAU)
  const stance=min(.554,.694/stride)
  const t=sat((p-stance)/(1-stance)),arch=sin(t*PI)
  const travel=(p-stance*.5-t*t*(3-2*t))*stride*walk
  const pitch=(.113*cos(p*TAU)-.51*arch*(1-t)-.297*arch*run)*walk*cz
  const spread=.031+.031*brace+.098*evade+.051*strike
  leg.x=side*(.116+spread)+travel*sx
  leg.z=travel*cz+side*(1-walk)*(.082+.073*brace+.14*strike)
  leg.y=.1+walk*arch*(.113*arch+.167*run)+max(.096*pitch,-.19*pitch)
  if(side<0)leg.y+=.067*bell(drive,.21,.29,.323,.417)
  leg.pitch=pitch
  return leg.y+sqrt(max(.233,4*LEG*LEG-leg.z*leg.z-(leg.x-side*.116)**2))-.0024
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

// A short, world-anchored ribbon follows the cutting edge. Stored points
// live for a tenth of a second, independently of frame rate.
function edgeTrail(root,enemy,king) {
  const count=16, traces=[], indices=[]
  const p=new T.BufferAttribute(new Float32Array(count*9),3).setUsage(T.DynamicDrawUsage)
  const c=new T.BufferAttribute(new Float32Array(count*12),4).setUsage(T.DynamicDrawUsage)
  const a=new T.Vector3(),b=new T.Vector3(),inv=new T.Matrix4(),line=new T.Vector3()
  for(let i=0;i<count;i++){
    traces.push({a:new T.Vector3(),b:new T.Vector3(),age:0})
    if(i)for(let j=0;j<2;j++){
      const n=(i-1)*3+j
      indices.push(n,n+3,n+1,n+3,n+4,n+1)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',p);g.setAttribute('color',c);g.setIndex(indices)
  const m=new T.MeshBasicMaterial({
    transparent:true,depthWrite:false,vertexColors:true,side:T.DoubleSide,
    blending:T.AdditiveBlending,toneMapped:false
  })
  m.forceSinglePass=true
  const mesh=new T.Mesh(g,m)
  mesh.name='Blade edge'
  mesh.frustumCulled=false
  mesh.visible=false
  root.add(mesh)
  let previous=0,length=0
  return (weapon,t,phase,active)=>{
    if(!active || phase<previous){
      if(length)p.array.fill(0)
      length=0;mesh.visible=false
    }
    previous=phase
    if(!active)return
    weapon.joint.updateWorldMatrix(true,false)
    inv.copy(root.matrixWorld).invert()
    const trace=traces.pop()
    trace.a.set(0,weapon.length*.341,0).applyMatrix4(weapon.joint.matrixWorld)
    trace.b.set(0,weapon.length,0).applyMatrix4(weapon.joint.matrixWorld)
    trace.age=t
    traces.unshift(trace)
    length=min(length+1,count)
    const fraction=bell(phase,.373,.485,.608,.743)
    for(let i=0;i<length;i++) {
      const row=traces[i],f=1-(t-row.age)/(king?.189:.123)
      if(f<0){length=i;break}
      a.copy(row.a).applyMatrix4(inv)
      b.copy(row.b).applyMatrix4(inv)
      for(let j=0;j<3;j++) {
        line.lerpVectors(a,b,j===0?0:j===1?.909:1)
        const alpha=f*f*fraction*(j===0?0:j===1?.182:.693)
        p.setXYZ(i*3+j,line.x,line.y,line.z)
        c.setXYZW(i*3+j,enemy?3.2:1.71,enemy?.458:1.17,enemy?.122:.563,alpha)
      }
    }
    g.setDrawRange(0,max(0,length-1)*12)
    p.needsUpdate=true;c.needsUpdate=true;mesh.visible=length>1
  }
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
  const strike=new Float32Array(12),left=new T.Vector3(),right=new T.Vector3()
  const pose=new Float64Array(20),blend=transitionPose()
  let owner
  const startPhase=hero?0:king?1.2:agile?2.5:.46
  const feet=footwork(root,frame.scale,legs,hero)
  let lateralShift=0,pelvis=0,extension=.976
  let walk=0,run=0,gait=startPhase,turn=0,lastDistance=0,guard=0,ready=0
  let lastAction='idle',lastTime=-1,fallen=false

  function update(dt,t,state={}) {
    const {distance=0,turnRate=0,action='idle',alert=false}=state
    const changed=owner!==(state.actor||state)||t<lastTime||distance<lastDistance-.01
    owner=state.actor||state
    const p=sat(state.phase||0),combo=(state.combo||0)%3
    const dead=action==='dead'
    if(dead && p===1 && fallen&&!changed)return
    const reset=changed||(!dead&&lastAction==='dead')
    if(reset) {
      lastDistance=distance
      walk=run=guard=ready=turn=0
      gait=startPhase
    }
    fallen=dead&&p===1
    lastTime=t;lastAction=action
    dt=min(.061,max(0,dt))
    const attack=action==='attack', evading=action==='dodge', parry=action==='parry'
    const casting=action==='cast',healing=action==='heal'
    const contact=hero?.48:.64
    // A differentiable time warp keeps edge speed continuous through contact.
    const cutTime=attack?p+(.5-contact)*p*(1-p)/(contact*(1-contact)):0
    // The longer, heavier axe accelerates earlier. Spend more time in the
    // striking arc, with the blade still crossing its target at exactly .64.
    const a=king?cutTime+.33*sin(TAU*cutTime)/TAU:cutTime
    const motion=!attack?0:(combo===0?ease(a,0,.185):1)*(combo===2?1-ease(a,.828,1):1)
    const force=bell(a,.279,.515,.635,.962)
    const load=bell(a,.018,.232,.332,.505)
    const evade=evading?bell(p,0,.283,.564,1):0
    const recoil=action==='hit'?bell(p,0,.342,.413,1):0
    const stagger=action==='stun'?bell(p,0,.173,.641,1):0
    const death=dead?ease(p,0,.242):0
    const collapse=dead?ease(p,.134,.895):0
    const finality=dead?ease(p,.41,.955):0
    const spell=casting?bell(p,.009,king?.46:.281,king?.623:.417,1):0
    const release=casting?bell(p,king?.52:.237,king?.726:.51,king?.795:.568,1):0
    const drink=healing?bell(p,.011,.331,.593,1):0
    const deflect=parry?bell(p,0,.256,.404,1):0
    guard=approach(guard,action==='block'||parry?1:0,action==='block'?16:12,dt)
    ready=approach(ready,alert||attack||state.engaged?1:0,alert||attack||state.engaged?5.8:2.25,dt)
    const brace=max(guard,deflect)*(1-death)
    const free=1-max(motion,evade,death,spell,drink,recoil,stagger)
    const {tempo,sx,cz,swing,transfer,bob}=feet.step(dt,state,reset,brace,evade)
    walk=approach(walk,sat(tempo/1.24),10,dt)
    run=approach(run,ease(tempo,1.84,3.62),7,dt)
    turn=approach(turn,Math.tanh(turnRate*.33),7,dt)
    gait+=TAU*dt*min(tempo/(1.35+.94*run),1.76)
    lastDistance=distance
    const w=walk*free,r=run*w
    const breath=sin(t*(king?1.732:agile?2.831:2.174)+startPhase)*(1-death)
    const idle=free*(1-w)
    if(attack)track(cuts[combo],a,strike)
    const strafe=w*sx
    // Keep weight travelling through an interruption. The pelvis trails
    // the changing guard, then settles towards the supporting leg.
    const shift=-.031*transfer*(1-.53*r)+.008*idle-.032*evade*sx
    const thrust=(attack?strike[10]*motion:0)+.049*recoil-.034*brace-.021*evade*cz
    const compress=(attack?strike[11]*motion:0)+.047*brace+.032*recoil+.082*stagger
      +.135*evade+.072*release+.019*drink+(agile?.041:0)+.018*ready
    const height=.979+.0012*breath-w*(.039+.025*abs(sx)-.017*bob)-.021*r-compress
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

    // Project the driving shoulder forward, counter-rotate the gaze and
    // transfer weight into the cut. The fallen pose is time-independent.
    const yaw=mix(-.128+.067*cz*w*swing+.051*w+turn*.081-.082*brace-.093*deflect
          +.147*recoil+.113*stagger-.146*spell+.131*drink+.118*sx*evade, strike[7], motion)
    const pitch=mix(-.061-.028*w-.103*r+.005*breath-.175*evade-.069*brace+.196*recoil
          -.284*stagger+.145*spell-.277*release+.069*drink-(agile?.067:0),strike[8],motion)
    const roll=mix(.011-.018*transfer*w+turn*.061+.046*strafe+.126*evade*sx
          +.068*recoil-.118*stagger+.031*spell,strike[9],motion)
    body.rotation.set(mix(pitch+.244*death,1.625,collapse),
      mix(yaw,-.159,death),mix(roll,-.122,death),'YXZ')
    const shellHeight=hero?.204:agile?.267:.235
    body.position.set(mix(lean,0,death),hip-.049+.002*breath+(shellHeight-.176)*collapse,drive)
    head.rotation.set(mix(-pitch*.595-.024+.012*breath-.144*stagger-.098*evade
        +.13*drink+.19*recoil,king?.025:agile?.108:.274,death),mix(-yaw*.73+.024*idle*sin(t*.87)+.155*turn,.43,death),
        mix(-roll*.617+.007*sin(t*.83),-.161,death))

    // Sword hand. The blade is oriented separately so the edge leads the
    // cut while the pommel and quillons stay centred in the clenched hand.
    const counter=w*swing*cz
    const carry=1-.68*ready
    right.set(.36+.007*breath+.039*r+.02*ready,.113+.101*r+.127*ready+.006*breath+.031*counter*carry,
      -.176-.114*counter*carry-.164*ready+.051*r)
    let az=.57+.049*counter+.032*breath-.20*ready+.193*r
    let elevation=(king?-.228:agile?.244:-.61)+.044*counter*carry+(king?.49:agile?.32:.675)*ready-.098*r
    let edge=.409-.016*breath
    right.x=mix(right.x,strike[1],motion)
    right.y=mix(right.y,strike[2],motion)
    right.z=mix(right.z,strike[3],motion)
    az=mix(az,strike[4],motion)
    elevation=mix(elevation,strike[5],motion)
    edge=mix(edge,strike[6],motion)
    const adjustSword=(x,y,z,a,e,b,k)=>{
      if(k<=0)return
      right.set(mix(right.x,x,k),mix(right.y,y,k),mix(right.z,z,k))
      az=mix(az,a,k);elevation=mix(elevation,e,k);edge=mix(edge,b,k)
    }
    adjustSword(.372,.361,-.404,.337,.924,.353,brace)
    adjustSword(.468,.119,-.176,.949,-.531,.316,stagger)
    adjustSword(.51,.231,-.212,1.025,.038,.34,recoil)
    adjustSword(.396,.225,-.212,.831,.102,.521,evade)
    adjustSword(.529,.682,-.208,.614,1.275,.948,spell)
    adjustSword(.269,.323,-.659,.101,-.155,1.146,release)
    adjustSword(.432,.202,-.11,.997,-.458,.274,drink)
    adjustSword(.757,.21,.312,1.95,.242,.037,death)
    adjustSword(.781,(king?.097:.065)-shellHeight,.472,1.834,king?-.006:-.078,0,finality)

    // Shield or offhand, tucked while travelling, brought squarely over
    // the breastplate on a deflection. A hound carries a second curved fang.
    left.set(-.398-.027*r,.247+.051*r+.066*ready-.028*counter*carry,-.275+.099*counter*carry-.127*ready)
    const reachLeft=(x,y,z,k)=>{
      if(k<=0)return
      left.set(mix(left.x,x,k),mix(left.y,y,k),mix(left.z,z,k))
    }
    reachLeft(-.441,.248,-.272,motion)
    reachLeft(-.394,.34,-.379,load*(combo===1?.18:1))
    reachLeft(-.507,.289,-.187,force)
    reachLeft(-.162,.451,-.568,brace)
    reachLeft(-.23,.492,-.647,deflect)
    reachLeft(-.366,.388,-.477,evade)
    reachLeft(-.443,.136,-.138,stagger)
    reachLeft(-.47,.231,-.246,recoil)
    reachLeft(-.398,.732,-.368,spell)
    reachLeft(-.217,.345,-.592,release)
    reachLeft(-.054,.724,-.279,drink)
    reachLeft(-.649,.237,.443,death)
    reachLeft(-.708,(buckler?.233:.068)-shellHeight,.613,finality)

    // The hound reverses its stance for the return cut, driving the offhand
    // fang instead of swinging both weapons through the same plane.
    const reverse=agile&&attack&&combo===1
    if(reverse){
      body.rotation.y*=1-2*motion
      body.rotation.z*=1-2*motion
      head.rotation.y*=1-2*motion
      temp.copy(left)
      left.set(mix(left.x,-right.x,motion),mix(left.y,right.y,motion),mix(left.z,right.z,motion))
      right.set(mix(right.x,-temp.x,motion),mix(right.y,temp.y,motion),mix(right.z,temp.z,motion))
    }
    const mirror=reverse?motion:0
    pose[12]=mix(az,.721,mirror)
    pose[13]=mix(elevation,.243,mirror)
    pose[14]=edge
    pose[15]=mix(mix(-.79,-1.825,collapse),-az,mirror)
    pose[16]=mix(mix(.172+.216*ready-.212*force+.052*counter,-.067,collapse),elevation,mirror)
    pose[17]=mix(mix(-.41,-.023,collapse),-edge,mirror)
    pose[18]=mix(.999+.345*force+.061*counter-.231*ready,.089,brace)+.702*max(drink,spell,release)
    pose[19]=.122+.243*deflect
    blend(dt,state,p,changed,body,head,right,left,pose)
    drape(max(-.52,min(1.13,leftLeg-body.rotation.x)),max(-.52,min(1.13,rightLeg-body.rotation.x)),collapse)
    aimArm(arms[0],body,-1,left,finality)
    aimArm(arms[1],body,1,right,finality)
    const restClearance=mix(king?.262:.041,king?.085:.008,finality)
    const groundAngle=-Math.asin(sat((right.y-restClearance)/main.length))
    pointBlade(main,right,pose[12],max(groundAngle,pose[13]),pose[14])
    if(offhand)pointBlade(offhand,left,pose[15],pose[16],pose[17])
    if(buckler){
      buckler.rotation.set(mix(.053+.11*brace,-1.532,finality),pose[18],pose[19],'YXZ')
      temp.set(0,0,-.113).applyQuaternion(buckler.quaternion)
      buckler.position.copy(left).add(temp)
      buckler.position.y=max(buckler.position.y,mix(.321,.162,finality))
      if(finality>0)buckler.position.y=max(buckler.position.y,support(buckler,buckler.quaternion))
    }
    if(orb)orb(left,max(spell,drink,release),t,healing)
    const warning=(hero?.038:.482)*load+.059*force+.167*deflect+.398*spell
    main.material.emissiveIntensity=warning*(reverse?.38:1)
    if(offhand)offhand.material.emissiveIntensity=(reverse?1:.38)*warning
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
  return {root,update,tip:main.socket,boots:legs.map(leg=>leg.boot),
    get contact(){return feet.pose.contact},
    get impact(){return feet.pose.impact}
  }
}
