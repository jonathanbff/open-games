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



