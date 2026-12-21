import * as T from 'three'
import {grid,Model,PI,TAU,sin,cos,rng,v} from './model.js'

const signs=[-1,1],fabric='cloth',flesh='flesh',skin=0xc49374,trim='brocade'
const dyes=[0x704637,0x624d3c,0x4b4232,0x5d3833,0x384556,0x49312a,0x4d4836,0x635858,0x502e2e,0x3d4b52]
const wraps=[0xad8760,0x473934,0x7e3d2d,0x685750,0x42404b,0xb29574,0x544037,0x545762,0x5a4030]
const headY=.68,shoulder=.49
const smooth=T.MathUtils.smoothstep
const wave=(x,a,b,c,d)=>smooth(x,a,b)*(1-smooth(x,c,d))
const Y=v(0,1,0)
const high=v(),sidePole=v(),along=v(),joint=v()
const turn=new T.Quaternion()

// Bodies are authored in local metres, with one draw per joint. World-space
// architecture tiles would split each limb on the local zero planes.
class SingleTile extends Map {
  has(){return super.has('solid/person')}
  get(){return super.get('solid/person')}
  set(_,data){return super.set('solid/person',data)}
}
class Part extends Model {
  constructor(){
    super()
    this.parts=new SingleTile()
    this.distant=[]
  }
  surface(nx,ny,fn,k,c){
    this.put(grid(nx,ny,fn),k,c,0,0,0,null,null,nx,ny)
  }
  put(g,k,c,x,y,z,q,scale,nx=0,ny=0){
    const before=this.parts.get()
    const offset=before?before.positions.length/3:0,first=before?before.index.length:0
    super.put(g,k,c,x,y,z,q,scale)
    const index=this.parts.get().index
    if(g.type==='SphereGeometry'){
      nx=g.parameters.widthSegments
      ny=g.parameters.heightSegments
    }
    // Use fewer samples on distant curved surfaces. Preserve their
    // corners, UVs, illumination normals and all rigid ornament.
    if(!ny||nx<6){
      for(let i=first;i<index.length;i++)this.distant.push(index[i])
      return
    }
    const sx=nx>32?3:2,sy=ny>20?3:ny>9||g.type==='SphereGeometry'?2:1
    for(let j=0;j<ny;j+=sy)for(let i=0;i<nx;i+=sx){
      const a=offset+j*(nx+1)+i,b=a+Math.min(sx,nx-i)
      const row=Math.min(sy,ny-j)*(nx+1)
      this.distant.push(a,b,a+row,a+row,b,b+row)
    }
  }
  finish(visit){
    super.finish((g,name)=>{
      if(this.distant.length<g.index.count){
        g.userData.close=g.index
        g.userData.far=new T.BufferAttribute(g.index.array.constructor.from(this.distant),1)
      }
      visit(g,name)
    })
    this.distant.length=0
  }
}
const Gauss=(x,y,w,h)=>Math.exp(-x*x/(w*w)-y*y/(h*h))
function facePart(h,k,scarf,phase,veil,sharp,singer){
  const beard=k===1,man=beard||k===2
  const hair=beard?0x544a42:k===3?0x817466:k===2?0x30231d:0x281c19
  const width=(man?.081:.076)+.0025*cos(phase)
  const brow=k===1?.686:.659,mouth=k===3?.202:k===1?.252:.228
  // The portraits are photographs from the front. UV is proportional to
  // projected x, not the angle around the skull. This registers both pupils
  // 62–66 mm apart and keeps lips and nose in place around the cheekbones.
  const point=(a,t)=>{
    const x=width*sin(a)*(.67+.33*smooth(t,-.12,.43)-.065*smooth(t,.73,1.23))
    const y=(t-.51)*.174
    const ax=Math.abs(x)
    const socket=-.008*Gauss(ax-.032,t-brow,.021,.076)
    const ridge=.006*Gauss(ax-.033,t-(brow+.095),.029,.067)
    const cheek=.006*Gauss(ax-.043,t-.492,.018,.121)
    const nose=.017*Gauss(x,t-.571,.011,.157)+.019*Gauss(x,t-.444,.012,.078)
      +.01*Gauss(ax-.012,t-.414,.007,.035)
    const lips=.006*Gauss(x,t-mouth-.023,.02,.031)+.007*Gauss(x,t-mouth+.03,.017,.029)
    const chin=.011*Gauss(x,t-.091,.026,.071)
    const profile=.082-.023*(1-smooth(t,-.023,.18))-.006*smooth(t,.76,1)
    const z=.005+profile*Math.pow(Math.max(0,cos(a)),.8)+socket+ridge+cheek+nose+lips+chin
    return [x,y,z,k+Math.max(.005,Math.min(.995,.5+x/.156)),.005+.986*t]
  }
  h.surface(sharp?44:28,sharp?36:26,(u,t)=>point((u-.5)*PI,t),'face')
  // Close under the chin; even a low point of view cannot see the back of the face.
  h.surface(28,3,(u,t)=>{
    const [x,y,z]=point((u-.5)*PI,0)
    return [x*(1-.49*t),y+.014*t,z*(1-t)-.024*t]
  },beard?fabric:flesh,beard?hair:0x926a54)
  h.sphere(0,.012,-.031,width,veil?.085:.104,.092,fabric,hair,18)
  if(!veil)h.sphere(0,.086,-.008,width*.96,.044,.087,fabric,hair,16)
  if(man){
    // Continue the grey or dark beard texture down over the jaw.
    const length=beard?.085:.023
    h.surface(30,9,(u,t)=>{
      const a=(u-.5)*PI,[x,y,z,s]=point(a,.105)
      const y0=y-length*t-.006*sin(11*a+phase)*t
      return [x*(1-t*.52),y0,z+.003+.014*sin(t*PI)-.01*t+.002*sin(21*a),s,.109-.101*t]
    },'face',0xe8decf)
    h.sphere(0,-.063-length*.36,.011,.056,.038+length*.49,.054,fabric,hair,13)
    for(const s of signs){
      h.sphere(s*width,.003,-.007,.011,.027,.016,flesh,0xa77960,13,[.213,0,.052*s])
      h.sphere(s*(width+.009),.006,-.006,.003,.016,.009,flesh,0x875b48,10)
      h.sphere(s*(width+.01),0,.001,.003,.01,.007,flesh,0x976249,9)
    }
  }
  if(!veil){
    // The hairline overlaps the portrait crop. The temple locks conceal the
    // material join behind the ears while leaving the forehead and brows free.
    h.surface(44,12,(u,t)=>{
      const a=TAU*u,r=(1+.034*sin(a*17+phase)+.019*sin(39*a+t*5))*cos(t*PI/2)
      const start=.04+.046*cos(a)-.013*sin(a)**2+.004*cos(a*13+phase)
      return [width*1.11*r*sin(a),start+(.137-start)*sin(t*PI/2),.104*r*cos(a)-.019]
    },fabric,hair)
    for(const s of signs){
      h.sphere(.071*s,.046,.023,.018,.05,.038,fabric,hair,10,[0,0,.13*s])
      h.sphere(.056*s,.025,-.064,.038,.072,.057,fabric,hair,12)
      for(let i=0;i<5;i++){
        const a=.17+i*.286
        h.sphere(.071*s*sin(a),-.05+.007*cos(phase+i),-.027-.083*cos(a),.025,.05-.009*sin(i+phase),.026,fabric,hair,10,[-.19,0,-s*.13])
      }
    }
    if(sharp)for(let i=0;i<13;i++){
      const a=(i-6)*.172,r=.071
      h.sphere(r*sin(a),.091-.017*sin(a)**2+.004*cos(7*a),.075*cos(a)-.012,.015,.018,.021,fabric,hair,7,[.4,0,a])
    }
  }else{
    // A single cloth shell with a rolled front edge. Its side drapes continue
    // down to the shoulders. No second hood can cut across the eyes.
    const hood=(u,t)=>{
      const a=(u-.5)*4.98
      const fold=.003*cos(11*a+t*2+phase)
      const radius=(.106+fold+.05*smooth(Math.abs(a),1.69,2.5))*(1-.74*t*t*t)
      return [sin(a)*radius,.137*cos(a)+.007-.094*smooth(Math.abs(a),1.65,2.54)-.026*t,
        .119-.036*(1-cos(a))-.226*t+.003*sin(a*6)]
    }
    h.surface(46,14,hood,fabric,scarf)
    h.surface(46,4,(u,t)=>{
      const [x,y,z]=hood(u,.078*t)
      return [x*1.015,y+.001,z+.001,u,t]
    },trim,man?0x514a40:0xbfa782)
    h.sphere(0,.045,-.066,.094,.091,.094,fabric,scarf,18)
    for(const s of signs)h.sphere(.085*s,-.109,-.059,.061,.102,.074,fabric,scarf,12)
  }
  // The lip seam follows the singer's portrait, including his facial hair.
  if(singer)return point(0,mouth).slice(0,3)
}

function cloth(m,rings,color,phase,opening=0,kind=fabric,steps=38){
  m.surface(steps,rings.length-1,(u,t,i,j)=>{
    const [y,rx,rz,z,a,tilt=0]=rings[j]
    const theta=opening+u*(TAU-2*opening),f=theta+.091*sin(t*3+phase)+.055*t
    const fold=(.65*sin(f*9+phase)+.34*cos(f*15+phase)+.18*sin(f*6+2*t)+.09*cos(29*f))*a
    return [sin(theta)*(rx+fold),y+.007*cos(theta*3+phase)*a/.04+tilt*cos(theta),z+cos(theta)*(rz+fold),u,t]
  },kind,color)
}
function baseRobe(m,kneel,hip,color,phase,clergy){
  for(const s of signs)m.sphere(.106*s,.048,kneel?-.232:.049,.065,.044,.134,'wood',0xc8a079,9)
  const skirt=kneel?[
    [.011,.357,.395,-.012,.039],[.043,.352,.398,-.012,.043],
    [.112,.327,.378,.002,.036],[.185,.282,.305,.057,.025],
    [.231,.251,.251,.054,.021],[.318,.228,.196,.001,.019]
  ]:[
    [.012,.274,.217,.006,.04],[.047,.27,.214,.003,.044],[.15,.254,.202,-.004,.038],
    [.352,.24,.194,-.013,.033],[.56,.224,.158,.021,.029],[.785,.207,.164,.002,.021]
  ]
  cloth(m,[...skirt,[hip,.2,.15,0,.016],[hip+.095,.168,.129,0,.016]],color,phase,0,fabric,44)
  if(clergy)cloth(m,skirt.slice(0,2).map(([y,x,r,z,a])=>[y+.014,x+.006,r+.01,z,a]),0xffdd9d,phase,0,trim)
}

function swaddle(body){
  // A continuous linen swaddle, tucked into the mother's left shoulder. The
  // child's face rests against her chest. Neither cheek crosses the bonnet.
  const frame=body.frame
  body.frame=frame.clone().multiply(new T.Matrix4().makeRotationZ(-.64).setPosition(-.005,.392,.225))
  const outline=(u,t,offset=0)=>{
    const a=TAU*u
    const taper=.965-.06*cos(6*t)
    const billow=.114*taper*Math.pow(Math.max(.001,sin(t*PI)),.35)
    const fold=.004*sin(6*a+3*t)+.002*cos(13*a+4*t)
    const r=billow+fold+offset
    const pleat=.003*sin(23*t+2*cos(a))+.0015*sin(66*t+4*cos(a))
    return [(r+pleat)*sin(a),-.229+t*.431,(r*.87+pleat)*cos(a),u,t]
  }
  body.surface(36,35,(u,t)=>outline(u,t),fabric,0xd3c49e)
  for(const [start,skew] of [[.287,.071],[.538,-.093],[.767,.081]]){
    body.surface(36,5,(u,t)=>{
      const end=start+skew*sin(TAU*u)+.012*cos(TAU*u*2)
      const p=outline(u,end+.11*t,.005*sin(PI*t)-.001*t)
      return [p[0],p[1],p[2],u,p[4]]
    },fabric,0xbca680)
  }
  body.surface(36,3,(u,t)=>outline(u,.69+.083*sin(TAU*u)+.04*t,.004),trim,0xbda47c)
  body.frame=frame
  body.sphere(.099,.555,.18,.061,.067,.064,flesh,0xb07d62,15)
  body.sphere(.123,.569,.211,.077,.082,.076,fabric,0xdcc6a1,21,[0,0,-.36])
  body.sphere(.053,.543,.206,.012,.018,.01,flesh,0xbe886c,10)
  body.surface(38,14,(u,t)=>{
    const a=TAU*u,r=(.076+.003*cos(a*6+t))*cos(t*PI/2)
    return [.122+r*sin(a),.571+r*1.108*cos(a),.196+.097*sin(t*PI/2)-.005*sin(a)]
  },fabric,0xe9d7b3)
  body.surface(38,5,(u,t)=>{
    const a=TAU*u,r=.073+.008*sin(t*PI*.68)
    return [.122+r*sin(a),.571+r*1.108*cos(a),.166+.039*t-.005*sin(a)]
  },fabric,0xd6bd94)
  body.sphere(.087,.496,.219,.094,.041,.084,fabric,0xe7cda7,19,[0,0,-.41])
}

// Joint coordinates use the local y axis down each limb. There is a small
// overlap where gathered sleeves meet, so the elbow can bend without a gap.
function upperSleeve(m,robe){
  cloth(m,[
    [-.069,.016,.022,0,.003],[-.034,.076,.07,0,.006],[.039,.091,.08,0,.009],
    [.115,.078,.07,0,.01],[.219,.073,.066,0,.013],[.267,.085,.076,0,.013],
    [.313,.079,.062,0,.009],[.342,.049,.051,0,.004],[.352,.006,.006,0,0]
  ],robe,.31,0,fabric,24)
}
function lowerSleeve(m,robe,cuff){
  cloth(m,[
    [-.058,.021,.018,0,.003],[-.026,.071,.067,0,.005],[.023,.081,.072,0,.013],
    [.063,.077,.071,0,.009],[.091,.084,.079,0,.014],[.182,.061,.056,0,.012],
    [.211,.066,.062,0,.008],[.246,.054,.054,0,.004],[.251,.038,.038,0,.003]
  ],robe,.9,0,fabric,24)
  m.cyl(0,.225,0,.07,.039,cuff?trim:fabric,cuff||robe,.059,22,true)
  m.cyl(0,.251,0,.037,.042,flesh,skin,.03,10)
}
function hand(m,s,gesture,sharp){
  const cross=gesture==='cross',closed=gesture==='grip'
  m.sphere(0,.046,0,.04,.059,.023,flesh,skin,13)
  m.sphere(-s*.019,.036,.009,.021,.039,.021,flesh,0xba8167,10)
  const digit=(a,b,c,r)=>{
    m.rod(a,b,r,flesh,0xb98266,7,r*.88)
    m.rod(b,c,r*.87,flesh,0xb07a63,7,r*.77)
    m.sphere(...c,r*.74,r*.78,r*.76,flesh,0xc48770,7)
    if(sharp){
      m.sphere(...b,r*.91,r*.91,r*.9,flesh,0xac7561,7)
      if(!closed&&!cross)m.sphere(c[0],c[1]-.005,c[2]-.006,.004,.006,.0018,flesh,0xcc9c81,6)
    }
  }
  for(let i=0;i<4;i++){
    const x=s*(i-1.5)*.0178,base=.077-.003*Math.abs(i-1.4)
    if((cross&&i>1)||closed){
      digit([x,base,0],[x,.111,.027],[x,.072,.051],.0095)
    }else{
      const h=[.148,.156,.146,.129][i]
      digit([x,base,.001],[x,.114,.011],[cross?x*.656:x*1.18,h,cross?.044:.029-.004*i],.0093)
    }
  }
  digit([-s*.028,.026,.009],[-s*.039,.073,.032],[-s*(cross?.017:.039),cross?.138:.098,cross?.045:.052],.0125)
}
// Solve a shoulder-to-wrist chain analytically. The elbow pole is biased
// downwards and outwards, keeping the sleeve clear of the body during prayer.
function joints(s,wrist,arm,fore){
  const shoulderPoint=arm.position.set(.192*s,shoulder,.025)
  along.subVectors(wrist,shoulderPoint)
  const d=Math.max(.05,along.length())
  along.multiplyScalar(1/d)
  const l=.293,r=.265,mid=(d*d+l*l-r*r)/(2*d),lift=Math.sqrt(Math.max(0,l*l-mid*mid))
  sidePole.set(.315*s,-1,.186)
  sidePole.addScaledVector(along,-sidePole.dot(along)).normalize()
  joint.copy(shoulderPoint).addScaledVector(along,mid).addScaledVector(sidePole,lift)
  arm.quaternion.setFromUnitVectors(Y,high.subVectors(joint,shoulderPoint).normalize())
  fore.position.copy(joint)
  fore.quaternion.setFromUnitVectors(Y,high.subVectors(wrist,joint).normalize())
}
function fingers(part,wrist,target,twist){
  part.position.copy(wrist)
  part.quaternion.setFromUnitVectors(Y,high.subVectors(target,wrist).normalize())
  part.quaternion.multiply(turn.setFromAxisAngle(Y,twist))
}
function fixedArm(body,s,robe,cuff,wrist,target,twist,gesture,sharp){
  const arm=new T.Object3D(),fore=new T.Object3D(),palm=new T.Object3D()
  const w=v(...wrist)
  joints(s,w,arm,fore)
  fingers(palm,w,v(...target),twist)
  const frame=body.frame
  for(const [piece,build] of [[arm,()=>upperSleeve(body,robe)],[fore,()=>lowerSleeve(body,robe,cuff)],[palm,()=>hand(body,s,gesture,sharp)]]){
    piece.updateMatrix()
    body.frame=frame.clone().multiply(piece.matrix)
    build()
  }
  body.frame=frame
}
// Right hand at rest, raised to forehead, chest, right shoulder, left shoulder,
// then gradually lowered again. Small arcs lift the knuckles clear of the cloth.
const crossKeys=[
  [0, -.123,.166,.206, .005,.24,.161],
  [.72,-.029,.589,.248, 0,.732,.103],
  [1.11,-.029,.589,.248, 0,.732,.103],
  [1.82,-.124,.164,.214, 0,.243,.166],
  [2.09,-.124,.164,.214, 0,.243,.166],
  [2.65,-.209,.341,.204,-.164,.484,.118],
  [2.94,-.209,.341,.204,-.164,.484,.118],
  [3.65,.062,.345,.219,.172,.484,.119],
  [3.91,.062,.345,.219,.172,.484,.119],
  [4.77,-.123,.166,.206,.005,.24,.161]
]
function movingArm(parent,light,s,robe,cuff,cross,sharp){
  const parts=[new Part(),new Part(),new Part()]
  upperSleeve(parts[0],robe);lowerSleeve(parts[1],robe,cuff)
  hand(parts[2],s,cross?'cross':'open',sharp)
  const [arm,fore,palm]=parts.map(piece=>{
    const group=new T.Group();parent.add(group);light.add(piece,group)
    return group
  })
  const w=v(),aim=v()
  return function poseArm(progress){
    let twist=s*.92
    if(cross){
      let i=1
      while(i<crossKeys.length-1&&progress>crossKeys[i][0])i++
      const a=crossKeys[i-1],b=crossKeys[i],mix=smooth(progress,a[0],b[0])
      const p=j=>a[j]+(b[j]-a[j])*mix
      const outward=Math.sin(mix*PI)*.057
      w.set(p(1),p(2),p(3)+outward)
      aim.set(p(4),p(5),p(6)+outward)
      twist=-2.94
    }else{
      w.set(s*(.169+.085*progress),.253+.181*progress,.316+.024*progress)
      aim.set(s*(.144+.134*progress),.362+.224*progress,.422+.012*progress)
    }
    joints(s,w,arm,fore)
    fingers(palm,w,aim,twist)
  }
}

function book(body,cover){
  // A centre-sewn codex, gilt bosses on the cover, ruled parchment and rubrics.
  const frame=body.frame
  body.frame=frame.clone().multiply(new T.Matrix4().makeRotationX(-.58).setPosition(0,.352,.34))
  body.cyl(0,0,0,.022,.274,'wood',0xdabd89,.022,13)
  for(const y of [-.102,-.054,.054,.102])body.cyl(0,y,0,.024,.008,'brass',0xffe6ab,.024,10)
  for(const s of signs)body.at(0,0,0,s*.32,()=>{
    const x=.105*s
    body.box(x,0,0,.203,.289,.012,fabric,cover)
    body.box(x,0,-.013,.188,.263,.021,fabric,0xffdea2)
    for(const a of signs){
      body.box(x+.091*a,0,.008,.008,.279,.006,'brass')
      body.box(x,.136*a,.008,.195,.008,.006,'brass')
      for(const b of signs)body.sphere(x+.076*a,.115*b,.012,.011,.011,.008,'brass',undefined,7)
    }
    body.box(x,0,.009,.019,.157,.008,'brass',0xffe8ab)
    body.box(x,.019,.01,.111,.016,.008,'brass',0xffe8ab)
    for(const a of signs){
      body.box(x-a*.054,.019,.012,.013,.035,.008,'brass',0xffe5a1)
      body.box(x,a*.076,.012,.043,.013,.008,'brass',0xffe5a1)
    }
    body.sphere(x,.019,.015,.014,.014,.007,'brass',0xffdf95,8)
    for(let i=0;i<15;i++)body.box(x,.102-.014*i,-.024,.129+.013*sin(55*i+s),.0026,.001,fabric,i%7===0?0xb73822:0x745339)
  })
  body.frame=frame
}
function vestments(body,phase,priest){
  // The priest has a sleeveless phelonion with the front gathered up. A single
  // orarion is slung over the left shoulder of each attendant.
  if(priest){
    const hem=[-.239,.384,.281,-.048,.018,.339]
    cloth(body,[hem,[-.16,.379,.282,-.049,.024,.33],[.134,.36,.261,-.032,.026,.208],
      [.389,.304,.219,-.027,.019,.063],[.515,.28,.192,.009,.021],[.589,.181,.139,.012,.008],
      [.629,.098,.098,.012,.006]],0x942d2b,phase,0,fabric,60)
    cloth(body,[[-.236,.396,.291,-.047,.02,.339],[-.176,.392,.295,-.046,.02,.337]],0xffdfa4,phase,0,trim,58)
    cloth(body,[[.539,.233,.174,.012,.009],[.603,.105,.102,.013,.007]],0xffe2b1,phase,0,trim,54)
    for(const s of signs){
      const a=s>0?.098:.22
      body.surface(2,16,(u,t)=>[(u-.5)*.123,a+(.58-a)*t,s*(s>0?.246-.07*t:.332-.145*t),t,u],trim,0xffe9ca)
    }
    for(const [x,y,w,h] of [[0,.17,.034,.292],[0,.2,.194,.033]]){
      body.box(x,y,-.327,w,h,.015,'brass',0xffdea2,[-.27,0,0])
    }
  }else{
    // Wrap the shoulder band over the actual contour of the sticharion.
    body.surface(5,18,(u,t)=>{
      const a=t*PI,r=.138-.044*(u-.5)
      return [.131+(u-.5)*.084+.011*sin(a),.475+(.108-.04*(u-.5))*sin(a),.021+r*cos(a),t,u]
    },trim,0xffddaa)
    for(const s of signs)body.surface(5,32,(u,t)=>{
      const fall=smooth(t,0,.76)
      const x=.131+(u-.5)*.084+.01*sin(t*9)-.034*fall
      const d=.138+.041*fall+.011*sin(t*16)-.044*(u-.5)
      return [x,.475-t*1.17,.021*(1-smooth(t,0,.325))+s*d,t*2,u]
    },trim,0xffe1a6)
    cloth(body,[[.01,.226,.18,0,.006],[.046,.223,.179,0,.006]],0xa6875b,phase,0,trim)
  }
}
function thurible(){
  const censer=new Part()
  for(let i=0;i<3;i++){
    const a=i*TAU/3
    censer.rod([0,0,0],[.091*cos(a),-.456,.091*sin(a)],.0036,'brass',undefined,6)
    for(const j of [.45,.71,.9])censer.sphere(.091*cos(a)*j,-.456*j,.091*sin(a)*j,.008,.012,.008,'brass',undefined,6)
  }
  censer.skin(0,-.58,0,[[.017,0],[.033,.018],[.037,.043],[.079,.084],[.087,.116],
    [.091,.129],[.082,.132],[.076,.159],[.048,.181],[.018,.198],[0,.205]],'brass')
  censer.ring(0,-.452,0,.09,.008,'brass')
  for(let i=0;i<15;i++){
    const a=i*TAU/15
    censer.sphere(.078*cos(a),-.428,.078*sin(a),.008,.009,.008,'metal',undefined,6)
  }
  return censer
}


// The singer's jaw follows the open vowels, the upper lip remains fixed.
// A recessed mouth closes entirely between phrases.
function articulation(head,center){
  const g=head.children[0].geometry,positions=g.getAttribute('position')
  const low=[]
  const [,y,z]=center
  for(let i=0;i<positions.count;i++){
    const x=positions.getX(i),h=positions.getY(i),d=positions.getZ(i)
    if(h>y+.002||d<.016)continue
    const weight=(1-smooth(Math.abs(x),.014,.067))*smooth(d,.018,.07)*smooth(y-h,-.002,.009)
    if(weight>.002)low.push([i,h,weight])
  }
  const mouth=new T.Mesh(new T.SphereGeometry(1,14,10),new T.MeshBasicMaterial({color:0x221311}))
  mouth.position.set(0,y,z+.0002)
  head.add(mouth)
  let prev=-1
  return amount=>{
    if(Math.abs(amount-prev)<.008)return
    prev=amount
    for(const [i,h,f] of low)positions.setY(i,h-.013*f*amount)
    positions.needsUpdate=true
    mouth.visible=amount>.028
    mouth.position.y=y-.005*amount
    mouth.scale.set(.013+.003*amount,.0008+.006*amount,.002+.001*amount)
  }
}
function citizen(light,group,skirts,data){
  const {x,z,base,index,angle,scale,k,pose}=data
  const sharp=index<16||pose==='singer'||pose==='reader'||pose==='priest'||pose==='deacon'
  const rnd=rng(2124+index*47009)
  const kneel=pose==='kneel',mother=pose==='mother',monk=pose==='monk'
  const priest=pose==='priest',deacon=pose==='deacon',clergy=priest||deacon
  const singer=pose==='singer'||pose==='reader',booked=priest||pose==='reader'
  const cross=pose==='cross'||(kneel&&index%2===1)
  const orant=pose==='prayer'||(deacon&&x>0)
  const swinging=deacon&&x<0
  const man=k===1||k===2
  const robe=clergy?0xe3d0ad:monk?0x261d19:singer?0x4b3533:dyes[Math.floor(rnd()*dyes.length)]
  const scarf=monk?0x302521:mother?0xb99773:singer?0x503127:wraps[Math.floor(rnd()*wraps.length)]
  const cuff=clergy?0xffe2a1:(index%4===0&&!monk?0xcaa781:0)
  const veil=!man||monk
  const hip=kneel?.397:.93,phase=rnd()*TAU
  const body=new Part(),head=new Part(),waist=new T.Group(),neck=new T.Group()
  group.add(waist);waist.add(neck)
  waist.position.set(x,base+hip*scale,z);waist.scale.setScalar(scale)
  neck.position.set(0,headY,.055)
  neck.scale.setScalar(1.052)
  skirts.at(x,base,z,angle,()=>{
    skirts.frame.scale(v(scale,scale,scale))
    baseRobe(skirts,kneel,hip,robe,phase,clergy)
  })
  cloth(body,[[-.123,.211,.165,0,.022],[-.047,.21,.165,0,.021],[.007,.194,.152,0,.016],
    [.048,.187,.151,.002,.022],[.111,.179,.151,.004,.021],[.185,.185,.15,0,.019],
    [.229,.19,.155,0,.021],[.293,.204,.156,.011,.017],[.38,.219,.151,.02,.014],
    [.467,.223,.145,.02,.012],[.523,.217,.131,.021,.012],[.553,.175,.113,.025,.01],
    [.585,.101,.081,.03,.009],[.594,.066,.065,.027,.006]],robe,phase)
  body.skin(0,.54,.026,[[.092,0],[.069,.054],[.058,.074],[.055,.102],[.058,.127],[.069,.149]],flesh,0x996f5b,21)
  if(clergy&&!priest)cloth(body,[[.544,.155,.103,.023,.004],[.595,.081,.087,.022,.003],
    [.619,.074,.076,.021,.002],[.63,.073,.074,.021,.002]],0xffda91,phase,0,trim)
  cloth(body,[[.537,.149,.123,.02,.009],[.573,.119,.099,.022,.008],[.592,.077,.075,.014,.003]],robe,phase)
  if(!clergy)cloth(body,[[.042,.207,.174,0,.005],[.081,.202,.169,0,.005]],cuff||0x4d3223,phase,0,cuff?trim:fabric,30)
  if(clergy)vestments(body,phase,priest)
  else if(veil||index%3!==1||singer){
    const gap=orant||cross?1.19:.86
    const rings=[[-.147,.267,.215,-.048,.026,.051],[.016,.28,.223,-.051,.028,.043],
      [.19,.306,.229,-.053,.028,.051],[.324,.329,.229,-.04,.023,.034],
      [.47,.322,.196,-.014,.02,.01],[.528,.295,.173,.009,.011],
      [.579,.195,.135,.014,.01],[.602,.099,.099,.026,.009]]
    cloth(body,rings,scarf,phase+1.42,gap)
    if(!monk&&index%2===0)cloth(body,rings.slice(0,2).map(([y,rx,rz,z,a,tilt],i)=>[y-.095*i,rx+.006,rz+.007,z,a,tilt]),0xae8561,phase+1.42,gap,trim)
  }
  if(veil)cloth(body,[[.345,.207,.204,-.034,.018],[.427,.232,.195,-.015,.021],
    [.518,.212,.161,.001,.011],[.603,.149,.146,-.003,.011],[.677,.107,.111,-.012,.005]],scarf,phase,.77)
  const lip=facePart(head,k,scarf,phase,veil,sharp,singer||priest)
  if(mother)body.at(.014,-.056,.015,0,()=>swaddle(body))
  if(booked)book(body,priest?0x82311f:0x4d3028)
  if(monk){
    body.skin(0,.323,.414,[[.016,0],[.047,.007],[.049,.02],[.066,.036],[.081,.07],[.082,.077],[.066,.081],[.06,.074]],'brass')
    body.cyl(0,.395,.414,.058,.009,'fire')
  }
  const hands=[]
  let incense
  for(const s of signs){
    const arm=(w,target,twist=0,gesture='open')=>fixedArm(body,s,robe,cuff,w,target,twist,gesture,sharp)
    if(mother){
      if(s<0)arm([-.145,.159,.269],[-.003,.184,.31],2.83)
      else arm([.176,.276,.325],[.044,.352,.357],-2.93)
    }else if(monk){
      arm([s*.129,.287,.336],[s*.042,.387,.427],-s*1.52)
    }else if(booked){
      arm([s*.201,.212,.318],[s*.109,.311,.37],s*2.97)
    }else if(swinging&&s<0){
      arm([-.226,.257,.361],[-.198,.38,.44],-.14,'grip')
      // The three chains gather into a ring threaded through the fingers.
      const wrist=v(-.226,.257,.361)
      const palm=new T.Object3D()
      fingers(palm,wrist,v(-.198,.38,.44),-.14)
      const hold=v(0,.079,.025).applyQuaternion(palm.quaternion).add(wrist)
      body.ring(hold.x,hold.y-.017,hold.z,.035,.0055,'brass',undefined,20,true)
      body.sphere(hold.x,hold.y-.055,hold.z,.011,.014,.011,'brass',undefined,10)
      incense=new T.Group();incense.position.copy(hold);incense.position.y-=.055
      waist.add(incense);light.add(thurible(),incense)
      light.censer=incense
    }else if(orant||cross&&s<0){
      hands.push(movingArm(waist,light,s,robe,cuff,cross,sharp))
    }else if(cross){
      arm([.145,.118,.205],[.008,.124,.189],2.6)
    }else if(kneel&&index%4===0){
      arm([s*.144,.268,.262],[s*.075,.396,.28],-s*1.2)
    }else{
      // Fold forearms diagonally, fingers resting against the opposite breast.
      const offset=sin(index)*.032
      arm([s*.048,.213+s*.039+offset,.208],[s*-.067,.319+s*.039+offset,.18],s*2.59)
    }
  }
  light.add(body,waist);light.add(head,neck)
  const jaw=lip?articulation(neck,lip):null
  const detail=[]
  waist.traverse(o=>{if(o.geometry?.userData.far)detail.push(o.geometry)})
  let distant=false
  const period=12+rnd()*20
  return (time,report,phrase,north,south)=>{
    const eye=light.U?.eye?.value
    if(eye){
      const far=eye.distanceToSquared(waist.position)>(distant?14*14:16*16)
      if(far!==distant){
        for(const g of detail)g.setIndex(far?g.userData.far:g.userData.close)
        distant=far
      }
    }
    const breath=sin((1.31+.24*cos(index*4))*time+phase)
    const local=(time+index*3.82+phase)%period
    const delay=report-.21-.65*Math.abs(cos(index*23.))
    const response=report>=0&&!monk&&!clergy&&index%3!==1?wave(delay,0,1.15,4.7,8.9):0
    const pause=report>=0?wave(report,0,.38,7.49,9.6):0
    const turn=angle>PI?1:-1
    const joining=(singer?(x<0?north:south):priest?.67*north:0)*(1-pause)
    const commonBow=wave(phrase,72.8,75.2,76.1,78.7)+wave(phrase,151.9,154,154.5,156)
    const bow=monk||mother||booked||singer||swinging?0:(1-response)*Math.max(commonBow*.78,
      cross?wave(local,4.5,5.8,6.55,8.51):wave(local,1.62,3.42,4.25,6.27))
    const incline=monk?0:mother?.048+.023*sin(.81*time):singer?.043-.04*joining:
      priest?.023+.062*commonBow:.033+.088*kneel+bow*(kneel?.49:.283)
    waist.rotation.set(incline,angle+turn*response*(kneel?.52:.79),monk?0:.013*cos(.83*time+phase),'YXZ')
    waist.position.y=base+scale*(hip+(monk?0:.0037*breath))
    neck.rotation.x=(monk?.32:mother?.347:booked?.225:kneel?.23:.17)+.034*breath
      +.16*bow-.252*response-.14*joining
    neck.rotation.y=.049*sin(.68*time+phase)+turn*response*1.13+(mother?.45:0)
    neck.rotation.z=.037*cos(.49*time+phase)+(mother?-.086:0)
    neck.position.y=headY+(k===1?.047:.029)+.002*breath
    const reaching=wave(local,.54,2.36,6.5,9.49)
    for(const poseArm of hands)poseArm(cross?local:(.22+.69*reaching+.06*breath)*(1-.71*response))
    if(incense){
      const swing=wave(local,1,2.3,4.1,6.37)
      incense.rotation.x=-incline-.28-(.025+.24*swing)*sin(4.75*time)
      incense.rotation.z=-.043
    }
    if(jaw)jaw(joining*(.53+.21*sin(time*4.8+phase)+.19*cos(time*7.42+phase)))
  }
}

// Phrases follow the two dry recordings. Each side releases its vowel before
// the response from the opposite choir. The distant report interrupts both.
const northPhrases=[[0,8.4],[20.1,31.5],[42.5,52.4],[64.3,73.6],[76,85.8],[99.3,112.4],[122.73,131.7],[144.7,155]]
const southPhrases=[[8.8,19.1],[33,41.8],[53.7,63.5],[87,98.1],[114,122],[132.9,143.4]]
function voice(phase,lines){
  for(const [a,b] of lines)if(phase>=a&&phase<b)return wave(phase,a,a+.26,b-.38,b)
  return 0
}

export function gather(m){
  const people=[],rnd=rng(610),skirts=new Model()
  function add(x,z,pose,k,angle,scale=1,base=0){
    const index=people.length
    m.shade(x,base,z,.776,pose==='kneel'?.86:.59,1)
    m.shade(x+.19,base,z+.42,.66,1.05,.48)
    m.obstacle(x,z,.57,pose==='kneel'?.73:.58,base)
    if(pose==='monk'){
      const d=.414*scale
      m.flare(x+sin(angle)*d,1.38*scale,z+cos(angle)*d,.76)
      m.light(x+sin(angle)*d,1.439*scale,z+cos(angle)*d,1.19)
    }
    people.push({x,z,pose,k,angle,scale,index,base})
  }
  add(-3.56,27.93,'mother',0,2.17,.997)
  add(-4.31,28.12,'kneel',3,2.8,.973)
  add(4.58,25.46,'cross',2,3.47,1.062)
  add(3.59,25.96,'kneel',0,3.49,.99)
  add(5.98,26.73,'monk',1,2.63,1.018)
  add(-7.12,25.85,'monk',1,1.436)
  add(-8.22,25.61,'prayer',0,2.68,.947)
  add(-2.27,15.21,'kneel',2,2.93,1.05)
  add(9.86,15.54,'cross',0,3.94)
  add(-11.51,1.36,'kneel',1,2.95)
  add(10.38,1.21,'mother',0,.78)
  add(-24.05,8.01,'prayer',1,1.14)
  add(18.71,-1.25,'rest',2,4,.95)
  add(-28.42,38.6,'cross',3,2.59,.95)
  add(0,-22.94,'priest',1,0,1.015,.397)
  for(const s of signs){
    add(1.35*s,-21.5,'deacon',s>0?2:1,-s*1.99,s>0?1:.96)
    add(7.8*s,-15.2,'reader',s>0?1:2,-s*1.981,1.02)
    add(8.71*s,-15.74,'singer',s>0?2:1,-s*1.85,.969)
    add(8.54*s,-14.55,'singer',s>0?1:2,-s*2.046,.995)
  }
  for(const [x,z,n] of [[-6,16.7,4],[6,13,3],[-9,5,4],[8,-.3,5],[-4.45,-9,5],[4.95,-14.8,5],[-3,-16,3],[2.8,-18,3],[-12,-13,2],[21,18,3],[-20,-11,2]]){
    for(let i=0;i<n;i++){
      const a=i*2.4,r=.872*Math.sqrt(i)
      add(x+sin(a)*r,z+cos(a)*r,['kneel','rest','prayer','cross','kneel'][i%5],Math.floor(rnd()*4),PI+x*.037+rnd()*.65-.32,.88+rnd()*.187)
    }
  }
  // Fabric bundles tied with cord, set down by arriving families.
  for(const [x,z] of [[-4.69,28.57],[4.12,26.49],[7.61,14.22],[-6.44,17.96],[8.48,.18],[-3.18,-14.77]]){
    m.shade(x,0,z,.65,.49)
    m.obstacle(x,z,.43,.34)
    skirts.at(x,0,z,rnd()*4,()=>{
      skirts.sphere(0,.133,0,.31,.155,.19,fabric,0x78604c,14)
      skirts.sphere(0,.294,0,.089,.059,.068,fabric,0x645143,11)
      for(const s of signs)skirts.rod([s*.161,.024,.145],[s*.118,.286,0],.012,'wood',0xe4ca86)
    })
  }
  return function populate(scene,light){
    const group=new T.Group()
    group.name='Congregation'
    scene.add(group)
    const actors=people.map(p=>citizen(light,group,skirts,p))
    light.add(skirts,group)
    function animate(t,report=-1,phase=t%156){
      if(!group.visible)return
      const north=voice(phase,northPhrases),south=voice(phase,southPhrases)
      for(const perform of actors)perform(t,report,phase,north,south)
    }
    animate.visible=on=>{group.visible=Boolean(on)}
    return animate
  }
}


// The outdoor cast uses the same portrait registration and sleeve rig.
export { Part, facePart, cloth, fixedArm, swaddle }
