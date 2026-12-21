import * as T from 'three'
import {bone, greatHelm, TAU, iron, brass, hide, mail, white, dark, black, edge, shade} from './actors-rig.js'

const {sin,cos,abs,sqrt,PI,max,min}=Math
const gold=[1.64,1.47,1.16], velvet=[.412,.033,.026], soot=[.14,.15,.163], cold=[.315,.347,.385]
const cut=[2.91,2.97,3.08]

// Tubular sections in an arbitrary plane. A transported frame keeps the
// facets of a wire or a guard continuous through bends.
function wire(b,mat,tint,rows,count=7){
  const d=new T.Vector3(),x=new T.Vector3(),y=new T.Vector3()
  b.surface(mat,tint,count,rows.length-1,(j,u)=>{
    if(!u) {
      const a=rows[max(j-1,0)],c=rows[min(j+1,rows.length-1)]
      d.set(c[0]-a[0],c[1]-a[1],c[2]-a[2]).normalize()
      if(!j)x.set(abs(d.x)<.81?1:0,0,abs(d.x)<.81?0:1)
      y.crossVectors(d,x).normalize()
      x.crossVectors(y,d).normalize()
    }
    const p=rows[j],a=p[3]*cos(u*TAU),r=p[3]*sin(u*TAU)
    return [p[0]+a*x.x+r*y.x,p[1]+a*x.y+r*y.y,p[2]+a*x.z+r*y.z]
  })
}
function ellipse(b,mat,tint,x,y,z,rx,ry,rz,n=12,m=7) {
  b.surface(mat,tint,n,m,(j,u,v)=>{
    const f=PI*v
    return [x+rx*sin(f)*sin(TAU*u),y+ry*cos(f),z+rz*sin(f)*cos(TAU*u)]
  })
}
function ring(b,mat,tint,x,y,z,rx,ry,width,n=24) {
  wire(b,mat,tint,Array.from({length:n+1},(_,i)=>{
    const a=i*TAU/n
    return [x+rx*sin(a),y+ry*cos(a),z,width]
  }),6)
}
function flare(parent,name,color) {
  const mat=new T.MeshBasicMaterial({color,side:T.DoubleSide})
  mat.color.multiplyScalar(3)
  const mesh=new T.Mesh(new T.SphereGeometry(1,10,7),mat)
  mesh.name=name
  parent.add(mesh)
  return mesh
}

export function face(body,kind) {
  const king=kind==='king', light=kind==='hound', hero=kind==='hero'
  const base=hero?greatHelm(body,false):new T.Group()
  if(hero) {
    // The rolled cord of the mantle and a pair of aged, domed clasps.
    const b=bone(body,0,0,0,'Gorget clasps')
    for(const d of [-1,1]){
      ellipse(b,hide,dark,.107*d,.489,-.205,.044,.041,.016)
      ellipse(b,brass,gold,.107*d,.489,-.219,.035,.035,.011)
      ellipse(b,iron,velvet,.107*d,.489,-.231,.018,.019,.009)
      ring(b,brass,white,.107*d,.489,-.229,.024,.024,.0038,16)
      b.stud(.107*d,.489,-.239,.005,brass,gold)
    }
    for(let i=0;i<=14;i++){
      const u=i/14
      const x=(2*u-1)*.109,y=.492-.055*sin(u*PI),z=-.227-.009*sin(u*PI)
      // Alternate the planes of the links so they interlock.
      wire(b,brass,white,Array.from({length:9},(_,j)=>{
        const a=TAU*j/8,dx=.0106*sin(a)
        return [x+dx,y-.76*cos(u*PI)*dx+(i%2?.001:.005)*cos(a),
          z+(i%2?.005:.001)*cos(a),.0022]
      }),6)
    }
    b.finish()
    return {head:base,eyes:[]}
  }
  base.name=king?'Crown of embers':light?'Ash hood':'Black sallet'
  base.position.set(0,.604,-.029)
  body.add(base)
  const b=bone(base,0,0,0,'Blackened mask')
  b.loft(mail,dark,[[.248,.107,.123],[.039,.12,.14],[-.02,.115,.115],[-.065,.129,.128]],22)
  b.loft(iron,black,[[.295,.036,.063],[.204,.111,.133],[.15,.118,.146],[.086,.114,.131],[.039,.092,.119]],30)
  if(light) {
    // Hood with an actual shadowed opening, a scalloped lip and a deep tail.
    const rows=[
      [.307,.001,.001,.017,0],[.314,.084,.097,.004,.02],
      [.288,.139,.149,.009,.053],[.239,.151,.207,.006,.285],
      [.192,.149,.196,0,.715],[.119,.159,.188,.015,.778],
      [.027,.176,.19,.007,.552],[-.057,.207,.207,.005,.19],
      [-.123,.251,.22,.017,.015],[-.175,.286,.263,.007,0]
    ]
    b.surface(hide,[.325,.434,.526],36,rows.length-1,(j,u)=>{
      const [y,w,r,o,cut]=rows[j],a=(u-.5)*(TAU-2*cut)
      const ripple=.011*cos(11*a+1.47*j)
      return [(w+ripple)*sin(a),y+.009*sin(4*a+j),o+(r+ripple)*cos(a),.801+ripple*13]
    })
    for(const d of [-1,1]) {
      wire(b,hide,shade(.52),rows.slice(2).map(([h,w,r,z,a])=>[w*sin(a)*d,h,z-r*cos(a),.013]))
      wire(b,iron,cold,[[.113*d,.095,-.084,.026],[.061*d,.061,-.163,.025],[0,.047,-.174,.01]])
    }
    b.loft(hide,[.65,.52,.43],[[.153,.119,.149,0,-.013,.01],[.099,.107,.143,0,-.023],[.045,.09,.111,0,-.016],[.009,.088,.098]],18)
  } else {
    b.loft(iron,king?soot:cold,[
      [.339,.002,.003],[.315,.072,.089],[.275,.11,.132],[.221,.133,.149],
      [.195,.135,.152],[.19,.128,.149,0,0,0,.48]
    ],30)
    b.loft(iron,soot,[[.194,.136,.153],[.12,.133,.154],[.033,.15,.169,0,.014]],22,-2.326,2.326)
    b.band(brass,king?gold:shade(.68),.202,.14,.16,.019,0,0,0,32)
    b.studs(.204,.139,.159,16,.0041,0,0,0,brass,gold)
    b.loft(iron,cold,[
      [.158,.122,.155,0,-.008,0,.57],[.143,.124,.16,0,-.011],
      [.094,.12,.149,0,-.017],[.039,.099,.132,0,-.021],[.011,.067,.105,0,-.01]
    ],26)
    for(const d of [-1,1]){
      wire(b,brass,king?gold:white,[[d*.129,.206,-.066,.009],[d*.079,.201,-.137,.011],[0,.178,-.175,.01]])
      wire(b,iron,edge,[[d*.106,.175,-.089,.014],[d*.061,.164,-.15,.008],[0,.148,-.18,.009]])
      for(let i=1;i<5;i++){
        const a=d*i*.154
        wire(b,iron,black,[[.124*sin(a),.131,-.16*cos(a)-.014,.005],[.114*sin(a),.076,-.147*cos(a)-.02,.0035]],5)
      }
    }
    wire(b,brass,king?gold:shade(.69),[[0,.263,-.131,.011],[0,.192,-.158,.016],[0,.132,-.183,.013],[0,.045,-.157,.008]],6)
    if(!king) {
      // Long visor and raised median comb distinguish the rank-and-file.
      wire(b,iron,edge,[[0,.205,.157,.009],[0,.308,.092,.013],[0,.35,0,.016],[0,.308,-.089,.012],[0,.229,-.158,.011]])
      b.loft(iron,cold,[[.226,.129,.152,0,-.011],[.203,.147,.184,0,-.021],[.197,.14,.167,0,-.022]],23)
    } else {
      b.band(brass,gold,.241,.164,.177,.065,0,0,0,32)
      for(const y of [.211,.265])b.band(brass,gold,y,.171,.181,.012,0,0,0,32)
      for(let i=0;i<16;i++){
        const a=i*TAU/16,dx=sin(a),dz=cos(a)
        const top=i%4===0?.482:i%2?.348:.431
        const v=(r,y,k)=>[dx*r,y,dz*r,k]
        wire(b,brass,gold,[v(.168,.258,.034),v(.185,.305,.024),v(.21,top-.031,.011),v(.202,top,.0003)],6)
        b.stud(.168*dx,.239,.177*dz,i%2?.007:.016,iron,i%2?edge:velvet)
        if(!(i%2))b.stud(.168*dx,.283,.17*dz,.009,brass,gold)
      }
      for(const d of [-1,1]){
        wire(b,brass,gold,[[.122*d,.095,.014,.042],[.147*d,.155,.04,.035],[.177*d,.177,.073,.021],[.219*d,.197,.123,.002]])
      }
    }
  }
  b.finish()
  const eyes=[]
  for(const d of [-1,1]){
    const e=flare(base,'Coal under visor',0xff611d)
    e.position.set(.049*d,.174,-.146)
    e.scale.set(.033,.007,.009)
    e.rotation.set(0,-d*.31,.135*d)
    eyes.push(e)
  }
  return {head:base,eyes}
}

export function regalia(body,kind) {
  const king=kind==='king',light=kind==='hound'
  if(kind==='hero')return
  const b=bone(body,0,0,0,'Order of the Cinder')
  for(const d of [-1,1]) {
    // Lacquered diagonal harness. Each fastener follows the convex chest.
    const line=t=>[d*(.177-t*.301),.526-.405*t,-.119-.071*sin(t*PI),.018]
    b.surface(hide,shade(.71),4,14,(j,u,v)=>{
      const [x,y,z]=line(v)
      return [x+(u-.5)*.046,y,z-.006*sin(PI*u),u===0||u===1?.53:1]
    })
    for(let i=1;i<7;i++){
      const [x,y,z]=line(i/7)
      b.stud(x,y,z-.009,.00411,brass)
    }
    if(light)continue
    // Riveted ridges and swept pointed shoulders.
    for(let j=0;j<(king?4:2);j++){
      const x=(.265+j*.017)*d,h=.593-.049*j
      b.loft(iron,king?soot:dark,[
        [h+.054,.011,.01,x],[h+.037,.096,.104,x],[h,.153,.168,x],
        [h-.031,.173,.19,x,0,.03],[h-.051,.144,.161,x,0,.03,.53]
      ],18)
      b.band(brass,king?gold:shade(.621),h-.026,.174,.192,.015,x,0,.03)
      b.studs(h-.02,.174,.192,10,.006,x,0,.03,brass,gold)
    }
    if(!king) continue
    for(let j=0;j<5;j++){
      const z=(j-2)*.049,x=.31+.031*(j%2)
      wire(b,brass,gold,[[x*d,.547,z,.044],[(x+.057)*d,.626,z,.026],[(x+.114)*d,.747-.042*abs(j-2),z+.048,.001]],7)
    }
    for(let i=0;i<5;i++){
      const a=.16+i*.176
      wire(b,brass,shade(.85,gold),[
        [.038*d,.27+i*.019,-.18,.008],[d*.143,.36+i*.033,-.169,.007],
        [d*.21,.449+i*.017,-.114,.004]
      ])
      wire(b,brass,gold,[[.202*d,.043,-a*.15,.008],[d*.241,-.16,-a*.15,.008],[d*.201,-.227,-a*.135,.002]])
    }
  }
  if(!light){
    const h=king?.378:.372
    for(const r of [.102,.089,.064])ring(b,brass,king?gold:white,0,h,-.205,r,r,.007)
    ellipse(b,iron,velvet,0,h,-.213,.067,.086,.033)
    for(let i=0;i<14;i++){
      const a=i*TAU/14,dx=sin(a),dy=cos(a)
      wire(b,brass,gold,[[.093*dx,h+.093*dy,-.207,.009],[.141*dx,h+.141*dy,-.18,.001]],5)
    }
  }
  b.finish()
}

export function shield(parent,kind) {
  const guard=kind==='guard'
  const b=bone(parent,0,0,0,guard?'Cinder escutcheon':'Pilgrim buckler')
  const size=guard?.299:.276
  const outline=(a,r,z)=>{
    let x=sin(a),y=cos(a)
    if(guard){
      x*=1.027+.383*y
      y=y>0?min(.856,y*1.56)*1.32:y*1.577
    }
    return [size*x*r,size*y*r,z-.052*(1-r*r)]
  }
  for(const f of [-1,1]) {
    b.surface(f<0?iron:hide,f<0?(guard?[.191,.158,.119]:[.233,.055,.044]):shade(.561),48,6,
      (j,u,v)=>outline(u*TAU,v,.018*f))
  }
  for(const [r,t,bump] of [[1,iron,.018],[.922,brass,.009],[.84,brass,.0035]]){
    wire(b,t,t===brass?gold:edge,Array.from({length:49},(_,i)=>[
      ...outline(i*TAU/48,r,r===1?0:-.021),bump]),7)
  }
  for(let i=0;i<20;i++){
    const a=TAU*i/20
    b.stud(...outline(a,.882,-.019),.006,brass,gold)
    b.stud(...outline(a,.879,.016),.005,iron,white)
  }
  for(const f of [-1,1]){
    const z=f===-1?-.068:-.03
    ring(b,brass,gold,0,0,z,.111,.111,.008)
    for(let i=0;i<8;i++){
      const a=i*TAU/8
      const edge=i%2?.573:.782
      b.surface(brass,shade(i%2?.77:1.11,gold),2,3,(j,u,v)=>{
        const r=.267+(edge-.267)*v
        return outline(a+(u-.5)*(.313-.313*v),r,f*(.022+(u===.5?.009:0)))
      })
    }
  }
  ellipse(b,iron,edge,0,0,-.075,.093,.093,.069,18,10)
  ring(b,brass,gold,0,0,-.127,.064,.064,.006)
  ellipse(b,brass,gold,0,0,-.145,.026,.026,.013)
  for(const y of [-.087,.075]){
    if(guard){
      wire(b,hide,shade(.86),[[-.067,y,.004,.016],[0,y,.07,.016],[.067,y,.004,.016]])
      continue
    }
    // Riveted leather enarmes on the concave face, carrying the handgrip.
    const strap=[[-.123,-.015],[-.079,.003],[-.037,.053],[0,.063],[.037,.053],[.079,.003],[.123,-.015]]
    b.surface(hide,[1.19,.91,.7],4,6,(j,u)=>{
      const [x,z]=strap[j]
      return [x,y+.036*(u-.5),z+.004*sin(u*PI),u===0||u===1?.46:1]
    })
    for(const d of [-1,1]){
      ellipse(b,brass,white,d*.109,y,-.006,.012,.012,.004,8,4)
      b.stud(d*.109,y,-.002,.006,iron,edge)
    }
  }
  wire(b,hide,white,[[0,-.105,.047,.018],[0,.107,.047,.018]])
  return b.finish()
}

function scabbardGrip(b,king) {
  const start=king?-.411:-.173
  b.loft(hide,white,[[.129,.019,.022],[.067,.021,.023],[start,.018,.019]],12)
  for(let j=0;j<14;j++) {
    const y=start+(.087-start)*j/14
    b.band(j%3?hide:brass,j%3?dark:gold,y,.022,.023,j%3?.009:.004,0,0,0,10)
  }
  b.loft(brass,gold,[[start+.021,.022,.023],[start,.038,.035],[start-.028,.038,.035],[start-.058,.006,.006]],9)
  ellipse(b,iron,velvet,0,start-.012,-.033,.015,.018,.009,7,4)
}

function sword(b,kind) {
  const hero=kind==='hero',light=kind==='hound'
  const L=hero?1.032:light?.786:.959
  for(const d of [-1,1]) {
    wire(b,brass,gold,[[0,.11,0,.037],[.053*d,.108,0,.025],[.121*d,.101,0,.016],[.171*d,.136,0,.012],[.178*d,.172,0,.003]],8)
    wire(b,iron,edge,[[0,.117,0,.024],[.098*d,.104,0,.013],[.137*d,.088,0,.008],[.146*d,.069,0,.0015]],6)
    ellipse(b,brass,gold,.158*d,.125,0,.017,.017,.019,7,4)
  }
  ellipse(b,brass,gold,0,.112,0,.044,.049,.031)
  for(const d of [-1,1])ellipse(b,iron,hero?velvet:soot,0,.112,d*.026,.024,.031,.013,8,5)
  // Both bevels, the hollow fuller and the cutting edges share a taper.
  const levels=[.135,.161,.212,.271,.746,.887,1]
  const widths=[.037,.039,.032,.034,.024,.019,.0003]
  const shape=[[-1,.0004,2.97],[-.71,.0051,1.5],[-.38,.008,.87],[-.337,.006,.48],[0,.005,.52],[.337,.006,.48],[.38,.008,.87],[.71,.0051,1.5],[1,.0004,2.97]]
  for(const d of [-1,1]){
    b.surface(iron,hero?edge:white,8,6,(j,u,v)=>{
      const t=levels[j],w=widths[j]*(light?1.32:1)
      const [a,z,k]=shape[Math.round(8*u)]
      return [a*w+(light?.118*t**3:0),.14+(L-.14)*(t-.135)/.865,z*d*(1-.93*t**6),k]
    })
    for(let i=0;i<7;i++) {
      const y=.175+i*.041,x=light?.118*(y/L)**3:0
      wire(b,brass,gold,[[x-.007,y,.006*d,.0017],[x+.006,y+.011,.006*d,.0015],[x-.004,y+.02,.006*d,.0016]],4)
    }
  }
  return L
}

function executioner(b) {
  b.loft(iron,soot,[[1.22,.041,.041],[.86,.039,.039],[.23,.029,.029],[.102,.037,.037],[.09,.033,.033]],12)
  for(let j=0;j<16;j++)b.band(brass,j%3?white:gold,.112+j*.069,.043,.043,j%3?.01:.023,0,0,0,10)
  for(const d of [-1,1]){
    // Sweeping cheeks, recessed faces, a bright beveled edge and gold fillets.
    const profile=[[.067,.18,.03],[.121,.144,.031],[.271,.19,.023],[.332,.271,.015],[.385,.306,.0006]]
    for(const f of [-1,1]) {
      b.surface(iron,edge,18,profile.length-1,(j,u)=>{
        const t=2*u-1
        const [width,length,depth]=profile[j]
        return [d*(width-.114*t*t*(j/4)),1.016+length*t,f*(depth+.009*(1-t*t)*(1-j/4)),[.39,.26,.24,.92,2.8][j]]
      })
      wire(b,brass,gold,Array.from({length:15},(_,j)=>{
        const t=j/7-1
        return [d*(.288-.098*t*t),1.016+.215*t,f*.025,.008]
      }))
      for(let i=-2;i<=2;i++) {
        const y=1.016+.057*i
        wire(b,brass,gold,[[.076*d,y,.043*f,.009],[d*.177,y+i*.019,.034*f,.008],[.225*d,y+i*.028,.031*f,.002]])
      }
      ellipse(b,brass,gold,0,1.018,.047*f,.101,.124,.029)
      ellipse(b,iron,velvet,0,1.018,.071*f,.059,.076,.016)
    }
    wire(b,brass,gold,[[0,.744,0,.027],[.081*d,.81,0,.04],[.136*d,.769,0,.021],[.132*d,.705,0,.0004]])
  }
  b.loft(iron,cut,[[1.49,.001,.001],[1.288,.055,.042],[1.227,.039,.039]],6)
  return 1.46
}

export function blade(parent,kind) {
  const b=bone(parent,0,0,0,kind==='king'?'Sovereign axe':kind==='hound'?'Fang':'Longsword')
  scabbardGrip(b,kind==='king')
  const length=kind==='king'?executioner(b):sword(b,kind)
  const joint=b.finish()
  const mesh=joint.children[0]
  // Weapon-only emissive premonition, independent of the shared harness shader.
  mesh.material=mesh.material.clone()
  mesh.material.emissive.setHex(kind==='hero'?0xffc278:0xff3b08)
  mesh.material.emissiveIntensity=0
  const socket=new T.Object3D()
  socket.name='Blade tip'
  socket.position.set(kind==='hound'?.118:0,length,0)
  joint.add(socket)
  return {joint,length,socket,material:mesh.material}
}
