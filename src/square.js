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
  function portico(x,z,a,n,step=4.8){
    at(x,0,z,a,()=>{
      const width=n*step
      for(let i=0;i<=n;i++){
        const lx=i*step-width/2
        column(lx,0,.427,5.05)
        if(i===n)break
        at(lx+step/2,0,0,0,()=>{
          arch(step*.405,5.05,step,.89,7.44,12)
          box(0,3.91,-6.21,step,7.82,1.24,late?'masonry':'roman')
          block(0,-6.21,step,1.24)
          if(i%3===1){
            box(0,1.974,-5.54,2.46,3.95,.17,'timber',oak)
            for(const s of both){
              box(s*1.345,2,-5.47,.25,4.11,.27,iv)
              for(const h of [.55,1.63,3.21])box(s*.65,h,-5.437,1.15,.084,.073,'iron',iron)
            }
            box(0,4.14,-5.48,3.11,.32,.46,iv)
          } else if(!late || i%2){
            for(const s of both)box(1.08*s,2.26,-5.57,2.05,3.8,.127,i%2?'green':'ivory',grey)
            for(const y of [.37,4.24])box(0,y,-5.489,step,.195,.34,iv)
          }
          for(const s of both){
            box(s*.69,7.31,-2.82,.2,.32,6.66,'timber',oak)
            box(0,8.046,-2.89+s*1.84,step+.01,.24,3.89,'shingles',late?0xb16e52:clayTile,[s*.263,0,0])
          }
          box(0,8.574,-2.89,step,.204,.33,'shingles',clayTile)
          box(0,7.528,0,step,.27,1.15,iv)
        })
      }
    })
  }
  function palace(){
    // Six white shafts in Procopius. Four forward, two against the wall.
    at(96,0,-41,0,()=>{
      const w=27,d=15
      box(0,8.25,-d/2,w,16.5,d,'roman');block(0,-d/2,w,d)
      at(0,0,-d/2,0,()=>cornice(16.5,w,d,iv))
      for(const s of both){
        for(let i=0;i<4;i++)aperture(s*(4+i*2.72),10.47,.02,1.32,4.6)
        for(let i=0;i<5;i++)box(s*(3.97+i*2.1),3.81,.089,1.99,6.95,.18,i%2?'green':iv)
        box(s*1.47,3.37,.1,2.93,6.74,.33,'timber',oak)
        for(let i=1;i<=4;i++)for(let j=0;j<2;j++){
          box(s*(.825+j*1.287),i*1.48-.43,.315,1.21,1.32,.14,'metal',bronze)
          orb(s*(.825+j*1.287),i*1.48-.43,.4,.178,.178,.112,gilt,grey,7)
        }
        box(s*3.04,3.47,.147,.47,6.94,.57,iv)
        column(s*9.6,1.6,1.01,11.85,22)
      }
      box(0,7.097,.26,6.77,.73,.76,iv)
      for(const dx of [-9.6,-3.2,3.2,9.6])column(dx,8.04,1.01,11.85,22)
      box(0,12.29,4.68,22.25,.91,9.01,iv)
      box(0,13.23,4.68,22.96,.99,9.46,'purple')
      box(0,13.95,4.68,23.46,.53,9.76,iv)
      for(let i=-15;i<=15;i++)box(i*.727,13.58,9.48,.396,.4,.36,iv)
      // Low segmental vault over the porch.
      sheet(28,1,(u,t)=>[11.51*cos(u*PI),14.18+4.85*sin(u*PI),t*9.47],'lead',pewter)
      for(const z of [0,9.47]){
        sheet(28,1,(u,t)=>[11.51*cos(u*PI),14.18+4.85*t*sin(u*PI),z],cut)
        sheet(28,1,(u,t)=>[(11.57-t*.59)*cos(u*PI),14.18+(4.95-t*.57)*sin(u*PI),z+.052],iv)
      }
      for(let i=-3;i<=3;i++)at(10.82*sin(i*.453),14.24+4.74*cos(i*.453),9.06,0,()=>{
        box(0,.12,0,1.02,.34,1.02,iv)
        cyl(0,1.045,0,.435,1.51,iv,grey,.288,10)
        orb(0,1.846,0,.42,.59,.301,iv,white,8)
        orb(0,2.52,0,.208,.28,.245,iv,white,8)
        for(const s of both)rod([s*.29,2.071,0],[s*.42,1.37,.221],.128,iv)
      })
    })
    // Domed approach to the palace, with a recessed bronze door.
    at(117.42,0,-12.2,-PI/2,()=>{
      box(0,7.1,-6,18,14.2,11.86,'roman')
      block(0,-6,18,11.86)
      at(0,0,-6,0,()=>cornice(14.2,18,11.86))
      cyl(0,14.73,-5.5,6.27,1.27,cut)
      dome(0,15.27,-5.5,6.54,5.34)
      for(const s of both){
        box(s*6,4.09,1.33,4,8.18,3.25,iv)
        block(s*6,1.33,4,3.25)
        box(s*1.9,3.77,.12,3.76,7.55,.39,'metal',bronze)
        for(let i=0;i<4;i++){
          const h=1.088+i*1.79
          box(s*1.9,h,.32,3.43,1.62,.126,gilt,0xb4ab83)
          box(s*1.9,h,.39,3.19,1.424,.108,'metal',bronze)
          orb(s*1.9,h,.47,.353,.353,.23,gilt,grey,9)
        }
        column(6*s,4,.57,8.17)
      }
      at(0,0,1.73,0,()=>arch(4,8.17,16,5.84,13.31,24,iv,'purple'))
    })
  }
  function milion(){
    at(85,0,109,0,()=>{
      for(const s of both)for(const t of both){
        const x=4.18*s,z=4.18*t
        box(x,3.14,z,2.42,6.28,2.42,cut);block(x,z,2.86,2.86)
        box(x,.46,z,2.856,.92,2.856,iv)
        box(x,6.14,z,2.792,.39,2.792,iv)
        for(const j of both)at(x,0,z,j<0?(s*PI/2):(t===1?0:PI),()=>{
          box(0,3.48,1.221,1.72,4.46,.122,iv)
          for(const h of [1.21,5.76])box(0,h,1.306,2.01,.184,.304,iv)
          for(let k=0;k<9;k++)box(0,4.712-k*.328,1.292,1.256,.035,.028,gilt,grey)
        })
      }
      round(4,()=>at(0,0,4.18,0,()=>arch(2.981,6.281,10.78,2.42,9.838,20,cut,iv)))
      box(0,9.987,0,11.15,.38,11.15,iv)
      box(0,10.54,0,10.9,.74,10.9,late?'roman':'purple')
      box(0,11.02,0,11.32,.25,11.32,iv)
      dome(0,11.09,0,5.42,3.61)
      cyl(0,14.82,0,.46,.41,gilt)
      box(0,15.8,0,.139,1.86,.143,gilt)
      box(0,16.12,0,1.26,.133,.144,gilt)
    })
  }
  // Broken arcades and reused masonry mark the precinct in the late view.
  function remains(x,z,n,a=0){
    at(x,0,z,a,()=>{
      for(let i=0;i<n;i++){
        let h=rand()**2*4+.38,w=3.45
        at(i*w,0,0,0,()=>{
          if(i===1||i===n-2)return
          box(0,h/2,0,w,h,1.33,'masonry')
          block(0,0,w,1.35)
          for(let j=-2;j<=2;j++){
            const b=.17+rand()*.46
            box(j*w/5,h+b/2,0,.7,b,1.27,rand()<.6?'roman':cut,grey)
          }
        })
      }
    })
  }
  if(year===2026){park();blueMosque()}
  else antiquity()
}
