import {tau} from '../lands/court-batch.js'
import {portal,banner,brazier,sconce} from './keep-masonry.js'

const {sin,cos,PI,abs}=Math,sides=[-1,1]

// Leaves are grouped into irregular, tapering tendrils with occluded centres.
export function ivy(r,x,y,z,w,h,n) {
  const {g,m,random}=r
  for(let k=0;k<n;k++){
    const dx=x+w*(random()-.5),length=h*(.2+.8*random()),s=random()*11
    const path=[]
    for(let i=0;i<12;i++){
      const v=i/11,X=dx+sin(s+v*6)*.13,Y=y-v*length,Z=z+cos(s+5*v)*.065
      path.push([X,Y,Z,.016-.008*v])
      for(const side of sides){
        const d=side*(.058+.159*random())*(1-.64*v),a=abs(d)
        g.quad(m.leaf,[X,Y,Z],[X+d*.57,Y+a*.27,Z+.051],[X+d,Y-a*.88,Z+.028],
          [X+d*.29,Y-a*.781,Z+.009],random()>.4?0x5d6727:0x818132,.61+.47*random())
      }
    }
    g.tube(m.oak,path,4)
  }
}

export function turret(r,x,z,rad,h,spire=true){
  const {g,m,random}=r
  g.frame(x,0,z)
  g.lathe(m.stone,0,0,0,[[rad*1.09,-.15,.56],[rad*1.086,.75],[rad,1.26],[rad,h-1.56],[rad*1.16,h-.63],[rad*1.16,h],[.001,h]],20)
  for(const y of [1.22,h*.534,h-1.47,h-.637,h-.1]){
    const d=y>h-1.1?rad*1.16:rad
    g.lathe(m.trim,0,y,0,[[d-.027,-.163],[d+.106,-.067],[d+.114,.063],[d-.01,.103]],20)
  }
  if(spire){
    g.lathe(m.slate,0,h,0,[[rad*1.26,.42],[rad*1.26,.61],[rad*1.009,.91],[.128,rad*2.96]],20)
    g.lathe(m.gold,0,h+rad*2.918,0,[[.127,0],[.161,.139],[.069,.278],[.013,1.137]],8)
  }
  for(let j=0;j<20;j++){
    const a=(j+.5)*tau/20
    g.frame(x,0,z,a)
    g.box(m.trim,0,h-.986,rad*1.129,.236,.68,.29)
    if(j%2)continue
    g.box(m.stone,0,h+.426,rad*1.061,rad*.335,.89,.49)
    g.box(m.trim,0,h+.867,rad*1.061,rad*.371,.122,.548)
    for(const y of [h-2.933,h-5.734]){
      g.box(m.dark,0,y,rad-.03,.478,1.434,.124)
      g.box(random()<.52?m.light:m.void,0,y,rad+.042,.276,1.137,.042,0xffe8d0,.83)
      g.box(m.iron,0,y,rad+.082,.289,.044,.046)
      g.box(m.trim,0,y-.718,rad+.026,.723,.131,.301)
    }
  }
}






