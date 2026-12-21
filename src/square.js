// The Augustaion, south of the Great Church. Dimensions in metres.
// See notes/city.md for texts, proposed locations, and limits of the evidence.
import {PI, TAU, sin, cos, rng} from './model.js'
import {bronzeHorse} from './bronzeHorse.js'
export function square(m,year){
  const late=year===1453,wear=rng(11031),rand=rng(204+year),both=[-1,1]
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
      if(late){
        m.ring(0,r*.653,0,r*1.276,r*.133,iv,0xe3d5b7,14)
        m.ring(0,h-2.236*r,0,r*.986,r*.087,iv,0xddcfae,14)
      }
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
          if(late){
            // Separate courses and rosettes of the reused arcade.
            for(let j=0;j<6;j++)box(-step*.417+j*step/6,7.277,.464,.361,.219,.219,iv,0xe4d7b9)
            box(0,7.681,0,step,.072,1.264,'green',0xded5b6)
            for(const s of both){
              box(s*2.151,7.252,-2.759,.213,.344,6.761,'timber',0x82644a)
              box(s*1.912,6.854,.447,.388,.39,.114,iv,0xceba98,[0,0,PI*.25])
              box(s*1.912,6.854,.519,.226,.227,.075,'purple',0xedcaab,[0,0,PI*.25])
            }
          }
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
  // The four paired outward faces carry worn marble tablets. There is no
  // secure list of destination names to reproduce at the end of Byzantium.
  function roadTablet(){
    const old=wear()>.51,linen=old?0xbba78d:0xd3c3a7
    box(0,3.48,1.211,1.867,4.41,.096,'masonry',0x796a52)
    box(0,3.134,1.279,1.631,3.207,.073,iv,linen)
    for(const s of both){
      box(s*.886,3.158,1.307,.114,3.348,.123,'green',0xb2aa89)
      box(s*.758,3.158,1.319,.038,3.157,.033,iv,0xf3e2bd)
      box(0,3.158+s*1.557,1.322,1.511,.041,.041,iv,0xe7d3b4)
      box(0,3.158+s*1.713,1.309,1.994,.149,.18,'green',0xb2aa89)
      for(const y of [1.799,4.484]){
        box(s*.615,y,1.318,.066,.045,.021,'iron',0x41372d)
        if(wear()>.349)orb(s*.616,y,1.334,.041,.041,.035,'metal',0x918569,6)
      }
      rod([0,5.702,1.331],[s*1.052,4.937,1.331],.087,iv,0xd9cfba,5)
      if(old)rod([.18*s,4.644,1.316],[.472*s,4.613,1.316],.009,'masonry',0x645c4b,4)
    }
    for(const h of [1.282,5.769])box(0,h,1.288,2.231,.137,.264,iv,0xe4d8c5)
    box(0,4.913,1.32,2.129,.141,.201,iv,0xdfd1bb)
    flower(0,5.219,1.267,.288,0xe3cf9f)
  }
  function milionDress(){
    // Narrow stepped fasciae and a deep coffered soffit under each arch.
    round(4,()=>at(0,0,4.18,0,()=>{
      const point=(r,a,z)=>[r*cos(a),6.281+r*sin(a),z]
      for(const [r,w,z,k,c] of [[2.959,.066,1.312,iv,0xbdae91],[3.32,.091,1.287,iv,0x987c5b],
        [3.416,.057,1.317,iv,0xe5cfa5],[3.484,.127,1.249,'green',0xc8b787],[3.611,.054,1.282,iv,0xf1ddb3]]){
        sheet(32,3,(u,t)=>point(r+w*t,u*PI,z+.056*sin(PI*t)),k,c)
      }
      for(const s of both){
        flower(s*3.884,8.702,1.226,.599,0xf1dfb7)
        m.ring(s*3.884,8.702,1.241,.676,.041,iv,0xcdb895,23,true)
        for(const z of [-.74,.74])sheet(26,2,(u,t)=>point(2.973-.062*sin(t*PI),u*PI,z+.171*(t-.5)),iv,0xe8d6b3)
      }
      for(let j=0;j<10;j++){
        const a=j*PI/10
        sheet(2,1,(u,t)=>point(2.968,a+(.094+.82*u)*PI/10,1.234*(t-.5)),iv,j%3?0xbbad90:0xd4c7a6)
        sheet(2,1,(u,t)=>point(2.942,a+.031*(u-.5),2.416*(t-.5)),iv,0xe6d6bd)
      }
      for(let j=-10;j<=10;j++)box(j*.506,10.274,1.292,.23,.184,.341,iv,j%3?0xe8ddc3:0xc2ad88)
    }))
    // An octagonal inset on the underside, visible as one walks under it.
    cyl(0,9.771,0,2.967,.056,'green',grey,2.967,8)
    cyl(0,9.734,0,2.572,.056,iv,0xe5d6b6,2.572,8)
    cyl(0,9.697,0,1.121,.047,'purple',0xd7caaa,1.121,32)
    for(const r of [1.15,2.318])m.ring(0,9.708,0,r,.075,'metal',0x8c7756,28)
    round(8,()=>{
      sheet(7,5,(u,t)=>[(u-.5)*.946*sin(PI*t),9.694-.109*sin(u*PI)*sin(PI*t),1.212+1.054*t],iv,0xb4a482)
      box(0,9.661,.517,.141,.064,.974,iv,0xd3c5a7)
    })
    round(16,()=>{
      sheet(2,10,(u,t)=>[(u-.5)*.126,11.097+3.661*sin(t*PI/2),5.496*cos(t*PI/2)],'lead',0xbbbcbb)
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
          if(late)return roadTablet()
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
      if(late)milionDress()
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
  // The metal facing disappeared long before 1453. Read the shaft as
  // separate, wedge-built courses. Several old ties have left open sockets.
  function exposedShaft(){
    const colors=[0xcfc4ad,0xb9b19e,0xd8cebb,0xc2b9a4,0xd1c5ac,0xc1baa6]
    const r=t=>2.212-.29*t+.059*sin(PI*t), h=t=>7.61+32.08*t
    skin(0,0,0,[[2.174,7.56],[1.881,39.77]],'masonry',0x5a574c,40)
    for(let j=0;j<20;j++){
      const u=j/20,v=(j+1)/20
      const phase=(.43*(j%2)+.17*wear())*PI/5
      const radius=r(u)+.013*(wear()-.5)
      for(let i=0;i<10;i++){
        const a=TAU*i/10+phase, color=colors[Math.floor(wear()*colors.length)]
        sheet(5,1,(s,t)=>{
          const d=radius+(r(v)-r(u))*t
          const f=a+(.005+.99*s)*PI/5
          return [sin(f)*d,h(u)+.012+t*1.578,cos(f)*d]
        },cut,color)
        if(wear()<.24)at(0,0,0,a+.258,()=>{
          const y=h(u)+.187+.163*wear()
          box(0,y,radius-.015,.075,.127,.06,'masonry',0x413b31)
          if(wear()<.55)box(0,y-.014,radius+.003,.124,.039,.088,'iron',0x755a3b,[0,0,.14])
        })
      }
      if(j%5===0)skin(0,h(u),0,[[radius,-.084],[radius+.034,-.047],[radius+.034,.035],[radius,.075]],iv,0x978d76,50)
    }
    // Flaring capital. Folded leaves carry the shadow line under the abacus.
    skin(0,0,0,[[1.921,39.6],[2.051,39.752],[2.161,39.794],[2.211,39.87],
      [2.218,39.97],[2.071,40.035],[2.084,40.224],[2.304,41.28],
      [2.599,41.926],[2.833,41.972],[2.83,42.211]],iv,0xb6aa90,48)
    round(16,i=>{
      const c=colors[i%colors.length]
      sheet(10,8,(u,t)=>{
        const a=(u-.5)*(.29+.129*sin(t*PI)), fold=.5+.5*cos(u*PI*6)
        const d=2.046+t*.467+.306*t**4+.186*sin(u*PI)+.076*fold
        return [d*sin(a),40.017+1.882*t+.124*fold*t**4,d*cos(a)]
      },iv,c)
      for(const s of both)sheet(5,6,(u,t)=>{
        const x=.346*s,a=t*PI*1.265,b=.192-.134*t+.068*u
        return [x+.053*s*t,41.771-b*cos(a),2.631+b*sin(a)]
      },iv,0xe0d7bf)
    })
    box(0,42.317,0,5.88,.303,5.88,iv,0xd9ceae)
    box(0,42.495,0,5.712,.076,5.712,cut,0x918470)
    box(0,42.711,0,5.56,.362,5.56,iv,0xbab3a0)
    box(0,42.874,0,3.64,.07,4.569,'metal',bronze)
  }
  // A recessed, lobed rosette. All angles and relief are geometric so the
  // carving casts a different shadow as daylight moves over the square.
  function flower(x,y,z,r,c=0xddccac){
    sheet(36,4,(u,t)=>{
      const a=u*TAU,petal=sin(a*3)**2
      const d=r*t*(.65+.35*petal)
      return [x+d*sin(a),y+d*cos(a),z+r*(.2+.26*petal)*sin(PI*t)]
    },iv,c)
    orb(x,y,z+.096*r,.212*r,.219*r,.226*r,iv,0xffe5b9,6)
  }
  function pedestal(){
    box(0,4.16,0,5.56,3.833,5.56,cut,0xc4b596)
    for(const [y,d,b,c] of [[2.38,6.09,.174,0xccbfa4],[2.51,5.902,.087,0x96876d],
      [2.61,5.823,.127,0xded4bf],[5.745,5.812,.071,0xe5d6bc],[5.839,5.94,.126,0xb1a48a],
      [6.065,6.091,.128,0xf2e2bf],[6.192,6.173,.155,0xd5cbb3],[6.311,5.78,.147,0xa59c88]])
      box(0,y,0,d,b,d,iv,c)
    round(4,face=>{
      box(0,4.183,2.769,4.615,2.952,.15,iv,0xcabfa6)
      box(0,4.183,2.838,4.254,2.592,.042,iv,face===2?0xd8cebb:0xe0d5c1)
      for(const j of both){
        for(const [w,h,z,d,c] of [[4.618,3.008,2.858,.125,0xb9a785],[4.47,2.861,2.864,.04,0xe0cb9d],[4.334,2.726,2.851,.055,0x877657]]){
          box(j*w/2,4.183,z,d,h+d,.081,iv,c)
          box(0,4.183+j*h/2,z,w,d,.082,iv,c)
        }
        // Marble insets and petal bosses, chased in a lozenge border.
        for(const k of both){
          flower(j*1.752,4.183+.891*k,2.861,.301)
          rod([j*2.101,4.183,2.87],[0,4.183+k*1.271,2.87],.046,'green',0xceccb8,6)
        }
        for(const off of [-.107,.107])rod([j*2.562+off,2.689,2.78],[j*2.562+off,5.653,2.78],.069,iv,0xd4c4ae,7)
      }
      for(let j=-8;j<=8;j++)box(.336*j,5.955,2.894,.172,.162,.238,iv,j%5?0xdbd0b7:0xc7bc96)
      // Uninscribed medallion. The detail is a hypothetical relief, not
      // a transcription or claim that the sixth-century facing survived.
      sheet(40,2,(u,t)=>[.987*t*sin(u*TAU),4.183+.987*t*cos(u*TAU),2.951+.065*(1-t*t)],iv,0xb6ab93)
      m.ring(0,4.183,2.966,.981,.064,iv,0xe6d9b6,40,true)
      m.ring(0,4.183,2.989,.826,.029,'green',grey,40,true)
      sheet(96,3,(u,t)=>{
        const a=u*TAU,r=.836+.12*t
        return [sin(a)*r,4.183+cos(a)*r,2.986+.062*sin(PI*t)*(.73+.27*cos(a*32+t*3))]
      },iv,0xd9ccae)
      for(const s of both){
        const z=3.017
        for(const [dx,dy] of [[.611*s,0],[0,s>0?.559:-.903]]){
          const p=[0,4.337,z],q=[dx,4.337+dy,z]
          rod(p,q,.094,'metal',bronze,8,.157)
          rod([dx-.183*!!dy,q[1]-.167*!!dx,z],[dx+.183*!!dy,q[1]+.167*!!dx,z],.043,'metal',0x948561,7)
        }
      }
      orb(0,4.337,3.083,.108,.109,.053,'metal',0xb69c60,7)
    })
    skin(0,0,0,[[2.73,6.37],[2.753,6.59],[2.643,6.707],[2.717,6.797],[2.716,6.919],
      [2.6,6.991],[2.449,7.12],[2.398,7.246],[2.491,7.301],[2.509,7.381],
      [2.431,7.491],[2.239,7.591],[2.201,7.689]],iv,0xd7cab0,48)
    for(const [y,r,d] of [[6.615,2.707,.061],[7.111,2.5,.054],[7.585,2.256,.036]])m.ring(0,y,0,r,d,iv,0xb3ab94,42)
  }
  function imperial(){
    at(92,0,41,0,()=>{
      const n=late?7:4,w=late?12:6
      block(0,0,w,w)
      for(let j=0;j<n;j++){
        let d=w-j*(late?.95:.58)
        if(late){
          // Individual treads stagger their joints. Recut, worn or slipped
          // blocks interrupt the nose and catch side-light at walking height.
          box(0,.33*j+.153,0,d-.05,.316,d-.05,'masonry',0x756552)
          round(4,()=>{
            const count=Math.ceil(d/1.54),span=(d-.478)/count
            for(let k=0;k<count;k++){
              const x=-d/2+(k+.5)*span+.478,h=.33*j
              const tone=[0xe0d6bf,0xcabea7,0xe5dac6,0xddd6c0,0xc4bba7][Math.floor(5*wear())]
              const dent=wear()>.89
              box(x,h+.153,d/2-.23,span-.012,.305,.453,iv,tone)
              box(x,h+.303,d/2-.224,span-.008,.047,dent?.453:.494,iv,tone,[.01*wear(),0,.005*(wear()-.5)])
              if(!dent)box(x,h+.279,d/2-.017,span-.014,.024,.049,iv,0xb3a38c)
            }
          })
          continue
        }
        box(0,.33*j+.164,0,d,.326,d,iv,j%2?grey:white)
        box(0,.33*j+.289,0,d+.055,.075,d+.055,iv)
      }
      if(!late){
        box(0,2.23,0,3.28,1.9,3.28,iv)
        skin(0,0,0,[[1.91,3.1],[1.91,3.49],[1.52,3.68],[1.5,3.94],[1.28,4.14],[1.09,15.1],[1.21,15.28],[1.2,15.55],[1.5,16.32]],'purple')
        for(const y of [3.92,15.22])cyl(0,y,0,y>10?1.29:1.572,.19,gilt)
        box(0,16.48,0,3.2,.4,3.2,iv)
        // A conjectural draped figure for the monument to Helena.
        at(0,16.68,0,-PI/2,()=>{
          skin(0,0,0,[[.84,0],[.6,1.35],[.48,2.11],[.631,2.68],[.447,2.85],[.172,2.96]],'metal',bronze)
          round(20,()=>rod([0,.05,.833],[0,2.42,.488],.073,'metal',bronze,5,.034))
          orb(0,3.142,0,.329,.448,.377,'metal',bronze)
          cyl(0,3.43,0,.357,.134,gilt,grey,.391)
          for(const s of both){
            rod([s*.45,2.67,0],[s*.66,2.07,.166],.243,'metal',bronze,9,.173)
            rod([s*.66,2.07,.166],[s*.35,2.299,.604],.177,'metal',bronze,9,.125)
          }
        })
        return
      }
      pedestal()
      exposedShaft()
      at(0,42.91,0,0,()=>bronzeHorse(m))
    })
  }
  function chalkites(){
    // Tenth-century foundation near the old Chalke. The octagonal drum and
    // flanking roofs are an inference from surviving churches of the period.
    at(107,0,-9,0,()=>{
      const clay=0xc2ad95
      box(0,4.4,0,13.15,8.8,18.41,'roman',clay)
      block(0,0,13.15,18.41)
      for(const y of [.78,3.72,4,7.06,8.67])box(0,y,0,13.47,.195,18.63,cut,grey)
      for(const s of both)at(6.6*s,0,0,s*PI/2,()=>{
        for(let j=-2;j<=2;j++)at(j*3.54,0,0,0,()=>{
          box(-1.55,4.36,.215,.47,8.63,.543,'roman',clay)
          block(-1.55,.215,.47,.543)
          aperture(0,5.42,.1,1.173,2.166)
          box(0,2.01,.094,2.34,2.866,.168,'masonry')
          box(0,2,.196,2.02,2.57,.056,'roman',clay)
        })
      })
      for(const j of [-1,0,1])at(j*4.28,0,9.75,0,()=>{
        for(const s of both){
          box(s*1.468,2.51,.79,.932,5.05,1.87,'roman',clay)
          block(s*1.468,.79,.932,1.87)
          column(s*1.472,1.901,.309,4.42)
        }
        at(0,0,.916,0,()=>arch(1.067,4.42,4.04,2.32,6,12,'roman',cut))
        box(0,2.17,-.477,2.039,4.34,.131,'timber',oak)
        box(0,6.128,.868,4.31,.338,2.727,'shingles',clayTile)
        aperture(0,7.151,-.464,1,1.43)
        const d=j===0?3.026:2.142
        cyl(0,3.847,-19.072,d,7.69,'roman',clay,d,10)
        block(0,-19.072-d*.5,1.89*d,d)
        dome(0,7.683,-19.072,d+.182,d*.7,'shingles',14)
      })
      box(0,8.873,0,13.98,.376,19.082,'shingles',clayTile)
      for(const k of both){
        box(k*3.31,9.798,0,7.161,.438,19.407,'shingles',clayTile,[0,0,-k*.278])
        box(0,10.082,k*3.31,13.915,.442,7.16,'shingles',clayTile,[k*.278,0,0])
      }
      cyl(0,12,0,4.374,4.473,'roman',clay,4.374,12)
      for(const y of [10.807,13.93])cyl(0,y,0,4.479,.273,cut,grey,4.479,12)
      at(0,0,0,PI/12,()=>round(12,()=>{
        aperture(0,12.375,4.235,.82,2.318)
        box(1.117,12.336,4.264,.29,3.24,.288,cut,grey)
      }))
      dome(0,14.102,0,4.551,3.574,'lead')
      round(12,()=>sheet(1,12,(u,t)=>[(u-.5)*.139,14.113+3.601*sin(t*PI/2),4.583*cos(t*PI/2)],'lead',grey))
      box(0,18.374,0,.127,1.581,.134,'metal',bronze)
      box(0,18.536,0,1.073,.128,.134,'metal',bronze)
    })
  }
  // The Mese opened out near the Milion. Paired runs leave a route through
  // the portico rather than sealing the street with a closed façade.
  function westernApproach(){
    for(const s of both)at(85+s*16.3,0,110.35,-s*PI/2,()=>{
      const h=late?9.6:10.74,w=28.8
      box(0,h*.5,-10.1,w,h,8.043,late?'masonry':'roman')
      block(0,-10.1,w,8.043)
      at(0,0,-10.1,0,()=>cornice(h,w,8.043))
      for(let j=-2;j<=2;j++)aperture(5.484*j,8.977,-6.062,1.573,late?1.066:1.939)
      for(const k of both)box(0,h+.886,-10.15+k*2.13,w+.489,.382,4.669,'shingles',clayTile,[k*.342,0,0])
      if(!late)portico(0,0,0,6)
      else{
        for(let j=-2;j<=2;j++)at(j*5.464,0,-6.021,0,()=>{
          box(0,2.034,0,3.88,4.068,.263,'timber',oak)
          for(const k of both)box(k*2,2.391,0,.357,4.817,.641,cut)
          box(0,4.257,0,4.665,.448,.741,cut)
          box(0,4.218,1.608,5.132,.195,3.66,'shingles',0xbd7352,[.296,0,0])
          for(const k of both){
            box(k*2.246,1.892,3.168,.209,3.806,.209,'timber',oak)
            block(k*2.246,3.168,.209,.209)
            rod([k*2.246,2.672,3.168],[k*1.32,3.662,3.168],.127,'timber',grey,5)
            box(k*.958,1.966,.191,1.686,3.598,.141,'timber',0xae9485)
            for(const y of [.61,2.871])box(k*.965,y,.292,1.583,.122,.085,'iron',iron)
          }
        })
      }
    })
  }
  function antiquity(){
    westernApproach()
    imperial();milion()
    if(!late){
      palace()
      portico(76.69,-37,0,2)
      portico(115.47,-37,0,2)
      portico(123,35,-PI/2,14)
      portico(64,82,PI,8)
      portico(108,82,PI,7)
      portico(115,76,-PI/2,2)
    }else{
      portico(123,48,-PI/2,10)
      portico(64,82,PI,8)
      portico(109,82,PI,7)
      chalkites()
      remains(75,-44,15)
      remains(123,-26,12,-PI/2)
      for(const x of [86.4,92.8,99.2,105.6]){
        const h=rand()*5+1
        block(x,-32.96,2.59,2.59)
        box(x,.27,-32.96,2.59,.54,2.59,iv,grey)
        cyl(x,h/2+.564,-32.96,1,h,cut,grey,.91,18)
      }
      for(let i=0;i<14;i++)at(79+rand()*36,0,-37+rand()*5,rand()*PI,()=>{
        const h=.229+rand()*.52;block(0,0,1.9,1.204)
        box(0,h/2-.083,0,1.9,h,1.204,i%2?cut:'masonry',grey,[.137,0,-.092])
      })
    }
  }
  function park(){
    // Fountain jets have a ballistic arc. Separate tiny droplets catch light at
    // the top of each arc. Fountain materials are selected by world position.
    at(103,0,34,0,()=>{
      radialBlock(13.04,20)
      cyl(0,.096,0,12.42,.157,'pool',0xbeedf6,12.42,100)
      skin(0,0,0,[[12.21,.03],[12.21,.39],[12.32,.47],[12.9,.47],[13,.381],[13,.071],[13.12,.02]],cut,white,96)
      skin(0,0,0,[[12.982,.157],[13.043,.183],[13.04,.258],[12.982,.275]],iv,grey,96)
      round(72,()=>box(0,.474,12.595,.022,.011,.561,iv,0x766d62))
      // Wide ring of nozzles firing inward, froth and spray.
      function jet(r0,r1,l,h,w,segments=13){
        const delta=rand()*.059
        const p=(t,b=0)=>{
          const rad=w*(1-t*.81)*(1+.23*sin(11*t+delta))
          return [delta*t+sin(b)*rad,.221+4*h*(t-t*t)+cos(b)*rad,l*t+r0+(r1-r0)*t]
        }
        sheet(4,segments,(u,t)=>p(t,TAU*u),'plain',rand()>.6?0xa2cbd2:0xd9f2f0)
        for(const t of [.45,.7,.88,.97]){
          let [x,y,z]=p(t)
          const d=w*(rand()*.516+.485)
          orb(x+(rand()-.5)*.32,y+rand()*.16,z+rand()*.22,d,d*1.63,d,'plain',white,4)
        }
      }
      round(48,i=>{
        cyl(0,.231,10.64,.113,.184,'iron',iron,.087,8)
        jet(10.64,5.96,(rand()-.5)*.438,(i%2?.85:1.49)+.21*rand(),.045,10)
        orb(0,.18,6.02,.274,.081,.22,'plain',0xbcdee0,5)
      })
      round(24,i=>jet(1.122,4.67,(rand()-.5)*.26,2.92+rand()*.6,.081))
      round(15,i=>jet(.164,.867,.46*rand(),4.79+rand()*1.41,.106))
      cyl(0,.308,0,1.21,.336,'iron',iron,1.119,32)
      for(const h of [.524,1.252,1.86])orb(0,h,0,.309,h*.915,.306,'plain',0xc4e0dc,8)
    })
    function bed(x,z,w,d){
      box(x,.004,z,w,.018,d,'turf',0x86ae66)
      for(const s of both){
        box(x+s*w/2,.043,z,.136,.092,d+.1,cut,grey)
        box(x,.043,z+s*d/2,w,.092,.136,cut,grey)
      }
    }
    // Grass on four sides, with tree pits and two intersecting broad paths.
    for(const s of both){
      const span=s<0?25:21,start=s<0?90.5:113.5
      bed(start+s*3.26,-21,span-4.56,65)
      bed(start+s*3.26,92,span-4.56,71)
      for(const k of both){
        const a=(u,t)=>{
          const theta=.191+u*(PI/2-.382),r=19.7+t*(22/Math.max(sin(theta),cos(theta))-19.7)
          return [103+s*cos(theta)*r,.019,34+k*sin(theta)*r]
        }
        sheet(36,1,a,'turf',0x86ae66)
        const bright=[0xb63125,0xd64b3e,0xffbd54,0xeee3bc]
        sheet(27,1,(u,t)=>{
          const b=.21+u*(PI/2-.42),r=19.94+t*.98
          return [103+s*cos(b)*r,.138+.166*sin(PI*t),34+k*sin(b)*r]
        },'hedge',0x88a475)
        for(let i=0;i<127;i++){
          const b=.219+rand()*(PI/2-.441),r=20.12+rand()*.621
          const X=103+s*cos(b)*r,Z=34+k*sin(b)*r,h=.314+rand()*.182
          const hue=bright[Math.floor(i%4)]
          rod([X,.216,Z],[X,h,Z],.015,'plain',0x4f7436,3)
          sheet(4,1,(u,t)=>[X+.077*t*sin(TAU*u),h+.086*t,Z+.077*t*cos(TAU*u)],'plain',hue)
        }
      }
    }
    bed(56.5,75,30,18);bed(56.5,111,30,33)
    function bench(x,z,a){
      at(x,0,z,a,()=>{
        block(0,0,2.28,.826)
        for(const s of both){
          let X=.83*s
          for(const t of both){
            rod([X,0,.34*t],[X,.461,.188*t],.048,'iron',iron)
            rod([X,.41,.249*t],[X,.627,.306*t],.033,'iron',iron)
          }
          box(X,.446,0,.09,.103,.749,'iron',iron)
          box(X,.657,0,.083,.054,.634,'iron',iron)
          rod([X,.421,-.244],[X,.991,-.367],.042,'iron',iron)
        }
        for(let j=0;j<5;j++){
          box(0,.536,-.216+j*.124,2.276,.065,.103,'timber',0xf7c396)
          if(j<3)box(0,.686+.136*j,-.237-.031*j,2.276,.114,.067,'timber',0xf7c396,[-.211,0,0])
        }
      })
    }
    function post(x,z){
      at(x,0,z,0,()=>{
        block(0,0,.51,.51)
        skin(0,0,0,[[.246,0],[.245,.083],[.174,.11],[.146,.672],[.095,.77],[.073,.812],[.059,3.72],[.132,3.788],[.132,3.86],[.204,3.89]],'iron',iron,10)
        cyl(0,4.127,0,.166,.486,'plain',0xffeec4,.244,6)
        round(6,()=>rod([0,3.873,.177],[0,4.365,.256],.019,'iron',iron,4))
        skin(0,0,0,[[.279,4.364],[.317,4.42],[.269,4.44],[.103,4.604],[.039,4.727],[.001,4.78]],'iron',iron,8)
      })
    }
    for(const s of both)for(const k of both){
      for(const dist of [32,55])bench(103+4.51*s,34+k*dist,-s*PI/2)
      for(const dist of [24.17,43.55,69])post(103+5.31*s,34+k*dist)
      const angle=Math.atan2(-s,-k)
      bench(103+s*13.11,34+k*13.11,angle)
      for(const t of [-1,1])post(103+s*(14.03+3.11*t),34+k*(14.03-3.11*t))
    }
    for(let i=0;i<3;i++){
      const x=46+i*10
      bench(x,84.66,0);bench(x,93.74,PI)
      post(x+4.21,84.61)
    }
    // The modern Milion fragment stands in a different streetscape. This is
    // an interpretive surviving pier and plaque at the western side of the walk.
    at(78,0,90,0,()=>{
      block(0,0,1.17,1.53)
      box(0,.31,0,1.15,.61,1.531,iv,grey)
      box(0,2.034,0,.835,2.875,.802,'masonry')
      box(-.105,3.547,0,.651,.263,.798,cut,grey,[0,0,-.17])
      box(.404,1.62,0,.078,.407,.68,'iron',iron)
    })
  }
  function blueMosque(){
    const wall=0xe4decc
    // Mostly read in silhouette from the park. Give each şerefe its own
    // flared corbels, balustrade and gallery instead of a stack of rings.
    function minaret(x,z,low){
      at(x,0,z,0,()=>{
        block(0,0,4.84,4.84)
        box(0,5.6,0,4.81,11.2,4.81,cut,wall)
        const H=low?46.6:55.2
        skin(0,0,0,[[2.84,11.12],[2.86,11.81],[1.66,16.54],[1.61,16.71],[1.147,H]],cut,white,22)
        round(14,()=>rod([0,16.64,1.61],[0,H,1.143],.067,iv,white,4))
        for(const y of low?[27,39]:[26,36.7,47.34]){
          skin(0,y,0,[[1.28,-2.1],[1.875,-1.57],[1.98,-1.45],[2.07,-1.01],[2.24,-.94],[2.377,-.487],[2.62,-.17],[2.62,.046],[2.473,.13],[2.474,1.247],[2.628,1.32],[2.614,1.47],[1.17,1.45]],cut,white,14)
          round(14,()=>{
            box(0,.73,2.407,.714,.756,.102,'iron',iron)
            rod([0,-1.67,1.838],[0,-.247,2.482],.173,iv,white,4,.275)
          })
        }
        cyl(0,H+.126,0,1.361,.485,iv,white,1.514,18)
        cyl(0,H+4.923,0,1.522,9.33,'lead',pewter,.062,21)
        finial(H+9.417,.727)
      })
    }
    function finial(y,s){
      rod([0,y-.4,0],[0,y+2.53*s,0],.102*s,gilt,white,5,.032*s)
      for(const t of [.284,.91,1.373])orb(0,y+t*s,0,.241*s,.264*s,.241*s,gilt,white,5)
      m.ring(0,y+2.333*s,0,.464*s,.079*s,gilt,white,12,true)
    }
    function drum(r,h,n){
      cyl(0,0,0,r,h,cut,white,r,n,true)
      at(0,0,0,PI/n,()=>round(n,()=>{
        box(0,0,r*cos(PI/n)+.029,1.018,h*.74,.086,'pane',0x627f87)
        box(0,0,r*cos(PI/n)+.091,.117,h*.763,.096,iv)
      }))
      cyl(0,h/2,0,r+.308,.294,iv,grey,r+.35,n,true)
    }
    at(282,0,62,-.486,()=>{
      block(0,0,61,55)
      box(0,7.83,0,60,15.66,54,cut,wall)
      cornice(15.64,60,54)
      box(0,19.445,0,38.56,7.91,38.56,cut,wall)
      box(0,25.391,0,22.1,6.914,22.1,cut)
      at(0,29.6,0,0,()=>drum(12,5.06,28))
      dome(0,32.068,0,12.37,10.93,'lead',40)
      round(28,()=>{
        sheet(2,8,(u,t)=>[.126*(u-.5),32.069+10.959*sin(t*PI*.5),12.402*cos(t*PI*.5)],'lead',grey)
      })
      finial(43,1.227)
      round(4,i=>{
        const face=i%2?30:27
        for(const y of [4.15,11.05])for(let j=-7;j<=7;j++){
          const x=j*3.411
          box(x,y,face+.052,1.628,3.07,.165,'pane',0x627f87)
          box(x,y,face+.145,.187,3.076,.129,iv)
          box(x,y+1.582,face+.154,1.953,.271,.478,cut)
        }
        for(let j=-3;j<=3;j++)box(7.845*j,8.28,face+.547,1.208,16.66,1.333,cut)
        at(0,21.509,11.037,0,()=>drum(11.544,4.341,28))
        dome(0,23.658,11.037,11.93,9.14,'lead')
        for(const k of both){
          at(10.845*k,27.653,10.845,0,()=>{
            cyl(0,-2,0,1.802,6.05,cut,white,1.801,10)
            dome(0,1.021,0,1.96,1.74,'lead',12)
            cyl(0,2.842,0,.213,.62,gilt)
          })
          at(k*8.58,16.464,21.06,0,()=>{
            cyl(0,0,0,5.883,2.902,cut,white,5.883,14)
            dome(0,1.411,0,6.07,4.744,'lead',14)
          })
        }
        at(20.21,16.997,20.21,0,()=>{
          cyl(0,0,0,6.263,4.27,cut,white,6.26,18)
          dome(0,2.14,0,6.584,5.206,'lead',18)
          cyl(0,7.443,0,.14,1.17,gilt)
        })
      })
      for(const s of both){
        minaret(29*s,26,false);minaret(29*s,-26,false);minaret(29*s,67,true)
        box(26*s,4.72,46.5,6.39,9.51,41,cut,wall)
        block(26*s,46.5,6.39,41)
        for(let j=0;j<6;j++)dome(26*s,9.32,30.54+j*6.39,3.37,2.92,'lead',10)
      }
      box(0,4.72,66,57,9.515,6.6,cut,wall);block(0,66,57,6.6)
      for(let i=-4;i<=4;i++)dome(i*6.361,9.37,66,3.374,3.08,'lead',10)
      box(0,6.336,68.66,8.12,12.644,3.34,cut);block(0,68.66,8.12,3.34)
      box(0,4.122,70.346,4.66,8.36,.115,'timber',oak)
    })
  }
  if(year===2026){park();blueMosque()}
  else antiquity()
}
