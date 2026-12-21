// A walk at the level of the track. See notes/hippodrome.md for the
// monument measurements, the changing fabric and interpretive passages.
import {PI,TAU,cos,sin,rng} from './model.js'
import {summit,steppedPlinth} from './obelisk.js'
import {serpent,theodosianRelief} from './hippodromeRelief.js'
import {lettering,masonryPoem} from './stoneCarving.js'

export function hippodrome(m,year){
  const early=year===537,late=year===1453,present=year===2026
  const at=m.at.bind(m),box=m.box.bind(m),rod=m.rod.bind(m),skin=m.skin.bind(m)
  const cyl=m.cyl.bind(m),orb=m.sphere.bind(m),sheet=m.surface.bind(m)
  const stop=m.obstacle.bind(m),both=[-1,1],r=rng(194313)
  const cream=0xecdcbf,warm=0xe8c495,white=0xfff5da,iv=0xf2e9d9
  const grey=0xada48d,ochre=0xaa7647,brick=0xc18459,clay=0xa74b32
  const oak=0x784024,black=0x292624,iron=0x353c3b,bronze=0x66573b
  const pale=0xc0a689,coral=0x9d5141,gilt=0xeac479
  const purp=0x6e1932,blue=0x355486,green=0x246044
  const stone='stone',cut='ashlar',rock='masonry',wall='roman',tile='shingles'
  const paint=t=>t===0?cream:t===1?white:warm
  const around=(n,fn)=>{for(let j=0;j<n;j++)at(0,0,0,TAU*j/n,()=>fn(j))}
  // Keep wear independent of the random sequence that defines the
  // surviving bays and their collision footprints.
  const wear=rng(12543)
  function weeds(x,y,z,h){
    const a=wear()*PI,w=h*(1.6+wear()),c=wear()<.52?0xf0c278:0xd4cc8a
    for(let j=0;j<3;j++)at(x,y,z,a+j*1.043,()=>sheet(1,1,(u,v)=>
      [(u-.5)*w,v*h,h*.19*v,.01+u*.426,.026+v*.45],'canopyLeaf',c))
  }
  function spolia(x,y,z,length){
    // Fallen shaft, chipped collar and an orphaned base.
    at(x,y,z,(wear()-.5)*.24,()=>{
      const A=-length*.5,B=length*.5,k=wear()<.39?'green':stone
      rod([A,.494,0],[B,.316,0],.392,k,cream,12,.333)
      rod([B-.014,.316,0],[B+.029,.316,0],.335,cut,grey,12,.001)
      for(const i of [0,.16])rod([A+i,.49,0],[A+i+.11,.48,0],.456,stone,pale,12,.495)
      box(A-.208,.406,0,.39,.92,.91,cut,cream,[.188,0,-.068])
      for(let j=0;j<5;j++)box(B+wear()*.5,.085,(wear()-.5)*1.3,.38,.278,.27,rock,j%2?grey:warm,[wear(),wear(),wear()])
    })
  }
  function wornTrack(){
    // Low deposits of windblown soil with scalloped, feathered margins.
    // The edges meet the paving from below, with no coplanar decals.
    function deposit(x,z,w,d,grassy){
      const phase=wear()*TAU,h=.044+.06*wear(),k=grassy?'turf':'plaster'
      const c=grassy?green:wear()<.5?0x8e6d4a:0xab885a
      sheet(24,2,(u,v)=>{
        const a=u*TAU,t=.76+.19*sin(3*a+phase)+.105*sin(7*a)+.132*cos(11*a-phase)
        return [x+w*sin(a)*t*v,h*(1-v*v)-.009*v,z+d*cos(a)*t*v]
      },k,c)
      for(let i=0;i<9;i++){
        const a=wear()*TAU,t=.21+wear()*.96
        const X=x+w*t*cos(a),Z=z+d*t*sin(a),s=.069+.265*wear()
        if(grassy||i===3)weeds(X,0,Z,.117+wear()*.402)
        box(X,.026,Z,s,.061+s*.11,s*.755,i%3?rock:cut,[grey,pale,brick,cream][i%4],[.26*wear(),a,.35*wear()])
      }
    }
    for(const s of both){
      for(let i=0;i<32;i++){
        const x=-187+i*11.3+wear()*6,z=s*(30+wear()*11)
        deposit(x,z,7+wear()*8,5+wear()*5,i%3===1)
        for(let j=0;j<6;j++)weeds(x+wear()*7,0,z+s*(wear()*3),.31+wear()*.69)
        deposit(x+4,s*(7+wear()*17),2+wear()*6,1+wear()*3,false)
      }
      for(let i=0;i<20;i++){
        const x=-84+9*i+wear()*4
        deposit(x,s*(1+wear()*2.6),4+wear()*5,2+wear()*3,i%3===0)
        for(let j=0;j<6;j++)weeds(x+wear()*5,0,s*(1+wear()),.31+wear()*.62)
      }
    }
    // Hairline splits between displaced flags, each tapering to a point.
    for(let i=0;i<98;i++){
      const x=wear()*364-188,z=wear()*74-37
      at(x,.026+.005*wear(),z,TAU*wear(),()=>{
        const line=Array.from({length:12},(_,j)=>[j*.32+wear()*.2,wear()*.31])
        sheet(11,1,(u,v,j)=>[line[j][0],0,line[j][1]+(1-u)*.065*v],'plain',0x554332)
      })
    }
    for(const [x,h] of [[-61,4.1],[-15,2.6],[24,3.15],[69,2.71]])spolia(x,.767,0,h)
  }
  function pillar(x,y,z,h,radius=.42,k=stone,n=9){
    const a=radius
    box(x,y+a*.22,z,2.87*a,a*.44,2.87*a,stone,iv)
    skin(x,y,z,[[a*1.29,.42*a],[a*1.24,a*.79],[a,a*.84],[a*.83,h-a*2.4],[a*1.13,h-a*2.29],[a*.92,h-a*2.03],[a*1.33,h-a*.47]],k,white,n)
    box(x,y+h-a*.25,z,a*2.7,a*.5,a*2.7,stone,iv)
  }
  // Semicircular vault with open intrados. Optional cut-stone ring.
  function vault(x,y,z,w,h,d,ring=true,k=wall,n=12){
    const rad=w/2
    const curve=(u,r)=>[x+r*sin(PI*(u-.5)),y+r*cos(PI*(u-.5))]
    sheet(n,1,(u,t)=>[...curve(u,rad),z+d*(t-.5)],k,pale)
    for(const s of both){
      const v=z+s*d/2
      sheet(n,1,(u,t)=>{
        const [X,Y]=curve(u,rad)
        return [X,Y+t*(y+h-Y),v]
      },k,cream)
      if(ring){
        sheet(n,1,(u,t)=>[...curve(u,rad+t*.31),v+s*.055],cut,warm)
        for(let j=0;j<n;j++)sheet(1,1,(u,t)=>[...curve((j+.02+.96*u)/n,rad+.016+t*.263),v+s*(.078+.01*(j%3))],stone,paint(j%3))
      }
    }
  }
  function canopy(x,y,z,w,depth,h,k=tile,c=clay){
    for(const s of both)sheet(1,1,(u,v)=>[x+(u-.5)*(w-v*Math.min(depth*.67,w*.28)),y+v*h,z+s*depth*(1-v)*.5],k,c)
    for(const s of both)sheet(1,1,(u,v)=>[x+s*.5*(w-v*Math.min(depth*.67,w*.28)),y+v*h,z+(u-.5)*depth*(1-v)],k,c)
    box(x,y-.21,z,w,.44,depth,'timber',oak)
    box(x,y-.49,z,w-.45,.25,depth-.45,cut,cream)
    box(x,y+h,z,w-Math.min(depth*.67,w*.28),.19,.19,k,c)
  }

  // The circus occupied a long terrace above the Marmara. The two straight
  // seating banks and the southern curve use the same section. Vertical
  // faces have separate normals so afternoon light catches the front edges.
  function grandstand(){
    const radius=65,start=-196,center=155.1,front=41,turns=25
    const colors=[0xd9cab0,0xddc8ac,0xd4bda0,0xe6d6bc,0xc5af91]
    const random=rng(647)
    function bay(arc,gate,broken,stage,dy,phase,seatColor){
      const width=arc?2*radius*Math.tan(PI/(2*turns)):8
      const scale=t=>arc?t/radius:1
      const panel=(r1,y1,r2,y2,k,c,span=1)=>{
        sheet(1,1,(u,v)=>{
          const t=r1+(r2-r1)*v
          return [(u-.5)*width*span*scale(t),y1+(y2-y1)*v,t]
        },k,c)
      }
      const end=(x,k,c)=>{
        sheet(1,1,(u,v)=>{
          const t=front+u*24
          return [x*width*scale(t),v*(3.65+(stage-3.65)*u),t]
        },k,c)
      }
      if(gate){
        const d=24.2,w=arc?4.16:6
        const h=5.9+w/2
        vault(0,4.05,53,w,h-4.05,d,true,cut)
        for(const side of both){
          const q=(w*.5+width*.5)*.5
          const wid=(width-w)*.5
          // Splay the entrance cheeks at the curve.
          const inner=arc?(front*scale(width)-w)*.5:wid
          box(side*(w+inner)*.5,2.05,53,inner,4.1,d,cut,cream)
          stop(side*(w+inner)*.5,53,inner,d)
          if(arc){
            box(side*q,2.04,60,wid,4.08,10,cut,grey)
            stop(side*q,60,wid,10)
          }
          box(side*(w*.5+inner*.5),(h+4)/2,53,inner,h-4,d,wall,cream)
          for(const j of both){
            box(side*(w*.5+.23),2.08,53+12*j,.48,4.16,.55,stone,iv)
            box(side*(w*.5+.23),4.032,53+12*j,.69,.29,.76,stone,white)
          }
        }
        panel(front-.2,h,65.2,h,cut,warm)
        panel(front-.15,h,front-.15,h+.68,stone,cream)
        panel(front-.15,h+.68,65.2,h+.68,stone,white)
        box(0,h+.12,65,width+.1,.46,1.1,cut,iv)
        if(early){
          for(let j=0;j<4;j++)pillar((j-1.5)*width/3.79,h+.65,63.45,4.75,.28,stone,7)
          canopy(0,h+5.9,62,width+1,6.39,1.87)
        }
        return
      }
      if(broken){
        const t=.3+dy*2.6
        box(0,t*.5,62.88,width-.3,t,4,wall,grey)
        stop(0,62.88,width-.3,4)
        // Roughly stepped surviving brick courses and loose coping stones.
        const rise=1+wear()*2.3
        for(let i=0;i<5;i++){
          const h=rise*(1-i*.19)*(.72+wear()*.53)
          box(i*1.51-3,t+h/2,62.67,1.509,h,3.39,wall,pale)
          box(i*1.51-3,t+h,62.43,1.39,.291,3.156,rock,grey,[.052,wear()*.13,wear()*.26])
          weeds(i*1.52-3,0,60.21,.61+wear())
        }
        if(phase%4===0)spolia(1,t,64.54,3.51)
        for(let i=0;i<3;i++){
          const x=(i-1)*width*.273,z=58+2*random(),a=random()*.55
          box(x,.185,z,1.46,.65,1,rock,grey,[a,a,-a])
          stop(x,z,1.5,1.25)
        }
        return
      }
      stop(0,53,width*(arc?.89:1),24.5)
      if(arc)stop(0,62.5,width,5.6)
      panel(front,0,front,3.38,late?rock:cut,seatColor)
      panel(front-.127,.075,front-.127,.63,cut,grey)
      panel(front-.176,3.17,front-.176,3.48,stone,iv)
      panel(front-.176,3.48,front+.13,3.69,stone,cream)
      if(early){
        // Monolithic parapet with book-matched green and porphyry revetment.
        for(const side of both){
          const a=side*width*.25*scale(front)
          const d=width*.438*scale(front)
          box(a,1.918,40.947,d,2.088,.138,stone,iv)
          box(a,1.918,40.869,d-.284,1.81,.074,phase%4?'green':'purple',white)
          box(a,1.918,40.815,1.03,1.03,.05,cut,cream,[0,0,PI*.25])
          box(a,1.918,40.782,.787,.787,.057,phase%4?'purple':'green',white,[0,0,PI*.25])
        }
      }else if(!arc&&phase%3!==1){
        // Broken cornices and column drums left on the lower benches.
        if(phase%4===0)spolia(0,3.71,41.89,4.166)
        for(let j=0;j<8;j++){
          const x=(wear()-.5)*6,z=42+wear()*13
          const y=3.71+(z-41.11)*(stage-3.65)/18.7
          box(x,y,z,.531+wear()*1.5,.314+wear()*.62,1.24,j%3?rock:cut,j%2?grey:pale,[.36*wear(),wear(),.54*wear()])
          weeds(x,y-.17,z-.49,.71+wear()*.7)
        }
        for(let i=0;i<4;i++){
          const x=width*(random()-.5)*.8
          const z=40+random()*.7
          for(let j=0;j<3;j++)at(x,0,z,j*1.04,()=>sheet(1,1,(u,v)=>[(u-.5)*1.56,v*1.119,.114*v,.01+u*.426,.026+v*.45],'canopyLeaf',0xe2bd72))
        }
      }
      // A service arch on the terrace exterior, in front of a recessed wall.
      panel(59,0,59,stage,wall,grey)
      const arch=stage>8.2
      if(arch){
        const w=width-2.21
        vault(0,3.86,63.56,w,stage-3.86,2.82,false,wall,10)
        for(const a of both){
          box(a*(width*.5-.55),stage*.5,63.61,1.126,stage,2.85,wall,cream)
          box(a*(width*.5-.554),3.85,63.61,1.46,.38,3.14,cut,warm)
        }
        box(0,3.34,60.85,width,6.7,1.04,wall,0x977c64)
        panel(65.08,stage-.84,65.08,stage-.33,cut,iv)
        panel(65.23,stage-.36,65.23,stage,cut,white)
      }else panel(65,0,65,stage,wall,pale)
      end(-.5,wall,cream)
      end(.5,wall,cream)
      const levels=late?Math.max(3,Math.round((stage-3.63)/.461)):29
      const stair=phase%5===0
      for(let i=0;i<levels;i++){
        const h=(stage-3.65)/levels
        const y=3.65+i*h,run=18.7/levels,t=41.11+i*run
        // Independently shaded risers, treads and intermittent stairs.
        const rise=late&&i>levels-4&&random()<.5?-.19:0
        panel(t,y,t,y+h+rise,cut,seatColor)
        panel(t,y+h+rise,t+run,y+h+rise,stone,i%6===0?warm:seatColor)
        if(stair){
          panel(t-run*.5,y,t-run*.5,y+.5*h,cut,warm,.23)
          panel(t-run*.5,y+.5*h,t,y+.5*h,stone,white,.23)
        }
      }
      panel(59.77,stage,65.25,stage,cut,iv)
      if(early||arc&&phase%5!==1&&phase%5!==4){
        // The upper portico follows the curve of the arena. The back wall
        // is open between the piers so that the sky is visible from below.
        for(const j of [-.25,.25]){
          const x=j*width
          cyl(x,stage+2.64,60.73,.358,5.28,stone,iv,.306,8)
          box(x,stage+5.19,60.73,.94,.43,.94,stone,cream)
          if(early&&phase%3===1){
            const col=phase>22?green:blue
            sheet(6,1,(u,v)=>[x+1.72*(u-.5),stage+1.61+3.39*v,60.17+.159*sin(19*u)],'linen',col)
            box(x,stage+1.765,59.978,1.73,.075,.024,'brass',gilt)
          }
        }
        box(0,stage+5.64,60.85,width,.57,.92,cut,cream)
        if(early){
          box(0,stage+2.71,64.22,1.13,5.54,1.07,wall,cream)
          panel(59.68,stage+6.09,62.65,stage+7.4,tile,clay)
          panel(62.65,stage+7.4,65.47,stage+6.09,tile,clay)
          panel(59.64,stage+5.89,59.64,stage+6.11,'timber',oak)
          panel(65.47,stage+5.75,65.47,stage+6.11,'timber',oak)
          panel(59.61,stage+5.9,65.45,stage+5.9,'timber',ochre)
        }
      }
    }
    for(const s of both)for(let j=0;j<44;j++){
      const x=start+(j+.5)*8,dy=random()
      const broken=late&&Math.abs(x)>8&&(dy<.24||x< -140)
      const stage=early?14.59:5.8+3*(1+sin(j*.48+s))+.91*dy
      at(x,0,0,s===1?0:PI,()=>bay(false,x===0,broken,stage,dy,j,colors[Math.floor(5*random())]))
    }
    for(let i=0;i<turns;i++){
      const a=PI*(i+.5)/turns,dy=random()
      at(center,0,0,a,()=>bay(true,i===12,false,early?14.59:10.9+dy,dy,44+i,colors[Math.floor(5*random())]))
    }
  }

  // Tapered granite faces. Light and dark strokes give shallow relief but
  // never pretend to supply a diplomatic reading of the Egyptian text.
  function theodosius(){
    const granite=late?0xb17d6b:0xba816b
    for(let i=0;i<4;i++){
      const size=6.15-i*.53
      box(0,.18+i*.36,0,size-(late?.21:0),.36,size-(late?.21:0),cut,iv)
      if(late)steppedPlinth(m,size,i*.36,i)
    }
    box(0,1.99,0,4.15,1.1,4.15,stone,cream)
    box(0,2.61,0,4.27,.19,4.27,stone,white)
    for(const i of both)for(const j of both){
      box(i*1.28,2.82,j*1.28,.61,.36,.61,cut,coral)
      box(i*.89,5.625,j*.89,.5,.59,.5,'metal',bronze)
    }
    box(0,3.02,0,3.52,.24,3.52,stone,iv)
    box(0,4.078,0,3.153,2.037,3.153,stone,0xc9b591)
    box(0,5.17,0,3.45,.34,3.45,stone,white)
    if(late)for(const [y,s,h,shade] of [[5.028,3.32,.049,iv],[5.086,3.45,.061,grey],[5.121,3.5,.046,cream],[5.289,3.544,.08,white],[3.111,3.56,.049,cream],[2.652,4.32,.061,iv],[2.518,4.249,.043,grey]])
      box(0,y,0,s,h,s,stone,shade)
    around(4,side=>{
      theodosianRelief(m,side)
      const width=v=>1.24-.396*v
      sheet(1,1,(u,v)=>[(2*u-1)*(width(v)-.035),5.9+18.16*v,width(v)],late?'granite':'plaster',granite)
      sheet(1,1,(u,v)=>[width(v)-.035*u,5.9+18.16*v,width(v)-.035*(1-u)],'plaster',0xcd9380)
      sheet(1,1,(u,v)=>[(2*u-1)*width(1)*(1-v),24.06+1.49*v,width(1)*(1-v)],late?'granite':'plaster',granite)
      for(const s of both)sheet(1,1,(u,v)=>[(s*.39+u*.028)*width(v),5.94+(late?16.046:18.04)*v,width(v)+.012+(late?.043*v:0)],cut,0x93594b)
      function incise(i,a,b,c,d,w=.045){
        const dist=Math.hypot(c-a,d-b)||1
        sheet(2,1,(u,v)=>{
          const y=b+(d-b)*v+(u-.5)*(c-a)*w/dist+i*.766+.24
          const x=a+(c-a)*v-(u-.5)*(d-b)*w/dist
          return [x*width(y/18.16),5.9+y,width(y/18.16)+.004+.011*Math.abs(u-.5)*2]
        },'plain',0x79493e)
      }
      const sigils=[
        [[-.18,.06,.18,.06],[.09,.09,.18,.36],[.18,.36,.13,.51],[.13,.51,-.08,.38],[-.08,.38,-.18,.57],[-.18,.57,-.31,.54],[-.15,.42,-.04,.12],[-.04,.12,.06,.28]],
        [[-.22,.17,0,.49],[0,.49,.22,.17],[.22,.17,-.22,.17],[-.074,.41,-.147,.306],[-.25,.043,.25,.043],[-.19,.566,.17,.566]],
        [[-.076,.074,-.14,.47],[-.14,.47,-.02,.58],[-.02,.58,.122,.525],[.122,.525,.11,.41],[.11,.41,-.076,.368],[-.28,.327,.23,.327],[-.22,.189,.18,.189]],
        [[-.15,.09,-.15,.55],[-.15,.55,.19,.55],[.19,.55,.19,.09],[.19,.09,-.15,.09],[-.07,.163,-.07,.48],[-.07,.255,.105,.255],[.105,.255,.105,.411]],
        [[-.25,.146,.27,.148],[-.25,.4,.26,.402],[-.17,.21,-.17,.32],[-.02,.215,-.02,.319],[.16,.21,.16,.32],[-.18,.487,.169,.523]]
      ]
      if(late)summit(m)
      for(let i=0;i<(late?18:23);i++)for(const row of sigils[(i*i+3*i+Math.floor(i/3))%5])incise(i,...row)
    })
  }
  function spindle(){serpent(m,present)}
  function masonry(){
    // Three steps, chipped cap and a sheltered face with the tenth-century verse.
    for(let j=0;j<3;j++){
      const w=5.08-j*.71
      box(0,.228+j*.45,0,w,.452,w,cut,j===1?iv:cream)
      box(0,.427+j*.45,0,w+.031,.071,w+.031,stone,iv)
    }
    box(0,1.419,0,3.432,.136,3.432,stone,pale)
    box(0,2.263,0,3.14,1.75,3.14,stone,warm)
    box(0,3.172,0,3.331,.24,3.331,stone,iv)
    box(0,3.031,0,3.219,.081,3.219,stone,pale)
    if(!early)at(0,0,0,PI,()=>lettering(m,masonryPoem,2.523,1.1,2.243,1.57))
    const chip=rng(1021)
    const n=early?23:45,y=3.29,h=27
    const width=t=>1.476-.91*t
    for(let i=0;i<n;i++){
      const w=width((i+.46)/n)
      if(early){
        box(0,y+(i+.5)*h/n,0,2*w,h/n-.015,2*w,'metal',0x927347)
        around(4,()=>{
          box(0,y+(i+.54)*h/n,w+.016,.038,h/n,.046,'metal',0xb99551)
          for(const s of both)box(w*s*.67,y+(i+.77)*h/n,w+.019,.08,.094,.067,'brass',warm)
        })
      }else{
        // A darker backing shows through the partly open bed joints.
        // Bolt holes in alternate courses recall the missing bronze skin.
        box(0,y+(i+.5)*h/n,0,2*w-.091,h/n,2*w-.091,rock,0x806853)
        around(4,side=>{
          const nBlocks=i>26?2:i%2?3:4
          let left=-w
          for(let j=0;j<nBlocks;j++){
            const right=j===nBlocks-1?w:w*(2*(j+1)/nBlocks-1)+chip()*.16
            const width=right-left-.014,x=(left+right)*.5,z=w-.028+chip()*.039
            const paint=[0xbd9b74,0xc9af91,0xd8c2a1,0xd7b796][Math.floor(chip()*4)]
            const t=y+(i+.5)*h/n
            box(x,t,z-.053,width,h/n-.019,.106,rock,paint,[0,0,(chip()-.5)*.021])
            if((j+i+side)%3===1){
              const f=x+.074*chip(),Y=t-.084*chip()
              sheet(1,1,(u,v)=>[f+u*.074,Y+v*.095,z+.004],'plain',0x574637)
              sheet(1,1,(u,v)=>[f+u*.074,Y+.016*v,z+.004+.012*v],stone,cream)
            }
            left=right
          }
        })
      }
    }
    around(4,()=>{
      sheet(1,1,(u,t)=>[(2*u-1)*width(1)*(1-t),y+h+t*1.68,width(1)*(1-t)],early?'metal':rock,early?ochre:cream)
    })
  }
  function fence(x,w){
    at(x,0,0,0,()=>around(4,()=>{
      const n=Math.round(w/.48)
      box(0,.105,w*.5,w+.139,.21,.29,cut,grey)
      for(let j=0;j<n;j++){
        const a=w*(j/n-.5)
        box(a,.64,w/2,.052,.997,.052,'iron',black)
        if(j%4===0)orb(a,1.207,w/2,.079,.113,.079,'iron',iron,6)
        for(const off of both)rod([a+w/n*.5,.33,w/2],[a+(off*.5+.5)*w/n,.978,w/2],.012,'iron',iron,4)
      }
      for(const h of [.325,.995,1.148])box(0,h,w/2,w+.08,.052,.066,'iron',iron)
    }))
  }
  function spina(){
    const members=[[-27,6.14,theodosius],[9.25,2.26,spindle],[45.5,5.1,masonry]]
    for(const [x,w,build] of members){
      at(x,0,0,0,build)
      stop(x,0,present?w+2:w,present?w+2:w)
      if(present)fence(x,w+2)
    }
    if(present)return
    if(early){
      for(const s of both){
        const x=s*43
        box(x,.31,0,77,.62,3.62,cut,cream)
        box(x,.692,0,77.45,.16,3.78,stone,iv)
        stop(x,0,77.45,3.78)
        for(const z of both){
          box(x,.397,z*1.836,77,.31,.069,'purple',white)
          for(let j=-9;j<=9;j++)box(x+j*4,.406,z*1.888,.253,.247,.049,'brass',gilt,[0,0,.785])
        }
        const X=83*s
        stop(X,0,5.66,5.66)
        cyl(X,.644,0,2.82,1.288,cut,cream,2.61,24)
        cyl(X,1.397,0,2.77,.225,stone,iv,2.78,24)
        at(X,1.51,0,0,()=>around(3,()=>{
          cyl(0,2.265,1.341,.61,4.53,'metal',bronze,.144,10)
          cyl(0,.143,1.341,.77,.286,stone,iv,.74,10)
          orb(0,4.776,1.341,.297,.297,.297,'brass',gilt,8)
        }))
      }
    }else{
      for(const [x,d] of [[-56,23],[-14,9],[28,15],[67,14]]){
        box(x,.247,0,d,.494,2.78,rock,grey)
        stop(x,0,d,2.78)
        for(let j=0;j<d*.49;j++)box(x-d*.5+1+j*2,.63,0,1.94,.24+.16*r(),2.77,cut,pale)
      }
    }
  }

  function quadriga(){
    // Four anonymous bronze horses. Their exact location remains uncertain.
    for(const j of [-1.5,-.5,.5,1.5])at(j*1.67,0,0,j*.084,()=>{
      const metal='brass',tint=0xb69b6e
      box(0,.152,0,1.59,.304,3.94,cut,iv)
      orb(0,2,0,.526,.647,1.21,metal,tint,8)
      orb(0,2.06,.655,.532,.731,.69,metal,tint,8)
      rod([0,2.18,.742],[0,3.33,1.32],.579,metal,tint,9,.269)
      rod([0,3.38,1.32],[0,2.979,1.98],.287,metal,tint,8,.174)
      orb(0,3.33,1.326,.291,.315,.35,metal,tint,8)
      for(const s of both){
        rod([.14*s,3.462,1.32],[.17*s,3.84,1.321],.099,metal,tint,6,.02)
        for(const u of both){
          const up=u===1&&s===-1
          const rise=up?.438:0,x=s*.289
          const knee=[x,1.141+rise*.48,u*(.986-.22*s)+rise*.78]
          const hoof=[x,.467+rise,u*(1.089-.21*s)+rise*.182]
          rod([x,1.995,.735*u],knee,.26,metal,tint,7,.109)
          rod(knee,hoof,.123,metal,tint,6,.073)
          orb(...hoof,.116,.17,.155,metal,tint,6)
        }
      }
      rod([0,2.318,-.997],[0,1.17,-1.433],.13,metal,tint,7,.175)
      rod([0,1.17,-1.433],[.25,.773,-1.65],.173,metal,tint,7,.048)
    })
  }
  function startingGates(){
    at(-202,0,0,PI/2,()=>{
      for(let j=-7;j<=7;j++){
        const x=8*j
        const passage=j===0||Math.abs(j)===2
        if(late&&!passage&&Math.abs(j)%3===1){
          box(x,1.69,0,6.57,3.38,11.77,wall,pale)
          stop(x,0,6.57,11.77)
          continue
        }
        const y=late?4.02:5.54,h=y+4.16
        vault(x,y,0,6,h-y,12.1,true)
        for(const s of both){
          box(x+s*3.5,h*.5,0,.998,h,12.1,wall,warm)
          stop(x+s*3.5,0,1.08,12.41)
          for(const f of both){
            box(x+s*3.504,y-.11,6*f,1.014,.41,.587,stone,iv)
            box(x+s*3.5,.6,6*f,1.019,1.2,.52,cut,iv)
          }
        }
        box(x,h+.127,0,8,.39,12.47,cut,cream)
        box(x,h+.431,0,8,.232,12.77,stone,iv)
        if(!passage){
          box(x,y*.57,0,6,y*1.14,.28,late?rock:'timber',late?grey:oak)
          stop(x,0,6,.32)
          if(!late){
            for(let i=-5;i<=5;i++)box(x+i*.54,y*.6,.17,.118,y*1.2,.136,'iron',bronze)
            for(const a of [1.31,3.28,5.27])box(x,a,.25,6,.137,.123,'iron',black)
          }
        }
        if(early){
          box(x,h+1.23,5.69,8,1.35,.89,stone,iv)
          for(let k=-2;k<=2;k++)box(x+1.5*k,h+1.22,6.15,1.087,.748,.052,'purple',white)
          if(Math.abs(j)>1){
            for(const c of both){
              pillar(x+c*2,h+.54,4,5.1,.347,stone,8)
              box(x+c*2,h+2.95,-4,.81,5,.81,wall,pale)
              box(x,h+6.61,c*2.8,8.01,.25,5.89,tile,clay,[.276*c,0,0])
            }
            box(x,h+5.68,4,8,.46,.99,stone,iv)
          }
        }
      }
      for(const s of both){
        const x=s*62.13
        box(x,6,-1.96,4.35,12,16.23,wall,cream);stop(x,-1.96,4.35,16.23)
        if(early){
          box(x,14.95,.063,4.34,5.94,12,cut,cream)
          box(x,14.75,6.079,2.47,3.95,.2,'pane',black)
          canopy(x,18.46,0,5.386,13.48,2.33)
        }
      }
      if(early){
        box(0,10.683,2.765,19.76,1.487,6.98,stone,iv)
        for(const s of both)for(let j=0;j<3;j++)pillar(s*(4.18+j*2.425),11.42,3.95,6.41,.441,'purple',9)
        box(0,14.411,-4.44,19.65,8.44,1.7,wall,cream)
        box(0,14.162,-3.508,7,6.131,.22,'timber',black)
        vault(0,15.17,3.756,7.5,4.57,1.15,true,cut)
        canopy(0,19.942,.02,23.853,14.18,3.7)
        at(0,11.426,3.94,0,quadriga)
      }
    })
  }
  function lodge(){
    at(-28,0,-35.6,0,()=>{
      const span=33.68
      stop(0,-2.8,span,7.06)
      box(0,3.2,-3.39,span,6.4,7.91,wall,cream)
      for(const h of [.515,5.09,6.464])box(0,h,-3.57,span+.55,.352,8.36,cut,iv)
      for(let j=-5;j<=5;j++){
        box(j*3,2.92,.671,1.522,2.8,.306,cut,cream)
        box(j*3,2.938,.856,1.26,2.448,.187,'purple',white)
      }
      if(late){
        for(let i=0;i<4;i++)pillar(i*3.44-14,6.59,-.24,i===3?3.02:5.73,.49,'green')
        box(-11.29,12.49,-.24,8.82,.62,1.64,stone,iv)
        return
      }
      box(0,6.89,-3.34,34.6,.761,9.179,stone,white)
      box(0,8.019,.68,34.1,1.539,.46,stone,iv)
      for(let j=-8;j<=8;j++){
        const x=1.965*j
        box(x,8.05,.94,1.649,.937,.128,'purple',white)
        box(x,8.092,1.038,.481,.481,.081,'brass',gilt,[0,0,.785])
      }
      box(0,12.68,-10.1,33.91,12.39,3.44,wall,cream)
      for(const i of [-2,-1,0,1,2]){
        const x=i*6.48
        box(x,11.081,-8.335,4.02,7.647,.157,'timber',black)
        for(const s of both)box(x+s*2.19,11.081,-8.245,.436,7.65,.338,stone,iv)
      }
      for(const side of both){
        for(let j=0;j<4;j++){
          pillar((5.18+j*3.579)*side,7.27,-.45,7.74,.535,j%2?'green':'purple',10)
          if(j<3)vault((6.97+j*3.579)*side,14.891,-.45,3.53,2.18,1.05,true,cut)
        }
        sheet(11,4,(u,t)=>[side*(5.11+3.41*u),7.684+7.48*t,-.016+.148*sin(u*TAU*3)],'linen',purp)
        box(side*10.78,17.735,-.441,11.391,1.61,1.066,wall,warm)
      }
      vault(0,13.136,-.45,9.74,5.46,1.24,true,wall,18)
      canopy(0,19.28,-4.1,36.49,13.92,3.6)
      for(const h of [7.96,8.647])box(0,h,1.23,8.19,.081,.089,'brass',gilt)
      sheet(30,3,(u,v)=>[8.236*(u-.5),6.29+2.345*v,1.107+.112*sin(TAU*7*u)],'linen',purp)
    })
  }

  function fountain(){
    // The eight-column German Fountain at the head of the present square.
    at(-124,0,-7.92,0,()=>{
      const patina=0x365d56
      stop(0,0,10.63,10.63)
      for(let i=0;i<6;i++)cyl(0,.075+i*.158,0,5.76-i*.247,.158,stone,iv,5.76-i*.247,8)
      cyl(0,2.011,0,2.277,2.155,stone,iv,2.24,8)
      cyl(0,3.128,0,2.443,.291,cut,cream,2.443,8)
      skin(0,3.267,0,[[2.23,0],[2.123,.271],[1.676,.61],[1.113,.85],[.63,.975],[.161,1.04]],'metal',patina,24)
      skin(0,6.83,0,[[4.64,0],[4.62,.33],[4.17,.664],[3.92,1.361],[3.41,2.13],[2.91,2.65],[2.23,3.16],[1.446,3.455],[.7,3.605],[0,3.62]],'metal',patina,32)
      sheet(32,9,(u,v)=>[4.15*cos(v*PI*.5)*sin(u*TAU),6.81+3.27*sin(v*PI*.5),4.15*cos(v*PI*.5)*cos(u*TAU)],'gold',gilt)
      cyl(0,10.839,0,.08,1.161,'brass',gilt,.028,8)
      for(let j=0;j<3;j++)orb(0,10.538+.319*j,0,.237-.055*j,.214-.042*j,.237-.055*j,'brass',gilt,8)
      around(8,j=>{
        pillar(0,.942,4.032,3.981,.229,'green',11)
        at(0,0,0,PI/8,()=>{
          vault(0,4.882,3.724,3.079,1.926,.575,true,stone,13)
          box(0,6.869,3.84,3.56,.187,1.19,cut,white)
          box(0,6.681,4.085,3.21,.09,.19,'brass',gilt)
          box(0,1.755,3.73,2.891,1.69,.353,stone,iv)
          box(0,2.637,3.73,3.122,.177,.53,stone,white)
          box(0,1.823,3.924,1.723,1.062,.089,'green',white)
          for(const side of both)box(side*.951,1.817,3.941,.063,1.177,.069,'brass',gilt)
          if(j!==3){
            box(0,1.219,4.163,1.761,.372,.786,stone,iv)
            box(0,1.414,4.2,1.48,.029,.541,'pool',0xa8c8c4)
            rod([0,1.8,3.941],[0,1.8,4.253],.067,'brass',gilt)
            rod([0,1.8,4.253],[0,1.711,4.253],.067,'brass',gilt)
          }
          orb(0,6.365,4.038,.19,.197,.069,'brass',gilt,7)
        })
      })
    })
  }
  function planeTree(x,z,tall,h){
    const L=tall?.31:.74
    stop(x,z,L,L)
    cyl(x,h*.223,z,h*.027,h*.454,'timber',0x81705c,h*.017,7)
    const leaf=(a,u,y,v,w,H,type,shift)=>{
      const [p,q,b,d]=type?[.392,.574,.606,.39]:[.139,.496,.208,.499]
      at(u,y,v,a,()=>sheet(1,1,(i,j)=>[(i-.5)*w,j*H,shift*j,p+i*b,q+j*d],'canopyLeaf',0xf8f5ed))
    }
    if(!tall)for(let i=0;i<6;i++){
      const a=TAU*i/6+.15*r(),u=x+.233*h*sin(a),v=z+.233*h*cos(a)
      const y=(.43+.143*r())*h
      rod([x,.278*h,z],[u,y,v],.016*h,'timber',0x886f52,6,.006*h)
      leaf(a,u,y-.11*h,v,.516*h,.419*h,1,-.119*h)
      leaf(a+.928,u,y-.063*h,v,.52*h,.39*h,1,.096*h)
    }
    for(let i=0;i<4;i++)leaf(i*PI/4,x,(tall?.12:.448)*h,z,.874*h,(tall?.932:.586)*h,tall?0:1,0)
  }
  function bench(x,z,s){
    at(x,0,z,s===1?PI:0,()=>{
      stop(0,0,2.06,.667)
      for(const side of both){
        const u=side*.708
        box(u,.238,0,.132,.427,.398,'iron',iron)
        box(u,.066,0,.154,.132,.585,'iron',black)
        box(u,.635,-.239,.11,.74,.128,'iron',iron,[-.128,0,0])
      }
      for(let j=0;j<4;j++){
        box(0,.474,.135*j-.181,2.037,.065,.12,'timber',0xab6534)
        box(0,.588+j*.116,-.183-.016*j,2.037,.1,.067,'timber',0x955938)
      }
    })
  }
  function lamp(x,z){
    stop(x,z,.506,.506)
    skin(x,0,z,[[.264,0],[.267,.146],[.198,.236],[.188,.773],[.111,.851],[.077,4.269],[.144,4.381],[.141,4.49]],'iron',iron,8)
    for(const s of both){
      rod([x,4.039,z],[x+.636*s,4.265,z],.058,'iron',iron,6)
      cyl(x+.63*s,4.484,z,.168,.453,'pane',0xf6f4ee,.261,6)
      cyl(x+.63*s,4.793,z,.304,.176,'iron',iron,.033,6)
    }
  }
  function palace(){
    // Street elevation. The long gallery borrows the arcade motif of
    // the palace on the former western bank of seats.
    at(-56,0,57.6,PI,()=>{
      box(0,4.418,0,98.42,8.836,18.56,rock,grey)
      stop(0,-.19,99,22.1)
      for(let j=-7;j<=7;j++){
        const x=6.477*j
        box(x,2.716,9.351,5.48,5.439,.157,'timber',black)
        box(x,5.468,9.355,5.4,2.991,.131,'pane',black)
        for(const s of both)box(x+3*s,3.832,9.711,.99,7.665,.88,rock,cream)
        vault(x,3.332,9.706,5.39,3.79,.943,false,wall)
        for(let i=-5;i<=5;i++)box(x+.41*i,2.278,9.497,.044,4.58,.067,'iron',0x534838)
        const big=Math.abs(j)>=4
        box(x,11.728,big?0:-6,6.477,6.921,big?17.76:6.21,cut,cream)
        const z=big?8.89:-2.839
        for(const s of both){
          box(x+s*1.473,11.626,z,1.43,2.74,.23,'pane',0x37403e)
          box(x+s*1.473,11.626,z+.128,.103,2.78,.164,'timber',oak)
          box(x+s*1.473,11.745,z+.139,1.437,.114,.172,'timber',oak)
        }
        if(!big)pillar(x,8.73,7.916,4.231,.247,stone,8)
      }
      box(0,7.845,9.53,99,.385,.57,cut,iv)
      box(0,8.89,9.53,99,.361,.821,cut,white)
      canopy(0,13.611,3.8,47,11.437,1.344,'lead',0x77848d)
      canopy(0,15.47,-5.85,48,8.97,2.33,tile,clay)
      for(const side of both){
        canopy(side*35.5,15.793,0,28.46,19.987,4.196,tile,clay)
        box(side*35.5,19.272,0,1.77,4.38,1.35,rock,cream)
      }
    })
  }
  function square(){
    fountain()
    palace()
    for(const s of both){
      box(0,.025,s*11.42,432,.019,.31,cut,grey)
      for(let i=-7;i<=7;i++){
        const x=28*i
        for(const z of [26,42]){
          if(i===0)continue
          box(x,.069,z*s,24,.121,8.86,cut,iv)
          box(x,.129,z*s,23.56,.14,8.31,'turf',green)
          for(const j of both)planeTree(x+7.47*j,z*s,z===42&&i%3===0,7.58+r()*7.821)
        }
        if(i===0)continue
        lamp(x+6.56,s*19.671)
        bench(x-4.89,s*20.054,s)
        bench(x-.952,s*20.054,s)
        for(let j=0;j<6;j++){
          const a=x+j*3.86-9.65
          box(a,.357,s*23.411,2.06,.611,1.221,'hedge',green)
          stop(a,s*23.411,2.06,1.221)
        }
      }
    }
  }

  function track(){
    // Sand under the early stands, disturbed earth in the late enclosure.
    // Thin irregular strips evoke the repeated rounding of chariot wheels.
    box(0,-.081,0,437,.194,137,present?'flags':late?'street':'plaster',present?0xdcccb6:late?0xbea179:0xd0a96a)
    if(!early)return
    for(const s of both){
      box(-20,.027,s*38.1,359,.026,5.59,cut,warm)
      for(let i=0;i<12;i++){
        const n=14+r()*18
        const X=120+r()*30
        const a=n+1.27
        const width=.032+.07*r()
        for(const d of [n,a]){
          const q=r()*3.01
          sheet(32,1,(u,v)=>[X*(2*u-1),.019,s*(d+.22*cos(u*19+q)+2.64*cos(u*TAU)+v*width)],'plaster',i%2?0xad8152:0xbd935d)
        }
      }
    }
  }
  track()
  if(late)wornTrack()
  spina()
  if(present)square()
  else {grandstand();startingGates();lodge()}
}

