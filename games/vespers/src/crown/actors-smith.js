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
      ellipse(b,brass,gold,.107*d,.489,-.219,.035,.035,.011)
      ellipse(b,iron,velvet,.107*d,.489,-.231,.018,.019,.009)
    }
    for(let i=0;i<=14;i++){
      const u=i/14
      ring(b,brass,white,(2*u-1)*.109,.492-.055*sin(u*PI),-.227,.009,.005,.0021,8)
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






