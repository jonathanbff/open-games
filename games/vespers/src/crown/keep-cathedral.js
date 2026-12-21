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

function stoneCross(r,x,z,yaw,s) {
  const {g,m}=r
  g.frame(x,0,z,yaw)
  r.block(x,z,s*.529)
  g.box(m.dark,0,.16*s,0,1.03*s,.32*s,.739*s)
  g.box(m.trim,0,.32*s,0,.902*s,.11*s,.66*s)
  g.box(m.stone,0,.575*s,0,.763*s,.459*s,.469*s)
  g.box(m.trim,0,.802*s,0,.876*s,.103*s,.518*s)
  g.box(m.trim,0,1.309*s,0,.163*s,1.05*s,.189*s)
  g.box(m.trim,0,1.489*s,0,.812*s,.174*s,.19*s)
  g.tube(m.dark,Array.from({length:21},(_,i)=>[s*.285*sin(i*PI/10),s*(1.489+.285*cos(i*PI/10)),0,.045*s]),6)
  for(const a of [-1,1])g.oval(m.dark,0,1.489*s,a*.095*s,.11*s,.11*s,.039*s)
}

// Stone wardens flank the eastern choir. The mantle folds are fluted around
// the figure, with broad primary feathers and a two-handed ceremonial sword.
function guardian(r,x,z,yaw,k,royal) {
  const {g,m}=r
  const ivory=royal?0xe2dcd1:0xaaa999,metal=royal?m.gold:m.dark,rock=m.trim
  g.frame(x,0,z,yaw)
  r.block(x,z,1.04*k,1.04*k)
  const plinth=(mat,w,y,h)=>g.box(mat,0,y*k,0,w*k,h*k,w*k)
  plinth(m.dark,1,.116,.232)
  plinth(rock,.939,.276,.113)
  plinth(m.stone,.798,.534,.433)
  plinth(rock,1,.789,.103)
  const point=(x,y,z,r)=>[k*x,k*y,k*z,k*r]
  const shape=(mat,x,y,z,w,h,d,c=ivory)=>g.oval(mat,x*k,y*k,z*k,w*k,h*k,d*k,c,1,10,7)
  g.grid(rock,52,10,(u,v)=>{
    const a=tau*u,q=.047*sin(12*a+v*2.623)
    const rad=.223+.213*(1-v)**2+q
    return [sin(a)*rad*k,(.854+1.12*v)*k,(cos(a)*rad*.77-.137*(1-v))*k,u*2,v,.792+q*3]
  },ivory)
  shape(rock,0,2,0,.327,.42,.239)
  shape(m.dark,0,2.516,.014,.195,.245,.186)
  shape(rock,0,2.504,.14,.129,.179,.119)
  shape(rock,0,2.516,.249,.026,.049,.037)
  shape(m.dark,0,2.435,.242,.062,.012,.018)
  g.tube(rock,Array.from({length:13},(_,i)=>point(.211*cos(i*PI/12),2.478+.234*sin(i*PI/12),.135,.065)),8)
  for(const s of sides){
    shape(m.dark,s*.058,2.538,.247,.034,.012,.01)
    shape(rock,s*.291,2.159,0,.183,.169,.208)
    shape(rock,s*.143,.935,.191,.112,.092,.191)
    g.tube(rock,[point(s*.307,2.121,0,.131),point(s*.336,1.831,.101,.113),point(s*.075,1.901,.324,.076)],9)
    shape(rock,s*.052,1.901,.316,.081,.068,.082)
    if(!royal)for(let i=0;i<10;i++) {
      const h=1-i/10
      g.tube(rock,[point(s*.151,1.959,-.067,.125),point(s*(.416+.024*i),2.006-.05*i,-.172,.121),
        point(s*(.866-.019*i),2.536-.138*i,-.23,.073),point(s*(1.081-.037*i),1.924+1.06*h,-.259,.005)],7,ivory,.8+i*.016)
    }
  }
  g.tube(metal,[point(0,2.102,.337,.044),point(0,1.776,.337,.041)],7)
  g.tube(metal,[point(-.207,1.796,.337,.026),point(0,1.761,.337,.038),point(.207,1.796,.337,.026)],6)
  g.tube(rock,[point(0,1.747,.337,.087),point(0,1.025,.337,.041),point(0,.951,.337,.002)],4)
  if(royal){
    g.lathe(metal,0,2.682*k,0,[[.234*k,0],[.235*k,.074*k]],12)
    for(let i=0;i<8;i++){
      const a=tau*i/8
      g.tube(metal,[point(.193*sin(a),2.711,.193*cos(a),.061),point(.276*sin(a),2.911,.276*cos(a),.007)],5)
    }
  }
}

function cloisterSide(r,s) {
  const {g,m,random}=r,yaw=-s*PI/2
  g.frame(13*s,0,0,yaw)
  g.box(m.stone,0,3.354,-.374,24.6,6.899,.751)
  g.box(m.dark,0,.324,.073,24.6,.672,.237)
  g.box(m.trim,0,.721,.076,24.6,.132,.382)
  g.box(m.trim,0,6.798,.149,24.6,.24,.563)
  for(let j=0;j<6;j++){
    const x=-10+4*j
    lancet(r,x,1.41,.084,2.05,4.62,true)
    g.box(m.dark,x,1.27,.101,2.556,.16,.609)
    g.box(m.trim,x,6.042,.111,3.716,.154,.349)
  }
  g.frame(10.842*s,0,0,yaw)
  for(let i=0;i<=6;i++){
    const x=-12+4*i
    if(i>0&&i<6){
      column(r,x,0,3.48,.323)
      r.block(10.842*s,s*x,.989,.989)
    }
    if(i===6)continue
    const broken=(s<0&&i===2)||(s>0&&i===4)
    if(broken) {
      for(let j=0;j<7;j++){
        const d=random()*2.89
        g.box(m.stone,x+.4+d,.038+random()*.093,-1+random()*.6,.361,.138+random()*.186,.414,0x978e81)
      }
      continue
    }
    gothic(r,x+2,3.43,.119,1.754,2.167,.371,6.296)
    g.box(m.dark,x+2,6.19,-.087,4,.163,.622)
    g.box(m.trim,x+2,6.369,-.073,4.062,.227,.794)
    g.quad(m.slate,[x,6.511,.376],[x+4,6.511,.376],[x+4,6.961,-2.327],[x,6.961,-2.327])
    for(let j=0;j<6;j++)g.box(m.oak,x+.277+j*.658,6.33,-1.154,.108,.129,2.616)
    if(i%2===0)ivy(r,x+2,6.493,.331,4.116,2.384,12)
  }
  for(const z of [-8,0,8])sconce(r,s*10.472,2.65,z,yaw)
}

export function cloisterCourt(r) {
  const {g,m}=r
  portal(r,12,PI,1)
  portal(r,-12,0,2)
  for(const s of sides) {
    cloisterSide(r,s)
    turret(r,s*9.82,-14.689,2.118,11.571,true)
    turret(r,s*6.321,14.812,2.64,9.993,false)
    g.frame(0,0,-12)
    lancet(r,s*8.743,1.109,.086,2.471,6.54,true)
    banner(r,s*4.766,7.829,.34,1.341,4.297)
    ivy(r,s*6.014,8.8,.294,4.338,3.997,16)
    g.frame(0,0,12,PI)
    lancet(r,s*5.36,1.45,.07,2.09,5.34,true)
    lancet(r,s*9.31,1.45,.07,2.09,5.34,true)
    guardian(r,s*6.143,-9.883,-s*.38,1.4,false)
    cypress(r,s*8.734,-10.107,6.731)
    cypress(r,s*9.284,9.83,6.276)
    cypress(r,s*9.369,.411,5.981)
    moss(r,s*8.528,.461,1.969,3.399,117)
    moss(r,s*8.227,9.518,2.422,1.974,69)
    moss(r,s*7.226,-9.939,2.991,1.516,88)
    stoneCross(r,s*7.249,.973,-.38*s,.976)
    stoneCross(r,s*8.34,2.528,.11*s,.71)
    stoneCross(r,s*8.003,-1.04,-.2*s,1.177)
    stoneCross(r,s*6.901,-1.563,-.402*s,.76)
    stoneCross(r,s*7.93,9.474,-.893*s,.785)
    brazier(r,s*4.665,9.811)
  }
  for(const [x,z] of [[5.62,6.441],[6.438,7.446],[7.443,7.612],[8.494,6.437]])whiteRoses(r,x,z)
  scatter(r,422,4.47)
}

function throne(r) {
  const {g,m}=r
  // Recessed seat under the rose with a narrow carved canopy and twelve pinnacles.
  g.frame(0,0,-12.926)
  g.box(m.dark,0,.125,0,4.163,.27,1.788)
  g.box(m.trim,0,.313,0,3.574,.146,1.612)
  g.box(m.dark,0,.478,0,2.832,.21,1.524)
  g.box(m.oak,0,.928,0,2.175,.737,1.431,0x684932)
  g.box(m.gold,0,1.311,0,2.231,.118,1.524)
  g.box(m.rich,0,1.446,0,1.849,.241,1.38,0x871026)
  g.box(m.oak,0,2.44,-.492,2.1,3.611,.342)
  g.box(m.rich,0,2.81,-.29,1.865,2.69,.201,0x9e1a28)
  for(let i=-5;i<=5;i++){
    const x=.211*i,h=5.969-abs(i)*.276+(i%2===0?.239:0)
    g.lathe(m.gold,x,0,-.347,[[.105,3.614],[.118,h-.606],[.156,h-.442],[.081,h-.329],[.01,h]],7)
    for(let j=0;j<6;j++)g.oval(m.gold,x*.775,1.84+j*.36,-.174,.033,.038,.04,0xffce85,1,6,4)
  }
  for(const s of sides){
    g.box(m.gold,s*1.001,2.827,-.214,.161,3.141,.18)
    g.box(m.wood,s*1.033,1.671,0,.201,1.015,1.435,0x805447)
    g.box(m.gold,s*1.032,2.17,0,.29,.139,1.436)
    g.oval(m.gold,s*1.034,2.141,.697,.193,.185,.229)
    g.lathe(m.gold,s*1.028,0,.583,[[.151,.711],[.119,1.27],[.066,1.44],[.096,2.146]],9)
  }
}

function chapelSide(r,s){
  const {g,m}=r,yaw=-s*PI/2
  g.frame(s*13,0,0,yaw)
  g.box(m.stone,0,4.567,-.516,24.69,9.166,1.07)
  for(const y of [.378,2.667,8.981])g.box(m.trim,0,y,.148,24.6,.276,.423)
  for(let j=-2;j<=2;j++){
    const x=4.778*j
    lancet(r,x,2.931,.15,2.644,5.415,true)
    g.box(m.dark,x,1.614,.157,3.6,1.824,.241)
    g.box(m.trim,x,1.613,.289,3.492,1.742,.163)
    g.box(m.stone,x,1.614,.392,3.333,1.617,.15)
    g.box(m.gold,x,1.608,.498,.096,1.113,.05)
    g.box(m.gold,x,1.819,.498,.698,.087,.06)
    for(const d of sides) {
      const a=x+1.792*d
      g.lathe(m.trim,a,0,.321,[[.186,.518],[.224,.719],[.118,.858],[.124,2.331],[.238,2.512]],9)
    }
  }
  for(let j=0;j<6;j++){
    const x=-11.946+j*4.778
    column(r,x,1.659,7.98,.481,true)
    r.block(s*(13-1.659),s*x,1.422,1.422)
    g.box(m.stone,x,9.599,1.659,.982,3.35,.992)
    g.box(m.trim,x,11.261,1.659,1.22,.257,1.251)
    g.lathe(m.slate,x,11.363,1.659,[[.747,0],[.687,.219],[.038,2.189]],8)
    g.lathe(m.gold,x,13.51,1.659,[[.133,0],[.006,.664]],8)
    if(j<5)gothic(r,x+2.389,7.938,1.659,2.019,2.985,.491,11.492,true)
    if(j%2===1)banner(r,x,7.273,2.308,1.833,4.592)
  }
  g.box(m.trim,0,11.512,1.513,24.227,.188,.818)
  for(const x of [-4.7,4.7]) {
    guardian(r,s*9.248,x,yaw,1.62,true)
    g.frame(s*9.249,0,x,yaw)
    g.box(m.dark,0,.238,0,1.785,.491,1.811)
  }
  for(const z of [-8.416,.097,8.296])brazier(r,s*9.574,z,0,1.472)
}

export function royalCourt(r) {
  const {g,m}=r
  portal(r,12,PI,2)
  // Raised choir behind the navigable boundary, open to the sky overhead.
  g.frame()
  g.box(m.stone,0,7.438,-14.199,26.071,14.951,1.112)
  g.box(m.dark,0,1.243,-13.511,26.21,2.509,.296)
  g.box(m.dark,0,-.149,-13.498,26.271,.288,3.08)
  g.box(m.trim,0,14.824,-13.661,26.3,.466,1.362)
  for(let i=-11;i<=11;i++){
    g.box(m.stone,i*1.144,15.484,-13.771,.71,.924,.712)
    g.box(m.trim,i*1.144,15.958,-13.751,.798,.142,.811)
  }
  rose(r,0,9.755,-13.511,3.153)
  gothic(r,0,8.416,-13.21,4.017,5.379,.921,0,true)
  for(const s of sides){
    g.frame()
    column(r,s*4.388,-12.871,8.536,.573,true)
    lancet(r,s*6.973,3.442,-13.544,2.749,9.521,true)
    lancet(r,s*10.601,3.442,-13.544,2.772,9.52,true)
    banner(r,s*4.375,7.927,-12.03,1.938,5.168)
    g.frame(0,0,12,PI)
    banner(r,s*5.079,8.2,.43,1.859,5.273)
    lancet(r,s*8.856,1.314,.081,3.111,6.588,true)
    turret(r,s*7.146,-16.92,2.879,16.738,7.5)
    turret(r,s*11.814,14.914,2.311,13.931,true)
    chapelSide(r,s)
    brazier(r,s*4.191,-9.767,0,1.544)
    brazier(r,s*4.23,9.808)
    guardian(r,s*6.349,-10.824,-s*.283,2.297,true)
    sconce(r,s*3.693,3.479,-12.672,0)
  }
  throne(r)
  scatter(r,233,8.76)
}
