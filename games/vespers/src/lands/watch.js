import * as T from 'three'
import { courtBatch, seedRandom, tau } from './court-batch.js'
import { weather, landscape } from './watch-landscape.js'
import { citadel } from './watch-fort.js'

const {sin,cos,exp,abs,max,min}=Math
const target=new T.Vector3(0,1.62,-35)

function signal(scene,metals,random) {
  const {iron,oak,gold,trim,dark,snow}=metals
  const b=courtBatch(scene), {frame,lathe,tube,oval}=b
  frame(0,0,-35)
  lathe(dark,0,0,0,[[.998,-.063],[.993,.123],[.967,.149],[.843,.149],
    [.843,.28],[.817,.296],[.716,.296],[.715,.379],[.001,.379]],12)
  lathe(trim,0,.383,0,[[.665,0],[.672,.078],[.562,.105],[.413,.205],[.374,.445],[.511,.528],[.54,.622],[.008,.637]],12)
  for(const [r,y] of [[.843,.268],[.683,.421],[.463,.55],[.521,.933]])
    lathe(gold,0,y,0,[[r-.04,-.027],[r,.001],[r,.026],[r-.05,.049]],24)
  lathe(iron,0,0,0,[[.296,.936],[.446,1.04],[.642,1.143],[.777,1.315],
    [.811,1.455],[.843,1.515],[.848,1.579],[.777,1.582],[.734,1.388],[.003,1.339]],48)
  for(const [r,y] of [[.443,1.042],[.772,1.306],[.808,1.451],[.859,1.558]]) {
    lathe(gold,0,y,0,[[r-.029,-.023],[r+.015,0],[r+.006,.031],[r-.064,.04]],48)
  }
  for(let k=0;k<32;k++) {
    const a=tau*k/32,s=sin(a),c=cos(a)
    tube(gold,[[.391*s,1.042,.391*c,.016],[.643*s,1.156,.643*c,.022],[.769*s,1.316,.769*c,.012]],6)
    oval(gold,.811*s,1.392,.811*c,.032,.035,.032,0xffdb83,1,7,5)
    if(k%2===0)oval(snow,.895*s,.155,.895*c,.086,.011+random()*.051,.094,0xffffff,1,8,4)
  }
  for(let j=0;j<2;j++)tube(gold,Array.from({length:129},(_,i)=>{
    const a=tau*i/128,y=1.394+.058*cos(a*16+j*Math.PI)
    return [(y*.19+.548)*sin(a),y,(y*.19+.548)*cos(a),.009]
  }),5)

  // Four lost-wax griffins: fluted tails, swept gilded pinions and hooked bills.
  for(let i=0;i<4;i++){
    frame(0,0,-35,(i+.5)*tau/4)
    tube(iron,[[0,.38,.478,.078],[0,.577,.486,.137],[0,.741,.517,.149],
      [0,.892,.668,.097],[0,1.015,.851,.091],[0,1.239,.918,.079],
      [0,1.432,.9,.105],[0,1.55,.903,.066]],12)
    tube(gold,[[0,.481,.58,.026],[0,.736,.654,.044],[0,.867,.766,.03],
      [0,1.018,.935,.024],[0,1.253,.993,.016],[0,1.452,.988,.01]],8)
    oval(iron,0,1.539,.914,.123,.149,.165)
    tube(gold,[[0,1.578,1.012,.088],[0,1.53,1.126,.052],[0,1.449,1.157,.009]],9)
    for(const side of [-1,1]) {
      oval(gold,side*.097,1.59,.996,.026,.027,.028)
      tube(gold,[[side*.103,1.558,.977,.012],[side*.101,1.649,.941,.029],[side*.123,1.76,.863,.006]],6)
      for(let j=0;j<6;j++) {
        const reach=1-j*.116
        const points=[
          [side*.045,.744,.611],
          [side*.219,.973-.033*j,.618+.025*j],
          [side*.338,1.062-.043*j,.818],
          [side*(.466-.026*j),1.009+.467*reach-.05*j,.886-.044*j]
        ]
        tube(iron,points.map((p,i)=>[...p,[.075,.048,.04,.002][i]]),7)
        tube(gold,points.map((p,i)=>[p[0],p[1],p[2]+[.05,.042,.039,0][i],[.014,.012,.011,.003][i]]),5)
      }
      tube(iron,[[.05*side,.606,.482,.068],[.151*side,.44,.47,.051],[.16*side,.401,.59,.034]],7)
      for(let k=-1;k<=1;k++)tube(gold,[[side*.15+k*.021,.412,.581,.017],[side*.149+k*.032,.395,.637,.006]],5)
    }
  }
  frame(0,0,-35)
  for(let i=0;i<21;i++) {
    const t=tau*random(),z=.184+random()*.417,s=sin(t),c=cos(t)
    tube(oak,[[s*z,1.413,c*z,.074],[s*z*.52+.117,1.513+random()*.16,c*z*.62,.078]],7,0x402c22)
    oval(iron,z*s,1.451,c*z,.103,.088,.092,0x564e52,1,7,5)
  }
  for(const mesh of b.finish())mesh.name='The four guardians of the winter fire'
}

function pennants(scene,flags) {
  const w=320,h=192,buf=new Uint8Array(w*h*4)
  for(let j=0;j<h;j++)for(let i=0;i<w;i++) {
    const x=(i-w*.359)/h,y=(j-h*.5)/h,a=Math.atan2(y,x),r=Math.hypot(x,y)
    const edge=min(i/h,j/h,1-j/h)
    const rays=r<.063+.061*Math.pow(abs(cos(4*a)),4)
    const halo=r>.157&&r<.175 || (r>.24&&r<.254)
    const pearls=abs(r-.207)<.015&&cos(24*a)>.33
    const band=(edge>.036&&edge<.051)||(edge>.079&&edge<.093)
    const scroll=abs(edge-.067)<.025*(.5+.44*sin((i+j)*.229))
    const weave=.9+.083*sin(i*tau*.38)+.058*sin(j*tau*.41)
    const tint=rays||halo||band||pearls||scroll?[244,177,77]:[148,21,29]
    const n=(i+j*w)*4
    for(let k=0;k<3;k++)buf[n+k]=min(255,tint[k]*weave)
    buf[n+3]=255
  }
  const textile=new T.DataTexture(buf,w,h,T.RGBAFormat)
  textile.colorSpace=T.SRGBColorSpace
  textile.generateMipmaps=true
  textile.minFilter=T.LinearMipmapLinearFilter
  textile.magFilter=T.LinearFilter
  textile.needsUpdate=true
  const geo=new T.BufferGeometry(),uv=[],faces=[],cols=23,rows=12
  let count=0
  for(const flag of flags)for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const u=i/cols,v=j/rows
    uv.push(u,v)
    const k=count++
    if(i<cols&&j<rows)faces.push(k,k+1,k+cols+1,k+1,k+cols+2,k+cols+1)
  }
  const position=new T.BufferAttribute(new Float32Array(3*count),3)
  position.setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position',position)
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(faces)
  const group=new T.Mesh(geo,new T.MeshStandardMaterial({
    side:T.DoubleSide,map:textile,roughness:.93,emissive:0x280204
  }))
  group.castShadow=group.receiveShadow=true
  group.frustumCulled=false
  group.name='The sun pennons'
  scene.add(group)
  function wave(t) {
    let n=0
    for(const [x,y,z,length] of flags) {
      const w=abs(length),a=t*3.2+z*.274
      for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++) {
        const u=i/cols,v=j/rows,edge=(1-abs(2*v-1))
        const f=u*(1-.29*edge),lift=sin(a-6.44*f),fold=cos(a*1.34-8.31*f+v*1.8)
        position.setXYZ(n++,x+length*f*(.91+.034*fold),
          y+w*(.591*(v-1)-f*.153+f*.049*lift),
          z+w*f*(.174+.09*lift+.066*fold)+w*.051*sin(f*11+v)*f)
      }
    }
    position.needsUpdate=true
    geo.computeVertexNormals()
  }
  wave(0)
  return wave
}


