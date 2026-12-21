import * as T from 'three'
import {courtBatch,seedRandom,tau} from './court-batch.js'
const {sin,cos,PI,pow,abs,sqrt,min,max}=Math

// Wing feathers are pointed double-curved reliefs. The central ridges and
// overlapping rows pick up the moving highlights of the water below.
function sculpture(g,m) {
  const {oval,grid,tube,lathe}=g,rand=seedRandom(5149)
  const stone=m.carved,gilt=m.gilt,ivory=0xfff2d6
  const pupil=0x9a7952, old=0xc8944f
  for(const d of [-1,1]) {
    const shoulder=[.19*d,2.52,-.095]
    tube(gilt,[shoulder.concat(.132),[d*.412,2.73,-.123,.143],[d*.856,3.053,-.14,.117],[d*1.18,3.145,-.181,.05]],8)
    for(let row=0;row<3;row++)for(let i=0;i<19;i++){
      const f=i/18
      const baseX=.29+.26*(1-f),baseY=2.73-.39*f
      const tipX=(1.849-.99*f*f-.045*row)*(1-.181*row)
      const tipY=3.772-1.797*f+.146*sin(5.184*f)-.264*row*(1-f)+.147*f*row
      const width=.087-row*.014
      function spine(t,c=0) {
        const wave=sin(t*PI)
        const v=c*width*pow(max(0,wave),.616)
        const x=baseX+(tipX-baseX)*t+.153*wave+v*(2*f-1)
        const y=baseY+(tipY-baseY)*t+.085*wave+v*(.468+.52*sin(f*PI))
        const z=-.161+.101*wave+.078*row-.035*abs(c)+.016*sin(8*t+f*9.2)
        return [d*x,y,z]
      }
      grid(row===1?gilt:stone,6,9,(u,v)=>{
        const q=u*2-1,pt=spine(v,q)
        return [...pt,u*.14,v*.67,.72+.247*v-.247*abs(q)]
      },ivory,.88+rand()*.206)
      tube(row===2?gilt:stone,Array.from({length:9},(_,j)=>{
        const t=j/8,pt=spine(t)
        return [pt[0],pt[1],pt[2]+.003,.008*(1-.81*t)]
      }),4,ivory)
    }
  }

  // The tunic and overfold are two shells, with a braided gold cincture.
  const profile=[
    [1.053,.39,.334,0,0],[1.079,.45,.379,0,0],[1.128,.444,.359,.01,0],
    [1.372,.346,.296,.021,-.015],[1.63,.273,.264,.027,-.01],
    [1.88,.241,.219,.031,.004],[2.132,.231,.188,.021,.012],
    [2.229,.199,.169,.023,.014],[2.393,.22,.199,.005,.016],
    [2.561,.287,.223,0,.016],[2.669,.282,.194,0,.004],[2.736,.166,.128,0,.018]
  ]
  function robe(j,a) {
    const [y,r,w,x,z]=profile[j]
    const bend=a*14+1.26*cos(a*3-j*.33)+.46*j
    const fold=cos(bend)+.286*cos(2*bend+.32)
    const rip=fold*(j<5?.027:.013)
    return [x+(r+rip)*sin(a),y+(j<4?.016*fold:0),z+(w+rip)*cos(a),a*.18,y*.61,.83+.16*fold]
  }
  grid(stone,96,profile.length-1,(u,v,i,j)=>robe(j,u*tau))
  for(const j of [1,2,7,11])tube(gilt,Array.from({length:97},(_,i)=>[
    ...robe(j,tau*i/96).slice(0,3),j===7?.03:.009
  ]),6)
  for(const d of [-1,1]) {
    // Draped sleeves fall from shoulder to forearm, edged in bronze thread.
    const sleeve=[
      [.24,2.69,.01,.093],[.289,2.607,.021,.153],
      [.331,2.48,.045,.136],[.369,2.359,.092,.122],
      [.399,2.238,.131,.131],[.409,2.22,.134,.136]
    ]
    grid(stone,32,sleeve.length-1,(u,v,i,j)=>{
      const [x,y,z,r]=sleeve[j],a=tau*u
      const curv=sin(a*7+j*.74)
      return [d*(x+sin(a)*(r+.012*curv)),y+.029*cos(a),z+cos(a)*(r+.01*curv),u,v,.86+.117*curv]
    })
    tube(gilt,Array.from({length:31},(_,i)=>{
      const a=tau*i/30
      return [(.412+sin(a)*.134)*d,2.22+.029*cos(a),.134+cos(a)*.134,.013]
    }),6)
    tube(stone,[[d*.395,2.284,.131,.099],[d*.377,2.18,.221,.098],[d*.311,2.121,.309,.074],[d*.181,2.104,.389,.053]],14)
    oval(stone,d*.164,2.111,.412,.076,.056,.076)
    for(let i=0;i<4;i++){
      const x=.171+.01*i,y=2.127-.021*i
      tube(stone,[[d*x,y,.423,.013],[d*(x-.047),y,.47,.014],[d*(x-.088),y+.006,.486,.011]],6)
    }
    tube(stone,[[d*.19,2.126,.415,.021],[d*.167,2.189,.428,.017],[d*.13,2.198,.419,.014]],7)
  }
  // Mantle folds over the left shoulder and gathers at the right hip.
  for(let i=0;i<5;i++) {
    const path=[]
    for(let j=0;j<15;j++){
      const f=j/14,w=.043*i,x=-.275+.459*f+w*(1-f)
      path.push([x,2.701-.512*f+.037*i*f,.209+.046*sin(f*PI)+.014*sin(i*2.1)-.125*(x/.275)**2,.032-i*.001])
    }
    tube(i===0||i===4?gilt:stone,path,8)
  }
  oval(gilt,-.191,2.622,.192,.069,.069,.029)
  oval(m.green,-.191,2.622,.231,.034,.034,.014,0x13695c)
  tube(stone,[[0,2.68,.026,.112],[0,2.876,.036,.101],[0,2.929,.052,.12]],16)

  // A bowed face carved in shallow relief. The closed lids are narrow raised
  // arcs following the cheek plane rather than dark pupils.
  const head=(x,y,z,r)=>[x,2.959+.968*y-.251*z,.074+.251*y+.968*z,r]
  const face=[
    [-.17,.034,.051,.072],[-.145,.077,.087,.044],[-.102,.115,.123,.012],
    [-.047,.132,.141,.009],[.005,.139,.139,.003],[.039,.136,.143,.002],
    [.102,.133,.141,-.006],[.153,.098,.093,-.004],[.178,.013,.02,-.033]
  ]
  grid(stone,36,face.length-1,(u,v,i,j)=>{
    const [y,w,d,o]=face[j],a=tau*u
    return [...head(sin(a)*w,y,o+cos(a)*d).slice(0,3),u,v]
  })
  const bead=(x,y,z,rx,ry,rz,tint=ivory)=>oval(stone,...head(x,y,z).slice(0,3),rx,ry,rz,tint,1,12,7)
  bead(0,-.028,.142,.018,.049,.024)
  bead(0,-.063,.156,.022,.017,.023)
  for(const d of [-1,1]) {
    bead(.037*d,-.051,.128,.037,.031,.015)
    bead(.018*d,-.065,.145,.014,.012,.016)
    bead(.132*d,-.038,-.008,.021,.042,.023)
    for(const [y,r,k] of [[.019,.009,ivory],[-.009,.005,pupil]]){
      tube(stone,[head(d*.026,y,.14,r*.54),head(d*.055,y+.008,.135,r),head(d*.091,y+.005,.108,r*.6)],6,k)
    }
    tube(stone,[head(0,-.103,.139,.006),head(.015*d,-.101,.139,.007),head(.035*d,-.105,.13,.004)],7,0xe4c8a7)
    for(let i=0;i<6;i++) {
      const path=[]
      for(let j=0;j<=14;j++){
        const t=j/14
        const x=d*(.059+.11*sin(min(1,t*1.9)*1.52)+.013*sin(12*t+i*.82))
        path.push(head(x,.155-.407*t+.015*sin(t*8),.118-.041*i-.096*t+.021*sin(15*t+i),.035-.016*t))
      }
      tube(gilt,path,7,i%2?old:0xffde9b)
    }
  }
  oval(gilt,0,3.059,.018,.165,.132,.17,0xe7b974)
  for(let i=0;i<17;i++){
    const a=tau*i/17
    oval(gilt,.128*sin(a),3.066+.046*cos(a),.078+.156*cos(a),.042,.057,.037,0xffe2a6)
  }
  for(let i=0;i<12;i++){
    const path=[]
    for(let j=0;j<11;j++){
      const a=(j/10-.5)*PI
      path.push(head(.149*sin(a),.095+.084*cos(a),.149-.026*i+.027*sin(a*3+i),.024))
    }
    tube(gilt,path,6,0xffde93,.87)
  }
}

function waterMaterial(clock,fire) {
  return new T.ShaderMaterial({
    name:'Rills and reflected sky',side:T.DoubleSide,
    uniforms:{time:clock,fire},
    vertexShader:`
      varying vec3 worldPos, norm;
      varying vec2 tex;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        norm=normalize(mat3(modelMatrix)*normal);
        tex=uv;
        worldPos=p.xyz;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      uniform float time,fire;
      varying vec3 worldPos,norm;
      varying vec2 tex;
      void main(){
        vec2 p=worldPos.xz;
        float phase=time*2.7+worldPos.y*14.;
        float a=sin(p.x*22.+sin(p.y*11.-phase)+phase*.53);
        float b=cos(p.y*24.+a*.89-phase*.71);
        float ripple=sin(16.*length(p+vec2(0.,35.))-1.2*phase+b);
        vec3 distortion=vec3(a+.73*ripple,.38*a,b+.45*ripple);
        vec3 n=normalize(norm+.192*distortion);
        vec3 eye=normalize(cameraPosition-worldPos);
        float fres=pow(1.-abs(dot(n,eye)),3.);
        float shine=pow(max(0.,dot(n,normalize(eye+vec3(-.58,.74,-.35)))),73.);
        float foam=smoothstep(1.19,1.98,b+a)*.36;
        vec3 color=mix(vec3(.021,.178,.158),vec3(.422,.784,1.01),fres+.113*ripple);
        color+=vec3(.64,.81,.83)*foam+vec3(1.,.81,.48)*(3.7*shine+fire*.144*max(0.,ripple));
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
}

export function fountain(group,m) {
  const clock={value:0},fire={value:0}
  const groupCentre=new T.Group()
  groupCentre.position.z=-35
  groupCentre.name='The herald of dawn'
  group.add(groupCentre)
  const g=courtBatch(groupCentre)
  const {lathe,oval,grid,tube}=g
  const water=waterMaterial(clock,fire)
  water.userData.casts=false
  const gold=m.gilt,stone=m.carved
  const ovalBasin=(mat,profile)=>lathe(mat,0,0,0,profile,56,0xffffff,1,.569)
  ovalBasin(stone,[[.001,-.02],[1.694,-.02],[1.69,.083],[1.579,.143],[1.573,.217],[1.444,.24],[1.49,.284],[1.652,.452],[1.686,.532],[1.714,.551],[1.711,.627],[1.679,.651],[1.493,.651],[1.464,.604],[1.377,.36]])
  ovalBasin(gold,[[1.674,.496],[1.702,.514],[1.704,.541],[1.685,.55]])
  ovalBasin(gold,[[1.559,.65],[1.564,.66],[1.61,.661],[1.625,.651]])
  ovalBasin(water,[[.001,.568],[1.471,.568]])
  for(let i=0;i<54;i++){
    const a=tau*i/54
    oval(gold,sin(a)*1.58,.389,cos(a)*.91,.064,.102,.059,0xffd582,.89,8,5)
  }
  lathe(stone,0,0,0,[[.674,.48],[.689,.608],[.522,.683],[.298,.735],[.255,.887],[.534,1.012],[.559,1.099],[.04,1.108]],36)
  lathe(gold,0,0,0,[[.491,.902],[.532,.97],[.568,1.027],[.546,1.062]],36)
  lathe(stone,0,0,.279,[[.141,1.066],[.123,1.459],[.272,1.521],[.357,1.583],[.489,1.73],[.501,1.765],[.422,1.776],[.259,1.61]],32)
  lathe(gold,0,0,.279,[[.437,1.65],[.486,1.671],[.542,1.73],[.522,1.786],[.479,1.796],[.451,1.756]],32)
  lathe(water,0,0,.279,[[.002,1.77],[.49,1.77]],32)
  for(let i=0;i<24;i++){
    const a=i*tau/24
    oval(gold,.412*sin(a),1.644,.279+.412*cos(a),.059,.083,.061)
  }
  sculpture(g,m)
  const luminous=new T.MeshStandardMaterial({name:'Sunstone',color:0xffbd45,emissive:0xffad3a,emissiveIntensity:.32,metalness:.62,roughness:.247})
  oval(luminous,0,2.159,.405,.117,.118,.11,0xffeed5,1,24,16)
  const haloZ=-.268
  for(const [r,size,mat] of [[.382,.048,gold],[.455,.018,luminous],[.539,.029,gold],[.572,.01,gold]]) {
    tube(mat,Array.from({length:73},(_,i)=>[r*sin(tau*i/72),2.966+r*cos(tau*i/72),haloZ,size]),8)
  }
  for(let i=0;i<48;i++) {
    const a=i*tau/48,len=i%4===0?1.054:i%2?.662:.828
    const pt=(angle,r,z)=>[r*sin(angle),2.966+r*cos(angle),haloZ+z]
    grid(i%4?gold:luminous,2,4,(u,v,j,k)=>{
      const r=[.477,.596,len*.83,len*.954,len][k]
      const w=[.036,.069,.033,.012,.002][k]
      return pt(a+(u-.5)*w*1.65,r,j===1?.057:0)
    })
    oval(gold,...pt(a,.463,.005),.022,.022,.026,0xffda96,1,6,4)
  }
  g.finish()
  const lamp=new T.PointLight(0xffbc56,.36,4.4,1.82)
  lamp.position.set(0,2.19,.891)
  groupCentre.add(lamp)

  // Ballistic sheets share the same parametric trajectories as the spray.
  const paths=[]
  for(let i=0;i<11;i++){
    const a=(i/10-.5)*2.945
    const x=sin(a),z=cos(a)
    paths.push([.518*x,1.768,.279+.516*z,1.39*x,.571,.15+.63*z,.182,.148,.014])
  }
  for(const d of [-1,1])for(let i=0;i<3;i++){
    paths.push([d*(1.422-.087*i),.581,.173-.091*i,d*(.511+.176*i),.574,.429-.221*i,.177,.943+i*.377,.012])
  }
  const sections=19,n=5
  const streams=courtBatch(groupCentre)
  for(const p of paths)
    streams.grid(water,n,sections,(u,v)=>[p[0]+cos(u*tau)*.018,p[1]-v,p[2]+sin(u*tau)*.018,u,v])
  const flowing=streams.finish()[0]
  const geom=flowing.geometry
  geom.boundingSphere=new T.Sphere(new T.Vector3(0,1.443,0),2.26)
  const pos=geom.attributes.position.setUsage(T.DynamicDrawUsage)
  const droplets=new T.BufferGeometry(),count=670
  const sprayPos=new T.Float32BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage)
  droplets.setAttribute('position',sprayPos)
  droplets.boundingSphere=geom.boundingSphere
  const spray=new T.Points(droplets,new T.PointsMaterial({
    color:0xffe6ac,size:.019,transparent:true,opacity:.74,
    depthWrite:false,blending:T.AdditiveBlending
  }))
  groupCentre.add(spray)
  spray.visible=flowing.visible=false
  const ripple=(p,t)=>p[1]+t*(p[4]-p[1])+4*t*(1-t)*(p[6]+p[7]*fire.value)
  return (time,dt,lit)=>{
    if(!lit)fire.value=0
    else fire.value+=(1-fire.value)*(1-Math.exp(-dt*2.71))
    clock.value=time
    luminous.emissiveIntensity=.297+fire.value*(5.74+.3*sin(time*4.81))
    lamp.intensity=.482+fire.value*(7.11+.53*sin(time*3.72))
    spray.visible=flowing.visible=fire.value>.041
    if(!flowing.visible)return
    const reach=min(1,1.55*fire.value)
    let k=0
    for(const p of paths){
      for(let j=0;j<=sections;j++){
        const f=reach*j/sections,X=p[0]+(p[3]-p[0])*f,Z=p[2]+(p[5]-p[2])*f
        const y=ripple(p,f),r=p[8]*(.89+fire.value*.375+.13*sin(f*54-time*14.3))
        for(let i=0;i<=n;i++){
          const a=tau*i/n
          pos.setXYZ(k++,X+cos(a)*r,y+sin(a)*r,Z+sin(a)*r)
        }
      }
    }
    pos.needsUpdate=true
    geom.computeVertexNormals()
    for(let i=0;i<count;i++){
      const p=paths[i%paths.length]
      const t=reach*((i*.618+time*(1.6+.41*sin(i*7.3)))%1)
      const d=(.026+.064*t)*(.691+fire.value)
      const x=p[0]+(p[3]-p[0])*t+d*sin(i*86.43)
      const z=p[2]+(p[5]-p[2])*t+d*cos(i*59.11)
      sprayPos.setXYZ(i,x,ripple(p,t)+d*sin(i*15.48),z)
    }
    sprayPos.needsUpdate=true
  }
}
