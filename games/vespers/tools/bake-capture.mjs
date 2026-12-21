// Re-bake with node tools/bake-capture.mjs. Source and credit in REFERENCES.md.
// All frame numbers are inclusive and one-based. Strike windows are symmetric
// about the measured pass through the target plane. The recordings contain
// body joints, not the blade. Calibrate its axis against the forearm at impact.
import {take, inspect, checksum} from './capture-read.mjs'
import {writeFileSync} from 'node:fs'
const takes={
  forehand:['02_08',176,276,-50],returning:['02_09',193,293,80],
  overhead:['02_07',88,216,-20],thrust:['144_22',1244,1396,-10],
  rest:['02_07',2138,2244,-20],
  ward:['76_04',91,201,-87],block:['144_07',108,190,-15],
  walk:['02_01',6,140,0],run:['02_03',46,138,0],
  slip:['83_01',272,450,180],retreat:['76_11',100,212,-87],
  flinch:['76_03',209,305,-87],duck:['77_09',566,920,-100],
  reach:['144_22',154,340,-10],drink:['13_09',115,487,0],fall:['90_18',68,174,0]
}
const {hypot,atan2,tanh,min,max,PI,sin,cos}=Math
const clip=(x,l,h)=>min(h,max(l,x))
const sha={},clips={}
let fields
// The bind pose has shoulders at +/-24.8 cm and an arm span of 2 x 67.3 cm
// beyond them. Align performances into that space before solving joint limits.
function measure(f,heading){
  const {v,e,root,grip,shield}=inspect(f,heading)
  const c=e('thorax'),h=e('head'),a=v('rhumerus'),b=v('lhumerus')
  const fore=v('rwrist').sub(a),other=v('lwrist').sub(b)
  const between=shield.clone().sub(grip)
  const elbow=a.sub(v('rclavicle')).normalize(),off=b.sub(v('lclavicle')).normalize()
  return {
    pitch:c.x,yaw:c.y,roll:c.z,hp:h.x,hy:h.y,hr:h.z,
    x:grip.x,y:grip.y,z:grip.z,lx:shield.x,ly:shield.y,lz:shield.z,
    yawArm:atan2(fore.x,-fore.z),tilt:atan2(fore.y,hypot(fore.x,fore.z)),
    axis:atan2(between.y,-between.z),leftAxis:atan2(-other.x,-other.z),
    ex:elbow.x,ey:elbow.y,ez:elbow.z,fx:off.x,fy:off.y,fz:off.z,
    height:root.y,ankle:f.rtibia.y
  }
}
function fit(name,d,m){
  const {x,y,z,lx,ly,lz,pitch,yaw,roll,height}=d
  // Calibrate an equipment offset per grip. The measured deviation from
  // that grip (including tremor, follow-through and recoil) stays continuous.
  let r,l,spine,weight,weapon,shield
  const dx=x-m.x,dy=y-m.y,dz=z-m.z
  const cut=name==='forehand'||name==='returning'
  if(cut){
    const back=name==='returning'
    // Match each take to a diagonal cut. Rotate both the measured hand
    // path and forearm variation together about the point of contact.
    const angle=back?.217:.755,C=cos(angle),S=sin(angle)
    const sx=C*dx-S*dy,sy=S*dx+C*dy
    const a=d.yawArm-m.yawArm,b=d.tilt-m.tilt
    const bearing=1.03*tanh(1.48*sx+.56*(C*a-S*b))
    const tilt=.028+.669*tanh(2.3*sy+.398*(S*a+C*b))
    const reach=clip(1-(dz*1.52)**2,0,1)
    r=[.183+.68*sx,.409+.77*sy,-.772+.48*dz]
    l=[-.435+.43*(lx+.3),.248+.41*(ly-.32),-.217+.49*(lz+.27)]
    spine=[-.162+.83*(pitch-m.pitch),.304+.65*(yaw-m.yaw),.025+.56*(roll-m.roll)]
    weight=[-.088*reach,.045*reach+(.979-height)*.55]
    weapon=[bearing,tilt,-.36]
    d={...d,ey:d.ey+.72*(sy-dy)}
    shield=1.34+.18*d.leftAxis
  }else if(name==='overhead'){
    // The line between both hands measures the rotation of the long grip.
    // The left arm is shortened and offset to clear the shield on this rig.
    const lift=1.26*tanh(2.34*dy)
    // Allow for the shorter arc of the armoured, one-handed follow-through.
    const low=dy<0?-dy:0
    r=[.173-.83*dx+.23*max(0,dy),.411+.91*dy+.44*low,-.774+.96*dz]
    l=[-.488+.42*lx,.24+.19*ly,-.182+.21*lz]
    spine=[-.205+.56*(pitch-m.pitch)+.36*low,.302+.73*(m.yaw-yaw)-.51*low,.035+.25*(roll-m.roll)]
    weight=[-.104*clip(1-2.5*dz,0,1),.077-.103*dy]
    const sweep=.61*(d.axis-m.axis)+.56*lift
    weapon=[-.85*dx+.39*dy,sweep<0?.732*tanh(sweep/.732):.89*sweep,-PI/2]
    shield=1.29+.12*d.leftAxis
  }else if(name==='thrust'){
    // This portion of the left-hand reach extends straight out and back.
    // Mirror onto the sword arm, preserving the measured shoulder turn,
    // reach and hand recovery. Fit the low guard and point to the weapon.
    const travel=clip((.027-lz)/.594,0,1)
    const retract=1-travel
    r=[.157+.156*retract-.62*(lx-m.lx),.365+.362*(ly-m.ly),-.841+.882*(lz-m.lz)]
    l=[-.331-.44*x,.369+.59*y,-.192+.96*z]
    spine=[-.068+.53*(pitch-m.pitch)-.154*travel,.056-.832*yaw,-.723*roll]
    weight=[-.143*travel,.02+.053*travel+.49*(m.height-height)]
    weapon=[-.096-.14*retract+.162*(d.leftAxis-m.leftAxis),.041+.179*retract,-.78-.56*roll]
    shield=1.04+.285*travel
    d={...d,ex:-d.fx,ey:d.fy,ez:d.fz,fx:-d.ex,fy:d.ey,fz:d.ez,
       hp:d.hp-m.hp,hy:m.hy-d.hy,hr:-d.hr}
  }else if(name==='block'){
    r=[.337+.38*x,.283+.49*y,-.392+.29*z]
    l=[-.158+.81*lx,.004+.737*ly,-.142+.952*lz]
    spine=[pitch-.101,yaw-.015,roll*.53]
    weight=[.115*(lz+.2),.056+.83*(.87-height)]
    weapon=[.384+.21*x,.642+.43*(ly-.35)+.15*d.tilt,-.56+.34*roll]
    shield=.092+.51*(lz+.43)+.21*(d.leftAxis-m.leftAxis)
  }else if(name==='rest'||name==='ward'){
    const alert=name==='ward'
    r=alert?[.353+.32*x,.153+.357*y,-.194+.39*z]:[.317+.82*x,-.026+.89*y,.032+.687*z]
    l=alert?[-.326+.46*lx,.146+.607*ly,-.215+.55*lz]:[-.413+.67*lx,.042+.69*ly,-.018+.665*lz]
    spine=alert?[-.044+.29*pitch,-.173+.25*yaw,.56*roll]:[pitch-.173,yaw-.156,roll+.105]
    weight=alert?[.06*(z+.3),.024+.42*(.893-height)]:[.3*dz,.993-height]
    weapon=alert?[.375+.37*x,.003+.4*y,-.35+.38*roll]:[.558+.61*x,-.615+1.54*dy,-.25+.55*roll]
    shield=alert?.74+.51*(lz+.25):.971+.59*(lz+.4)
  }else if(name==='walk'||name==='run'){
    // Additive gait in the axes of the held equipment, centred below.
    r=[.43*x,.37*y,.39*z];l=[.32*lx,.29*ly,.32*lz]
    spine=[.66*pitch,.76*yaw,.76*roll];weight=[0,-.69*height]
    weapon=[.52*x,.34*y,.5*roll];shield=.36*lz
  }else if(name==='slip'||name==='retreat'){
    r=[.296+.426*x,.274+.55*y,-.284+.38*z]
    l=[-.221+.54*lx,.371+.48*ly,-.232+.62*lz]
    spine=[-.112+.51*pitch,-.067+.51*yaw,.55*roll]
    weight=[.16*z,.036+.67*((name==='slip'?1.014:.91)-height)]
    weapon=[.524+.7*x,.1+.77*y,-.46+.2*roll]
    shield=.625+.3*d.leftAxis
  }else if(name==='flinch'||name==='duck'){
    const duck=name==='duck'
    r=duck?[.411+.374*x,.118+.47*y,-.102+.38*z]:[.309+.477*x,.102+.356*y,-.149+.53*z]
    l=duck?[-.288+.43*lx,.157+.49*ly,-.09+.47*lz]:[-.35+.48*lx,.052+.53*ly,-.108+.47*lz]
    spine=duck?[.36*pitch,.24*yaw,.25*roll]:[.243+.65*pitch,-.62*yaw,.55*roll]
    weight=duck?[.09*z,.033+.237*(.937-height)]:[.06+.13*z,.043+.39*(.883-height)]
    weapon=[.704+.64*x,duck?-.37+.55*y:-.36+.61*y,-.34+.22*roll]
    shield=.945+.32*lx
  }else if(name==='drink'||name==='reach'){
    const drink=name==='drink'
    r=drink?[.212-.64*lx,.357+.52*ly,-.134+.64*lz]:[.244+.65*x,.341+.52*y,-.291+.47*z]
    l=drink?[-.027-.69*x,.042+.92*y,-.175+.74*z]:[-.078+.821*lx,.232+.62*ly,-.233+.796*lz]
    spine=drink?[pitch+.032,.12-yaw,.76*roll]:[pitch-.237,.78*yaw-.14,.76*roll]
    weight=drink?[.053*z,.03+1.057-height]:[.09*lz,.036+.06*ly]
    weapon=drink?[.716-.83*lx,-.336+.5*ly,-.237+.34*roll]:[.264+.72*x,.484+.46*lz,-.713+.52*roll]
    shield=drink?1.244+.6*y:1.19+.24*ly
  }else if(name==='fall'){
    r=[.279+1.01*x,.282+.56*y,.299+.65*z]
    l=[-.289+1.05*lx,.262+.62*ly,.313+.68*lz]
    spine=[pitch,clip(yaw,-.16,.15),clip(roll,-.14,.13)]
    weight=[.042,.07]
    weapon=[1.49+1.06*x,.159+.56*y,.1]
    shield=.981
  }else throw Error(name)
  // Retain the head's measured aiming variation while the visor tracks
  // the opponent. Attenuate extreme neck angles from unarmoured takes.
  return {rx:r[0],ry:r[1],rz:r[2],lx:l[0],ly:l[1],lz:l[2],
    pitch:spine[0],yaw:spine[1],roll:spine[2],drive:weight[0],dip:weight[1],
    az:weapon[0],elev:weapon[1],edge:weapon[2],shield,
    gazeX:clip(d.hp,-.85,.85)*.29,
    // At a deep bow the visor points down. Its heading and roll become
    // indeterminate in YXZ, so use the chest as the horizontal reference.
    gazeY:name==='duck'||name==='fall'?0:clip(d.hy,-.8,.8)*.285,
    gazeZ:name==='duck'||name==='fall'?0:clip(d.hr,-.6,.6)*.27,
    ex:d.ex,ey:d.ey,ez:d.ez,fx:d.fx,fy:d.fy,fz:d.fz,
    drop:name==='fall'?clip((1.185-height)/.929,0,1):0}
}
// Find the sweep tangent in the blade's local XZ plane near the striking
// third. Turn the edge into that tangent, keeping the wrist quiet when
// the measured movement is too small to establish a reliable direction.
function edgeAlignment(name,rows){
  const line=rows.map(r=>[r.rx+.72*sin(r.az)*cos(r.elev),
    r.ry+.72*sin(r.elev)-r.dip,r.rz-.72*cos(r.az)*cos(r.elev)+r.drive])
  const sign=name==='returning'?1:-1
  rows.forEach((r,i)=>{
    const a=line[max(0,i-2)],b=line[min(line.length-1,i+2)]
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
    const across=dx*cos(r.az)+dz*sin(r.az)
    const rise=dy*cos(r.elev)+(dz*cos(r.az)-dx*sin(r.az))*sin(r.elev)
    const edge=name==='overhead'? -PI/2+clip(atan2(-across,max(.08,-rise)),-.36,.36):
      clip(-atan2(sign*rise,max(.03,sign*across)),-.86,.08)
    r.edge+=(edge-r.edge)*min(1,hypot(across,rise)/.28)
  })
}
const profiles={}
for(const [name,[id,first,last,heading]] of Object.entries(takes)){
  const frames=take(id)
  for(const file of [id+'.amc',id.split('_')[0]+'.asf'])sha[file]??=checksum(file)
  const samples=[]
  for(let i=first;i<=last;i+=2){
    const sum={}
    // Symmetric, zero-lag triangular filter, 9 taps on the 120 Hz input.
    for(let j=-4;j<=4;j++){
      const f=frames[i-1+j]
      if(f.frame!==i+j)throw Error('Gap at '+i)
      const measured=measure(f,heading*PI/180)
      for(const [k,v] of Object.entries(measured))sum[k]=(sum[k]||0)+v*(5-Math.abs(j))/25
    }
    samples.push(sum)
  }
  const rows=samples.map(d=>fit(name,d,samples[Math.floor(samples.length/2)]))
  if(['forehand','returning','overhead'].includes(name))edgeAlignment(name,rows)
  fields??=Object.keys(rows[0])
  if(name==='walk'||name==='run'){
    for(const k of fields){
      const drift=rows.at(-1)[k]-rows[0][k]
      rows.forEach((r,i)=>r[k]-=drift*i/(rows.length-1))
      const avg=rows.reduce((a,r)=>a+r[k],0)/rows.length
      rows.forEach(r=>r[k]-=avg)
    }
    // Heel excursion as a function of flight, with both landings pinned.
    const from=name==='walk'?3:0,to=name==='walk'?26:20
    const h=samples.slice(from,to+1).map(d=>d.ankle)
    const lift=h.map((v,i)=>max(0,v-h[0]-(h.at(-1)-h[0])*i/(h.length-1)))
    profiles[name]=lift.map(d=>Math.round(1000*d/max(...lift)))
  }
  const data=Buffer.alloc(rows.length*fields.length*2)
  rows.forEach((r,i)=>fields.forEach((k,j)=>{
    if(!Number.isFinite(r[k]))throw Error(name+' '+k+' '+i)
    data.writeInt16LE(Math.round(r[k]*10000),2*(i*fields.length+j))
  }))
  clips[name]={id,first,last,heading,data:data.toString('base64')}
}
writeFileSync('src/crown/capture-data.js',
  '// CMU Graphics Lab • NSF EIA-0196217 • generated by tools/bake-capture.mjs\n'+
  Object.entries({fields,profiles,clips,sha}).map(([k,v])=>'export const '+k+'='+JSON.stringify(v)+'\n').join(''))
console.log(Object.keys(clips).length,'retargeted takes at 60 Hz',profiles)
