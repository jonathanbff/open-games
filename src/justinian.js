import {PI,TAU,sin,cos,rng,G} from './model.js'

// Procopius, Buildings I.1.65 attests the silver in the sanctuary. Paul's
// descriptions of the church and ambo belong to the *rebuilt* church of 562/3.
// Use that later witness as an analogy, never as a measured record of 537.
// The whole liturgical ensemble can be excluded together, including its lights.
export function justinian(m,rich=true){
  if(!rich)return
  const at=m.at.bind(m),box=m.box.bind(m),rod=m.rod.bind(m),sheet=m.surface.bind(m)
  const pair=[-1,1],rnd=rng(537),silver=0xbad7ff,ivory=0xfff3dc,gilt=0xffdf93
  const silverwork='metal',gold='brass',front=-23.45,base=.36
  function orbit(n,fn,phase=0){
    for(let i=0;i<n;i++)fn(phase+TAU*i/n,i)
  }
  // A small relief with splayed terminals, edged in gilt. A radial profile
  // permits more detail at the centre without expensive torus geometry.
  function cross(x,y,z,r,mat=gold,color=gilt,stipe=1){
    for(const s of pair){
      const lower=s<0?stipe:1
      for(const vertical of [true,false]){
        const a=vertical?[0,lower*s,0]:[s,0,0]
        const tip=[x+a[0]*r,y+a[1]*r,z]
        rod([x,y,z],tip,r*.124,mat,color,8,r*.213)
        if(r>.15)m.sphere(...tip,(vertical?.222:.054)*r,(vertical?.054:.222)*r,.22*r,mat,color,7)
      }
    }
    m.sphere(x,y,z,.224*r,.224*r,.249*r,silverwork,silver,7)
  }
  function medallion(x,y,z,r,gem='purple'){
    sheet(20,1,(u,t)=>[x+r*t*cos(TAU*u),y+r*t*sin(TAU*u),z+.018*(1-t*t),.5+.5*t*cos(TAU*u),.5+.5*t*sin(TAU*u)],gem)
    sheet(20,2,(u,t)=>{
      const d=r*(.86+.18*t)
      return [x+d*cos(TAU*u),y+d*sin(TAU*u),z+.106*r*sin(PI*t)]
    },gold,gilt)
    cross(x,y,z+.015,r*.625)
  }
  // Silver-sheathed shafts, turned bases and curved, lobed basket capitals.
  function column(x,z,r,h){
    at(x,0,z,0,()=>{
      box(0,r*.34,0,3*r,r*.68,3*r,'stone',ivory)
      m.skin(0,0,0,[[1.42*r,.6*r],[1.45*r,.95*r],[1.16*r,1.15*r],
        [1.28*r,1.38*r],[r,1.67*r],[r,h*.29],[.86*r,h-2.3*r],
        [1.04*r,h-2.17*r],[.89*r,h-1.94*r]],silverwork,silver,18)
      for(const y of [r*1.37,h-2.22*r])m.cyl(0,y,0,y>h/2?r*1.06:r*1.31,r*.18,gold,gilt,undefined,18,true)
      sheet(40,5,(u,t)=>{
        const a=u*TAU,flute=sin(a*6)**2
        const d=r*(.98+.63*t*t+.16*flute*sin(PI*t))
        return [sin(a)*d,h-r*(2.04-1.71*t),cos(a)*d,6*u,t]
      },silverwork,silver)
      orbit(12,a=>{
        const bx=sin(a)*r,bz=cos(a)*r
        rod([bx*1.065,h-r*1.61,bz*1.065],[bx*1.58,h-r*.46,bz*1.58],.018,gold,gilt,5,.031)
      })
      box(0,h-.186*r,0,3.18*r,.39*r,3.18*r,silverwork,silver)
    })
  }
  // Small warm glass cups for the oil. The "glass" id is reserved for windows.
  function cup(x,y,z,size=1){
    m.skin(x,y,z,[[.014,-.122],[.048,-.077],[.068,.025],[.095,.103]],'skin',0xf5aa56,8)
    m.cyl(x,y+.025,z,.078,.052,silverwork,silver,.088,8,true)
    m.cyl(x,y+.108,z,.073,.009,'fire',undefined,.073,8)
    m.flare(x,y+.163,z,size)
  }
  function lampTree(x,y,z){
    m.skin(x,y,z,[[.18,0],[.216,.081],[.11,.157],[.058,.25],[.026,1.36]],silverwork,silver,10)
    for(const [n,r,h] of [[6,.376,.433],[3,.239,.856]]){
      orbit(n,a=>{
        const dx=r*cos(a),dz=r*sin(a)
        rod([x,y+h-.127,z],[x+dx,y+h,z+dz],.022,silverwork,silver,5)
        cup(x+dx,y+h,z+dz,.93)
      })
    }
    cup(x,y+1.31,z,.94)
    m.light(x,y+.88,z,6.1)
  }
  function pluteus(w,h=1.14){
    const y=.5*h
    box(0,y,0,w,h,.142,silverwork,silver)
    for(const s of pair){
      box(0,y+s*(y-.066),0,w,.126,.236,silverwork,silver)
      box(0,y+s*(y-.131),0,w,.028,.253,gold,gilt)
      box(s*(w/2-.104),y,0,.14,h,.19,silverwork,silver)
      for(const t of pair){
        rod([s*(w*.47-.033),y,.079],[0,y+t*h*.4,.079],.037,silverwork,silver,6)
        rod([s*(w*.43-.03),y,.084],[0,y+t*h*.348,.084],.014,gold,gilt,5)
      }
    }
    medallion(0,y,.083,.299)
  }
  function bema(){
    // Three shallow risers. Keep the floor-level visitor at the western step.
    for(let i=0;i<3;i++){
      const d=12.26-.218*i
      box(0,.06+.12*i,-35+d*.5,15.55-i*.369,.12,d,'stone',ivory)
      box(0,.086+.12*i,-35+d,15.56-i*.369,.018,.012,'green')
    }
    m.obstacle(0,-28.87,15.55,12.26)
    m.shade(0,0,front,10.4,2.6)
    // Concentric seats of the clergy, tucked inside the polygonal apse.
    at(0,0,-35,0,()=>{
      const sweep=(r1,r2,y1,y2,k,c)=>sheet(54,1,(u,t)=>{
        const r=r1+(r2-r1)*t,a=(u-.5)*PI
        return [r*sin(a),y1+(y2-y1)*t,-r*cos(a),u*25,t]
      },k,c)
      sweep(0,3.23,base,base,'stone',ivory)
      for(let j=0;j<7;j++){
        const r=3.23+.51*j,h=base+.276*j
        sweep(r,r,h,h+.24,'stone',ivory)
        sweep(r-.033,r-.033,h+.239,h+.277,j===6?silverwork:'green',j===6?silver:ivory)
        sweep(r-.033,r+.511,h+.276,h+.276,j===6?silverwork:'stone',j===6?silver:ivory)
        for(const s of pair)sheet(1,1,(u,t)=>[s*(r+u*.511),base+(h+.276-base)*t,0],'stone',ivory)
      }
      sweep(6.72,6.76,2.292,2.953,silverwork,silver)
      sweep(6.72,6.87,2.927,2.977,gold,gilt)
      for(let j=-6;j<=6;j++)at(0,0,0,j*PI/13,()=>{
        const h=j===0?1.85:.705
        box(0,2.28+h/2,-6.74,1.5,h,.17,silverwork,silver)
        for(const s of pair)box(s*.738,2.32+h/2,-6.574,.078,h+.137,.22,gold,gilt)
        if(!j){
          box(0,3.985,-6.581,1.653,.15,.247,gold,gilt)
          medallion(0,3.42,-6.616,.37)
        }
      })
      for(let i=-4;i<=4;i++)at(0,0,0,i*PI/9,()=>m.obstacle(0,-3.51,2.51,7.02))
    })
  }
  function screen(){
    at(0,base,front,0,()=>{
      // Eight shafts across the front and two additional shafts per return.
      // The two smaller lateral openings supplement the central passage.
      const h=3.637,bays=[1.28,3.18,5.08,6.98]
      function beam(w){
        box(0,h+.275,0,w,.55,.31,silverwork,silver)
        for(const side of pair){
          box(0,h+.275+.25*side,0,w+.07,.089,.416,gold,gilt)
          box(0,h+.275+.317*side,0,w+.084,.067,.448,silverwork,silver)
        }
        const n=Math.round(w/1.1)
        for(let i=0;i<n;i++)medallion(w*((i+.5)/n-.5),h+.275,.16,.19,i%2?'green':'purple')
      }
      beam(14.45)
      for(const s of pair){
        for(const [i,b] of bays.entries()){
          column(s*b,0,.168,h)
          lampTree(s*b,h+.631,0)
          if(i)at(s*(b-.95),0,0,0,()=>pluteus(1.69))
        }
        at(s*6.98,0,-2.31,s*PI/2,()=>{
          beam(4.63)
          for(const x of [0,s*2.31])column(x,0,.168,h)
          at(s*1.155,0,0,0,()=>pluteus(2.1))
        })
      }
      cross(0,5.61,.036,.795,gold,gilt,1.77)
      for(const [x,y] of [[0,5.62],[0,6.33],[.71,5.62],[-.71,5.62],[0,4.87]])m.flare(x,y,.213,.74)
      m.light(0,5.57,.41,4.35)
    })
  }
  function ciborium(){
    // Four silver arches, eight ribs, a cup, an orb, then the cross, in
    // the sequence of Paul's Ekphrasis 720–738. No modern altar arrangement.
    at(0,base,-30.6,0,()=>{
      const d=2.08,spring=4.42,eaves=6.58,crest=9.463,roofR=2.85
      for(const s of pair)for(const t of pair)column(s*d,t*d,.233,spring)
      function veil(s){
        // The two silk hangings are tied back at the waist of each bay.
        const folds=(u,t)=>{
          const waist=Math.exp(-((t-.39)**2)/.031)
          const r=.95+.93*waist-.338*t, a=28*u+2.7*t+waist*.97
          return [s*(r+(d-r)*u),.23+(spring-.07)*t+.047*cos(a)*(1-t),d+.103*sin(a)+.036*sin(2*a)]
        }
        sheet(36,21,folds,'cloth',0x762039)
        for(const edge of [0,1])sheet(3,21,(u,t)=>{
          const [x,y,z]=folds(edge+(1-2*edge)*u*.112,t)
          return [x,y,z+.01]
        },gold,gilt)
        sheet(36,2,(u,t)=>{
          const [x,y,z]=folds(u,.377+.028*t)
          return [x,y,z+.013]
        },gold,gilt)
      }
      orbit(4,a=>at(0,0,0,a,()=>{
        const intrados=(u,band=0)=>[(1.94+band)*cos(u*PI),spring+(1.78+band)*sin(u*PI)]
        sheet(36,1,(u,t)=>[...intrados(u),d+(t-.5)*.411],silverwork,silver)
        for(const s of pair){
          sheet(36,1,(u,t)=>{
            const [x,y]=intrados(u)
            return [x,y+(eaves-y)*t,d+.206*s]
          },silverwork,silver)
          sheet(36,2,(u,t)=>[...intrados(u,.014+t*.071),d+s*(.207+.025*sin(t*PI))],gold,gilt)
          sheet(36,2,(u,t)=>[...intrados(u,.21+t*.051),d+s*(.207+.023*sin(t*PI))],gold,gilt)
          box(s*2.08,(eaves+spring)/2,d,.28,eaves-spring,.412,silverwork,silver)
          medallion(s*1.622,spring+1.579,d+.216,.306,'green')
          veil(s)
        }
        box(0,eaves-.031,d,4.66,.139,.56,silverwork,silver)
        box(0,eaves-.128,d,4.581,.061,.521,gold,gilt)
      }))
      // Seat the octagonal spire on a square cornice. The corner ornaments
      // are unlit silver imitations of candles, as specified by Paul.
      box(0,eaves+.04,0,4.732,.125,4.732,silverwork,silver)
      const angle=PI/8
      at(0,0,0,angle,()=>{
        m.cyl(0,eaves+.146,0,roofR,.21,silverwork,silver,roofR,8)
        m.cyl(0,eaves+.269,0,roofR+.051,.108,gold,gilt,roofR+.051,8)
        orbit(8,a=>at(0,0,0,a,()=>{
          rod([0,eaves+.31,roofR],[0,crest,.12],.074,gold,gilt,8,.043)
          const z=roofR+.034
          m.skin(0,eaves+.253,z,[[.13,0],[.193,.115],[.216,.145],[.067,.181],[.042,.646],[.075,.697],[0,.85]],silverwork,silver,10)
          at(0,0,0,angle,()=>{
            const depth=roofR*cos(angle)
            // Define each face separately so each catches a distinct highlight.
            sheet(1,1,(u,t)=>{
              const r=roofR+(.119-roofR)*t
              return [(2*u-1)*r*sin(angle),eaves+.297+(crest-eaves-.297)*t,r*cos(angle)]
            },silverwork,silver)
            sheet(8,1,(u,t)=>{
              const rise=.067+1.77*t
              const r=depth-(depth-.119*cos(angle))*rise/(crest-eaves-.297)+.014
              return [r*.6*(u-.5),eaves+.297+rise,r,u,t]
            },'fret',ivory)
          })
        }))
      })
      m.skin(0,crest-.053,0,[[.2,0],[.134,.123],[.17,.218],[.327,.364],[.38,.46],[.34,.516]],silverwork,silver,18)
      m.sphere(0,crest+.657,0,.258,.258,.258,silverwork,silver,16)
      cross(0,crest+1.61,0,.491,gold,gilt,1.62)
      // The jeweled altar slab and four gold supports beneath it.
      box(0,.089,0,2.65,.178,1.79,gold,gilt)
      for(const sx of pair)for(const sz of pair){
        m.skin(sx*1.01,.169,sz*.62,[[.155,0],[.162,.093],[.113,.202],[.098,.668],[.189,.762],[.19,.867]],gold,gilt,14)
      }
      box(0,1.086,0,2.737,.162,1.924,gold,gilt)
      box(0,1.19,0,2.802,.058,1.963,gold,gilt)
      for(let i=-7;i<=7;i++)m.sphere(i*.175,1.078,.97,.059,.049,.033,i%2?'green':'purple',ivory,7)
      const point=(u,t)=>[(u-.5)*2.15,.207+.969*t,.909+.056*sin(u*41+1.1*t)*(.2+.8*(1-t))]
      sheet(72,6,point,'cloth',0xecdfa6)
      sheet(72,1,(u,t)=>{
        const [x,y,z]=point(u,.046+.14*t)
        return [x,y,z+.006]
      },'brocade')
      // Light falls from the four sides into the sanctuary and across the table.
      for(const s of pair){
        hanging(s*1.378,2.916,1.23,.458,eaves+.04,6)
      }
    })
  }
  function ambo(){
    at(0,0,-5,0,()=>{
      // Double-flight ambo, raised on eight little Thessalian shafts.
      const h=1.62,r=1.635,span=2.067,lintel=h+3.16
      m.cyl(0,.081,0,r,.162,'stone',ivory,r,32)
      m.cyl(0,h-.139,0,r-.047,.191,'stone',ivory,r+.035,32)
      m.cyl(0,h-.046,0,r+.051,.092,'green',ivory,r+.051,32)
      m.cyl(0,h-.142,0,r+.043,.052,gold,gilt,r+.043,32,true)
      m.shade(0,0,0,2.41,2.59)
      // Four intersecting rectangles give the platform its octagonal footprint.
      for(let i=0;i<4;i++)at(0,0,0,i*PI/4,()=>m.obstacle(0,0,3.2,1.36))
      orbit(8,a=>at(0,0,0,a,()=>{
        const d=1.202
        m.skin(0,.14,d,[[.177,0],[.18,.132],[.144,.166],[.119,.216],[.098,1.062]],'green',ivory,13)
        m.skin(0,1.116,d,[[.128,0],[.14,.071],[.12,.121],[.213,.269],[.238,.299]],'lace',ivory,13)
        for(const y of [.3,1.178])m.cyl(0,y,d,.144,.041,gold,gilt,.144,12)
      }),PI/8)
      for(const sign of pair)at(0,0,0,sign>0?0:PI,()=>{
        const steps=9,depth=.31,run=depth*steps,start=3.895,side=.84
        m.obstacle(0,start-run/2,1.918,run)
        m.shade(0,0,start-run*.5,1.37,2.79)
        for(let i=0;i<steps;i++){
          const size=h*(i+1)/steps,z=start-i*depth
          box(0,size/2,z-depth/2,side*2,size,depth,'stone',ivory)
          box(0,size-.028,z,side*2,.042,.049,'green')
          box(0,size-.008,z+.013,side*2,.018,.049,'stone',ivory)
        }
        for(const s of pair){
          const x=s*side
          // A raked slab, with a porphyry inlay and a solid handrail.
          const rail=(u,t,d=0)=>[x+d,.184+h*u+.79*t,start-run*u]
          for(const dir of pair){
            sheet(1,1,(u,t)=>rail(u,t,.086*dir),'stone',ivory)
            sheet(1,1,(u,t)=>rail(u,.12+.74*t,.09*dir),'cipollino')
            for(const f of [.097,.863])sheet(1,1,(u,t)=>rail(u,f+.035*t,.094*dir),gold,gilt)
          }
          for(const t of [0,1]){
            sheet(1,1,(u,q)=>rail(u,t,(q-.5)*.177),'stone',ivory)
            rod(rail(0,t),rail(1,t),.092,'green',ivory,9)
          }
          for(let i=0;i<3;i++){
            const [bx,by,bz]=rail((i+.5)/3,.48)
            at(bx,by,bz,s*PI/2,()=>medallion(0,0,.094,.204))
          }
          box(x,.51,start,.235,1.02,.24,'stone',ivory)
          box(x,.956,start,.287,.106,.296,'green')
          m.sphere(x,1.11,start,.106,.14,.106,gold,gilt,9)
          box(x,h+.471,start-run+.052,.186,.946,.206,'stone',ivory)
        }
        // Curved balustrades leave the two stair heads open on the east–west axis.
        at(0,h,0,PI/2,()=>{
          const band=(u,t,d,b,y)=>[d*sin(span*(u-.5)),b+y*t,d*cos(span*(u-.5)),u,t]
          for(const d of [1.38,1.554])sheet(28,1,(u,t)=>band(u,t,d,0,.946),'stone',ivory)
          for(const d of [1.377,1.557])sheet(28,1,(u,t)=>band(u,t,d,.112,.693),'green',ivory)
          for(const y of [.107,.811,.937])sheet(28,1,(u,t)=>band(u,t,1.579,y-.021,.042),gold,gilt)
          sheet(28,1,(u,t)=>band(u,0,1.359+t*.222,.953,0),'stone',ivory)
          for(let i=-2;i<=2;i++)at(0,0,0,i*.393,()=>{
            sheet(6,1,(u,t)=>[1.566*sin((u-.5)*.32),.217+.496*t,1.566*cos((u-.5)*.32),u,t],'roundel')
          })
          // An open circular colonnade, leaving the axial stairs free.
          for(const i of [-3,-1,1,3])at(0,0,0,i*span/6,()=>{
            column(0,1.47,.102,lintel-h)
            m.skin(0,lintel-h+.264,1.47,[[.112,0],[.081,.131],[.042,.173],[.039,.271]],gold,gilt,8)
            cup(0,lintel-h+.523,1.47,1.04)
          })
        })
      })
      // Open at the top. Visitors in the galleries can see the rostrum.
      m.skin(0,lintel,0,[[1.275,.314],[1.275,0],[1.665,0],[1.665,.314],[1.275,.314]],silverwork,silver,48)
      for(const t of [.046,.281])m.cyl(0,lintel+t,0,1.683,.042,gold,gilt,1.683,48,true)
      for(const s of pair){
        at(0,0,0,s>0?0:PI,()=>medallion(0,lintel+.157,1.682,.212))
        m.light(s*1.11,lintel+.527,0,3.31)
      }
    })
  }
  function solea(){
    // A narrow raised marble walk. The joints in the parapet allow entry
    // from the nave without forcing visitors to climb the ambo.
    const a=-8.89,b=-22.74
    box(0,.028,(a+b)/2,3.126,.056,a-b,'stone',ivory)
    for(const s of pair){
      box(s*.939,.058,(a+b)/2,.087,.011,a-b,'green')
      box(s*1.026,.058,(a+b)/2,.041,.011,a-b,'purple')
      for(const [start,stop,n] of [[a,-10.028,1],[-11.798,-16.85,3],[-18.38,b,3]]){
        const d=(start-stop)/n
        at(s*1.392,0,(start+stop)/2,s*PI/2,()=>{
          const w=d*n
          m.obstacle(0,0,w+.21,.238)
          m.shade(0,0,0,w*.72,.54,.62)
          for(const [y,h,depth,k] of [[.102,.148,.238,'stone'],[.185,.049,.203,'green'],
            [.496,.572,.106,'stone'],[.787,.067,.168,'green'],[.846,.075,.229,'stone']])
            box(0,y,0,w,h,depth,k,ivory)
          for(let j=0;j<=n;j++){
            const x=j*d-w/2
            box(x,.468,0,.153,.936,.202,'stone',ivory)
            box(x,.953,0,.227,.074,.274,'green')
            if(j<n){
              for(const end of pair){
                m.panel(x+d*.5,.496,.057*end,d-.242,.461,'cipollino')
                m.panel(x+d*.5,.496,.066*end,.417,.417,'roundel')
              }
            }
            if(j===0||j===n)m.sphere(x,1.076,0,.071,.112,.071,gold,gilt,8)
          }
        })
      }
    }
  }
  function hanging(x,y,z,r,ceiling,n,anchorX=x,anchorZ=z,cruciform=false){
    at(x,y,z,0,()=>{
      const fulcrum=.64+1.296*r
      // Each central suspension terminates at the springing cornice.
      if(ceiling){
        rod([0,fulcrum,0],[anchorX-x,ceiling-y,anchorZ-z],r>.9?.025:.017,'metal',undefined,5)
      }
      const skew=cruciform?0:1.26
      m.skin(0,fulcrum,0,[[.018,-.117],[.08,-.029],[.078,.047],[.02,.136]],gold,gilt,8)
      orbit(cruciform?4:3,a=>{
        const bx=r*cos(a),bz=r*sin(a)
        rod([bx,.012,bz],[0,fulcrum,0],.016,gold,gilt,5)
        if(r>.6)for(const f of [.29,.67])m.sphere(bx*f,fulcrum*(1-f),bz*f,.037,.063,.037,gold,gilt,6)
      },skew)
      if(cruciform){
        // The outer crown alternates discs and crosses. In the latter
        // the nine glasses sit in pairs of eyes around the central cup.
        orbit(4,a=>at(0,0,0,a,()=>{
          for(const side of pair){
            rod([side*.067,0,0],[side*.113,0,r],.023,silverwork,silver,6)
          }
          for(const f of [.46,1]){
            rod([-.12,.009,r*f],[.12,.009,r*f],.021,gold,gilt,6)
            cup(0,0,r*f,1.24)
          }
        }))
        cup(0,0,0,1.17)
        m.light(0,.22,0,7.479)
        return
      }
      // Pierced circular and cruciform fittings, after Late Antique examples
      // such as the Met's copper alloy polycandelon 2002.483.7.
      function plate(d,w){
        sheet(n*4,3,(u,t)=>{
          const q=d+w*(t-.5)
          return [q*cos(TAU*u),.022*sin(PI*t),q*sin(TAU*u)]
        },silverwork,silver)
      }
      plate(r,.091)
      plate(r*.62,.064)
      orbit(n,a=>{
        const bx=r*cos(a),bz=r*sin(a)
        rod([bx,.006,bz],[.617*bx,.006,.617*bz],.034,silverwork,silver,5)
        cup(bx,0,bz,r>.61?1.24:1.04)
      })
      const total=r>1.5?8:4
      orbit(total,a=>{
        const bx=r*cos(a),bz=r*sin(a)
        rod([.635*bx,.005,.635*bz],[0,-.069,0],.032,silverwork,silver,5)
        if(r>.64)rod([bx*.413-.077*sin(a),-.021,bz*.413+.077*cos(a)],[bx*.413+.077*sin(a),-.021,bz*.413-.077*cos(a)],.03,gold,gilt,5)
      })
      if(r>.6){
        rod([0,-.059,0],[0,-.186,0],.026,gold,gilt,6)
        cross(0,-.347,0,.176,silverwork,silver,1.61)
      }
      m.light(0,.22,0,n*.831)
    })
  }
  function aisleLamp(x,y,z,ceiling){
    rod([x,y+.491,z],[x,ceiling,z],.013,'metal',undefined,5)
    orbit(3,a=>rod([x+.176*cos(a),y,z+.176*sin(a)],[x,y+.521,z],.011,gold,gilt,5))
    m.skin(x,y,z,[[0,-.112],[.089,-.098],[.19,0],[.191,.036]],silverwork,silver,11)
    cup(x,y,z,1.34)
    m.light(x,y+.219,z,2.47)
  }
  function tapers(x,z,h,y=0){
    at(x,y,z,0,()=>{
      const r=.364
      m.obstacle(0,0,.633,.633)
      m.shade(0,0,0,.713,.71)
      m.skin(0,0,0,[[.268,.001],[.27,.042],[.218,.083],[.202,.126],[.112,.189],
        [.054,.29],[.051,h-.229],[.109,h-.159],[.181,h-.096],[r,h-.067],[r,h+.045],[r-.025,h+.045],[r-.035,h]],gold,gilt,20)
      m.sphere(0,h*.571,0,.105,.091,.105,silverwork,silver,9)
      m.cyl(0,h,0,r-.027,.015,'skin',0xb88752,r-.027,20)
      for(let i=0;i<12;i++){
        const a=i*2.4,f=r*Math.sqrt(i/14),bx=f*sin(a),bz=f*cos(a)
        const length=i===0?.493:.098+.299*rnd(),w=i===0?.034:.019+.012*rnd()
        const wax=rnd()<.36?0xe7b159:0xffe0a2
        m.cyl(bx,h+length/2,bz,w,length,'skin',wax,w*.89,10)
        m.cyl(bx,h+length+.013,bz,.004,.034,'metal',undefined,.003,5)
        const k=rnd()*TAU,dx=bx+cos(k)*w*.91,dz=bz+sin(k)*w*.91
        rod([dx,h+length,dz],[dx,h+length*(.58+.31*rnd()),dz],.006,'skin',wax,5,.003)
        if(i===0)m.wicks.push(m.point(bx,h+length+.054,bz))
        else m.flare(bx,h+length+.057,bz,.771+.204*rnd())
      }
      m.light(0,h+.311,0,7.743)
    })
  }

  bema()
  screen()
  ciborium()
  ambo()
  solea()
  // Two concentric crowns of lights and a central disc, Ekphrasis 811–835.
  // A sideways pull on the chains keeps the centre of the dome unobstructed.
  orbit(16,(a,i)=>hanging(12.44*cos(a),7.211,12.44*sin(a),.752,40.151,9,15.82*cos(a),15.82*sin(a),i%2===1),PI/16)
  orbit(8,a=>hanging(6.37*cos(a),8.776,6.37*sin(a),.906,40.151,10,15.82*cos(a),15.82*sin(a)),PI/8)
  hanging(0,12.351,0,1.751,0,24)
  orbit(3,a=>rod([0,15.245,0],[15.82*cos(a),40.151,15.82*sin(a)],.027,'metal',undefined,5))
  for(const s of pair){
    tapers(s*1.594,37.112,1.013)
    tapers(s*3.392,32.314,.917)
    tapers(s*6.39,24.813,1.022)
    tapers(s*2.92,-5,.934)
    tapers(s*2.38,-21.34,1.037)
    tapers(s*5.729,-21.071,1.136)
    tapers(s*19.721,-3.655,.977,G)
    for(let j=-2;j<=2;j++){
      const z=j*5.51
      aisleLamp(s*15.316,4.179+.402*j*j,z,11.92)
      aisleLamp(s*22.956,3.462+.271*j*j,z*2.03,11.976)
      aisleLamp(s*22.334,15.723+.252*j*j,z*2.03,24.16)
    }
    for(let j=0;j<4;j++){
      const x=s*(4.073+7.22*j)
      hanging(x,3.78,39,.429,11.987,6)
      aisleLamp(x,15.576,38.76,24.05)
    }
    for(const side of pair){
      hanging(8.72*s,5.425,side*21.325,.779,39.86,10)
      hanging(4.84*s,5.032,side*26.877,.753,39.24,9)
    }
  }
}
