import {R,G,PI,TAU,sin,cos,abs,sqrt} from './model.js'

// Permanent furnishings of the present mosque, separate from the Byzantine layers.
// Bearings are clockwise from true north, with -Z along the nave at 123.5°.
// Placements adapt the Ottoman plan to the model's regularized apses and piers.
const qibla=-(151.625-123.5)*PI/180
const sides=[-1,1],stone='ivory',gilt='brass',leaf='gold'
const warm=0xfff1dc,grey=0xbfc9c5,teal=0x135051,coal=0x182728
export function mosque(m){
  const at=m.at.bind(m),box=m.box.bind(m),rod=m.rod.bind(m),skin=m.skin.bind(m)
  const face=m.surface.bind(m),cyl=m.cyl.bind(m),ring=m.ring.bind(m)
  function tile(x,y,z,w,h){
    const rows=Math.max(1,Math.round(h/w)),cols=Math.max(1,Math.round(w/h))
    for(let j=0;j<rows;j++)face(1,1,(u,v)=>[x+(u-.5)*w,y+((j+v)/rows-.5)*h,z,u*cols,v],'ottoman')
  }
  function border(x,y,z,w,h,t,d,k=stone,c=warm){
    for(const s of sides){
      box(x+s*(w-t)/2,y,z,t,h,d,k,c)
      box(x,y+s*(h-t)/2,z,w-2*t,t,d,k,c)
    }
  }
  // A raised radial star cut into a circular surround.
  function rose(x,y,z,r,n=8,k=leaf,c){
    const circle=(u,r,z)=>[x+r*sin(u*TAU),y+r*cos(u*TAU),z]
    face(4*n,1,(u,v)=>circle(u,r*(.91+.09*v),z+.016*v),k,c)
    face(2*n,1,(u,v,i)=>circle(u,r*((i%2?.49:.91)-v*.16),z+.007+.016*v),k,c)
    face(2*n,1,(u,v,i)=>circle(u,r*(i%2?.17:.49)*v,z+.011+.034*(1-v)),k,c)
  }
  function fret(w,h,count,r,k=stone,c){
    // Two intersecting arrays clipped to a rectangular opening in local XY.
    const pitch=w/count,l=Math.max(1,Math.round(h/pitch)),step=h/l
    for(let j=-l+1;j<count;j++){
      const a=Math.max(0,-j),b=Math.min(l,count-j)
      for(const s of sides)rod([s*((j+a)*pitch-w/2),a*step,0],[s*((j+b)*pitch-w/2),b*step,0],r,k,c,4)
    }
  }
  // Pointed arches include soffits, spandrels, and a roll on both faces.
  function arch(w,y,h,top,d,k=stone,c=warm,trim=gilt){
    const shape=u=>h*sqrt(Math.max(0,(1-abs(2*u-1))*(1+abs(2*u-1)*.52)))
    face(20,1,(u,v)=>[w*(u-.5),y+shape(u),d*(v-.5)],k,c)
    for(const s of sides){
      face(20,1,(u,v)=>[w*(u-.5),y+shape(u)*(1-v)+(top-y)*v,s*d*.5],k,c)
      face(20,1,(u,v)=>[(w-.114*v)*(u-.5),y+shape(u)-.067*v,s*(d*.5+.012+.02*v)],trim)
    }
  }
  function column(x,z,h,r,ornate=false){
    at(x,0,z,0,()=>{
      box(0,r*.46,0,2.76*r,r*.92,2.76*r,stone,grey)
      skin(0,0,0,[[1.28*r,r*.9],[1.29*r,1.22*r],[r,1.57*r],[r*.86,h-2.5*r],[r*1.37,h-1.2*r],[r*1.4,h-.45*r]],stone,warm,16)
      for(const [y,b] of [[r*1.53,r*1.12],[h-r*2.55,r*.97],[h-r*.68,r*1.47]])cyl(0,y,0,b,r*.32,gilt,undefined,b,16)
      cyl(0,h-1.63*r,0,r*.9,r*1.57,ornate?leaf:stone,warm,r*1.54,8)
      box(0,h-r*.22,0,3.31*r,r*.45,3.31*r,stone)
      if(ornate)for(let i=0;i<8;i++)at(0,0,0,i*PI/4,()=>{
        m.sphere(0,h-1.55*r,1.31*r,.27*r,.83*r,.27*r,gilt,undefined,6,[-.34,0,0])
      })
    })
  }
  function palmettes(w,y,z,n,size,k=leaf){
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5)
      for(const s of [-1,0,1]){
        const a=s*.66
        m.sphere(x+sin(a)*size*.34,y+cos(a)*size*.48,z,size*.117,(s?.32:.54)*size,.116*size,k,undefined,6,[0,0,-a])
      }
    }
  }
  // A continuous carpeted apse, with three marble risers before the prayer area.
  const base=.428
  for(let j=0;j<3;j++){
    const z=-31.38-.33*j
    box(0,.065+.14*j,(z-35)/2,15.94,.15,z+35,stone,warm)
    box(0,.119+.14*j,z+.013,15.91,.035,.058,stone)
  }
  m.obstacle(0,-34.4,15.93,6.1,0,base)
  m.shade(0,0,-31.71,10.7,1.05)
  face(5,1,(u,v)=>[R*.5*v*sin((u-.5)*PI),base,-35-R*.5*v*cos((u-.5)*PI)],'rug')
  face(1,1,(u,v)=>[(u-.5)*R,base,-35+v*2.9],'rug')
  // The blue frieze below the five apse windows is ornamental here.
  for(let j=-2;j<=2;j++)at(0,0,-35,j*PI/5,()=>at(0,0,-R*.5*cos(PI/10)+.714,0,()=>{
    box(0,9.38,0,4.58,1.27,.095,stone,teal)
    tile(0,9.38,.052,4.56,1.01)
    for(const s of sides)box(0,9.38+s*.53,.056,4.56,.057,.038,gilt)
    if(j===-2)for(const s of sides){
      const x=.706*s
      box(x,2.96,0,1.32,3.9,.086,stone)
      border(x,2.96,.051,1.31,3.9,.063,.053,gilt)
      tile(x,2.961,.049,1.191,3.759)
    }
  }))
  // Mihrab. The faceted recess is hollow, surmounted by stepped muqarnas.
  at(2.28,base,-39.14,qibla,()=>{
    const r=1.13,spring=2.88
    box(0,3.5,-2.05,5.32,7,1.86,stone,grey)
    for(const s of sides){
      box(s*1.827,3.51,-.62,1.397,7.02,1.24,stone,warm)
      box(s*2.19,3.41,.001,.45,6.82,.29,stone,grey)
      column(s*2.19,.19,6.64,.19,true)
      column(s*1.31,.09,4.83,.134,true)
      for(const i of [1.123,1.54,1.97,2.47])box(s*i,3.36,.05,.048,6.71,.083,gilt)
      for(let j=0;j<4;j++){
        const y=1.11+1.42*j
        tile(s*1.741,y,.013,.355,1.42)
        rose(s*1.741,y,.039,.143,8)
      }
      for(const [y,h,w,d] of [[.14,.28,1.51,.46],[.36,.15,1.38,.39],[6.74,.2,1.43,.37]])
        box(s*1.83,y,.03,w,h,d,stone)
    }
    face(9,1,(u,v)=>[r*cos(u*PI),v*spring,-r*sin(u*PI)],stone,grey)
    for(let i=0;i<10;i++){
      const a=PI*i/9
      cyl((r-.02)*cos(a),spring*.5,-(r-.02)*sin(a),.024,spring,gilt,undefined,.024,7)
    }
    arch(2*r,spring,2.46,6.96,.12,stone,warm,leaf)
    // Offset tiers are scalloped in both radius and height, with projecting keys.
    for(let j=0;j<7;j++){
      const n=13-j,y=spring+j*.355,rad=r*(1-(j/7)**2)
      face(n*4,2,(u,v)=>{
        const a=u*PI,flute=abs(sin(n*a))
        const b=(r-.112*flute*sin(v*PI))*(1-((j+v)/7)**2)
        return [b*cos(a),y+.355*v-.235*flute*(1-v),-b*sin(a)]
      },j%2?gilt:leaf)
      for(let i=0;i<n;i++){
        const a=PI*(i+.5)/n
        cyl(rad*cos(a),y-.018,-rad*sin(a),.003,.451,gilt,undefined,.103-j*.008,6)
        const b=(r-.068)*(1-((j+.37)/7)**2)
        cyl(b*cos(a),y+.068,-b*sin(a),.016,.297,leaf,undefined,.087-j*.008,5)
      }
    }
    box(0,6.031,.035,3.52,.95,.122,stone,coal)
    tile(0,6.031,.105,3.49,.86)
    border(0,6.031,.11,3.58,.99,.062,.09,leaf)
    for(const s of sides)rose(s*.91,5.075,.079,.361,12)
    for(const [y,w,h,d,k] of [[6.67,5.19,.15,.3,gilt],[6.86,5.44,.24,.45,stone],[7.09,5.53,.27,.5,leaf],[7.28,5.71,.13,.61,gilt]]){
      box(0,y,-.48,w,h,d+1.02,k)
    }
    palmettes(5.58,7.31,.07,13,.74)
    for(const s of sides)at(2.98*s,0,.61,0,()=>{
      // The monumental brass candle standards flank the prayer niche.
      skin(0,0,0,[[.48,0],[.49,.12],[.41,.17],[.29,.26],[.22,.43],[.27,.61],[.25,.69],[.16,.74],[.11,1.46],[.22,1.68],[.15,1.9],[.18,2.18],[.32,2.29],[.42,2.41],[.44,2.57],[0,2.57]],gilt,undefined,24)
      for(const [y,r] of [[.17,.4],[.73,.2],[1.68,.23],[2.33,.37],[2.57,.436]])ring(0,y,0,r,.031,gilt,undefined,18)
      for(let i=0;i<14;i++)at(0,0,0,TAU*i/14,()=>rose(0,2.472,.438,.078,6))
      cyl(0,3.39,0,.139,1.65,stone,0xffdeaa,.113,16)
    })
    m.light(0,3.7,1.77,8)
  })
  // The two open faces of the minbar are visible both from the carpet and from
  // above. The entrance is crowned by a narrow inset panel.
  at(6.18,0,-27.52,qibla,()=>{
    const h=4.34,count=19,length=5.47,front=length+.84
    const edge=.825,nose=.84
    // Include the narrow interstice behind the seat where it meets the pier.
    m.obstacle(0,(front-.99)/2,1.88,front+1.42)
    m.shade(0,0,(front-.75)/2,1.78,5.47)
    box(0,.129,(front-.86)*.5,1.91,.258,front+.86,stone,grey)
    box(0,.262,(front-.86)*.5,1.93,.058,front+.86,stone)
    box(0,h-.119,0,1.73,.263,1.68,stone)
    for(let j=0;j<count;j++){
      const w=length/count,top=h-(j+1)*(h-.27)/count,z=nose+w*(j+.5)
      box(0,top*.5,z,1.642,top,w+.002,stone,warm)
      box(0,top-.017,z,.994,.048,w+.003,stone,teal)
      box(0,top-.049,z+w*.5,1.38,.034,.056,gilt)
    }
    for(const s of sides){
      for(const j of sides){
        at(s*.719,0,j*.694,0,()=>{
          column(0,0,2.46,.104)
          at(0,h,0,0,()=>column(0,0,2.01,.101,true))
        })
      }
      // The passage below the raised seat.
      for(const a of [0,PI/2])at(0,0,0,a,()=>at(0,0,s*.714,0,()=>{
        arch(1.43,2.46,.69,h-.16,.194,stone,warm,stone)
        border(0,3.696,s*.11,1.403,.86,.06,.058,stone,grey)
        at(0,3.696,s*.112,s<0?PI:0,()=>rose(0,0,0,.31,10))
        at(0,h,0,0,()=>{
          arch(1.42,2.01,.565,2.78,.2,stone,warm,leaf)
          if(a===0&&s===1)return
          at(0,.044,0,0,()=>fret(1.3,.65,6,.036,stone))
          box(0,.732,0,1.55,.12,.2,stone)
        })
      }))
      at(s*edge,0,nose,-PI/2,()=>{
        // Relief and openwork over a recessed triangular field.
        const g=.28,apex=h-g+.029,z=-s
        face(1,1,(u,v)=>[u*length,g+apex*v*(1-u),0],stone,warm)
        face(1,1,(u,v)=>[.17+u*(length-.93),.516+(apex-.7)*v*(1-u),z*.009],stone,0xc2cdc7)
        for(const [a,b] of [[[.14,.491],[4.77,.491]],[[.14,.491],[.14,3.922]],[[.14,3.922],[4.77,.491]]]){
          rod([...a,z*.026],[...b,z*.026],.046,stone,undefined,7)
        }
        const cx=1.405,cy=1.657
        face(48,1,(u,v)=>[cx+.994*v*cos(u*TAU),cy+.994*v*sin(u*TAU),z*.023],stone,0x4b5650)
        ring(cx,cy,z*.037,1,.062,stone,undefined,48,true)
        ring(cx,cy,z*.073,.939,.018,gilt,undefined,42,true)
        at(cx,cy,z*.036,s>0?PI:0,()=>{
          rose(0,0,0,.968,10,stone)
          for(let i=0;i<10;i++){
            const a=(i+.5)*PI/5
            rose(.716*sin(a),.716*cos(a),.004,.207,5,stone)
          }
          rose(0,0,.039,.355,10,gilt)
        })
        for(const [x,y,r] of [[.581,3.099,.311],[3.243,.944,.364],[4.054,.689,.122]]){
          at(x,y,z*.039,s>0?PI:0,()=>rose(0,0,0,r,8,stone))
          ring(x,y,z*.049,r,.023,gilt,undefined,22,true)
        }
        for(const y of [0,.648]){
          const a=[0,h+y,0],b=[length,.28+y,0]
          rod(a,b,.117,stone,warm,8)
          rod([0,h+y,z*.111],[length,.28+y,z*.111],.024,gilt,undefined,5)
        }
        for(let i=0;i<17;i++){
          const point=(j,t)=>[j*length/17,h+t-(h-.28)*j/17,0]
          for(const start of [0,.648])rod(point(i,start),point(i+1,.648-start),.046,stone,undefined,5)
        }
      })
    }
    // Slender polygonal hood with gilded arrises, crescent and finial.
    for(const [y,b,d,k] of [[7.094,1.86,.13,stone],[7.24,2.041,.19,leaf],[7.377,2.247,.127,stone]])box(0,y,0,b,d,b,k)
    cyl(0,7.517,0,1.162,.23,gilt,undefined,1.162,8)
    cyl(0,8.969,0,1.152,2.776,stone,teal,.079,8)
    for(let i=0;i<8;i++){
      const a=PI*.25*i
      rod([1.153*sin(a),7.58,1.153*cos(a)],[.076*sin(a),10.359,.076*cos(a)],.024,leaf)
    }
    skin(0,10.298,0,[[.123,0],[.122,.092],[.067,.14],[.101,.24],[.069,.335],[.046,.55],[.024,.64]],leaf,undefined,12)
    for(const s of sides)face(10,1,(u,v)=>{
      const a=u*PI*.78
      return [s*sin(a)*(.21-.069*(1-u)*v),11.11-cos(a)*(.21-.069*(1-u)*v)+v*.014,0]
    },leaf)
    at(0,0,front,0,()=>{
      for(const s of sides){
        box(.77*s,1.465,0,.32,2.93,.34,stone)
        rose(.77*s,2.668,.171,.106,8)
        border(.77*s,1.458,.171,.253,2.146,.032,.034,gilt)
        column(s*.743,.214,2.43,.084,true)
        face(14,3,(u,v)=>[s*(u*.561+.174*(1-u)*(1-v)),.251+v*(2.64-.186*u),-.039+.03*sin(12*PI*u)],'cloth',0x328175)
        rod([s*.174,.251,-.029],[0,2.891,-.029],.023,leaf)
      }
      arch(1.24,2.402,.453,3.328,.325,stone,warm,leaf)
      box(0,3.119,0,1.86,.401,.388,stone,teal)
      tile(0,3.119,.197,1.718,.291)
      border(0,3.119,.201,1.814,.401,.055,.056,leaf)
      box(0,3.395,0,2.01,.151,.462,stone)
      palmettes(1.828,3.461,.032,7,.416,stone)
      rose(0,3.587,.082,.232,10)
    })
  })
  // Fossati lodge, to the north of the apse. Six-sided body with a short
  // return to the pier, marble screens below the gilded lattice.
  at(-6.48,0,-26.91,qibla,()=>{
    const r=3.126,p=r*cos(PI/6),h=5.014
    const drum=(y,b,radius,k,c,top=radius)=>at(0,0,0,PI/6,()=>cyl(0,y,0,radius,b,k,c,top,6))
    for(let i=0;i<6;i++)at(0,0,0,PI*i/3,()=>at(0,0,p,0,()=>{
      column(-r/2,0,4.351,.24,true)
      m.shade(-r/2,0,0,1.14)
      m.obstacle(-r/2,0,.716,.716)
      arch(r,4.33,.664,5.244,.413,stone,warm,leaf)
      // Pierced lower rail, dark room behind the much finer upper grille.
      at(0,5.649,.027,0,()=>fret(r-.13,.933,11,.049,stone))
      for(const y of [5.662,6.571])box(0,y,0,r+.1,.121,.264,stone)
      for(const s of sides)box(1.498*s,6.096,.048,.176,.92,.306,stone)
      at(-r/2,6.588,0,0,()=>column(0,0,3.147,.127,true))
      box(0,8.139,-.219,r-.203,3.14,.109,stone,coal)
      at(0,6.77,.012,0,()=>fret(r-.241,2.825,21,.016,leaf))
      for(let j=-1;j<=1;j++){
        const x=.94*j
        border(x,8.137,.053,.941,3.024,.043,.072,gilt)
        box(x,7.279,.071,.927,.961,.048,stone,teal)
        border(x,7.279,.106,.879,.876,.055,.062,leaf)
        rose(x,7.279,.127,.348,8)
        at(x,8.089,.052,0,()=>{
          for(const s of sides)cyl(s*.421,.438,0,.026,.938,gilt,undefined,.026,7)
          arch(.844,.866,.453,1.603,.062,leaf,warm,gilt)
          rose(0,1.441,.049,.135,8,gilt)
        })
      }
      box(0,6.705,.047,r,.119,.25,leaf)
      box(0,7.806,.059,r,.091,.235,gilt)
      tile(0,9.994,.166,r,.341)
      palmettes(r+.15,10.282,.18,10,.526)
    }))
    // The back connector shields the approach to the royal chamber.
    at(0,0,0,PI/3,()=>{
      for(const z of [-4.978,-6.98]){
        column(-1.061,z,h+.28,.21,true)
        m.obstacle(-1.061,z,.6,.6)
        m.shade(-1.061,0,z,.8)
      }
      box(0,7.614,-6.386,2.61,4.662,7.61,stone,grey)
      for(const s of sides)at(s*1.313,8.151,-6.386,s*PI/2,()=>{
        border(0,0,0,7.54,3.616,.105,.166,gilt)
        tile(0,0,.013,7.346,3.44)
      })
    })
    for(const [y,b,d,k,c] of [[5.178,.305,.17,stone],[5.348,.1,.204,gilt],[5.503,.199,.243,stone],[5.623,.071,.27,leaf],[6.585,.13,.141,gilt],[9.703,.212,.143,leaf],[9.962,.314,.172,stone],[10.19,.144,.354,gilt],[10.297,.09,.287,leaf]]){
      drum(y,b,r+d,k,c)
    }
    // Recessed soffit with a radial floral centre and concentric gilded fillets.
    for(const [a,b,k] of [[2.455,.029,gilt],[2.31,.052,stone],[1.437,.027,gilt],[1.31,.046,gilt]])ring(0,5.015,0,a,b,k,undefined,36)
    face(60,1,(u,v)=>[sin(TAU*u)*v*1.325,5.012,cos(TAU*u)*v*1.325,.5+v*sin(TAU*u)*.5,.5+v*cos(TAU*u)*.5],'ottoman')
    for(let i=0;i<12;i++)at(0,0,0,i*PI/6,()=>{
      face(12,1,(u,v)=>[.216*sin(u*PI)*(2*v-1),4.988-.053*sin(u*PI),1.469+u*.781],gilt)
    })
    drum(10.965,1.325,r+.126,stone,0x495750,.137)
    for(let i=0;i<6;i++){
      const a=i*PI/3+PI/6
      rod([sin(a)*(r+.13),10.31,cos(a)*(r+.13)],[0,11.676,0],.047,gilt)
    }
    m.light(0,4.66,.59,9)
    m.shade(0,0,0,4.5,4.5,.53)
  })
  // The mahfil at the south-eastern pier has four by three pointed bays.
  // The others are shallow balconies against the inner faces of the piers.
  function platform(w,d,n,b,large){
    const h=large?3.09:2.84,y=h-.961,r=large?.116:.093
    const pitch=w/n,depth=d/b
    m.obstacle(0,0,w+.32,d+.32)
    m.shade(0,0,0,w*.8,d*.89,.67)
    for(let i=0;i<=n;i++)for(let j=0;j<=b;j++){
      if(i&&j&&i<n&&j<b)continue
      const x=-w*.5+i*pitch,z=-d*.5+j*depth
      column(x,z,y,r)
      m.shade(x,0,z,r*5.55)
      if((!i||i===n)&&(!j||j===b)){
        box(x,h+.417,z,.158,.883,.158,stone)
        cyl(x,h+.955,z,.079,.188,stone,undefined,.135,8)
        m.sphere(x,h+1.134,z,.109,.141,.109,stone,undefined,8)
      }
    }
    for(const a of [0,PI/2,PI,-PI/2]){
      const side=abs(sin(a))>.5,count=side?b:n,l=side?depth:pitch
      at(0,0,0,a,()=>at(0,0,(side?w:d)*.5,0,()=>{
        for(let i=0;i<count;i++)at((i+.5-count/2)*l,0,0,0,()=>{
          arch(l,y,.555,h-.138,.203,stone,warm,stone)
          rose(-l/2,h-.53,.111,.127,8,gilt)
          at(0,h+.045,0,0,()=>fret(l-.09,.66,5,.032,stone))
          border(0,h+.376,0,l,.788,.058,.147,stone)
          if(!large||a!==PI||i!==0){
            // Lower pierced barrier and recessed marble end panels.
            box(0,.309,0,l,.613,.146,stone,grey)
            border(0,.36,.079,l-.247,.479,.046,.05,stone)
            at(0,.362,.117,0,()=>rose(0,0,0,.198,8,stone))
          }
        })
        const span=count*l
        box(0,h-.171,.018,span+.192,.198,.291,stone,grey)
        box(0,h-.213,.157,span+.217,.058,.047,gilt)
        box(0,h+.804,.013,span+.166,.113,.195,stone)
      }))
    }
    box(0,.072,0,w+.39,.144,d+.39,stone)
    function deck(x,z,width,depth){
      box(x,h-.048,z,width,.128,depth,stone)
      box(x,h+.027,z,width-.062,.023,depth-.062,'rug')
    }
    if(large){
      const slot=pitch+.21,last=.335
      deck(-slot/2,0,w+.411-slot,d+.411)
      deck((w+.411-slot)/2,(d+.411-last)/2,slot,last)
      // Internal stair from the break in the low rail.
      for(let j=0;j<15;j++){
        box(w/2-pitch/2,.2+j*.19,-d/2+.35+.26*j,.99,.181,.275,stone)
      }
      for(const s of sides){
        const x=w/2-pitch/2+s*.453
        rod([x,1.018,-d/2+.31],[x,3.721,-d/2+3.967],.041,gilt)
        for(let j=0;j<5;j++)cyl(x,.626+.62*j,-d/2+.347+.85*j,.026,.865,gilt,undefined,.026,7)
      }
    }else deck(0,0,w+.411,d+.411)
  }
  at(10.21,0,-17.726,qibla,()=>platform(6.46,4.526,4,3,true))
  for(const s of sides)for(const t of sides){
    if(s===1&&t===-1)continue
    at(s*14.35,0,t*R,-s*PI/2,()=>platform(3.681,1.433,3,1,false))
  }
  // The smaller preaching chair in the north half of the nave.
  at(-14.152,0,.18,PI/2,()=>{
    m.obstacle(0,0,2.037,2.031)
    m.shade(0,0,0,1.92)
    for(const s of sides){
      for(const j of sides)column(s*.726,j*.722,1.29,.091)
      for(const a of [0,PI/2])at(0,0,0,a,()=>at(0,0,s*.751,0,()=>{
        arch(1.447,1.165,.426,1.745,.159,stone,warm,stone)
        at(0,1.832,0,0,()=>fret(1.528,.695,6,.035))
        border(0,2.181,0,1.628,.814,.072,.151,stone)
      }))
    }
    for(const y of [.071,1.735])box(0,y,0,1.849,.134,1.841,stone)
    for(const s of sides){
      box(s*.76,2.628,0,.187,.134,1.712,stone)
      box(0,2.628,s*.76,1.329,.134,.187,stone)
    }
    box(0,2.417,-.786,1.49,1.524,.122,stone)
    tile(0,2.813,-.712,1.236,.512)
    palmettes(1.519,3.119,-.698,6,.37,stone)
  })
  // The matched Pergamon water jars are solid-veined, with later metal caps
  // and small dispensing taps. Their shoulders turn toward the western doors.
  for(const s of sides)at(6.286*s,0,30.239,-s*1.174,()=>{
    m.obstacle(0,0,1.48,1.48)
    m.shade(0,0,0,1.44)
    cyl(0,.082,0,.68,.164,stone,grey,.68,36)
    skin(0,0,0,[[.614,.158],[.614,.217],[.58,.247],[.53,.28],[.506,.365],[.434,.421],[.389,.54],[.431,.655],[.556,.756],[.675,.909],[.756,1.097],[.784,1.254],[.771,1.413],[.702,1.601],[.623,1.735],[.504,1.835],[.392,1.897],[.349,1.946],[.349,2.019],[.427,2.069],[.427,2.146],[.372,2.16]],'honey',0xfff5e0,48)
    for(const [r,y] of [[.537,.278],[.429,.454],[.377,1.98],[.425,2.066],[.419,2.157]])ring(0,y,0,r,.019,stone,warm,32)
    skin(0,2.156,0,[[.421,0],[.422,.049],[.371,.067],[.355,.271],[.406,.31],[.398,.351],[.302,.401],[.198,.502],[.081,.544],[.048,.626],[0,.627]],gilt,undefined,32)
    for(const y of [2.172,2.464,2.508])ring(0,y,0,.413,.016,gilt,undefined,30)
    for(let i=0;i<20;i++)at(0,0,0,i*PI/10,()=>{
      rod([0,2.504,.392],[0,2.658,.199],.011,leaf)
      rod([0,2.221,.371],[0,2.422,.359],.017,leaf)
      rose(.059,2.33,.365,.048,6)
    })
    m.sphere(0,2.814,0,.081,.104,.081,gilt)
    rod([0,.807,.547],[0,.807,.894],.037,gilt,undefined,10)
    ring(0,.81,.622,.093,.017,gilt,undefined,14,true)
    cyl(0,.761,.893,.041,.131,gilt,undefined,.041,12)
    cyl(0,.866,.748,.026,.132,gilt,undefined,.026,9)
    rod([-.098,.942,.748],[.098,.942,.748],.021,gilt)
  })

  // Wrought iron suspension, gilded sockets, and warm electric lamp glasses.
  // Leave a clear aperture through the big wheel on the central dome axis.
  function wheel(x,y,z,r,ceiling,n,tiers=false){
    const spokes=r>2?8:r>1?6:4,top=r*1.15+1.14,iron='metal'
    at(x,y,z,0,()=>{
      function hoop(radius,lift,lamps,offset=0){
        const segments=Math.max(20,lamps*2),small=radius<1
        ring(0,lift,0,radius,small?.024:.042,gilt,undefined,segments)
        if(!small){
          ring(0,lift-.107,0,radius,.022,gilt,undefined,segments)
          face(segments,1,(u,v)=>[radius*sin(u*TAU),lift-.11+v*.106,radius*cos(u*TAU)],iron)
        }
        for(let i=0;i<lamps;i++){
          const a=(i+offset)*TAU/lamps,x=radius*sin(a),z=radius*cos(a)
          cyl(x,lift+.036,z,.041,.121,gilt,undefined,.088,6,true)
          // Narrow-footed, lightly flared glasses with a rolled outer rim.
          skin(x,lift+.079,z,[[.031,0],[.073,.069],[.098,.214],[0,.206]],'electric',undefined,small?6:8)
          m.flare(x,lift+.19,z,small?.7:1)
          if(small)continue
          cyl(x,lift+.294,z,.1,.015,gilt,undefined,.101,8,true)
          cyl(x,lift-.136,z,.024,.092,gilt,undefined,.052,6,true)
        }
      }
      hoop(r,0,n)
      if(tiers){
        hoop(r*.577,.335,24,.5)
        hoop(r*.319,1.424,16)
      }
      for(let i=0;i<spokes;i++){
        const a=TAU*i/spokes,a2=TAU*(i+1)/spokes
        const point=(radius,h,b=a)=>[radius*sin(b),h,radius*cos(b)]
        rod(point(r,.032),point(0,top),r>1?.018:.012,iron,5)
        if(r>1){
          for(const f of [.189,.539])m.sphere(...point(r*(1-f),top*f+.032*(1-f)),.043,.091,.043,gilt,undefined,5)
          // The festoons have their own sag, independent of the straight supports.
          const arc=u=>{
            const angle=a+(a2-a)*u
            return point(r*.814*(1-.056*sin(PI*u)),.189*top-.39*sin(PI*u),angle)
          }
          for(let j=0;j<7;j++)rod(arc(j/7),arc((j+1)/7),.013,gilt,undefined,4)
          m.sphere(...arc(.5),.042,.087,.042,gilt,undefined,5)
          if(tiers){
            rod(point(.577*r,.334),point(.319*r,1.428),.022,gilt)
            rod(point(.319*r,1.428),point(0,top),.015,iron)
            rod(point(r,-.046),point(.577*r,.333),.032,gilt)
          }
        }
        if(!tiers)rod(point(r,0),point(0,-.059),.021,gilt)
      }
      rod([0,top,0],[0,ceiling-y,0],r>1?.033:.018,iron)
      skin(0,top-.27,0,[[.036,0],[.102,.112],[.126,.236],[.151,.269],[.084,.392],[.035,.547]],gilt,undefined,10)
      if(!tiers){
        cyl(0,-.137,0,.108,.23,gilt,undefined,.148,9)
        m.sphere(0,-.305,0,.068,.149,.068,gilt,undefined,7)
      }
      m.light(0,.12,0,n*.85)
    })
  }
  wheel(0,5.86,0,3.972,55.64,48,true)
  for(const s of sides){
    for(const z of [-8.84,0,8.84])wheel(s*8.61,4.816,z,2.038,z?51.1:53.69,24)
    wheel(s*8.08,4.741,20.265,2.09,39.1,24)
    wheel(s*12.017,4.427,27.607,1.084,23.96,12)
    for(let j=-2;j<=2;j++){
      wheel(s*21.82,3.945,j*7.05,.647,11.85,8)
      wheel(s*22.836,G+3.61,j*7.05,.537,23.96,7)
    }
    for(let j=0;j<4;j++)wheel(s*(3.75+j*7.39),4.332,39.16,.744,11.945,9)
  }
  wheel(0,4.943,18.35,2.503,40,28)
  wheel(-6.69,5.22,-15.781,2.28,39.98,26)
  wheel(-11.224,4.376,-19.913,1.294,36.17,16)
  wheel(-1.245,5.39,-24.64,1.552,38.23,18)
  wheel(0,4.937,27.86,1.684,36.61,20)
}
