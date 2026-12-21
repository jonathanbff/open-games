import {tau} from '../lands/court-batch.js'
import {banner,brazier,column,gothic,lancet,portal,rose,sconce} from './keep-masonry.js'
import {ivy,scatter,turret} from './keep-ember.js'

const {sin,cos,PI,abs,pow}=Math,sides=[-1,1]

function cypress(r,x,z,h){
  const {g,m,random}=r
  g.frame(x,0,z)
  r.block(x,z,.56)
  g.lathe(m.oak,0,0,0,[[.239,0],[.127,.765],[.068,h*.84]],8,0x775543)
  const phase=random()*tau
  for(let j=0;j<14;j++){
    const f=j/14,y=h*(.141+.806*f)
    const width=h*.139*pow(sin((.19+.81*f)*PI),.54)
    const n=13
    g.grid(m.leaf,n,3,(u,v)=>{
      const a=tau*u+phase+j*1.14,d=width*(.733+.28*random())*(1.1-.73*v)
      return [sin(a)*d+.126*f*f,y+h*(.17*v+.047*random()),d*cos(a),u,v,.466+.433*v]
    },j%3?0x42583a:0x5b694b)
    for(let i=0;i<13;i++){
      const a=tau*i/n+phase+j*1.14,d=width*(.786+.305*random()),s=sin(a)*d,c=cos(a)*d
      g.quad(m.leaf,[s,y,c],[s-c*.266,y+h*.041,c+s*.266],[s*.79,y+h*.137,c*.819],[s+c*.301,y+h*.044,c-s*.295],0x52683b,.67+.56*random())
    }
  }
}








