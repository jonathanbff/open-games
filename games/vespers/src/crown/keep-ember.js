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







