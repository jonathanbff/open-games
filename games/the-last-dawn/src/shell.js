import {PI,TAU,sin,cos,sqrt,min,max} from './model.js'
import {elevationSkin} from './evolution.js'

// The large masses are exactly those of the construction model, in walking
// coordinates. All surfaces near the passage and the courtyard are separate.
export const skin=elevationSkin

export function shell(m,year){
  const early=year===537,modern=year===2026,signs=[-1,1]
  const at=m.at.bind(m),box=m.box.bind(m),rod=m.rod.bind(m),surface=m.surface.bind(m)
  const block=m.obstacle.bind(m)
  const ivory=0xfff3dc,limestone=0xe7cdae,umber=0xab795d,black=0x41382d,gilt=0xf8cb72,
    ochre=0xdbac73,lead=0xa6b0b7,red=0xc47859,walnut=0x99532c,cream=0xf8e9cb
  const wall=early?'ashlar':modern?'plaster':'roman',paint=early?ivory:modern?0xda9172:0xd99175
  function radial(n,fn,offset=0){
    for(let i=0;i<n;i++)at(0,0,0,i*TAU/n+offset,()=>fn(i))
  }
  // Tangent boxes with a common centre closely follow a convex polygon.
  function round(x,z,r,n=8,phase=0){
    at(x,0,z,phase,()=>{
      for(let i=0;i<n;i++)at(0,0,0,i*PI/n,()=>block(0,0,2*r,2*r*Math.tan(PI/(2*n))))
    })
  }
  // Ground-level footprint of elevationSkin, excluding the nave and aisles.
  // The church's side towers, apse and projecting foundations extend past
  // the navigation core. Leave the centre of the west wall to the doorway.
  for(const s of signs){
    block(s*34.35,0,2.05,69.21)
    block(s*34.05,-31.02,8.86,9.15)
    block(s*34.05,37.39,8.86,9.15)
    block(s*34.14,39.59,1.27,10.22)
    block(s*21.19,-35.18,27.01,2.14)
    for(const e of signs){
      block(s*35.63,e*17.8,2.17,7.97)
      if(!early)for(const t of signs)block(s*37.82,e*17.84+t*2.51,8.01,2.29)
    }
    if(!early){
      for(const x of [11.41,25.82])block(s*x,-38.24,5.64,10.054)
      for(const x of [10.86,24.61])block(s*x,52.3,3.48,5.56)
    }
  }
  for(let j=-2;j<=2;j++)at(0,0,-35,PI+j*PI/5,()=>block(0,4.48,6.21,9.41))
  round(-39.47,-28,7.15)
  block(40.33,33.15,13.01,14.55)
  if(modern){
    for(const [x,z] of [[37.3,-39.6],[-36.56,-40],[-37.92,47.7],[37.92,47.7]])block(x,z,7.07,7.07)
    for(const [x,z,r] of [[52,-20,10.81],[53,2,10.29],[54,21,8.49]])round(x,z,r*cos(PI/8),4)
  }

  // Local coordinates of the front of a bay: the visitor is on the +z side.
  function archivolt(x,y,z,r,rise,w,d,k='ashlar',c=ivory,n=20){
    const xy=(u,t)=>[x+(r+t*w)*cos(u*PI),y+(rise+t*w)*sin(u*PI)]
    for(const s of signs)surface(n,1,(u,t)=>[...xy(u,t),z+s*d/2],k,c)
    for(const edge of [0,1])surface(n,1,(u,t)=>[...xy(u,edge),z+d*(t-.5)],k,c)
  }
  function voussoirs(y,z,r,rise,w,n=21){
    for(let j=0;j<n;j++){
      const k=j%2?'roman':'ashlar'
      surface(2,1,(u,t)=>{
        const a=PI*(j+.019+.962*u)/n
        return [(r+t*w)*cos(a),y+(rise+t*w)*sin(a),z]
      },early?'ashlar':k,early?(j%2?limestone:ivory):(j%2?red:ivory))
    }
  }
  function haunches(w,top,y,r,rise,z,depth,k,c){
    // Stock over an open arch, returning to its curved soffit.
    for(const s of signs){
      surface(22,1,(u,t)=>{
        const h=y+rise*sin(PI*u)
        return [r*cos(u*PI),h+(top-h)*t,z+depth*s/2]
      },k,c)
      if(w>2*r)box(s*(w/4+r/2),(y+top)/2,z,w/2-r,top-y,depth,k,c)
    }
    surface(22,1,(u,t)=>[r*cos(PI*u),y+rise*sin(PI*u),z+depth*(t-.5)],k,c)
  }
  function fanlight(y,z,r,rise,pane='pane',hue=0x7b969c,n=7){
    surface(22,1,(u,t)=>[r*cos(PI*u),y+t*rise*sin(PI*u),z],pane,hue)
    for(let i=1;i<n;i++){
      const a=i*PI/n
      rod([0,y,z+.027],[r*cos(a),y+rise*sin(a),z+.027],.026,'iron',0x908777,5)
    }
    for(const f of [.44,.77])archivolt(0,y,z+.038,r*f,rise*f,.042,.069,'iron',black,14)
    box(0,y-.019,z+.022,r*2+.13,.069,.142,'ashlar',ivory)
  }
  function shield(x,y,z,r,rosette=false){
    // Geometric inlay. No epigraphic text is invented for the lost facade.
    for(const [scale,rate,k,c] of [[1,0,'ashlar',ivory],[.858,.025,'green',cream],[.747,.039,'purple',cream]])
      surface(24,1,(u,t)=>[x+scale*r*t*cos(TAU*u),y+scale*r*t*sin(TAU*u),z+rate],k,c)
    if(rosette){
      for(let i=0;i<8;i++){
        const a=i*PI/4
        surface(6,1,(u,t)=>{
          const dx=.63*r*u,dy=.13*r*sin(PI*u)*(2*t-1)
          return [x+dx*cos(a)-dy*sin(a),y+dx*sin(a)+dy*cos(a),z+.05]
        },'ashlar',ivory)
      }
    }else for(const s of signs)for(const d of [[s,0],[0,s]])
      rod([x,y,z+.068],[x+r*d[0]*.563,y+r*d[1]*.563,z+.068],r*.075,'brass',gilt,6,r*.141)
    m.sphere(x,y,z+.069,.139*r,.139*r,.157*r,'brass',gilt,7)
  }
  function leaves(w,h,z,detailed=true){
    // Paired timber-and-metal doors with individually bordered coffers.
    for(const s of signs){
      const width=.5*w-.018
      box(s*w*.25,h/2,z,width,h,.183,'timber',walnut)
      const x=s*w*.25
      for(const t of signs)box(x+t*(width*.5-.084),h*.5,z+.114,.136,h,.065,'timber',0xd8a363)
      const rows=detailed?4:3
      for(let i=0;i<rows;i++){
        const y=h*(i+.5)/rows
        box(x,y,z+.102,width-.224,h/rows-.18,.061,'iron',umber)
        box(x,y,z+.14,width-.332,h/rows-.307,.068,'timber',0xc8834a)
        if(detailed)for(const a of signs)for(const b of signs)
          m.sphere(x+a*(width/2-.092),y+b*(h/(2*rows)-.178),z+.162,.045,.044,.034,'brass',gilt,6)
      }
      for(let i=0;i<=rows;i++)box(x,min(h-.073,max(.073,h*i/rows)),z+.139,width-.021,.113,.055,'brass',0xa47138)
      box(s*.196,1.34,z+.194,.205,.305,.072,'brass',gilt)
      m.ring(s*.196,1.264,z+.276,.109,.021,'brass',0xdcac6d,12,true)
      m.sphere(s*.196,1.377,z+.255,.056,.048,.072,'brass',gilt,7)
    }
  }
  function portal(w,h,z,open,rich=true){
    const r=w/2,arc=r*.839
    if(!open)leaves(w,h,z-.062,rich)
    for(const s of signs){
      for(const [d,b,depth,k,c] of [[.085,.17,.127,'stone',ivory],[.194,.056,.164,'green',cream],
        [.29,.138,.24,'ashlar',ivory],[.389,.061,.19,'purple',ivory],[.451,.068,.225,'ashlar',cream]])
        box(s*(r+d),h/2,z+.047,b,h,depth,k,c)
      for(const y of [.16,h-.15])box(s*(r+.265),y,z+.044,.534,.298,.41,'stone',limestone)
    }
    box(0,h+.155,z+.041,w+1.06,.31,.439,'stone',ivory)
    box(0,h+.339,z+.06,w+1.224,.1,.559,'green',cream)
    box(0,h+.415,z+.061,w+1.312,.07,.616,'ashlar',ivory)
    fanlight(h+.483,z+.042,r+.151,arc)
    archivolt(0,h+.483,z+.081,r+.14,arc,.238,.272)
    if(rich)voussoirs(h+.483,z+.219,r+.155,arc+.008,.196)
  }
  function halfWindow(z,y,w,h){
    const r=w*.5,sy=y+h-r
    box(0,(sy+y)/2,z,w,sy-y,.059,'pane',0x8e9695)
    fanlight(sy,z+.025,r,r,'pane',0x929fa0,5)
    archivolt(0,sy,z+.08,r,r,.163,.189,'ashlar',cream,14)
    for(const side of signs)box(side*(r+.077),(sy+y)/2,z+.073,.167,sy-y,.186,'ashlar',cream)
    box(0,y-.068,z+.087,w+.54,.173,.33,'ashlar',ivory)
    for(let i=1;i<6;i++)box((i/6-.5)*w,(sy+y)/2,z+.081,.036,sy-y,.044,'iron',0x6d6053)
    for(let i=y+.48;i<sy;i+=.501)box(0,i,z+.084,w,.033,.051,'iron',0x695948)
  }
  // Four dressed edges and a deep return keep the portal legible from the
  // dark passage as well as from the garden. Only the axial leaf is open.
  function passage(w,h,depth,xWidth,top,k,c){
    for(const s of signs){
      const side=(xWidth-w)/2
      box(s*(side+w)/2,top/2,0,side,top,depth,k,c)
      block(s*(side+w)/2,0,side,depth+.454)
    }
    box(0,(h+top)/2,0,w,top-h,depth,k,c)
  }
  function dados(width,z){
    for(const [y,h,d,k,c] of [[.144,.288,.218,'stone',limestone],[.37,.162,.17,'green',ivory],
      [.49,.082,.148,'stone',cream],[2.92,.193,.15,'green',ivory],[3.076,.134,.219,'stone',cream],
      [5.69,.082,.146,'ashlar',cream],[5.89,.26,.19,'stone',ivory],[6.096,.143,.327,'ashlar',ivory]])
      box(0,y,z,width,h,d,k,c)
    for(let i=-1;i<=1;i++){
      const x=i*width/3
      box(x,1.648,z+.043,width/3-.113,2.223,.139,'green',ivory)
      box(x,1.648,z+.051,width/3-.185,2.141,.163,i?'stone':'purple',ivory)
    }
  }
  function chandelier(y){
    const r=.637
    rod([0,y+1.12,0],[0,9.933,0],.021,'iron',black)
    for(const h of [y,y-.137])m.ring(0,h,0,r,.031,'brass',gilt,27)
    radial(9,i=>{
      if(i%3===0)rod([0,y,r],[0,y+1.16,0],.015,'brass',gilt,5)
      box(0,y-.077,r,.033,.157,.025,'brass',gilt)
      m.cyl(0,y+.074,r,.052,.123,'plain',0xf3cb8b,.094,9)
    })
    m.sphere(0,y+1.135,0,.081,.105,.081,'brass',gilt,8)
  }
  function exonarthex(){
    const w=7.46,half=4.5*w,back=44.985,front=49.023,face=49.893
    const mid=(back+front)/2,run=(front-back)/2
    for(const s of signs){
      box(s*34.075,5.47,39.56,1.042,10.94,10.1,wall,paint)
      box(s*(half+.396),5.48,47.237,.804,10.96,5.54,wall,paint)
      block(s*(half+.396),47.237,.836,5.54)
      at(s*(half-.072),0,mid,-s*PI/2,()=>dados(run*2,0))
      at(s*(half+.814),0,mid,s*PI/2,()=>halfWindow(0,3.133,1.81,4.138))
    }
    at(0,0,back-.134,0,()=>passage(4.1,5.38,.268,half*2,11.01,'ashlar',ivory))
    at(0,0,(face+front)/2,0,()=>passage(4.18,5.396,face-front,half*2,10.967,wall,paint))
    for(let i=-4;i<=4;i++)at(i*w,0,0,0,()=>{
      // The five doors to the inner narthex have a different rhythm from
      // the triple opening and lateral entrances looking onto the court.
      const j=Math.abs(i),outerDoor=j<2||j===4
      at(0,0,back,0,()=>{
        if(j%2===0)portal(j?3.16:4.1,j?4.802:5.38,0,!j)
        else dados(w,0)
      })
      at(0,0,front,PI,()=>{
        if(outerDoor)portal(j?3.2:4.18,j?4.812:5.396,0,!j)
        else {dados(w,0);halfWindow(.02,3.21,2.78,4.68)}
      })
      // Groin vault with transverse ribs and inlaid diagonal seams.
      at(0,0,mid,0,()=>{
        const vault=(a,b)=>[a*w/2,6.18+3.728*sqrt(max(0,1-min(a*a,b*b))),b*run]
        surface(24,24,(u,t)=>vault(2*u-1,2*t-1),'plaster',modern?0xccc1aa:0xd8c7ac)
        for(const side of signs)surface(22,1,(u,t)=>{
          const f=sin((u-.5)*PI),[x,y,z]=vault(f,side*f)
          return [x+.072*(2*t-1),y-.074,z]
        },'ashlar',limestone)
        chandelier(j?5.224:6.704)
      })
      at(0,0,face,0,()=>{
        if(outerDoor)portal(j?3.2:4.18,j?4.812:5.396,0,!j)
        else{
          for(const s of signs)at(s*1.423,0,0,0,()=>halfWindow(.028,1.761,2.17,4.989))
          for(const y of [.307,1.36,1.587])box(0,y,.061,w,y<1?.597:.128,.322,'ashlar',limestone)
        }
        const sy=6.317
        archivolt(0,sy,.089,3.021,2.924,.425,.322,wall,paint)
        voussoirs(sy,.26,3.04,2.94,.392,31)
        archivolt(0,sy,.089,2.88,2.79,.131,.407)
        for(const s of signs){
          box(s*3.273,sy/2,.06,.482,sy,.227,'ashlar',limestone)
          box(s*3.259,.462,.135,.638,.924,.422,'ashlar',ivory)
          box(s*3.259,6.229,.133,.643,.329,.462,'ashlar',ivory)
          shield(s*2.877,8.931,.061,.358,modern)
        }
      })
    })
    for(let i=0;i<10;i++)at(-half+i*w,0,mid,PI/2,()=>{
      archivolt(0,6.18,0,run-.223,3.421,.273,.362,'ashlar',cream,24)
      for(const s of signs){
        const x=s*(run-.207)
        box(x,3.092,0,.412,6.18,.617,'stone',ivory)
        for(const y of [.397,3.086,5.982])box(x,y,0,.537,.208,.774,'ashlar',limestone)
        block(x,0,.447,.638)
      }
    })
    for(const [y,h,d,k,c] of [[10,.178,.21,'ashlar',cream],[10.39,.523,.19,wall,paint],[10.74,.176,.409,'ashlar',ivory],[10.97,.321,.64,'ashlar',limestone],[11.186,.168,.738,'lead',lead]])
      box(0,y,face-.062,68.75,h,d,k,c)
    for(let j=-82;j<=82;j++)box(j*.41,10.56,face+.101,.213,.196,.213,'ashlar',ivory)
    box(0,.006,47.331,half*2,.012,5.258,'flags',0xe5d4b7)
    for(const s of signs){
      box(0,.013,mid+s*1.463,half*2,.018,.115,'green',cream)
      box(0,.013,mid+s*1.601,half*2,.018,.074,'purple',cream)
    }
  }

  function shaft(x,z,r,h){
    at(x,0,z,0,()=>{
      block(0,0,2.78*r,2.78*r)
      box(0,.122,0,r*2.739,.242,r*2.739,'stone',ivory)
      m.skin(0,0,0,[[r*1.28,.225],[r*1.31,.292],[r*1.13,.333],[r*1.19,.373],[r,.455]],'stone',cream,18)
      m.cyl(0,(h-.964+.446)/2,0,r,h-.964-.446,'stone',early?ivory:0xe2d6bb,r*.856,20,true)
      m.cyl(0,h-.914,0,r*1.017,.184,'ashlar',limestone,r*.963,18)
      // Fluted basket and leaf tips below a square impost.
      surface(36,6,(u,t)=>{
        const a=TAU*u,k=1+.429*t*t+.126*sin(t*PI)*sin(6*a)**2
        return [r*k*sin(a),h-.832+.703*t,r*k*cos(a)]
      },'stone',ivory)
      radial(9,()=>{
        rod([0,h-.641,r],[0,h-.269,r*1.404],r*.014,'ashlar',limestone,5,r*.098)
      })
      box(0,h-.11,0,r*2.901,.242,r*2.901,'stone',cream)
    })
  }
  function pier(x,h){
    box(x,h/2,0,1.084,h,1.048,'ashlar',cream)
    for(const y of [.238,h-.219])box(x,y,0,1.333,.429,1.293,'stone',limestone)
    box(x,1.01,0,1.183,.087,1.158,'green',ivory)
    block(x,0,1.331,1.267)
  }
  function portico(w,n,west=false){
    const d=w/n,spring=4.423,arc=1.473,top=6.797
    const wallZ=-5.046
    for(let i=0;i<=n;i++){
      const x=d*i-w/2
      if(i%3===0){if(!west||i&&i<n)pier(x,spring)}
      else shaft(x,0,.327,spring)
      // Tie beams support the tiled underside of each covered walk.
      box(x,6.314,-2.468,.154,.276,4.762,'timber',0xa67449)
      if(i===n)break
      at(x+d/2,0,0,0,()=>{
        haunches(d,top,spring,d/2,arc,0,.727,wall,paint)
        archivolt(0,spring,0,d/2-.085,arc-.075,.347,.854,'ashlar',limestone)
        voussoirs(spring,.435,d/2-.07,arc-.058,.319,17)
        if(i===Math.floor(n/2)){
          const gap=west?3.26:2.962
          // Leave a way to reach the north and south exterior as well as
          // the central western propylon, without crossing the colonnades.
          at(0,0,wallZ,0,()=>{
            for(const s of signs){
              box(s*(gap+d)/4,2.431,0,(d-gap)/2,4.862,.777,'ashlar',cream)
              block(s*(gap+d)/4,0,(d-gap)/2,.826)
            }
            haunches(d,top,4.862,gap/2,1.329,0,.777,'ashlar',cream)
            archivolt(0,4.862,0,gap/2,1.329,.241,1.011)
            for(const s of signs){
              box(s*(gap/2+.134),2.432,0,.268,4.86,.962,'ashlar',ivory)
              box(s*(gap/2+.134),4.711,0,.41,.266,1.1,'stone',ivory)
            }
          })
        }else{
          box(0,top/2,wallZ,d,top,.777,wall,paint)
          block(0,wallZ,d,.947)
          for(const s of signs){
            if(west&&s<0&&Math.abs(i-(n-1)/2)===1)continue
            at(0,0,wallZ+s*.392,s>0?0:PI,()=>halfWindow(.017,2.838,1.301,2.774))
          }
        }
        if(i%3===0){
          box(-d/2,top/2,wallZ,.613,top,1.104,'ashlar',limestone)
          block(-d/2,wallZ,.625,1.117)
        }
      })
    }
    for(const f of [0,wallZ]){
      box(0,6.364,f,w,.13,.951,'ashlar',ivory)
      box(0,6.746,f,w+.042,.23,1.064,'ashlar',ivory)
    }
    for(let j=0;j<10;j++)box(0,6.538,-j*.504,w,.17,.493,'timber',0xc3a072)
    box(0,6.872,-2.496,w+.303,.251,6.38,'lead',lead)
    for(let j=0;j<=n*3;j++)box(w*(j/(n*3)-.5),7.017,-2.496,.043,.061,6.363,'lead',ivory)
    box(0,.004,-2.51,w,.011,5.262,'flags',cream)
  }
  function phiale(){
    // Paul the Silentiary describes a veined Iasian bowl fed by a bronze
    // pipe. Its profile is hypothetical and it is offset to clear the walk.
    at(-4.7,0,68.5,0,()=>{
      round(0,0,3.048)
      m.cyl(0,.071,0,3.03,.129,'stone',ivory,3.03,48)
      m.cyl(0,.182,0,2.717,.119,'green',ivory,2.717,48)
      m.skin(0,0,0,[[2.49,.219],[2.476,.287],[2.327,.408],[2.362,.643],
        [2.47,.736],[2.47,.806],[2.393,.867],[2.208,.88],[2.149,.809],[2.047,.537]],'stone',0xdbc3af,56)
      m.ring(0,.699,0,2.423,.038,'purple',ivory,48)
      m.cyl(0,.729,0,2.145,.025,'pool',0x90cbc4,2.145,56)
      m.skin(0,0,0,[[.586,.61],[.551,.861],[.378,.992],[.254,1.162],[.231,1.493],
        [.351,1.624],[.981,1.864],[1.176,2.016],[1.205,2.137],[1.06,2.153],[.97,2.007]],'purple',0xffdac0,36)
      m.ring(0,2.059,0,1.187,.038,'brass',gilt,42)
      m.cyl(0,2.099,0,1.074,.022,'pool',0xc9dedd,1.074,42)
      m.skin(0,2.02,0,[[.196,.008],[.21,.136],[.13,.241],[.096,.684],[.138,.769],[.128,.799]],'brass',gilt,14)
      m.sphere(0,2.881,0,.134,.192,.134,'brass',gilt,12)
      radial(8,i=>{
        const upper=i%2===0
        m.cyl(0,2.159,1.137,.052,.038,'brass',gilt,.059,8)
        // Parabolic streams discharge into the two basins.
        for(let j=0;j<(upper?2:1);j++){
          const p=t=>[0,(j?2.689:2.138)+(j?.174:.109)*t-(j?.757:1.52)*t*t,(j?.052:1.149)+(j?.551:.651)*t]
          if(j)rod([0,2.69,0],[0,2.69,.14],.037,'brass',gilt)
          for(let a=0;a<7;a++)rod(p(a/7),p((a+1)/7),.019-.0013*a,'pool',0xe6ffff,5)
          const [x,,z]=p(1)
          for(const r of [.073,.157])m.ring(x,j?2.111:.744,z,r,.007,'pool',0xdeffff,16)
        }
      })
    })
  }
  function atrium(){
    // Three porticoes. Piers alternate with pairs of columns. There are
    // about 42 m from the exonarthex to the outer face of the west gate.
    const half=28.6,back=85.2,first=50.1
    at(0,0,back,PI,()=>portico(half*2,15,true))
    for(const side of signs){
      at(side*half,0,(back+first)/2,-side*PI/2,()=>portico(back-first,9))
      // Return the wall, entablature and ceiling around each corner.
      at(side*half,0,back,0,()=>{
        box(side*5.046,3.396,2.718,.777,6.792,5.436,wall,paint)
        box(side*2.335,3.396,5.046,4.671,6.792,.777,wall,paint)
        block(side*5.046,2.718,.811,5.46)
        block(side*2.335,5.046,4.684,.805)
        box(side*2.727,6.636,2.736,5.438,.53,5.473,'ashlar',limestone)
        box(side*2.82,6.918,2.82,5.759,.224,5.759,'lead',lead)
        box(side*2.53,.006,2.53,5.11,.012,5.11,'flags',cream)
        for(const s of [0,side*PI/2])at(0,0,0,s,()=>at(s? -side*2.686:side*2.686,0,5.469,0,()=>halfWindow(0,2.825,1.361,2.816)))
      })
      // Flanking leaves and their high frontispiece frame the axial entrance.
      at(side*3.882,0,90.767,0,()=>{
        portal(2.269,4.247,0,false,false)
        for(const s of signs){
          box(s*1.874,3.821,.051,.618,7.641,.934,'ashlar',cream)
          box(s*1.874,.341,.067,.771,.682,1.074,'ashlar',limestone)
          box(s*1.874,6.696,.067,.784,.433,1.11,'stone',ivory)
          block(s*1.874,.051,.704,1.056)
        }
      })
    }
    at(0,0,90.417,0,()=>{
      box(0,7.216,0,12.08,1.435,1.47,wall,paint)
      for(const y of [6.843,7.757,8.095])box(0,y,0,12.733,.234,1.914,'stone',ivory)
      box(0,8.262,0,13.184,.17,2.401,'lead',lead)
      shield(0,7.42,.739,.422)
      for(const s of signs)box(s*3.623,6.526,.053,4.035,.39,1.317,'ashlar',limestone)
      archivolt(0,4.862,.313,1.652,1.336,.314,1.128,'stone',ivory)
      voussoirs(4.862,.887,1.683,1.376,.258)
    })
    phiale()
    // The court is paved flush. Small pieces of coloured stone line the
    // processional route instead of a raised exhibition plinth.
    box(0,.009,67.592,57.23,.017,35.236,'flags',0xe9d8c1)
    for(const s of signs){
      for(const [x,w,k] of [[1.212,.077,'green'],[1.325,.119,'stone'],[1.439,.059,'purple']])
        box(s*x,.021,67.59,w,.013,35.28,k,ivory)
      box(s*26.834,.022,67.59,.14,.013,35.23,'green',ivory)
    }
  }
  function sadirvan(){
    // Mahmud I's ablution fountain. The octagonal eaves, metal grille and
    // taps are modelled in relief, without fabricating sacred inscriptions.
    at(19,0,61.5,0,()=>{
      m.cyl(0,.013,0,7.554,.026,'flags',ivory,7.554,48)
      round(0,0,3.233)
      m.cyl(0,.147,0,3.226,.255,'stone',ivory,3.226,32)
      m.skin(0,0,0,[[3.224,.243],[3.209,.425],[3.038,.457],[2.968,.32],[2.318,.341],
        [2.314,.525],[2.376,.564],[2.38,1.914],[2.482,2.013],[2.497,2.118],[2.362,2.164]],'stone',ivory,32)
      m.cyl(0,2.182,0,2.323,.085,'pool',0x92bfb7,2.323,32)
      for(const y of [.654,1.881,2.118,3.936,4.096])m.ring(0,y,0,y<2?2.392:2.346,.026,'brass',gilt,40)
      radial(16,()=>{
        box(0,1.226,2.369,.591,.943,.087,'green',ivory)
        box(0,1.224,2.419,.478,.838,.055,'stone',ivory)
        m.sphere(0,1.226,2.474,.123,.126,.071,'brass',gilt,10)
        rod([0,1.226,2.46],[0,1.226,2.737],.036,'brass',gilt,9)
        rod([0,1.231,2.732],[0,1.144,2.732],.039,'brass',gilt,9)
        rod([0,1.232,2.632],[0,1.349,2.632],.016,'brass',gilt,7)
        rod([-.056,1.348,2.632],[.056,1.348,2.632],.019,'brass',gilt,7)
        for(let j=-3;j<=3;j++)box(j*.13,3.064,2.306,.019,1.838,.026,'iron',black)
        for(const s of signs)for(let i=0;i<3;i++)rod([s*.429,2.111+i*.608,2.318],[-s*.429,2.719+i*.608,2.318],.014,'brass',ochre,5)
        box(.449,3.138,2.306,.041,2.113,.051,'brass',gilt)
      })
      m.cyl(0,4.187,0,2.594,.266,'timber',black,2.667,16)
      m.cyl(0,4.433,0,2.728,.26,'lead',lead,2.168,16)
      m.cyl(0,4.869,0,2.193,.738,'lead',lead,.046,16)
      radial(8,()=>shaft(0,5.62,.282,5.64),PI/8)
      const half=5.62*sin(PI/8)
      radial(8,()=>at(0,0,5.62*cos(PI/8),0,()=>{
        archivolt(0,5.641,0,half,.628,.162,.31,'brass',gilt)
        for(const y of [5.82,6.23])box(0,y,0,half*1.982,.067,.055,'iron',black)
      }))
      at(0,0,0,PI/8,()=>{
        for(const [y,r,h,k,c] of [[6.417,5.981,.224,'timber',black],[6.613,6.149,.223,'brass',gilt],
          [6.809,7.888,.211,'timber',0x87533c],[6.951,8.232,.126,'brass',ochre]])
          m.cyl(0,y,0,r,h,k,c,r,8)
        m.cyl(0,7.783,0,8.346,1.566,'lead',lead,3.705,8)
      })
      for(let j=0;j<6;j++)m.ring(0,6.696,0,5.55+j*.32,.024,'brass',gilt,48)
      surface(48,16,(u,t)=>[3.727*cos(t*PI/2)*sin(u*TAU),8.546+2.829*sin(t*PI/2),3.727*cos(t*PI/2)*cos(u*TAU)],'lead',lead)
      radial(24,()=>surface(1,14,(u,t)=>[.075*(u-.5),8.56+2.832*sin(t*PI/2),3.751*cos(t*PI/2)],'lead',ivory))
      m.cyl(0,11.952,0,.171,1.362,'brass',gilt,.023,12)
      for(const [h,r] of [[11.586,.232],[11.983,.16],[12.238,.086]])m.sphere(0,h,0,r,r,r,'brass',gilt,11)
    })
  }
  function forecourt(){
    // The lost atrium is absent from the present-day visit. A flush
    // limestone apron continues out to the paved paths of the square.
    box(0,.004,55.143,68.51,.012,10.51,'flags',0xded7c9)
    box(0,.004,74.651,17.036,.012,28.516,'flags',0xe5dfd3)
    box(18.953,.004,64.952,20.87,.012,9.108,'flags',0xe1d8c8)
    for(const s of signs){
      box(s*8.415,.011,74.651,.198,.018,28.516,'stone',0x958576)
      box(s*6.273,.011,74.651,.109,.018,28.516,'stone',limestone)
      box(s*21.344,.011,60.339,25.652,.018,.145,'stone',0x948777)
    }
    for(let j=0;j<6;j++){
      const z=62.126+4.911*j
      box(0,.012,z,16.921,.016,.106,'stone',0xb7ae9d)
    }
    for(let j=0;j<11;j++)box(0,.007,88.998+.193*j,17.035-.779*j,.013,.193,'flags',0xd8cfc0)
    sadirvan()
  }
  // External casing of the northwest gallery ramp. The complete precinct
  // registers this footprint before it builds the surrounding streets.
  if(!m.bounds?.some(b=>b.x===-39&&b.z===35.55))block(-39,35.55,10.78,10.63)
  at(-39,0,35.55,0,()=>{
    box(0,9.36,0,10.719,18.72,10.57,wall,paint)
    for(const y of [.415,1.044,9.173,17.733,18.367])
      box(0,y,0,10.866,y<.5?.824:.243,10.767,'ashlar',limestone)
    box(0,18.664,0,11.079,.29,10.914,'ashlar',ivory)
    box(0,18.898,0,11.349,.229,11.229,'lead',lead)
    for(let i=-4;i<=4;i++)box(i*1.28,19.041,0,.039,.066,11.232,'lead',ivory)
    for(const face of [-PI/2,0,PI])at(0,0,0,face,()=>{
      const d=face<0?5.382:5.296
      for(const f of signs){
        box(f*4.79,9.556,d,.572,17.195,.194,'ashlar',limestone)
        for(const level of [4.469,12.849])at(f*1.834,0,d,0,()=>halfWindow(.008,level+f*.657,1.032,2.97))
      }
    })
  })
  exonarthex()
  if(modern)forecourt()
  else atrium()
}
