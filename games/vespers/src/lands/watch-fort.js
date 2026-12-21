import * as T from 'three'
import {courtBatch,tau} from './court-batch.js'

const {sin,cos,PI,abs,max,min}=Math
const sat=x=>max(0,min(1,x))

export function citadel(scene,mats,weather,random) {
  const flags=[],flames=[],trees=[],{noise}=weather
  const stone=mats.stone.clone(),dark=mats.dark.clone(),trim=mats.trim.clone()
  stone.color.setRGB(.84,.91,1.08)
  trim.color.setHex(0xcac9cb)
  dark.color.setHex(0x77727a)
  dark.roughness=.78
  const slate=mats.marble.clone()
  slate.color.setHex(0x798494)
  slate.roughness=.77
  slate.normalScale.setScalar(.76)
  const paving=mats.marble.clone()
  paving.color.setHex(0x9999a1)
  paving.normalScale.setScalar(.68)
  paving.roughness=.58
  const snow=new T.MeshStandardMaterial({color:0xe2efff,roughness:.82,
    normalMap:mats.trim.normalMap, normalScale:new T.Vector2(.14,.14)})
  const gold=mats.gold.clone(),iron=mats.dark.clone(),oak=mats.wood.clone()
  iron.metalness=.63
  iron.roughness=.43
  iron.color.setHex(0x544b46)
  gold.emissive.setHex(0x291104)
  gold.roughness=.38
  const glow=new T.MeshBasicMaterial({color:new T.Color(3.6,1.32,.32)})
  const hole=new T.MeshBasicMaterial({color:0x101320})
  glow.userData.casts=hole.userData.casts=false
  const b=courtBatch(scene), {frame,grid,quad,lathe,box,tube,oval}=b

  // A wind-scoured island for each tower, with snow caught on ledges.
  function crag(x,z,r,y,n,treeCount) {
    frame(x,y,z)
    const depth=27+y,rings=13
    grid(stone,n,rings,(u,v)=>{
      const a=tau*u,c=cos(a),s=sin(a)
      const rough=noise(6*c+v,7*s+1.8*v)
      const d=r*(.92+.29*rough+(1-v)**2*1.6)
      return [s*d,(v-1)*depth-.59*rough,c*d,u*r*2,v*depth*.48,.37+.42*v,0x8c8da3]
    })
    grid(snow,n,6,(u,v)=>{
      const a=tau*u,c=cos(a),s=sin(a),k=noise(6*c+1,7*s+1.8)
      const d=r*(.93+.29*k)*(1-v)
      return [d*s,.29-.96*k+.32*v,c*d,u*r,v*r,.76+.21*v]
    })
    for(let j=0;j<treeCount;j++){
      const a=random()*tau, f=r*(.58+random()*.4)
      trees.push([x+sin(a)*f,y-.72,z+cos(a)*f,1.65+random()*4.27])
    }
  }
  // Narrow windows recessed in ashlar voussoirs. Lit apertures are independent
  // of the reflected daylight so they read on the shadow side of a turret.
  function window(x,z,angle,r,y,w,h,lit,distant) {
    frame(x+sin(angle)*r,y,z+cos(angle)*r,angle)
    const cut=(material,rx,base,height,d)=>{
      quad(material,[-rx,base,d],[rx,base,d],[rx,height,d],[-rx,height,d])
      quad(material,[-rx,height,d],[rx,height,d],[.007,height+rx*1.42,d],[-.007,height+rx*1.42,d])
    }
    cut(trim,w*.83,-.095,h+.074,.027)
    cut(hole,w*.6,.012,h,.04)
    if(lit)cut(glow,w*.394,.08,h-.036,.053)
    if(!distant) {
      for(const k of [-1,1]) {
        box(trim,w*.68*k,h*.49,.067,w*.23,h+.102,.127)
        box(dark,k*w*.66,h,.067,w*.36,.082,.174)
        tube(trim,[[k*w*.68,h,.082,.08],[k*w*.46,h+.247,.082,.08],[0,h+.99*w,.082,.071]],6)
      }
      box(iron,0,h*.447,.079,w*1.11,.032,.032)
      box(iron,0,h*.53,.09,.034,h*1.105,.036)
      box(trim,0,-.04,.076,w*1.88,.124,.256)
      box(snow,0,.033,.123,w*1.87,.032,.177)
    }
  }
  function turret(x,z,r,base,top,roof,far=false) {
    frame(x,0,z)
    const n=far?14:22, c=cos(PI/n), rise=top-base
    lathe(stone,0,0,0,[[r*1.24,base-2,.57],[r*1.19,base+.32,.65],
      [r,base+rise*.27,.92],[r,top-.94,.93],[r,top-.6,.44],[r*1.109,top-.19,.5]],n)
    lathe(trim,0,0,0,[[r*1.01,top-.68,.69],[r*1.14,top-.18,.67],
      [r*1.18,top-.16],[r*1.18,top+.067],[r*1.12,top+.13],[.001,top+.13]],n)
    const mid=base+rise*.585
    for(const y of [top-.93,mid])lathe(dark,0,y,0,
      [[r,-.127],[r+.122,-.05],[r+.13,.099],[r,.149]],n)
    if(!far) for(const y of [mid+.147,top-.83])lathe(snow,0,y,0,[[r+.143,-.074],[r+.134,-.014],[r,.059]],n)
    const bands=far?2:3
    for(let band=0;band<bands;band++)for(let j=0;j<n;j+=2) {
      const a=tau*(j+.5+band%2)/n
      const y=top-2.78-band*(far ? 3.49 : 2.88)
      if(y<base+rise*.27 || (!far&&y<-.5))continue
      window(x,z,a,r*c,y,far?.52:.435,far?1.58:1.11,random()>.37,far)
    }
    for(let j=0;j<n;j++) {
      const a=tau*(j+.5)/n
      frame(x+r*c*sin(a),0,z+r*c*cos(a),a)
      if(!far) {
        box(trim,0,top-.51,r*.109,.265,.653,r*.21)
        box(dark,0,top-.236,r*.115,.372,.144,r*.261)
        box(oak,0,top-.094,r*.089,.44,.102,r*.283)
      }
      if(j%2===0) {
        const width=1.11*r*tau/n
        box(stone,0,top+.493,r*.078,width,.773,.21*r)
        box(trim,0,top+.885,r*.078,width+.056,.102,.229*r)
        box(snow,0,top+.966,r*.078,width+.079,.111,.229*r+.056)
      }
    }
    frame(x,0,z)
    if(roof>0) {
      const y=top+(far?.56:.77),h=roof
      lathe(stone,0,top,0,[[.79*r,-.15],[.79*r,1.47,.65]],n)
      lathe(slate,0,y,0,[[r*.88,.38,.52],[r*1.04,.49],[r*1.04,.59],
        [r*.84,.916],[r*.71,h*.32],[r*.038,h]],n)
      for(let j=0;j<n;j++) {
        const a=tau*j/n
        const f=(.26+random()*.7)
        const p=(t,d,s)=>[sin(t)*d*r,y+s,cos(t)*d*r]
        const d=tau/n
        quad(snow,p(a,1.064,.567),p(a+d,1.064,.567),p(a+d,.827,1.034),p(a,.83,1.008))
        if(j%3!==0)quad(snow,p(a,.84,.979),p(a+d*f,.837,.964),p(a+d*.188,.097,h*.94),p(a,.095,h*.94))
        if(!far)tube(iron,[[...p(a,.848,.911),.037],[...p(a,.05,h),.018]],5)
      }
      lathe(gold,0,y+h,0,[[.12,-.26],[.157,0],[.094,.119],[.044,.537],[.01,.89]],9)
      if(!far || h>9)flags.push([x,y+h+.66,z,far?3.8:2.09])
    } else {
      lathe(snow,0,top+.146,0,[[r*1.131,0],[r,.15],[.01,.1]],n)
      lathe(iron,0,top,0,[[.078,0],[.043,4.23]],8)
      flags.push([x,top+4.1,z,far?3.47:2.54])
    }
  }

  // The keep is high on a separate island, across a second, mist-filled ravine.
  crag(-11,-101,22,8,62,67)
  frame(-11,8,-101,.026)
  box(stone,0,6.2,0,23,14,13)
  box(trim,0,13.38,0,24,.57,13.95)
  for(const s of [-1,1]){
    quad(slate,[-12,13.6,7*s],[12,13.6,7*s],[11.2,21,.016*s],[-11.2,21,.016*s])
    for(let i=-5;i<6;i++)box(trim,2*i,4.17,6.74*s,.75,10.64,1.09)
  }
  for(let j=0;j<9;j++)window(-19+2*j,-101,.026,6.56,17.67,1.06,2.46,random()>.3,true)
  for(const data of [[-14,-106,5.1,8,33,11],[-7,-108,3.04,7,31,9],[-21,-100,3.7,6,23.4,8],
    [-24,-94,2.74,5,19,0],[-9,-94,2.55,6,23,6.1],[-2,-95,3.55,5,24.2,8],
    [2.4,-102,2.27,5,26.4,7.5],[-15,-92,2.89,5,16.4,0],[-30,-100,2.44,5,14.4,6.7]])turret(...data,true)
  frame(-11,8,-91)
  box(stone,0,1,0,29,5.6,3.8)
  for(let j=-9;j<=9;j++){
    box(stone,j*1.53,4.16,1.3,.855,.9,.678)
    box(snow,j*1.53,4.65,1.3,.962,.129,.748)
  }
  // The lower ward projects beyond the rock face. Its vaulted entrance is
  // aligned with a pair of squat gate towers and a covered wall walk above.
  frame(-10.5,0,-72)
  box(stone,0,1,-8.6,31.8,18.4,17.2)
  box(trim,0,10.03,.12,32.3,.51,.82)
  box(dark,0,8.07,.1,32,.39,.68)
  box(snow,0,10.37,-7.7,32.36,.23,16.58)
  for(const side of [-1,1]) {
    for(let j=0;j<4;j++) {
      const x=side*(6.9+j*2.94)
      box(stone,x,3,.56,1.01,11.4,1.21)
      box(trim,x,8.63,.6,1.31,.33,1.42)
      box(snow,x,8.855,.6,1.4,.14,1.48)
      box(stone,x,.26,1.18,1.53,8.82,1.87)
      box(trim,x,4.69,1.37,1.67,.35,1.7)
      box(snow,x,4.92,1.67,1.67,.16,1.16)
    }
    for(let j=0;j<3;j++){
      const x=side*(8.32+j*2.94)
      box(dark,x,2.87,.14,1.61,.34,.51)
      box(snow,x,3.086,.19,1.64,.14,.47)
    }
  }
  for(let i=-10;i<=10;i++) {
    box(stone,i*1.56,10.91,.064,.83,1.03,.84)
    box(snow,i*1.56,11.45,.064,.94,.16,.97)
    box(trim,i*1.56,9.54,.21,.53,.8,.53)
  }
  // Recessed gate, alternating dark and light arch stones and a portcullis.
  const archPoint=(a,r,z)=>[cos(a)*r,3.72+sin(a)*r*1.21,z]
  box(hole,0,-.13,.166,5.86,7.73,.28)
  for(let i=0;i<18;i++){
    const a=PI*i/18,b=PI*(i+1)/18
    quad(hole,archPoint(a,2.94,.292),archPoint(b,2.94,.292),[0,3.72,.292],[.01,3.72,.292])
    for(const [r1,r2,z,m] of [[2.91,3.19,.515,trim],[3.19,3.82,.37,stone],[3.82,4.01,.419,trim]]){
      quad(m,archPoint(a,r1,z),archPoint(a,r2,z),archPoint(b,r2,z),archPoint(b,r1,z),0xffffff,i%2===0?.87:1.16)
    }
  }
  for(const s of [-1,1]){
    box(trim,3.44*s,-.14,.205,1.04,7.77,.64)
    box(dark,3.46*s,3.56,.296,1.36,.38,.792)
    box(snow,3.46*s,3.804,.371,1.35,.106,.657)
    for(const y of [1.87,4.76,7.26]) {
      box(iron,s*4.18,y,.44,.46,.91,.36)
      box(glow,s*4.18,y+.065,.686,.286,.638,.176)
    }
  }
  for(let i=-6;i<=6;i++){
    const y=3.69+3.5*Math.sqrt(1-(i*.44/2.94)**2)
    box(iron,i*.44,(y+1.65)/2,.386,.096,y-1.65,.137)
  }
  for(const y of [1.86,2.94,4.02,5.1])box(iron,0,y,.442,y>5?5.26:5.73,.105,.111)
  for(let i=-3;i<=3;i++)window(-10.5+i*1.02,-72,0,.275,8.397,.374,.85,i%3!==0,true)
  for(const s of [-1,1]){
    for(let j=0;j<3;j++)window(-10.5+s*(8.32+j*2.94),-72,0,.17,3.31,.96,3.36,j!==1,true)
    turret(-10.5+s*6.23,-71.6,1.96,-6,13.1,4.51,true)
    turret(-10.5+s*15.94,-73.6,2.49,-7,10.98,0,true)
  }
  // Lower watchtowers on the escarpment.
  for(const data of [[29,-72,4.2,-3,7.7,7.8],[38,-79,3.1,-1,10.1,4.9],[-39,-54,3.15,-5,6.85,0],
    [-51,-63,3.34,-4,9.8,6.7],[20,-23,2.79,-8,1.2,0],[-17,-33,2.46,-6,4.8,5.5]]) {
    crag(data[0],data[1],data[2]*2.4,data[3]+.51,30,23)
    turret(...data,true)
  }
  for(const [x,z,r,y] of [[-27,-59,11,-5],[18,-55,9,-6],[11,-39,7,-5],[-12,-18,9,-4],
    [14,-11,6,-3],[-7,-43,6,-4],[8,-62,6,-4],[-4,-66,9,-8]])crag(x,z,r,y,27,27)
  for(const mesh of b.finish()) {
    mesh.name='The citadel and its outworks'
    mesh.castShadow=mesh.receiveShadow=false
  }
  crag(-6.23,-13,4.65,-3.3,34,13)
  turret(-5.81,-13.4,2.61,-5.3,6.35,5.81)
  crag(6.31,-21.3,4.45,-4.36,34,12)
  turret(5.99,-21.1,2.57,-5.6,5.63,0)
  crag(-10.3,-42,7.26,-4.1,34,27)
  turret(-10.15,-42,3.42,-6,8.8,7.02)
  crag(13.4,-46.4,7.38,-4.86,34,24)
  turret(13.4,-46.4,2.96,-5.5,7.67,5.8)
  for(const mesh of b.finish())mesh.name='Sentinel towers'

  function cap(w,d,y,amount=.094) {
    grid(snow,10,7,(u,v)=>{
      const x=(u-.5)*(w+.07), z=(.5-v)*(d+.066)
      const border=sat(9*min(u,1-u,v,1-v))
      const drift=noise(15*x+3,8*z)
      return [x,y+.003+amount*((.45+.45*drift)*border+.27*random()),z,u,v,.87+.13*border]
    })
  }
  function brazier(x,z,base) {
    frame(x,base,z)
    lathe(iron,0,0,0,[[.151,0],[.17,.07],[.082,.147],[.044,.223],[.055,.65],
      [.132,.692],[.149,.781],[.231,.837],[.24,.958],[.206,1.052],[.018,1.063]],12)
    for(const y of [.104,.594,.94]) {
      const r=y>.9?.244:y>.5?.081:.152
      lathe(gold,0,y,0,[[r-.036,-.046],[r,-.025],[r,.027],[r-.031,.04]],12)
    }
    for(let j=0;j<8;j++) {
      const s=sin(tau*j/8),c=cos(tau*j/8)
      tube(iron,[[s*.094,.639,c*.094,.021],[s*.22,.806,c*.22,.02],[s*.256,.979,c*.256,.017],[s*.231,1.174,c*.231,.008]],5)
    }
    lathe(glow,0,1.054,0,[[.191,-.033],[.189,.012],[.002,.05]],12)
    flames.push([x,base+1.07,z,.78])
  }

  frame()
  box(stone,0,-1.49,-16,5.78,2.86,45)
  box(dark,0,-.14,-16,5.66,.223,45)
  // Offset joints and a narrow bevel leave dark gaps below the wet flags.
  for(let j=0;j<76;j++) {
    const z=6.4-j*.59
    let x=-2.697
    while(x<2.688){
      const w=min(2.7-x,.542+random()*.655)
      const l=x+.009,r=x+w-.009,front=z+.289,back=z-.289
      const level=random()*.004, shade=.72+random()*.34
      const u=random(),v=random()
      if(w>.055) {
        const top=(x,z)=>[x,level,z,x*.47+u,z*.47+v,1]
        const a=top(l,front),bb=top(r,front),c=top(r,back),d=top(l,back)
        quad(paving,a,bb,c,d,0xffffff,shade)
        const vertices=[a,bb,c,d]
        for(let k=0;k<4;k++) {
          const p=vertices[k],q=vertices[(k+1)%4]
          const bottom=t=>[t[0]+(t[0]===l?-.006:.006),-.029,t[2]+(t[2]===front?.006:-.006),t[3],t[4]-.014,.51]
          quad(paving,p,bottom(p),bottom(q),q,0xffffff,shade)
        }
      }
      x+=w
    }
  }

  for(const side of [-1,1]) {
    for(let j=0;j<18;j++) {
      const z=5.18-2.4*j,x=2.602*side
      frame(x,0,z,-side*PI/2)
      box(stone,0,.186,0,2.405,.402,.54,0xffffff,.77)
      box(trim,0,.436,0,2.393,.122,.598)
      cap(2.39,.595,.493,.124)
      box(stone,0,.628,0,1.055,.676,.577)
      box(dark,0,.951,0,1.118,.075,.629)
      box(trim,0,1.035,0,1.139,.104,.682)
      cap(1.136,.682,1.085,.113)
      box(dark,0,.105,.074,1.154,.21,.608)
      box(trim,0,.227,.074,1.181,.05,.614)
      box(stone,0,.523,.098,.954,.545,.587)
      box(trim,0,.829,.092,.998,.082,.65)
      for(const dx of [-.97,.962]) {
        // Lower the gaps between merlons but keep a continuous iron handrail.
        box(iron,dx,.665,0,.986,.044,.049)
      }
      if(j%3===1)for(let k=0;k<8;k++){
        const x=random()*.89-.445,l=.085+.196*random()
        tube(snow,[[x,1.11,.346,.018+random()*.012],[x+.014,1.107-l,.35,.002]],4)
      }
      if((side<0 && [3,7,11,15].includes(j)) || (side>0 && [4,8,12,16].includes(j)))brazier(x,z,1.126)
      if((side<0 && [5,14].includes(j))||(side>0 && [6,13].includes(j))){
        frame(x,0,z)
        lathe(oak,0,0,0,[[.066,1],[.047,4.92]],9)
        for(const y of [1.29,3.39,4.864])lathe(gold,0,y,0,[[.066,-.06],[.081,0],[.066,.056]],9)
        lathe(gold,0,4.91,0,[[.081,0],[.104,.111],[.002,.423]],8)
        flags.push([x,4.79,z,side*2.22])
      }
    }
  }
  frame(0,0,-37.56)
  box(stone,0,.316,0,5.72,.643,.69)
  box(trim,0,.648,0,5.84,.131,.783)
  cap(5.77,.794,.718,.14)
  for(const j of [-2,-1,1,2]){
    frame(1.165*j,0,-37.535)
    box(stone,0,.911,0,.712,.46,.663)
    box(trim,0,1.154,0,.783,.105,.703)
    cap(.776,.702,1.205,.099)
  }
  for(const mesh of b.finish())mesh.name='Bridge and crenellations'

  // Windblown powder clings to the seams and collects against the parapets.
  const w=320,h=1408,alpha=new Uint8Array(w*h)
  const depth=(x,z)=>abs(x)+.9*(noise(x*.85,z*.725)-.5)+.41*(noise(2*x,1.7*z)-.5)
  for(let iy=0;iy<h;iy++)for(let ix=0;ix<w;ix++) {
    const x=(ix/w-.5)*4.92,z=6-iy/h*44
    const n=noise(x*7,z*4),q=noise(x*16,z*11)
    const trail=.34*(noise(x*4,z*.52)-.5)
    const row=(z-6.4)/.59
    const seam=Math.exp(-( .5-abs(row-Math.round(row)) )*42)
    const drift=depth(x,z)+.48*(n-.5)+.28*(q-.5)+trail
    alpha[iy*w+ix]=255*sat(max(.023+.15*q*seam,(drift-1.24)*3.9+.07+q*.28+.24*seam))
  }
  const map=new T.DataTexture(alpha,w,h,T.RedFormat)
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  const frost=snow.clone()
  frost.normalMap=null
  frost.transparent=true
  frost.forceSinglePass=true
  frost.depthWrite=false
  frost.userData.casts=false
  frost.alphaMap=map
  frost.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <alphamap_fragment>',
      'diffuseColor.a *= texture2D(alphaMap, vAlphaMapUv).r;')
  }
  frame()
  grid(frost,66,257,(u,v)=>{
    const x=(u-.5)*4.92,z=6-v*44
    const pile=sat(depth(x,z)-1.495)*T.MathUtils.smoothstep(abs(x),1.763,2.241)
    return [x,.006+pile*pile*(.197+.182*noise(x*3,z*2)),z,u,v,.85+.15*noise(x,z)]
  })
  for(const mesh of b.finish())mesh.name='Spindrift'
  return {flags,flames,trees,stone,dark,trim,gold,oak,iron,glow,snow}
}
