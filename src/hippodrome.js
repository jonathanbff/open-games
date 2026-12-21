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





  track()
  if(late)wornTrack()
  spina()
  if(present)square()
  else {grandstand();startingGates();lodge()}
}

