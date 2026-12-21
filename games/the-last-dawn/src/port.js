// Local +Z looks out across the Propontis, +X runs east along the wharf.
// The advancing shore is a diagram of sedimentation and land reclamation.
import {PI,TAU,sin,cos,rng} from './model.js'
import {banks} from './peninsula.js'
const {abs,pow,max,min}=Math, signs=[-1,1]
const bone=0xe7d2ad,chalk=0xf3ead2,ash=0xcbb696,sand=0xaf926f,plaster=0xe2ceac
const oak=0x8c5836,tar=0x3c2921,nut=0x6d422e,pine=0xc59860,clay=0xb44b2f,linen=0xe7d5ab
const ochre=0xca893d,indigo=0x334958,rope=0xb19160,iron=0x373437
const ink=0x25221e,white=0xfff8ed,steel=0x788992,blue=0x1b485d

export function portEdge(x,year){
  const fade=min(1,max(0,(264-abs(x))/96))
  return fade*(year===537?0:year===1453?29:65)
}
export function port(m,year){
  waterfront(m,year,false)
}
// Golden Horn frame faces north. Its +X runs west, opposite Yenikapı.
export function hornTraffic(m,year){
  waterfront(m,year,true)
}
function waterfront(m,year,horn){
  const first=year===537,late=year===1453,today=year===2026
  const rnd=rng(7987+year),pick=xs=>xs[Math.floor(rnd()*xs.length)]
  const edge=x=>portEdge(x,year),end=edge(0)
  const at=m.at.bind(m),box=m.box.bind(m),rod=m.rod.bind(m),cyl=m.cyl.bind(m)
  const panel=m.panel.bind(m),face=m.surface.bind(m),block=m.obstacle.bind(m)
  const bar=(a,b,r,c=nut,n=6,t=r)=>rod(a,b,r,'timber',c,n,t)
  const cord=(a,b,r=.027,c=rope)=>rod(a,b,r,'linen',c,4)
  const beam=(x,y,z,w,h,d,c=oak)=>box(x,y,z,w,h,d,'timber',c)
  function solid(x,z,w,d){block(x,z,w,d);m.shade(x,.015,z,w*.64,d*.63,.75)}
  function swag(a,b,sag,r=.026){
    let p=a
    for(let i=1;i<=8;i++){
      const u=i/8,q=a.map((v,k)=>v+(b[k]-v)*u-(k===1?4*u*(1-u)*sag:0))
      cord(p,q,r);p=q
    }
  }

  // A broad-bellied merchant hull with rising ends, individual strakes,
  // upper wales and a curved deck. The waterline is -1.1 relative to land.
  function coaster(x,z,angle,L,rig,paint=clay,near=false){
    at(x,-1.1,z,angle,()=>{
      const W=L*.128,N=near?25:13
      const sheer=t=>L*(.056+.067*pow(abs(t),3)+.009*t)
      const beamAt=t=>W*max(0,1-t*t)*(.99-.065*t)
      const hull=(u,v,side,flare=0)=>{
        const t=2*u-1
        return [L*.5*t*(.89+.11*v),-L*.086*(1-v)+sheer(t)*v,
          side*(beamAt(t)*(.41+.67*sin(v*1.98))+flare)]
      }
      const strips=near?12:6
      for(const s of signs){
        for(let k=0;k<strips;k++){
          const pigment=k===strips-1?paint:k===strips-2?pine:k<strips*.43?tar:pick([0x845133,0x925f37,0x745035,0x8e5f42])
          face(N,1,(u,v)=>hull(u,(k+v)/strips,s,v*.019),'timber',pigment)
        }
        for(const [v,c] of [[.7,tar],[.86,nut],[.97,bone]]){
          face(N,1,(u,q)=>hull(u,v+q*.032,s,.047),'timber',c)
        }
        face(N,1,(u,v)=>hull(u,1,s,.067-.184*v),'timber',tar)
        if(near&&L>9)for(let j=1;j<17;j++){
          const p=hull(j/17,.54,s,.015),q=hull(j/17,.98,s,.048)
          bar(p,q,.059,tar,5)
          const t=hull(j/17,.9,s,.05)
          m.sphere(...t,.039,.039,.039,'iron',iron,4)
        }
        const stem=[s*L*.497,sheer(s)*.94,0]
        bar([s*L*.44,-.05*L,0],stem,L*.011,tar,6,L*.007)
        bar(stem,[s*L*.502,sheer(s)+L*.035,0],L*.009,oak,7,L*.006)
      }
      face(N,1,(u,v)=>{
        const t=u*2-1
        return [t*L*.488,sheer(t)*.83,(2*v-1)*beamAt(t)]
      },'timber',oak)
      if(!rig){
        for(let i=-2;i<=2;i++)beam(i*L*.144,sheer(i*.288)*.91,0,L*.05,.064,beamAt(i*.288)*1.89,pine)
        bar([-L*.34,L*.085,-W*.51],[L*.28,L*.077,W*.51],.043,nut)
        return
      }
      // Side steering oars, cargo hatch, stern shelter and standing rigging.
      for(const s of signs){
        bar([.362*L,.147*L,s*W*.53],[.469*L,-.035*L,s*W*.874],L*.0045,oak)
        bar([.423*L,.042*L,s*W*.733],[.477*L,-.038*L,s*W*.884],L*.008,oak,6,L*.014)
        beam(L*.182,L*.06,s*W*.48,L*.233,.142,.136,tar)
      }
      beam(L*.18,L*.059,0,L*.224,.078,W*.94,tar)
      if(near)for(let j=-3;j<=3;j++)beam(L*.18+j*L*.031,L*.065,0,.075,.071,W*.959,pine)
      const poles=[[.28,.142],[.389,.154]]
      for(const [t,h] of poles)for(const s of signs)bar([L*t,.05*L,s*W*.41],[L*t,h*L,s*W*.41],.073)
      face(5,8,(u,v)=>[(.268+.136*u)*L,L*(.139+u*.016+sin(v*PI)*.018),(v-.5)*W*1.02],'linen',paint)
      const head=[L*.012,L*.691,0]
      bar([-.065*L,.047*L,0],head,.0101*L,nut,9,.0041*L)
      for(const s of signs){
        for(const t of [-.18,-.117,.123,.172]){
          const p=hull(.5+t/2,.935,s,.02)
          cord(p,head,near?.034:.04,tar)
          bar(p,[p[0],p[1]+.43,p[2]],.062,nut)
        }
        cord([s*.462*L,sheer(s),0],head,.036,nut)
      }
      // Settee sail. Its long inclined yard crosses the mast near the middle.
      // The luff remains short but visible. Moored ships carry furled cloth.
      const point=(u,v)=>{
        const h=.246+.59*u,foot=.134+.029*u
        const drop=rig==='furled'?.036+.021*abs(sin(29*u)):(h-foot)
        return [(-.44+.984*u+v*(rig==='furled'?0:.106-.268*u))*L,(h-v*drop)*L,
          L*(.014+sin(PI*u)*sin(PI*v)*.102*(rig==='furled'?.09:1)+.0031*sin(PI*14*u)*v)]
      }
      const yard0=point(-.039,0),yard1=point(1.027,0)
      bar(yard0,point(.54,0),.004*L,oak,8,.006*L)
      bar(point(.54,0),yard1,.006*L,oak,8,.0033*L)
      for(const u of [.365,.553,.677])cord(head,point(u,0),near?.034:.043)
      cord(yard0,[-L*.48,sheer(-1),0],.032)
      if(rig==='furled'){
        face(33,4,(u,v)=>point(u,v),'linen',linen)
        for(let i=0;i<=14;i++)cord(point(i/14,0),point(i/14,1),.042,nut)
      }else{
        for(let i=0;i<13;i++){
          const color=i===1||i===11?paint:i%3===0?0xe7d4b3:0xf2e0be
          face(near?4:2,near?10:4,(u,v)=>point((i+u)/13,v),'linen',color)
        }
        for(let i=0;i<13;i++){
          cord(point(i/13,0),point((i+1)/13,0),.042,nut)
          cord(point(i/13,1),point((i+1)/13,1),.035,rope)
        }
        for(const u of [0,1]){
          cord(point(u,1),point(u,0),.039)
          cord(point(u,1),[(u-.5)*.886*L,sheer(2*u-1),W*.26],.039)
        }
        for(const v of [.64,.807]){
          for(let i=0;i<13;i++)cord(point(i/13,v),point((i+1)/13,v),.023,0xc8af89)
          if(near)for(let i=1;i<13;i++){
            const [x,y,z]=point(i/13,v)
            cord([x,y,z],[x+.036,y-.201,z+.086],.016,nut)
          }
        }
      }
      cord(yard1,[L*.425,L*.12,-W*.23],.028,nut)
    })
  }
  function wharf(x,length){
    at(x,0,0,0,()=>{
      const w=3.1
      for(const s of signs){
        beam(s*1.09,-.27,length*.5,.23,.23,length,nut)
        for(let i=0;i<length;i+=3.7){
          cyl(w*.5*s,-.758,i+.26,.172,2.25,'timber',nut,.159,8)
          cyl(w*.5*s,.184,i+.26,.18,.101,'iron',iron,.185,8)
        }
      }
      for(let i=0;i<length;i+=.357){
        beam(0,-.064-rnd()*.024,i+.175,w,.16,.35,pick([oak,nut,0x94663c,0x955c38]))
      }
    })
  }
  function cleat(x,z){
    at(x,0,z,0,()=>{
      solid(0,0,.57,.57)
      cyl(0,.39,0,.226,.78,'timber',tar,.192,10)
      for(let i=0;i<4;i++)cyl(0,.36+i*.054,0,.228,.046,'linen',rope,.225,10)
      cyl(0,.718,0,.227,.071,'iron',iron,.224,10)
    })
  }
  function jar(x,y,z,tall=1){
    const c=pick([0xbd6940,0xcc7544,0xc87d4e,0xb66237])
    const h=tall
    m.skin(x,y,z,[[.046,0],[.064,.079],[.158,.21],[.22,.52],[.21,.61],[.177,.686],[.084,.731],[.069,.843],[.092,.875],[.083,.91],[.054,.91]].map(([r,a])=>[r*h,a*h]),'plaster',c,9)
    cyl(x,y+.893*h,z,.058*h,.018,'timber',tar,.055*h,8)
    for(const s of signs){
      const p=[x+.223*s*h,y+.78*h,z]
      bar([x+.072*s*h,y+.834*h,z],p,.033*h,c,5)
      bar(p,[x+.178*s*h,y+.64*h,z],.033*h,c,5)
    }
  }
  function shipment(x,z,c=0){
    at(x,.025,z,rnd()*.163-.08,()=>{
      const w=1.61,d=1.095
      solid(0,0,w,d)
      for(const s of signs){
        beam(0,.076,s*.39,w,.148,.112,nut)
        beam(0,.374,s*.511,w,.185,.052,pine)
        beam(s*.766,.387,0,.074,.247,d,nut)
        for(const t of signs)beam(s*.745,.25,t*.472,.074,.51,.07,nut)
      }
      if(c===0){
        for(let i=-1;i<=1;i++)for(const s of signs)jar(i*.487,.086,s*.236,.93+.21*rnd())
      }else{
        for(let i=0;i<3;i++)for(let j=0;j<2;j++){
          const x=.434*(j*2-1)*(1-.51*i/2),y=.278+.289*i
          const paint=pick([0xba9974,0xcca677,0x947053,0xcbb492])
          m.sphere(x,y,0,.405,.218,.5,'linen',paint,8)
          m.sphere(x,y,.457,.087,.073,.111,'linen',paint,5)
          bar([x-.23,y+.17,.036],[x+.23,y+.17,.036],.018,nut,4)
        }
      }
    })
  }
  function coil(x,z){
    for(let i=0;i<6;i++){
      m.ring(x,.061+(i>3?.047:0),z,.236+.041*(i%4),.024,'linen',rope,12)
    }
  }
  function roof(w,d,y,h,c=clay){
    for(const s of signs)face(1,1,(u,v)=>[(u-.5)*(w+.82),y+h*v,s*(d*.5+.47)*(1-v)],'shingles',c)
    for(const s of signs)face(1,1,(u,v)=>[s*w*.5,y+v*h,(u-.5)*d*(1-.993*v)],'plaster',plaster)
    beam(0,y+h,0,w+1,.23,.214,nut)
  }
  // A recessed arch with radial masonry joints, also used at the sea gate.
  function arch(x,y,z,r,d,c,count){
    const p=(a,l,t)=>[x+l*cos(a),y+l*sin(a),z+t]
    face(count,1,(u,v)=>p(u*PI,r,(v-.5)*d),'ashlar',sand)
    for(const s of signs){
      face(count,1,(u,v)=>{
        const a=u*PI
        return [x+r*cos(a),y+r*(sin(a)+v*(1.28-sin(a))),z+s*d*.49]
      },'masonry',c)
      for(let j=0;j<count;j++){
        const col=j%3?bone:ash
        face(1,1,(u,v)=>p((j+.01+u*.98)*PI/count,r+v*r*.172,s*d*.51),'ashlar',col)
      }
    }
  }
  function tower(x,z,ruin=false,mole=false){
    at(x,0,z,0,()=>{
      const h=mole?15:ruin?9.3:12.8
      if(!mole)solid(0,0,10,9)
      box(0,h*.5-1,0,10,h+2,9,'masonry',ash)
      for(let i=1;i<h-.7;i+=2.57){
        box(0,i,0,10.06,.386,9.06,'roman',clay)
        box(0,i+.246,0,10.11,.091,9.11,'ashlar',bone)
      }
      box(0,h-.21,0,10.37,.446,9.37,'ashlar',bone)
      for(let s=0;s<4;s++)at(0,0,0,s*PI/2,()=>{
        const w=s%2?9:10,d=s%2?10:9
        for(let j=-2;j<=2;j++){
          const high=ruin?.15+rnd():1.3
          box(j*w*.2,h+high*.5,d*.5-.46,1.03,high,.93,'masonry',ash)
        }
        for(let j=-1;j<=1;j++)panel(j*2.64,h-2.23,d*.5+.024,.336,1.44,'plain',ink)
      })
    })
  }
  function curtain(){
    const z=-97.3
    for(const s of signs){
      for(let j=0;j<3;j++){
        const h=late?5.72:8.22
        const x=s*(46+j*90)
        if(today&&j!==1)continue
        const span=today?59:82
        at(x,0,z,0,()=>{
          solid(0,0,span,3.2)
          box(0,h*.5,0,span,h,3.2,'masonry',today?sand:ash)
          for(let k=0;k<3;k++){
            const y=.84+k*1.97
            box(0,y,0,span,.44,3.24,'roman',clay)
            box(0,y+.259,0,span,.079,3.29,'ashlar',bone)
          }
          if(!today){
            box(0,h,0,span,.37,3.49,'ashlar',bone)
            for(let i=0;i<35;i++){
              const H=late?rnd()*1.43:1.32
              box((i-17)*2.34,h+.143+H*.5,1,1.36,H,1,'masonry',ash)
            }
          }
        })
        if(!today)tower(s*(14+j*90),z+1,late)
      }
      if(!today){
        box(5.5*s,2.25,z,1,4.5,3.4,'ashlar',ash)
        box(5.47*s,4.39,z,1.17,.35,3.61,'ashlar',bone)
        box(7.06*s,5.27,z,4.12,10.54,3.4,'masonry',bone)
        solid(7.06*s,z,4.12,3.4)
      }
    }
    if(!today){
      arch(0,4.5,z,5,3.4,bone,29)
      box(0,11.27,z,18.31,.83,3.82,'ashlar',bone)
      box(0,11.94,z,17.97,.51,3.57,'roman',clay)
    }
  }
  function granary(x,z,w,h,angle=0){
    at(x,0,z,angle,()=>{
      solid(0,0,w,18)
      box(0,h/2,0,w,h,18,'roman',plaster)
      box(0,.73,0,w+.31,1.46,18.42,'masonry',bone)
      box(0,h-.42,0,w+.49,.77,18.37,'ashlar',ash)
      roof(w,18,h,3.78,pick([clay,0xba573b,0xa14c32]))
      const count=Math.floor(w/6),step=w/count
      for(let j=0;j<count;j++){
        const u=(j-(count-1)/2)*step
        for(const s of signs){
          const face=9*s
          box(u-step*.48,h*.47,face,.64,h*.94,.89,'ashlar',bone)
          panel(u,h-2.17,face+s*.033,2.4,1.67,'plain',ink)
          for(let j=-1;j<=1;j++)beam(u+j*.7,h-2.1,face+s*.104,.083,1.82,.138,nut)
        }
        panel(u,2.34,9.23,4.2,4.68,'plain',ink)
        for(const s of signs){
          beam(u+s*.872,1.97,9.32,1.703,3.94,.118,nut)
          for(const y of [.39,3.35])beam(u+s*.871,y,9.421,1.741,.154,.067,tar)
          if(abs(x)<60||abs(z)<55)bar([u+s*.15,.471,9.492],[u+s*1.58,3.28,9.492],.078,oak,5)
        }
        beam(u,4.135,9.397,4.26,.39,.524,tar)
        const p=u-step*.5
        cyl(p,2.47,12.7,.37,4.94,'ashlar',bone,.307,9)
        box(p,4.7,12.7,.81,.406,.81,'ashlar',chalk)
        solid(p,12.7,.73,.73)
        arch(u,4.91,12.71,.5*step,.65,bone,11)
      }
      solid(w/2,12.7,.73,.73)
      cyl(w*.5,2.47,12.7,.37,4.94,'ashlar',ash,.307,9)
      box(0,8.83,12.7,w+.92,.34,.93,'ashlar',bone)
      face(1,1,(u,v)=>[(u-.5)*(w+1.13),8.95+1.19*v,13.735-v*4.927],'shingles',clay)
      for(const s of signs)for(let i=-1;i<=1;i++){
        panel(s*(w*.5+.01),h-2.296,i*5.25,2.38,1.87,'plain',ink,s*PI*.5)
      }
    })
  }
  function shed(x,z,w,d,angle,flat=false){
    at(x,0,z,angle,()=>{
      const h=flat?3.25:4.59
      solid(0,0,w,d);box(0,h*.5,0,w,h,d,'plaster',pick([ash,plaster,sand]))
      roof(w,d,h,d*.19,flat?0x804530:clay)
      for(let j=-1;j<=1;j++)for(const s of signs){
        const x=j*w*.304,z=s*(d*.5+.014)
        beam(x,h*.399,z,j?1.17:1.78,j?h*.298:h*.798,.098,nut)
        if(j)panel(x,h*.415,z+s*.058,1.009,h*.25,'plain',ink)
      }
      for(const s of signs)beam(s*(w*.5-.103),h*.5,d*.5,.165,h,.205,nut)
    })
  }
  // Timber hoist. The standing A frame carries a movable boom over the quay.
  function derrick(x){
    at(x,0,-2.92,0,()=>{
      solid(0,0,3.1,3.35)
      for(const s of signs){
        beam(s*1.19,.174,0,.411,.348,3.36,tar)
        beam(0,.35,s*1.39,3.08,.233,.327,nut)
        bar([s*1.23,.36,.65],[s*.152,6.36,.276],.164,oak)
        bar([s*1.23,.36,-1.31],[s*.12,5.68,.35],.137,nut)
        cord([s*1.2,.33,-1.42],[s*.076,6.37,.273],.044)
      }
      bar([0,.27,-1.39],[0,5.38,5.86],.165,oak)
      bar([-.95,1.66,-.98],[.95,1.66,-.98],.245,tar,8)
      const q=[0,5.38,5.86]
      for(const s of signs)cord([s*.16,6.37,.26],q,.064)
      cord([0,1.71,-.98],[0,6.38,.26],.044)
      cord(q,[0,2.41,5.86],.034)
      m.ring(0,2.31,5.86,.109,.027,'iron',iron,10,true)
    })
  }
  function merchantPort(){
    box(0,.004,-12,539,.024,24,'flags',0xd8c7ac)
    for(const s of signs){
      for(const x of [35,96,164,231])granary(s*x,-42.43,47,11.64)
      for(const x of [63,139,211])shed(s*x,-77,36,12,PI)
      granary(s*53,-126,71,12.01,PI)
      for(let i=0;i<4;i++)shed(s*(114+i*38),-124,26,14,0)
    }
    for(let j=-66;j<=66;j++){
      const x=j*4
      box(x,-.88,-.391,3.981,1.898,.83,'ashlar',pick([ash,bone,sand]))
      if(j%2===1||j%2===-1)cleat(x,-.605)
    }
    for(const [x,d] of [[-218,27],[-131,37],[-61,27],[-24,36],[39,32],[110,29],[208,31]])wharf(x,d)
    // Mooring line anchors drawn to the bollards at ±4 and ±12.
    coaster(-9,4.32,.041,18.3,'furled',indigo,true)
    coaster(17.62,5.48,-.084,21.82,'furled',clay,true)
    coaster(3.98,2.41,-.08,6.82,0,nut,true)
    for(const [x,a,z,y] of [[-12,-16.9,3.26,.77],[-4,-1.5,3.63,.87],[12,8,3.55,1.3],[28,26.9,4.4,1.21]]){
      swag([x,.491,-.605],[a,y,z],.449,.049)
    }
    coaster(2.1,26.22,.214,23.7,'settee',clay,true)
    coaster(-34,17,1.38,21.52,'furled',clay,true)
    coaster(55.6,31.1,-1.24,21.68,'settee',indigo)
    for(const [x,z,a,l] of [[-83,14,-.22,22],[-111,48,.033,26],[124,18,1.39,19],[180,21,-.28,22],[213,19,1.56,22],[-171,11,.032,19],[-199,65,.68,21],[103,84,-.86,22],[-39,79,.41,28],[20,65,-.44,17],[160,103,-.58,24],[245,71,.36,21]]){
      coaster(x,z,a,l,z<25?'furled':'settee',pick([indigo,clay,ochre,0x6d3331]))
    }
    for(const x of [-44,32,79,-98,149,-233])derrick(x)
    for(const s of signs){
      shipment(s*4.77,-5.23,s>0?0:1)
      shipment(s*5.34,-6.611,s>0?1:0)
      coil(s*3.71,-1.539)
      for(let i=0;i<4;i++)shipment(s*(12+1.79*i),-24.141,i%3)
      for(let j=0;j<9;j++){
        const x=s*(21+j*27),z=-2.64-rnd()*2
        shipment(x,z,1)
        if(j%5===0)shipment(x+2,z-.21)
        if(j%2===0)coil(x-1.388,z)
      }
    }
    // A west-to-east mole ending in a tower.
    box(-89,-.54,139,354,4.91,9,'masonry',ash)
    box(-89,2.01,139,354,.414,9.56,'ashlar',bone)
    for(let j=0;j<33;j++)box(-260+j*10.5,.54,134,2,3.25,2,'masonry',sand)
    tower(89,139,false,true)
    box(-261,-.721,72,7,4.28,140,'masonry',sand)
  }
  function tree(x,z,h,slender=false){
    solid(x,z,h*.043,h*.043)
    const texture=(a,b,t,r,w,H,layer)=>{
      const [u,v,s,d]=layer?[.392,.574,.606,.39]:[.139,.496,.208,.499]
      at(a,t,b,r,()=>face(1,1,(p,q)=>[(p-.5)*w,q*H,0,u+p*s,v+q*d],'canopyLeaf',0xffffff))
    }
    cyl(x,h*.272,z,.021*h,.544*h,'timber',nut,h*.009,8)
    for(let j=0;j<4;j++){
      texture(x,z,h*(slender?.082:.281),j*PI*.25,h*(slender?.798:.937),h*(slender?1:.782),!slender)
      if(!slender){
        const a=j*1.57+rnd()*.5,X=x+h*.241*sin(a),Z=z+h*.241*cos(a)
        bar([x,h*.21,z],[X,h*.55,Z],h*.013,nut,5,.038)
        texture(X,Z,h*.317,a+.81,h*.615,h*.566,true)
      }
    }
  }
  function garden(x,z,w,d){
    box(x,.008,z,w,.026,d,'turf',0x748553)
    for(const s of signs){
      box(x+s*w*.5,.207,z,.31,.434,d,'masonry',sand)
      solid(x+s*w*.5,z,.32,d)
    }
    for(let i=0;i<6;i++){
      box(x+w*((i+.5)/6-.5),.062,z,w*.088,.093,d-.822,'plaster',0x6f5235)
      for(let j=0;j<11;j++){
        const X=x+w*((i+.5)/6-.5)+rnd()-.5,Z=z+d*((j+.5)/11-.5)
        const size=.51+rnd()*.42
        m.sphere(X,.09,Z,size,.38*size,.93*size,'hedge',0x59683b,4)
      }
    }
  }
  function rushes(x,z,w,d){
    for(let i=0;i<86;i++){
      const X=x+w*(rnd()-.5),Z=z+d*(rnd()-.5),a=rnd()*6.28
      const h=.36+rnd()*.76
      for(let k=-1;k<=1;k++){
        const q=.37*sin(a+k*1.5)
        face(1,2,(u,v)=>[X+q*v*v+.103*cos(a)*(u-.5)*(1-.98*v),h*v,Z+sin(a+k)*v*.31+.11*sin(a)*(u-.5)*(1-.98*v)],'plain',pick([0x948a53,0x606e3e,0x828a4c,0xb49c5b]))
      }
      if(i%4===0)cord([X,0,Z],[X+sin(a)*.11,h+.21,Z],.013,0x999455)
    }
  }
  function silt(){
    for(const s of signs){
      for(const [x,z] of [[36,-111],[84,-118],[185,-127],[244,-124],[27,-41],[152,-39],[115,-12]]){
        shed(s*x,z,14+12*rnd(),8.6,s*.093,true)
        tree(s*(x-15),z-1,7+6*rnd(),true)
      }
      for(const x of [25,77,153,211]){
        garden(s*x,-72,27,27)
        for(let i=0;i<6;i++)tree(s*(x-10+5*i),-53,5+5*rnd())
      }
      for(const x of [35,76,179])garden(s*x,-9,35,35)
      for(let j=0;j<=11;j++){
        const x=s*(11+j*21)
        rushes(x,edge(x)-3,14,4)
        for(let i=0;i<16;i++){
          const X=x+rnd()*7-3.5,Z=edge(X)+rnd()*2.44
          m.sphere(X,-.835,Z,.48+rnd(),.33+.63*rnd(),.73,'masonry',pick([ash,sand,0x766b58]),5)
        }
      }
      for(let i=0;i<12;i++){
        const h=.1+rnd()
        const x=s*(6+i*1.23),z=9+rnd()*.57
        box(x,h/2,z,1.24,h,1.15,'masonry',sand)
        solid(x,z,1.24,1.15)
      }
      for(const x of [12,26,89])tree(s*x,15+rnd()*4,5+rnd()*6,s*x>0)
    }
    // A modest church above the silt. The excavated church provides a date
    // for land formation, not a complete elevation for the year 1453.
    at(-60,0,-38.5,-.22,()=>{
      solid(0,0,19,12)
      box(0,3.62,0,19,7.24,12,'masonry',ash)
      for(const y of [1.55,3.61,5.69,6.88])box(0,y,0,19.12,.38,12.11,'roman',clay)
      roof(19,12,7.24,2.42,0x924830)
      solid(10,0,5,5.84)
      cyl(9,3.055,0,3.47,6.11,'masonry',ash,3.47,9)
      cyl(9,6.62,0,3.57,1.02,'shingles',clay,.26,9)
      for(const s of signs)for(let i=-2;i<=2;i++)panel(i*3,4.32,s*6.074,.59,1.79,'plain',ink)
      panel(-9.56,1.87,0,1.71,3.74,'timber',tar,PI/2)
    })
    // Quay remnants and the last timber landing beyond the old basin.
    for(const s of signs){
      for(let i=0;i<9;i++){
        const x=s*(5.3+i*2.196),z=-.45+.13*rnd()
        box(x,.042,z,2.171,.11,1.45,'masonry',pick([bone,sand,ash]))
      }
      for(let i=0;i<4;i++){
        const x=s*(4+.19*rnd()),z=11+1.88*i
        const h=.52+rnd()*.65
        cyl(x,h/2,z,.112,h,'timber',nut,.103,7)
        if(i)bar([s*4,.41,z-1.88],[s*4,.38,z],.071,nut,4)
      }
    }
    for(let j=-14;j<=13;j++){
      const h=rnd()*.65
      const x=23+j*1.77
      cyl(x,-.934+h,36+.55*sin(j*.4),.147,1.71,'timber',tar,.118,6)
    }
    coaster(-4,32.84,-.123,7.36,0,0x7e483a,true)
    coaster(22,40.12,.287,8.58,0,indigo)
    coaster(-34,68,-.44,13.5,'furled',nut)
    coaster(74,121,.7,14.9,'settee',ochre)
    for(const s of signs){
      cleat(s*4.31,26.92)
      coil(s*4.66,26.37)
      rushes(s*9,0,7,10)
      rushes(s*7,18,8,6)
    }
    swag([-4.31,.44,26.92],[-6.55,-.4,32.65],.13,.036)
    // A broken length of breakwater remains barely visible offshore.
    for(let i=0;i<39;i++){
      const x=-215+4.3*i,z=139+rnd()*3
      box(x,-1.11,z,5,1.99*rnd(),6,'masonry',0x938578)
    }
  }

  function ferry(x,z,direction,L,stripe=0x176d8e){
    at(x,-1.10,z,direction,()=>{
      // Twin lower hulls, inclined wheelhouse glazing, roof ventilators,
      // antennas and rails. Representative passenger ferry, without branding.
      const w=L*.147
      for(const s of signs){
        for(const t of signs){
          face(19,3,(u,v)=>[L*(-.498+.982*u+.04*v),-.84+v*L*.108,
            s*w*.715+t*w*(.227+.043*v)*(1-.97*pow(u,6))],'plain',blue)
        }
        face(19,1,(u,v)=>[L*(-.458+.982*u),-.84+L*.108+v*.372,w*(.715*s+(v-.5)*.54*(1-.97*pow(u,6)))],'plain',white)
      }
      const top=L*.099
      box(-L*.028,top-.93,0,.91*L,1.86,2*w,'plain',white)
      box(-L*.04,top-1.362,0,.88*L,.46,2*w+.14,'plain',stripe)
      for(const s of signs){
        const a=.451*L
        for(let i=-5;i<=5;i++)panel(i*a*.134,top-.699,s*(w+.023),L*.033,.46,'pane',blue)
        for(let i=-11;i<=10;i++){
          bar([i*L*.038,top,s*w*.99],[i*L*.038,top+.92,s*w*.99],.043,white,4)
        }
        for(const y of [.47,.9])bar([-.42*L,top+y,s*w*.99],[.389*L,top+y,s*w*.99],.048,white)
      }
      for(let i=0;i<2;i++){
        const y=top+2.86*i,W=w*(.871-i*.23),length=L*(.749-.222*i)
        box(0,y+.257,0,length,.514,W*2,'plain',white)
        box(0,y+2.361,0,length,.72,W*2,'plain',white)
        box(0,y+1.323,0,length,1.86,W*1.996,'pane',blue)
        for(const s of signs){
          for(let j=-6;j<=6;j++)box(length*j/12,y+1.264,W*s,.173,2.41,.21,'plain',white)
          box(0,y+2.847,W*s,length+.482,.17,.293,'iron',steel)
        }
        box(0,y+2.74,0,length+.378,.284,W*2+.306,'plain',white)
      }
      for(const s of signs){
        cyl(-L*.166,top+6.54,s*2.56,.671,2.62,'iron',steel,.671,8)
        cyl(-L*.166,top+7.76,s*2.56,.707,.448,'iron',horn?stripe:iron,.704,8)
      }
      cyl(0,top+8.1,0,.174,5.5,'iron',steel,.088,7)
      box(0,top+9,0,.475,.463,3,'plain',white)
      m.sphere(1.45,top+6.38,0,.673,.733,.673,'plain',white,8)
    })
  }
  function seat(x,z){
    at(x,0,z,0,()=>{
      solid(0,0,2.19,.656)
      for(const s of signs)box(s*.869,.207,0,.147,.414,.59,'iron',iron)
      for(let i=-2;i<=2;i++)beam(0,.459,i*.119,2.195,.085,.104,nut)
      for(const s of signs)box(s*.869,.73,-.294,.091,.64,.088,'iron',iron)
      for(let i=0;i<2;i++)beam(0,.809+i*.153,-.263,2.189,.14,.081,nut)
    })
  }
  function lamp(x,z){
    solid(x,z,.31,.31)
    cyl(x,.42,z,.176,.84,'iron',iron,.141,8)
    cyl(x,2.86,z,.114,5.72,'iron',steel,.068,8)
    box(x,5.752,z+.47,.206,.151,1.13,'iron',iron)
    box(x,5.683,z+.821,.183,.075,.362,'plain',white)
  }
  function terminal(){
    for(const s of signs){
      for(let j=0;j<8;j++){
        const x=s*(15+31*j),z=-119-rnd()*9
        const h=13+rnd()*10
        solid(x,z,24,16)
        box(x,h*.5,z,24,h,16,'plaster',pick([bone,ash,0xdcae82,0xbaa69b]))
        for(let i=0;i<Math.floor(h/3)-1;i++){
          box(x,i*3+3.56,z,24.17,.25,16.15,'plain',white)
          for(let j=-3;j<=3;j++)panel(x+j*3.27,i*3+1.89,z+8.061,2.18,1.91,'pane',steel)
        }
      }
      for(let j=0;j<12;j++){
        const x=s*(10+j*21)
        lamp(x,-65);lamp(x,edge(x)-7)
        tree(x+1.91,-52,6.7+rnd()*5)
        seat(x,-23)
        if(j<6){
          tree(x,-31,9+rnd()*5)
          seat(x,edge(x)-12)
        }
      }
      box(s*131,.022,-78,258,.043,16,'asphalt',0x545455)
      for(let i=0;i<32;i++)box(s*(9+i*8),.046,-78,4,.015,.106,'plain',white)
      if(s<0)for(let i=-3;i<=3;i++)box(0,.055,-78+2*i,7.71,.022,.91,'plain',white)
      for(const z of [-42,-13])for(const x of [31,116,190]){
        box(s*x,.051,z,41,.096,10,'turf',0x6e813d)
        for(let i=-1;i<=1;i++)tree(s*x+i*15,z,8+rnd()*4)
      }
    }
    for(const s of signs){
      for(const z of [8,29,47]){
        const x=9*s
        tree(x,z,8.7+rnd()*1.6)
        box(x,.074,z,3.12,.137,3.35,'turf',0x748454)
        for(const t of signs){
          box(x+t*1.6,.122,z,.122,.244,3.53,'masonry',ash)
          box(x,.124,z+t*1.691,3.12,.248,.123,'masonry',ash)
        }
        seat(x,z+2.55)
      }
      for(let j=0;j<5;j++){
        const x=s*(3.92+j*1.17)
        cyl(x,.378,0,.079,.756,'iron',steel,.074,10)
        cyl(x,.734,0,.083,.037,'plain',white,.079,10)
        solid(x,0,.16,.16)
      }
      lamp(s*7.41,18);lamp(s*7.41,38)
      for(const x of [1,1.24])box(s*x,.027,23,.14,.022,42,'flags',ochre)
    }
    // Station canopy and passenger waiting rooms.
    at(78,0,20,-.04,()=>{
      solid(0,0,91,28)
      box(0,3.71,0,91,7.42,28,'pane',steel)
      for(const s of signs){
        box(0,.422,s*14,91,.846,.61,'masonry',ash)
        for(let i=-13;i<=13;i++){
          box(i*3.47,3.76,s*14,.11,7.52,.29,'iron',steel)
          if(i%2===0){
            for(const t of signs)rod([i*3.47,0,s*16],[i*3.47+t*2.71,7.7,s*17],.157,'iron',white,7)
            solid(i*3.47,s*16,.93,.87)
          }
        }
        for(let j=-3;j<=3;j++)box(s*45.54,3.66,j*4.45,.18,7.34,.131,'iron',steel)
        box(0,4.21,s*14,91,.183,.26,'iron',steel)
      }
      for(let j=-3;j<=3;j++){
        face(16,1,(u,v)=>[(j+u-.5)*14.3,7.74+2.25*sin(u*PI),42*(v-.5)],'lead',white)
        for(const s of signs)face(16,1,(u,v)=>[(j+u-.5)*14.3,7.36+.38*v+2.25*v*sin(u*PI),s*21],'plain',steel)
      }
    })
    for(let j=-4;j<=4;j++){
      const x=-81+j*16
      box(x,.067,31,14,.117,42,'turf',0x738d56)
      for(let i=0;i<4;i++)tree(x,12+11*i,8+4*rnd(),i%2===1)
    }
    // Waterside promenade and restrained handrail.
    for(let j=-22;j<=22;j++){
      const x=j*7.22
      box(x,.531,64.72,.11,1.062,.11,'iron',steel)
      for(const y of [.41,.75,1.038])box(x,y,64.72,7.22,.063,.064,'iron',steel)
      if(abs(x)>21&&abs(x)<159&&j%2===0)seat(x,59)
    }
    box(0,.014,53,331,.021,20,'flags',white)
    for(const s of signs){
      for(const x of [89,115]){
        box(s*x,-.55,89,6,.894,48,'masonry',ash)
        for(let i=0;i<=8;i++)cyl(s*x+3,.06,68+i*5.4,.29,3.66,'iron',iron,.29,7)
      }
    }
    ferry(57,83,.035,41)
    ferry(-31,109,-.19,49)
    ferry(113,134,PI-.04,39)
  }
  if(horn){
    // Alongshore coordinates follow the steep face of the inlet at Eminönü.
    // Keep the piles and lines wholly in the water, away from the walking mesh.
    const w=682,angle=Math.atan((banks(w+1)[0]-banks(w-1)[0])/2)
    function berth(offset,L,paint,rig=0){
      at(offset*cos(angle),0,-offset*sin(angle),angle,()=>{
        const gap=1.74+L*.139
        coaster(0,gap,0,L,rig,paint,true)
        for(const s of signs){
          const x=s*L*.489,t=.89*s
          cyl(x,-.81,.8,.147,2.55,'timber',tar,.132,8)
          cyl(x,.365,.8,.144,.069,'iron',iron,.145,8)
          cyl(x,.226,.8,.15,.112,'linen',rope,.15,9)
          const y=L*((.056+.067*pow(abs(t),3)+.009*t)*.958-.0036)
          swag([x,.23,.8],[.498*L*t,y-1.1,gap-L*.128*(1-t*t)*(.99-.065*t)],.14,.037)
        }
      })
    }
    if(today){
      berth(-4,6.3,white)
      berth(8,8.2,0x197891)
      // One double-decker tied up alongshore and two crossing the inlet.
      at(0,0,0,angle,()=>{
        ferry(41,8.1,0,38,0xb6392b)
        for(const s of signs){
          cyl(41+s*18,-.76,.91,.3,2.67,'iron',iron,.3,9)
          swag([41+s*18,.44,.91],[41+s*16,1.68,2.58],.331,.063)
        }
      })
      ferry(-36,72,PI+.25,46,0xe6a728)
      ferry(73,184,-.52,39)
      coaster(-23,34,.57,7.6,0,white)
    }else if(first){
      berth(-11,17.5,ochre,'furled')
      berth(4,6.8,indigo)
      berth(25,19,clay,'furled')
      coaster(-51,8,.47,21,'settee',indigo)
      coaster(-7,47,-.21,23.7,'settee',clay)
      coaster(41,87,PI-.74,15,'settee',ochre)
      coaster(-115,95,.52,18,'settee',nut)
      coaster(72,173,-.43,25,'settee',indigo)
    }else{
      // Fewer raised sails during the siege, with craft lying close inshore.
      berth(-15,7.8,clay)
      berth(4,18.6,0x7a2e26,'furled')
      berth(29,22,indigo,'furled')
      coaster(-27,22,.73,9,0,nut)
      coaster(-78,6,.27,17,'furled',ochre)
      coaster(19,79,PI+.15,23,'settee',0x8e3429)
      coaster(-98,133,-.18,24,'furled',indigo)
    }
    return
  }
  // The y=0 promenade continues where the old basin once began.
  if(!first){
    const pigment=today?0xd6d0bf:0x99805c
    for(const [a,b] of [[-264,-168],[-168,168],[168,264]]){
      face(1,1,(u,v)=>{const x=a+(b-a)*u;return [x,.007,v*max(.001,edge(x))]},today?'flags':'plaster',pigment)
      face(1,1,(u,v)=>{const x=a+(b-a)*u;return [x,.006-v*2.88,edge(x)]},'masonry',sand)
    }
  }
  curtain()
  if(first)merchantPort()
  else if(late)silt()
  else terminal()
}
