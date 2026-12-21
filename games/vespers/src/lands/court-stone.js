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


