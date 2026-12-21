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

function placeLeg(leg,side,x,y,z,sx,walk,dying) {
  const {thigh,shin,boot}=leg
  thigh.position.set(x+side*.116,y,z)
  const direction=.342*sx*walk-.11*side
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
  bind.set(.297*side-.34*sx*walk,.287*dying,-1)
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

