import {tau,spine,seedRandom} from './court-batch.js'
const {cos,sin,PI,abs}=Math

export function paving(g,m) {
  const {quad,box,grid}=g,rand=seedRandom(108)
  box(m.paving,0,-.16,-16,24,.22,46,0x86714e,.51)
  const pt=(s,x,y,k)=>[spine(s)+x,y,-s,x*.63+s*.177,s*.47-x*.216,k]
  function slab(mat,s0,s1,x0,x1,tint,k=1,h=0) {
    const pad=.009
    const edges=[[s0,x0],[s0,x1],[s1,x1],[s1,x0],[s0,x0]]
    grid(mat,4,2,(u,v,i,j)=>{
      const [s,x]=edges[i],e=j===2?pad:0
      return pt(s+(s===s0?e:-e),x+(x===x0?e:-e),h+[-.052,-.008,0][j],[.58,.83,1][j])
    },tint,k)
    quad(mat,pt(s0+pad,x0+pad,h),pt(s0+pad,x1-pad,h),pt(s1-pad,x1-pad,h),pt(s1-pad,x0+pad,h),tint,k)
  }
  const tones=[0xffeed2,0xe4d4bb,0xfff6dd,0xd4c4a9,0xe8dcc9,0xffe8be]
  // Courses of cut travertine pavers. The narrow stone arrises catch the sun
  // independently of the normal map and give each joint its own depth.
  for(let j=-9;j<55;j++) {
    const a=j*.64,b=a+.64
    const joints=j%2?[ -1.58,-.89,-.03,.79,1.58 ]:[-1.58,-1.21,-.405,.424,1.2,1.58]
    for(let i=1;i<joints.length;i++)
      slab(m.paving,a+.002,b-.002,joints[i-1]+.002,joints[i]-.002,
        tones[Math.floor(rand()*tones.length)],.82+.29*rand(),-.003*rand())
    for(const d of [-1,1]) {
      const p=x=>x*d
      for(const [x,w,mat,color,h] of [
        [1.58,.059,m.paving,0xa47045,0],[1.64,.16,m.border,0x3b5c54,0],
        [1.8,.071,m.paving,0xd09e62,0],[1.872,.172,m.trim,0xf9eee2,.091]
      ])slab(mat,a+.002,b-.002,d<0?p(x+w):p(x),d<0?p(x):p(x+w),color,.94,h)
      for(let q=0;q<2;q++){
        const s=a+.16+.32*q
        quad(m.paving,pt(s-.132,p(1.72),.003),pt(s,p(1.657),.003),pt(s+.132,p(1.72),.003),pt(s,p(1.783),.003),0xffda80,1.1)
      }
      // A low bed with dark soil behind the raised border.
      const far=d*7.3
      quad(m.earth,pt(a,p(2),.027),[far,.027,-a,3,a*.52],[far,.027,-b,3,b*.52],pt(b,p(2),.027),0x62583a,.76)
    }
  }
  for(const s of [2.9,13.15,24.7,31.1]) {
    for(const [r0,r1,h,color] of [[.001,.771,.004,0x465e55],[.719,.74,.005,0xffde99],[.653,.668,.005,0xffde99],[.001,.184,.008,0xfce4b1]]){
      grid(m.paving,48,1,(u,v)=>pt(s+sin(tau*u)*(v?r1:r0),cos(tau*u)*(v?r1:r0),h),color)
    }
    for(let i=0;i<16;i++){
      const a=i*tau/16,r=i%2?.44:.629
      const corner=(q,L)=>pt(s+sin(q)*L,cos(q)*L,.006)
      quad(m.paving,corner(a-.19,.23),corner(a,r),corner(a+.19,.23),corner(a,.117),i%2?0xcb9152:0xffeba4,1.2)
    }
  }
}

export function cloister(g,m) {
  const {frame,quad,box,lathe,grid,oval,tube}=g,rand=seedRandom(1087)
  const cream=0xfff0d7,shadow=0xc2a78b,plaster=0xf0c98a
  function pier(x) {
    box(m.stone,x,.219,0,.751,.5,.739,cream)
    box(m.trim,x,.468,0,.79,.101,.77)
    lathe(m.trim,x,0,0,[
      [.324,.51],[.344,.573],[.31,.633],[.27,.649],[.259,.72],
      [.216,.748],[.194,2.625],[.216,2.639],[.235,2.675],[.219,2.727],[.259,2.833],[.321,2.903]
    ],14,cream)
    for(let j=0;j<8;j++){
      const a=j*tau/8
      // Acanthus leaves splaying around a slender bell capital.
      grid(m.paving,4,3,(u,v)=>{
        const q=(u-.5)*.71+a,r=.212+.118*v*v+.029*sin(PI*u)
        return [x+sin(q)*r,2.674+.228*v-.059*abs(u-.5),r*cos(q),u,v,.55+.46*v]
      },cream)
    }
    for(const d of [-1,1])
      oval(m.trim,x+d*.275,2.867,.26,.078,.077,.075,cream,1,7,4)
    box(m.trim,x,2.935,0,.73,.101,.711)
    box(m.trim,x,3.017,0,.786,.076,.775,cream)
  }
  function bay(x) {
    const arc=(n,r,z,k=1)=>[x+cos(n)*r,3.05+sin(n)*r,z,n*r*.48,r*.48,k]
    for(let i=0;i<18;i++){
      const a=i*PI/18,b=(i+1)*PI/18
      const p=arc(a,1.686,.209),q=arc(b,1.686,.209)
      const roof=p=>[p[0],5.316,p[2],p[0]*.38,2.136,.69]
      // Stucco spandrels around limestone voussoirs.
      quad(m.plaster,p,q,roof(q),roof(p),plaster,.84)
      quad(m.trim,arc(a,1.653,-.278),arc(b,1.653,-.278),arc(b,1.653,.327),arc(a,1.653,.327),shadow,.82)
      const outer=i===8||i===9?2.013:1.923
      const depth=.268+.026*rand()
      const profile=[[1.651,.328],[1.711,.328],[1.729,.277],[1.761,depth],[outer,depth],[outer,.207]]
      grid(m.trim,1,profile.length-1,(u,v,j,l)=>{
        const [r,z]=profile[l]
        return arc(u?b-.0018:a+.0018,r,z,l===1?.94:1)
      },cream,.89+.181*rand())
    }
    for(const [r,z,w] of [[1.741,.31,.028],[1.935,.263,.034]]) {
      const pts=Array.from({length:23},(_,i)=>[...arc(PI*i/22,r,z).slice(0,3),w])
      tube(m.trim,pts,5,cream)
    }
    // Recessed walnut doors and fanlights under the shaded walk.
    box(m.wood,x,1.164,-3.19,1.73,2.45,.119,0x735239,.6)
    for(let j=0;j<6;j++)
      box(m.wood,x-.72+j*.288,1.18,-3.107,.238,2.11,.067,0x906342,.72)
    for(const d of [-1,1]) {
      box(m.trim,x+d*.931,1.191,-3.153,.19,2.511,.32,cream,.73)
      oval(m.gold,x+d*.147,1.12,-3.02,.041,.041,.036,cream,1,6,4)
    }
    grid(m.wood,14,1,(u,v)=>[x+.929*v*cos(u*PI),2.377+.929*v*sin(u*PI),-3.116],0x453529)
    const pts=Array.from({length:16},(_,i)=>[x+.935*cos(i*PI/15),2.36+.935*sin(i*PI/15),-3.084,.11])
    tube(m.trim,pts,6,cream)
  }
  function side(x,z,yaw,count) {
    frame(x,0,z,yaw)
    const w=count*4
    box(m.stone,0,2.46,-3.34,w,5.12,.218,0xe5af76,.7)
    box(m.wood,0,5.159,-1.53,w,.231,3.47,0x72452c,.7)
    box(m.plaster,0,5.275,-.074,w,.254,.65,plaster)
    box(m.trim,0,5.166,.228,w,.091,.18,cream)
    box(m.trim,0,5.386,.173,w,.173,.424,cream)
    box(m.wood,0,5.518,.205,w,.127,.863)
    for(let i=0;i<=count;i++) {
      const x=-w*.5+i*4
      if(i<count) {
        pier(x)
        bay(x+2)
      }
      if(i&&i<count) {
        oval(m.trim,x,4.428,.227,.306,.306,.084,cream,1,14,7)
        oval(m.green,x,4.428,.285,.247,.247,.05,0x4d7773,1,14,7)
        for(let j=0;j<7;j++){
          const a=j*tau/7
          oval(m.trim,x+.109*sin(a),4.428+.109*cos(a),.326,.041,.093,.028,cream,1,6,3,-a)
        }
      }
    }
    for(let j=0;j<w*2;j++)box(m.wood,-w*.5+j*.5,5.124,-1.36,.124,.248,3.679,0x785332)
    quad(m.clay,[-w/2,5.54,.752],[w/2,5.54,.752],[w/2,6.53,-3.679],[-w/2,6.53,-3.679])
    for(let i=0;i<w*4;i++){
      const x=-w/2+i*.25
      grid(m.clay,5,1,(u,v)=>[x+.113*cos(u*PI),5.558+.11*sin(u*PI)+.976*v,.795-4.47*v,u,v*4,.77+.32*sin(PI*u)],
        0xffdcbb,.844+rand()*.32)
    }
  }
  side(-8,-16,PI/2,11)
  side(8,-16,-PI/2,11)
  side(0,-38,0,4)
  side(0,6,PI,4)
  frame()
}

// A ribbed campanile and a Tuscan dome rise above the far loggia. The
// windows sit proud of the drum just enough to throw a shadow on the plaster.
export function skyline(g,m){
  const {frame,box,lathe,quad,grid,oval,tube}=g
  const ivory=0xfff1d7, stucco=0xf6c582
  const z=-45.8
  function archWindow(x,y,z,r,h) {
    box(m.green,x,y+h*.5,z,2*r,h,.082,0x202521)
    grid(m.green,10,1,(u,v)=>[x+r*v*cos(PI*u),y+h+r*v*sin(PI*u),z+.043],0x222729)
    for(const s of [-1,1])box(m.trim,x+s*(r+.061),y+h*.5,z+.046,.115,h,.189,ivory)
    const pts=Array.from({length:13},(_,j)=>[x+(r+.059)*cos(j*PI/12),y+h+(r+.059)*sin(j*PI/12),z+.043,.08])
    tube(m.trim,pts,6,ivory)
    box(m.trim,x,y-.072,z+.068,2*r+.395,.187,.233,ivory)
  }
  lathe(m.plaster,0,0,z,[[6.54,.1],[6.54,6.899],[5.75,7.11],[5.75,10.714]],16,stucco)
  lathe(m.trim,0,0,z,[[5.98,7.108],[5.98,7.343],[5.79,7.433],[5.79,10.159],[5.931,10.328],[6.107,10.454],[6.107,10.694]],16,ivory)
  const dome=(a,f)=>[5.94*cos(f*1.43)*sin(a),10.68+6.05*sin(f*1.44),z+5.94*cos(f*1.43)*cos(a)]
  grid(m.clay,104,24,(u,v)=>[
    ...dome(u*tau,v),u*16,v*4.5,.72+.241*sin(PI*v)+.064*cos(u*104*PI)
  ],0xffc5a1,1.18)
  for(let i=0;i<16;i++){
    const a=i*tau/16
    tube(m.trim,Array.from({length:22},(_,j)=>[...dome(a,j/21),.131-j*.002]),7,ivory)
    frame(0,0,z,a)
    box(m.trim,0,8.896,5.74,.401,3.088,.413,ivory)
    frame(0,0,z,a+PI/16)
    archWindow(0,7.893,5.728,.516,1.292)
  }
  frame()
  lathe(m.trim,0,0,z,[[1.23,16.502],[1.421,16.705],[1.421,16.982],[1.11,17.039],[1.11,18.876],[1.348,18.99],[1.354,19.241]],12,ivory)
  for(let j=0;j<10;j++){
    frame(0,0,z,(j+.5)*tau/10)
    archWindow(0,17.168,1.126,.166,1.247)
  }
  frame()
  lathe(m.green,0,0,z,[[1.377,19.236],[1.048,19.64],[.42,20.066],[.24,20.773],[.021,20.836]],16,0x49847b)
  function finial(x,y,z){
    oval(m.gold,x,y+.116,z,.215,.255,.215)
    box(m.gold,x,y+.819,z,.123,1.31,.119)
    box(m.gold,x,y+1.001,z,.769,.118,.12)
  }
  finial(0,20.714,z)
  for(const [x,z,h,w] of [[-9.57,-40.79,15.88,3.92],[10.5,-42.32,12.28,3.66],[6.386,10.28,13.88,4.09]]) {
    box(m.stone,x,h*.5,z,w,h,w,0xffd19f,1.23)
    for(let i=0;i<4;i++){
      frame(x,0,z,i*PI/2)
      for(const d of [-1,1]){
        box(m.trim,d*(w/2-.089),h*.51,w/2,.261,h*.98,.171,ivory)
        archWindow(.741*d,h-3.41,w/2+.061,.45,2.13)
        archWindow(.687*d,h-6.893,w/2+.061,.31,1.782)
      }
    }
    frame()
    for(const y of [h-7.372,h-3.963,h-.479,h-.148])
      box(m.trim,x,y,z,w+.58,.23,w+.58,ivory)
    lathe(m.green,x,h,z,[[w*.836,0],[w*.715,.489],[.362,3.21],[.076,3.754]],8,0x4b7567)
    finial(x,h+3.705,z)
  }
}
