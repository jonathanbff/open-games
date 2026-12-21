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
function moss(r,x,z,w,d,n){
  const {g,m,random}=r
  g.frame(x,0,z)
  for(let j=0;j<n;j++){
    const t=random()*tau,q=random(),dx=w*cos(t)*q,dz=d*sin(t)*q
    const u=.097+.162*random()
    g.oval(m.leaf,dx,.003,dz,u,u*.164,u*.656,0x655f35,.42+random()*.412,5,3)
    for(let i=0;i<6;i++){
      const a=i*tau/6,h=.035+random()*.227,s=sin(a),c=cos(a)
      const pos=(x,y,z)=>[dx+x*s+z*c,y,dz+x*c-z*s]
      g.quad(m.leaf,pos(.042,.009,-.017),pos(.027,.009,.017),
        pos(h*.72,h,.004),pos(h*.72,h,-.004),i%2?0x7c793d:0x979661,.714+.23*random())
    }
  }
}

function whiteRoses(r,x,z) {
  const {g,m,random}=r
  g.frame(x,0,z)
  for(let i=0;i<19;i++) {
    const a=tau*random(),h=.34+random()*.51
    const X=.47*sin(a)*random(),Z=.47*cos(a)*random()
    g.tube(m.leaf,[[X*.58,0,Z*.63,.013],[X*.91,h*.62,Z*.95,.009],[X,h,Z,.006]],4,0x3c5324)
    for(let j=0;j<4;j++) {
      const y=h*(.31+.115*j),u=sin(a+2.12*j)*.162,v=cos(a+2.12*j)*.162
      g.quad(m.leaf,[X,y,Z],[X+u*.5+v*.38,y+.028,Z+v*.5-u*.38],[X+u,y+.099,Z+v],[X+u*.5-v*.38,y+.019,Z+v*.5+u*.38],0x677b37)
    }
    if(i%4===0)continue
    for(let j=0;j<5;j++) {
      const t=tau*j/5+a
      g.oval(m.rich,X+.034*sin(t),h,Z+.034*cos(t),.045,.043,.043,0xfff6de,1.55,6,4)
    }
    g.oval(m.rich,X,h+.039,Z,.029,.023,.03,0xfccc7c,1.21,5,3)
  }
}







