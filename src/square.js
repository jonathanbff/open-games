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
  function imperial(){
    at(92,0,41,0,()=>{
      const n=late?7:4,w=late?12:6,base=n*.33
      block(0,0,w,w)
      for(let j=0;j<n;j++){
        let d=w-j*(late?.95:.58)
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
      box(0,4.17,0,5.56,3.8,5.56,cut)
      round(4,()=>{
        box(0,4.143,2.779,4.61,2.94,.151,iv,grey)
        for(const j of both)box(2.28*j,4.143,2.87,.14,3.07,.159,'green')
        for(const h of [2.66,5.62])box(0,h,2.87,4.62,.15,.159,'green')
        m.ring(0,4.12,2.91,.861,.083,'metal',bronze,32,true)
        box(0,4.102,2.974,.251,1.57,.14,'metal',bronze)
        box(0,4.302,2.974,1.26,.27,.142,'metal',bronze)
      })
      cornice(6.23,5.6,5.6,iv)
      skin(0,0,0,[[2.75,6.35],[2.75,6.91],[2.56,7.06],[2.56,7.44],[2.212,7.605],[1.922,39.69],[2.19,40.17],[2.24,40.57],[2.851,42.178]],cut,grey,48)
      for(let i=0;i<20;i++)cyl(0,7.7+i*1.668,0,2.239-i*.015,.075,iv,0x938e79,undefined,44)
      round(20,()=>rod([0,40.61,2.21],[0,42.03,2.826],.148,'metal',bronze,6,.251))
      box(0,42.345,0,5.88,.44,5.88,iv)
      box(0,42.731,0,5.56,.36,5.56,'metal',bronze)
      // Bronze horse and rider. East is -z. Left foreleg lifted, right arm raised.
      at(0,42.91,0,0,()=>{
        const cast=(x,y,z,w,h,d,t=0)=>orb(x,y,z,w,h,d,'metal',bronze,14,[t,0,0])
        const limb=(a,b,r,t=r)=>rod(a,b,r,'metal',bronze,10,t)
        cast(0,2.61,0,.867,.93,1.938);cast(0,2.721,1.267,.942,1.045,1.013)
        cast(0,2.79,-1.331,.868,1.01,.875)
        cast(0,3.704,-1.76,.648,1.411,.66,-.446)
        cast(0,4.647,-2.44,.417,.54,.67)
        cast(0,4.266,-2.989,.324,.689,.355,.602)
        for(const s of both){
          const x=s*.483
          limb([x*.48,4.921,-2.272],[x*.71,5.485,-2.181],.158,.026)
          limb([x,2.45,1.392],[x,1.172,1.841],.364,.181)
          limb([x,1.184,1.841],[x,.19,1.622],.18,.116)
          cast(x,.139,1.549,.176,.154,.24)
          const p=[x,s<0?1.859:1.281,s<0?-2.371:-1.493],b=[x,s<0?1.03:.189,s<0?-1.86:-1.519]
          limb([x,2.628,-1.322],p,.323,.182);limb(p,b,.185,.121)
          cast(x,b[1]-.06,b[2]-.059,.17,.155,.231)
          limb([s*.343,3.464,.166],[s*.864,2.997,-.68],.285,.232)
          limb([s*.864,2.997,-.68],[s*.891,2.126,-.331],.215,.14)
          cast(s*.891,2.052,-.421,.178,.152,.322)
        }
        limb([0,3.216,1.727],[0,2.43,2.49],.166,.284)
        limb([0,2.43,2.49],[0,.669,2.864],.296,.117)
        cast(0,4.232,.04,.621,1.172,.51)
        cast(0,5.548,.041,.352,.481,.367)
        cast(0,5.84,.054,.422,.26,.48)
        for(let j=-4;j<=4;j++)limb([j*.05,5.946,.125],[j*.21,6.844-.026*j*j,.379],.081,.154)
        limb([.455,4.906,0],[.911,4.814,-.991],.235,.176)
        limb([.911,4.814,-.991],[1.05,5.22,-2.012],.173,.105)
        cast(1.05,5.35,-2.091,.115,.271,.124)
        limb([-.481,4.922,0],[-.872,4.33,-.237],.246,.171)
        limb([-.872,4.33,-.237],[-1,4.52,-.972],.172,.117)
        orb(-1,4.972,-1,.427,.427,.427,gilt,grey,16)
        box(-1,5.731,-1,.084,.76,.104,gilt);box(-1,5.823,-1,.56,.09,.092,gilt)
      })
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
