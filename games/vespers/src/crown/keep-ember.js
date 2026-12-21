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

function house(r,x,z,yaw,w,h,hue,damaged=false) {
  const {g,m,random,fire}=r,{box,quad,tube}=g
  g.frame(x,0,z,yaw)
  const R=w/2,H=h+2.76+random()*.988
  const tim=0x805c45
  box(m.stone,0,1.553,-1.664,w,3.11,3.31)
  box(m.dark,0,.226,.061,w,.511,.17)
  box(m.plaster,0,(h+3.06)*.5,-1.28,w,h-3.06,3.67,hue)
  for(const y of [2.99,3.24,h-.026])box(m.wood,0,y,.473,w+.112,.173,.438,tim)
  for(let i=-2;i<=2;i++){
    const X=i*(R-.121)/2
    box(m.wood,X,(3.11+h)/2,.609,.164,h-3.11,.149,tim)
    box(m.oak,X,2.95,.29,.212,.209,.985,tim)
    tube(m.wood,[[X,2.31,0,.102],[X,2.93,.732,.109]],4,tim)
  }
  for(const s of sides){
    box(m.trim,s*(R-.131),1.456,.012,.252,2.91,.17)
    tube(m.wood,[[s*(R-.16),3.319,.615,.111],[s*(R*.45),h-.12,.615,.116]],4,tim)
    tube(m.wood,[[s*(R-.195),h-.097,.627,.093],[s*(R*.524),3.35,.627,.091]],4,tim)
  }
  function casement(x,y,w,h,z,open) {
    box(m.wood,x,y,z,w+.239,h+.21,.147,tim)
    box(open?m.light:m.void,x,y,z+.082,w,h,.033,0xffd497,.69+.38*random())
    for(let i=-1;i<=1;i++)box(m.iron,x+i*w*.284,y,z+.116,.037,h,.038)
    for(let i=-1;i<=1;i++)box(m.wood,x,y+i*h*.253,z+.114,w,.052,.064,tim)
    box(m.trim,x,y-h*.5-.113,z+.079,w+.406,.097,.263,0xcbaa83)
    if(random()>.49){
      for(const s of sides) {
        box(m.wood,x+s*(w*.713),y,z+.124,w*.338,h+.12,.059,0x4c6c68)
        for(const j of sides)box(m.iron,x+s*w*.713,y+j*h*.319,z+.157,w*.352,.062,.046)
      }
    }
  }
  for(const side of sides)casement(side*R*.253,(3.158+h)/2,w*.131,(h-3.2)*.576,.666,random()>.29||damaged)
  const offset=R*.32
  box(m.oak,offset,1.217,.051,1.61,2.461,.114,0x584438)
  for(let i=-3;i<=3;i++)box(m.wood,offset+.18*i,1.123,.11,.167,2.183,.09,0xa67d5b,.8+.24*random())
  for(const y of [.311,1.872,2.261])box(m.iron,offset,y,.178,1.37,.114,.053)
  for(const s of sides)box(m.wood,offset+s*.737,1.154,.178,.143,2.34,.207,tim)
  g.oval(m.gold,offset-.46,1.164,.239,.074,.074,.083)
  casement(-R*.459,1.51,1.13,1.239,.09,random()>.32)
  // Projecting gable, pegged braces and ardesia courses laid on the pitch.
  quad(m.plaster,[-R,h,.538],[R,h,.538],[.001,H,.538],[-.001,H,.538],hue)
  for(const s of sides) {
    const a=R+.29
    quad(m.slate,[s*a,h-.138,1.07],[s*a,h-.138,-3.769],[0,H+.135,-3.769],[0,H+.135,1.07],0x968b87)
    for(let i=0;i<10;i++) {
      const f=i/10
      box(m.slate,s*a*(1-f),h-.061+(H-h+.274)*f,-1.35,.084,.095,4.89,0x958783)
    }
    for(const zz of [.66,1.026])tube(m.wood,[[s*a,h-.132,zz,.122],[0,H+.156,zz,.114]],4,tim)
    tube(m.wood,[[s*R*.49,h,.624,.094],[s*R*.49,(h+H)/2,.624,.086]],4,tim)
  }
  box(m.wood,0,(H+h)*.5,.63,.15,H-h,.152,tim)
  box(m.wood,0,h+.698,.606,w*.766,.121,.166,tim)
  box(m.stone,w*.239,H-.87,-2.007,.693,3.47,.691,0xa5886e)
  box(m.trim,w*.239,H+.821,-2.007,.92,.209,.906)
  box(m.dark,w*.239,H+1.06,-2.007,.637,.399,.643)
  if(damaged){
    for(const s of sides){
      const X=s*R*.616,Z=.764
      fire(x+cos(yaw)*X+sin(yaw)*Z,h+.96,z-sin(yaw)*X+cos(yaw)*Z,2.83)
    }
    fire(x+sin(yaw)*.415,H-.22,z+cos(yaw)*.415,3.41)
    fire(x-sin(yaw)*.66,H+.102,z-cos(yaw)*.66,2.34)
  }else if(random()>.33)ivy(r,0,h-.197,.786,w*.861,3.376,13)
}

export function cask(r,x,z,s=1) {
  const {g,m}=r
  g.frame(x,0,z)
  g.lathe(m.wood,0,0,0,[[.278*s,0],[.336*s,.267*s],[.341*s,.519*s],[.299*s,.838*s],[.01,.838*s]],12,0x9f7451)
  for(const [y,d] of [[.062,.304],[.267,.352],[.573,.347],[.766,.324]])g.lathe(m.iron,0,y*s,0,[[d*s,-.032],[d*s,.029]],12)
  g.oval(m.oak,.114*s,.843*s,0,.05,.017,.05)
  r.block(x,z,.349*s)
}

function wagon(r,x,z,yaw,burning) {
  const {g,m,random,block,fire}=r,{box,tube}=g
  g.frame(x,0,z,yaw)
  block(x,z,1.31)
  for(let i=-3;i<=3;i++)box(m.wood,.204*i,.608,0,.197,.114,2.23,0xb68b67)
  for(const s of sides){
    for(let i=0;i<3;i++) {
      const y=.806+i*.19
      box(m.wood,s*(.686+i*.052),y,0,.077,.171,2.203,0xac835c)
      box(m.wood,0,y,s*1.07,1.423+.102*i,.173,.064,0xa07658)
    }
    for(const j of [-1,0,1]){
      tube(m.wood,[[s*.677,.57,.89*j,.069],[s*.878,1.397,1.029*j,.059]],4,0x775044)
    }
    tube(m.oak,[[s*.592,.568,.694,.081],[s*.466,.133,2.373,.071]],5)
    for(const dir of sides){
      const X=s*.89,Y=.489,Z=dir*.744
      const hoop=(rad,thick,mat)=>tube(mat,Array.from({length:21},(_,j)=>[X,Y+sin(j*tau/20)*rad,Z+cos(j*tau/20)*rad,thick]),7)
      hoop(.439,.067,m.wood);hoop(.486,.031,m.iron)
      for(let j=0;j<9;j++)tube(m.oak,[[X,Y,Z,.032],[X,Y+.441*cos(j*tau/9),Z+.441*sin(j*tau/9),.033]],5)
      tube(m.wood,[[X*.666,Y,Z,.098],[X*1.127,Y,Z,.142]],10)
      g.oval(m.iron,X*1.131,Y,Z,.068,.11,.11,0xffffff,1,7,5)
    }
    box(m.oak,0,.464,s*.744,1.648,.174,.129)
  }
  const xx=x+sin(yaw)*1.711,zz=z+cos(yaw)*1.711
  block(xx,zz,.752)
  if(burning){
    for(let i=0;i<18;i++){
      const X=random()-.5
      tube(m.oak,[[X*.87,.831,random()-.5,.082],[X*2.2,1.12+random()*.84,random()*1.74-.87,.053]],5,0x473326)
    }
    for(const d of [-.692,0,.692])fire(x+sin(yaw)*d,1.181,z+cos(yaw)*d,d?1.89:2.883)
  } else {
    for(let i=0;i<9;i++)g.oval(m.rich,random()-.5,1.046+random()*.277,random()*1.48-.74,.367,.328,.427,0x9f8a64,.84,9,6)
  }
}

function stall(r,x,z,yaw) {
  const {g,m,random}=r
  g.frame(x,0,z,yaw)
  r.block(x,z,1.617,3.797)
  for(const s of sides)for(const u of sides){
    g.box(m.oak,1.78*s,1.478,.697*u,.103,2.787+u*.398,.104)
    g.box(m.oak,0,2.77+u*.197,.714*u,3.84,.109,.109)
  }
  for(let k=0;k<13;k++){
    const x=k*.31-2.015,c=k%2?0x792b20:0xeecc96
    g.grid(m.rich,3,8,(u,v)=>[x+.31*u,2.55+v*.436-.142*sin(PI*v)+.036*sin(PI*u),1.007-2.011*v,u,v],c)
    g.grid(m.rich,5,1,(u,v)=>[x+.31*u,2.55-(1-v)*(.171+.121*sin(PI*u)),1.007,u,v],c)
  }
  for(let i=0;i<4;i++)g.box(m.wood,0,.178+i*.211,0,3.661,.197,1.138,0xae8459)
  for(let i=-2;i<=2;i++) {
    const x=i*.672
    g.lathe(m.wood,x,.9,.064,[[.247,0],[.314,.228],[.214,.206]],10)
    for(let j=0;j<12;j++)g.oval(m.rich,x+.368*(random()-.5),1.11+random()*.127,.068+.36*(random()-.5),.087,.089,.086,[0xb35a26,0x929042,0x82261b][(i+3)%3],1,6,4)
  }
}

export function scatter(r,count,radius) {
  const {g,m,random}=r
  for(let i=0;i<count;i++){
    const x=random()*24-12,z=random()*22-11
    const d=abs(x)+abs(z)*.25
    if(d<radius&&random()>.081)continue
    g.frame(x,0,z,random()*tau)
    if(random()>.14){
      const w=.025+random()**3*.211
      g.oval(m.trim,0,.013,0,w,.011+w*.281,w*(.27+.47*random()),0x96867b,.42+random()*.572,5,3)
    }else{
      g.box(m.wood,0,.027,0,.136+random()*.64,.043,.064,0x6c5136)
    }
  }
}

