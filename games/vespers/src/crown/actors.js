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
  const trail=edgeTrail(root,!hero,king)
  const orb=hero||king?votive(frame):null
  const strike=new Float32Array(12),left=new T.Vector3(),right=new T.Vector3()
  const startPhase=hero?0:king?1.2:agile?2.5:.46
  let walk=0,run=0,gait=startPhase,turn=0,lastDistance=0,guard=0,ready=0
  let lastAction='idle',lastTime=-1,fallen=false

  function update(dt,t,state={}) {
    const {speed=0,distance=0,moveAngle=0,turnRate=0,action='idle',alert=false}=state
    const p=sat(state.phase||0),combo=(state.combo||0)%3
    const dead=action==='dead'
    if(dead && p===1 && fallen)return
    if(t<lastTime||distance<lastDistance-.01||(!dead&&lastAction==='dead')) {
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
    const a=attack ? (p<contact?.5*p/contact:.5+.5*(p-contact)/(1-contact)):0
    const motion=bell(a,0,.231,.762,1)
    const force=bell(a,.33,.49,.676,.966)
    const load=bell(a,.018,.245,.4,.501)
    const evade=evading?bell(p,0,.236,.691,1):0
    const recoil=action==='hit'?bell(p,0,.195,.254,1):0
    const stagger=action==='stun'?bell(p,0,.147,.737,1):0
    const death=dead?ease(p,0,.242):0
    const collapse=dead?ease(p,.134,.895):0
    const finality=dead?ease(p,.41,.955):0
    const spell=casting?bell(p,.009,king?.46:.281,king?.623:.417,1):0
    const release=casting?bell(p,king?.565:.324,king?.726:.466,king?.812:.59,1):0
    const drink=healing?bell(p,.011,.331,.593,1):0
    const deflect=parry?bell(p,0,.164,.344,1):0
    guard=approach(guard,action==='block'||parry?1:0,action==='block'?23:17,dt)
    ready=approach(ready,alert||attack?1:0,7,dt)
    const brace=max(guard,deflect)*(1-death)
    const free=1-max(motion,evade,death,spell,drink,recoil,stagger)
    const tempo=abs(speed)/scale
    walk=approach(walk,sat(tempo/1.17),14,dt)
    run=approach(run,ease(tempo,1.33,3.25),8.1,dt)
    turn=approach(turn,Math.tanh(turnRate*.4),8.5,dt)
    const stride=1.32+.524*run+.843*ease(tempo,2.47,5.77)
    const distanceStep=(distance-lastDistance)/scale
    if(abs(distanceStep)<1.3)gait+=TAU*distanceStep/stride
    lastDistance=distance
    const w=walk*free,r=run*w
    const sx=sin(moveAngle),cz=cos(moveAngle)
    const swing=cos(gait-.18),transfer=sin(gait-.12)
    const breath=sin(t*(king?1.732:agile?2.831:2.174)+startPhase)*(1-death)
    const idle=free*(1-w)
    if(attack)track(cuts[combo],a,strike)
    const strafe=w*sx
    const lean=(-.028*transfer*w+.009*idle)*cos(moveAngle)-.058*evade*sx
    const drive=(attack?strike[10]*motion:0)+.067*recoil-.05*brace+.043*collapse-.036*evade*cz
    const compress=(attack?strike[11]*motion:0)+.086*brace+.041*recoil+.118*stagger
      +.306*evade+.091*release+.034*drink+(agile?.058:0)+.029*ready
    const maxL=plant(legs[0],-1,gait,stride,w,r,motion,a,brace,sx,cz,evade)
    const maxR=plant(legs[1],1,gait+PI,stride,w,r,motion,a,brace,sx,cz,evade)
    const height=1-.005+.0012*breath-w*(.037+.029*cos(gait*2-.26))+.015*r
    const hip=mix(min(maxL,maxR,height-compress),.225,collapse)
    const leftLeg=placeLeg(legs[0],-1,lean,hip,drive,sx,w,collapse)
    const rightLeg=placeLeg(legs[1],1,lean,hip,drive,sx,w,collapse)

    // Project the driving shoulder forward, counter-rotate the gaze and
    // transfer weight into the cut. The fallen pose is time-independent.
    const yaw=mix(-.165+.131*cz*w*swing+.092*w+turn*.087-.136*brace-.18*deflect
          +.337*recoil+.131*stagger-.27*spell+.194*drink+.226*sx*evade, strike[7], motion)
    const pitch=mix(-.089-.046*w-.116*r+.008*breath-.469*evade-.092*brace+.313*recoil
          -.458*stagger+.265*spell-.486*release+.116*drink-(agile?.092:0),strike[8],motion)
    const roll=mix(.019-.031*transfer*w+turn*.083+.101*strafe+.31*evade*sx
          +.109*recoil-.209*stagger+.033*spell,strike[9],motion)
    body.rotation.set(mix(pitch+.244*death,1.625,collapse),
      mix(yaw,-.159,death),mix(roll,-.122,death),'YXZ')
    const shellHeight=hero?.204:agile?.267:.235
    body.position.set(mix(lean,0,death),hip-.049+.002*breath+(shellHeight-.176)*collapse,drive)
    drape(max(-.52,min(1.13,leftLeg-body.rotation.x)),max(-.52,min(1.13,rightLeg-body.rotation.x)),collapse)
    head.rotation.set(mix(-pitch*.595-.024+.031*breath-.256*stagger-.243*evade
        +.13*drink+.19*recoil,king?.025:agile?.108:.274,death),mix(-yaw*.73+.038*idle*sin(t*.87)+.096*turn,.43,death),
        mix(-roll*.617+.016*sin(t*.83),-.161,death))

    // Sword hand. The blade is oriented separately so the edge leads the
    // cut while the pommel and quillons stay centred in the clenched hand.
    const counter=w*swing*cz
    right.set(.438+.033*breath+.067*r,.201+.127*r+.039*ready+.017*breath+.054*counter,
      -.221-.246*counter-.112*ready+.099*r)
    let az=.996+.166*counter+.196*breath-.407*ready+.438*r
    let elevation=(king?-.247:agile?.51:-.474)+.075*counter+.579*ready-.188*r
    let edge=.542-.063*breath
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
    adjustSword(.378,.414,-.369,.348,1.201,.389,brace)
    adjustSword(.646,.158,-.086,1.58,-.394,.263,stagger)
    adjustSword(.663,.302,.18,1.985,.194,.32,recoil)
    adjustSword(.532,.217,.016,1.75,.129,.571,evade)
    adjustSword(.681,.799,-.067,.774,1.647,1.117,spell)
    adjustSword(.194,.262,-.761,.056,-.317,1.344,release)
    adjustSword(.637,.33,.067,2.161,-.413,.114,drink)
    adjustSword(.757,.21,.312,1.95,.242,.037,death)
    adjustSword(.781,(king?.097:.065)-shellHeight,.472,1.834,king?-.006:-.078,0,finality)

    // Shield or offhand, tucked while travelling, brought squarely over
    // the breastplate on a deflection. A hound carries a second curved fang.
    left.set(-.457-.062*r,.265+.091*r+.048*ready-.054*counter,-.298+.242*counter-.104*ready)
    const reachLeft=(x,y,z,k)=>{
      if(k<=0)return
      left.set(mix(left.x,x,k),mix(left.y,y,k),mix(left.z,z,k))
    }
    reachLeft(-.611,.172,-.126,motion)
    reachLeft(-.498,.346,-.308,load*(combo===1?.08:1))
    reachLeft(-.728,.316,.091,force)
    reachLeft(-.094,.493,-.608,brace)
    reachLeft(-.226,.523,-.709,deflect)
    reachLeft(-.366,.388,-.477,evade)
    reachLeft(-.564,.121,.071,stagger)
    reachLeft(-.605,.198,-.154,recoil)
    reachLeft(-.433,.894,-.384,spell)
    reachLeft(-.189,.274,-.681,release)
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
    aimArm(arms[0],body,-1,left,finality)
    aimArm(arms[1],body,1,right,finality)
    const restClearance=mix(king?.262:.041,king?.085:.008,finality)
    const groundAngle=-Math.asin(sat((right.y-restClearance)/main.length))
    if(cos(elevation)>0)elevation=max(groundAngle,elevation)
    const mirror=reverse?motion:0
    pointBlade(main,right,mix(az,.966,mirror),mix(elevation,.243,mirror),edge)
    if(offhand)pointBlade(offhand,left,mix(mix(-1.009,-1.825,collapse),-az,mirror),
      mix(mix(.186+.327*ready-.349*force+.128*counter,-.067,collapse),elevation,mirror),
      mix(mix(-.41,-.023,collapse),-edge,mirror))
    if(buckler){
      const turn=mix(-1.054-.472*force-.164*counter,.01,brace)
      buckler.rotation.set(mix(.053+.11*brace,-1.532,finality),-turn,.122+.493*deflect,'YXZ')
      temp.set(0,0,-.113).applyQuaternion(buckler.quaternion)
      buckler.position.copy(left).add(temp)
      buckler.position.y=max(buckler.position.y,mix(.321,.162,finality))
      if(finality>0)buckler.position.y=max(buckler.position.y,support(buckler,buckler.quaternion))
      if(drink||spell||release)buckler.rotation.y+=.807*(max(drink,spell,release))
    }
    if(orb)orb(left,max(spell,drink,release),t,healing)
    const warning=(hero?.085:.782)*load+.181*force+.308*deflect+.51*spell
    main.material.emissiveIntensity=warning*(reverse?.38:1)
    if(offhand)offhand.material.emissiveIntensity=(reverse?1:.38)*warning
    for(const eye of eyes){
      const hot=(1-death)*(.751+.115*breath+.791*ready+2.49*warning)
      eye.material.color.setRGB(3.65*hot,.257*hot,.011*hot)
      eye.visible=death<.978
    }
    const clothTurn=turnRate+(attack?-.756*yaw:0)
    cloth(dt,t,gait,w,r,clothTurn,max(0,legs[0].z),max(0,legs[1].z),arms,
      max(0,-pitch),yaw*motion,collapse,strafe)
    trail(reverse?offhand:main,t,a,attack&&a>.356&&a<.743)
  }
  update(0,0,{})
  return {root,update,tip:main.socket}
}
