// The Augustaion, south of the Great Church. Dimensions in metres.
// See notes/city.md for texts, proposed locations, and limits of the evidence.
import {PI, TAU, sin, cos, rng} from './model.js'
export function square(m,year){
  const late=year===1453,rand=rng(204+year),both=[-1,1]
  const at=m.at.bind(m),box=m.box.bind(m),rod=m.rod.bind(m),skin=m.skin.bind(m)
  const cyl=m.cyl.bind(m),orb=m.sphere.bind(m),sheet=m.surface.bind(m)
  const iv='stone',cut='ashlar',white=0xfffaed
  const clayTile=0xc17451,pewter=0x94a3ad,iron=0x263436,oak=0x914e32
  const gilt='brass',grey=0xc7c2af,bronze=0x54695c
  function block(x,z,w,d){
    m.obstacle(x,z,w,d)
    m.shade(x,0,z,w*.71+.24,d*.71+.24,.65)
  }
  function round(n,f){for(let i=0;i<n;i++)at(0,0,0,i*TAU/n,()=>f(i))}
  function radialBlock(r,n=8){
    round(n,()=>m.obstacle(0,.47*r,2*r*Math.tan(PI/n),r*1.06))
    m.shade(0,0,0,1.14*r,1.14*r,.57)
  }
  function dome(x,y,z,r,h,k='lead',n=24,tint=k==='lead'?pewter:clayTile){
    sheet(n,9,(u,t)=>{
      const b=TAU*u,a=t*PI/2,d=r*cos(a)
      return [x+d*sin(b),y+h*sin(a),z+d*cos(b),u*r,t*h]
    },k,tint)
  }
  function cornice(y,w,d,k=cut){
    for(const [off,h,p] of [[-.34,.16,.05],[-.13,.27,.19],[.08,.17,.4]])
      box(0,y+off,0,w+2*p,h,d+2*p,k)
  }
  function aperture(x,y,z,w,h){
    box(x,y,z,w,h,.14,'pane',0x627f87)
    for(const a of both)box(x+a*(w*.5+.078),y,z,.17,h+.18,.32,cut)
    box(x,y,z,.092,h,.21,iv,grey)
    box(x,y+h*.1,z,w,.09,.22,iv,grey)
    for(const a of both)box(x,y+a*h*.5,z,w+.53,.21,.39,cut)
  }
  // Open intrados, radial joints and flush spandrels. Local +z faces the plaza.
  function arch(r,y,w,d,h,n=16,k='roman',trim=iv){
    const curve=(a,r,z)=>[r*sin(a),y+r*cos(a),z]
    const A=u=>PI*(u-.5)
    sheet(n,1,(u,t)=>curve(A(u),r,(t-.5)*d),k)
    for(const s of both){
      sheet(n,1,(u,t)=>[(r)*sin(A(u)),(y+r*cos(A(u)))*(1-t)+h*t,s*d/2],k)
      if(s===1)for(const a of both)box(a*(w/2+r)/2,(h+y)/2,0,w/2-r,h-y,d,k)
      for(let j=0;j<n;j++){
        const span=Math.min((w/2-r)*.85,.12*r)
        const z=s*(d/2+.044+(j%2)*.013)
        sheet(1,1,(u,t)=>curve(A((j+.025+u*.95)/n),r+span*t,z),trim,j%2?white:grey)
      }
    }
  }
  function column(x,z,r,h,n=14){
    at(x,0,z,0,()=>{
      block(0,0,2.8*r,2.8*r)
      box(0,.21*r,0,2.8*r,.42*r,2.8*r,iv)
      skin(0,0,0,[[1.34*r,.42*r],[1.4*r,.6*r],[1.15*r,.77*r],[1.17*r,r],
        [r,1.11*r],[.83*r,h-2.45*r],[r,h-2.34*r],[r,h-2.1*r],
        [.87*r,h-2*r],[1.35*r,h-.56*r]],iv,late?grey:white,n)
      box(0,h-.27*r,0,2.92*r,.54*r,2.92*r,iv)
      round(n>14?16:8,()=>{
        rod([0,h-1.95*r,.87*r],[0,h-.58*r,1.4*r],.105*r,iv,white,4,.25*r)
        if(n>14)orb(0,h-.76*r,1.33*r,.19*r,.21*r,.16*r,iv,grey,6)
      })
    })
  }
  if(year===2026){park();blueMosque()}
  else antiquity()
}
