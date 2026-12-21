// A walk at the level of the track. See notes/hippodrome.md for the
// monument measurements, the changing fabric and interpretive passages.
import {PI,TAU,cos,sin,rng} from './model.js'

export function hippodrome(m,year){
  const early=year===537,late=year===1453,present=year===2026
  const at=m.at.bind(m),box=m.box.bind(m),rod=m.rod.bind(m),skin=m.skin.bind(m)
  const cyl=m.cyl.bind(m),orb=m.sphere.bind(m),sheet=m.surface.bind(m)
  const stop=m.obstacle.bind(m),both=[-1,1],r=rng(194313)
  const cream=0xecdcbf,warm=0xe8c495,white=0xfff5da,iv=0xf2e9d9
  const grey=0xada48d,ochre=0xaa7647,brick=0xc18459,clay=0xa74b32
  const oak=0x784024,black=0x292624,iron=0x353c3b,bronze=0x66573b
  const ver=0x456b59,pale=0xc0a689,coral=0x9d5141,gilt=0xeac479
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





  track()
  if(late)wornTrack()
  spina()
  if(present)square()
  else {grandstand();startingGates();lodge()}
}

