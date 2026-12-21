import * as T from 'three'
import {seedRandom,spine,tau} from './court-batch.js'
const {sin,cos,abs,min,max,floor,sqrt,PI}=Math

// Eight botanical cutouts packed into a single mipmapped texture. Drawing
// individual lances, veins and petals keeps crowns lacy at the sky line.
function herbarium() {
  const N=252,W=N*4,H=N*2,px=new Uint8Array(W*H*4),rand=seedRandom(57011)
  let cell=0
  function leaf(x,y,a,w,h,k,colour=0xffffff,blade=true) {
    const C=cos(a),S=sin(a)
    const dx=abs(w*C)+abs(h*S),dy=abs(w*S)+abs(h*C)
    const left=max(4,floor(x-dx)),right=min(N-4,x+dx)
    const base=max(4,floor(y-dy)),top=min(N-4,y+dy)
    for(let v=base;v<=top;v++)for(let u=left;u<=right;u++){
      const s=((u-x)*C-(v-y)*S)/w, t=((v-y)*C+(u-x)*S)/h
      const edge=blade?abs(s)+t*t:s*s+t*t
      if(edge>1)continue
      const light=k*(.82+.111*t+.054*rand()+.141*(s>0)+.193*(abs(s)<.059))
      const p=4*((v+N*(cell>>2))*W+u+N*(cell&3))
      px[p]=min(255,(colour>>16)*light)
      px[p+1]=min(255,(colour>>8&255)*light)
      px[p+2]=min(255,(colour&255)*light)
      px[p+3]=255
    }
  }
  for(cell=0;cell<3;cell++) {
    const cypress=cell===1
    leaf(126,109,0,2.66,118,.51)
    for(const side of [-1,1])for(let j=0;j<9;j++) {
      const y=25+j*22+rand()*11
      const a=side*(.58+.573*rand())
      const len=(.68+rand()*.32)*(84-j*3.8)
      leaf(126+sin(a)*len*.5,y+cos(a)*len*.5,a,1.881,len*.57,.65)
      const n=cypress?28:7
      for(let i=0;i<n;i++) {
        const x=126+sin(a)*len*i/n
        const h=y+cos(a)*len*i/n
        const b=a+(.33+rand()*.64)*(i%2?-1:1)
        const r=(cypress?6:12.7)*(1+rand()*.83)
        const bright=.51+.47*(i/n)+rand()*.31
        leaf(x+sin(b)*r*.8,h+cos(b)*r*.8,b,cypress?2.9:cell===2?4.4:8.3,r,bright)
      }
    }
    for(let i=0;i<8;i++)leaf(126+rand()*17-8,208+i*2,rand()-.5,4,20,1)
  }
  cell=3
  for(let j=0;j<8;j++){
    const a=(rand()-.5)*.72,h=88+rand()*93,x=67+118*rand()
    leaf(x+h*sin(a)*.5,5+h*cos(a)*.5,a,1.61,h*.59,.8,0x8ba849)
    for(let i=0;i<9;i++){
      const b=a+(i%2?.67:-.67),d=h*.093*i
      leaf(x+sin(a)*d+sin(b)*18,7+cos(a)*d+cos(b)*18,b,4.6,22,.69+rand()*.46,0x89a559)
    }
    for(let i=0;i<19;i++){
      const d=h+3*i
      leaf(x+sin(a)*d+(i%2?6:-6),7+cos(a)*d,a+(i%2?.56:-.56),4.86-i*.138,7,.72+rand()*.43, i<10?0x7652d1:0xaba4ff,false)
    }
  }
  cell=4
  for(let j=0;j<7;j++){
    const count=13-j,r=81-j*12
    for(let i=0;i<count;i++){
      const a=tau*((i+rand()*.32)/count+j*.265)
      leaf(126+r*sin(a),126+r*cos(a),a+rand()*.47,35-3.7*j,37-j*4.1,
        1.27-.077*j-rand()*.197,0xffffff,false)
    }
  }
  for(let i=0;i<18;i++)leaf(126+rand()*17-8,126+rand()*17-8,rand(),2,4,1.13,0xffc647)
  cell=5
  for(let j=0;j<109;j++) {
    const a=(rand()-.5)*1.5,x=55+rand()*138,h=25+rand()*96
    leaf(x+sin(a)*h,cos(a)*h,a,2+rand()*4,h,.39+rand()*.83)
  }
  cell=6
  for(let j=0;j<6;j++){
    const a=(j-2.5)*.125,x=64+j*23,h=145+rand()*76
    for(let i=0;i<44;i++){
      const s=rand(),w=4+17*(1-s)
      leaf(x+sin(a)*h*s+w*(rand()*2-1),cos(a)*h*s,rand()-.5,w*.67,w*.82,.51+rand()*.721,0xffffff,false)
    }
  }
  cell=7
  for(let j=0;j<6;j++) {
    const a=(j-2.5)*.089,x=48+j*29,h=101+rand()*117
    leaf(x+sin(a)*h/2,cos(a)*h/2,a,1.66,h*.65,.68)
    for(let i=0;i<22;i++){
      const b=(i%2?.64:-.64)+a
      leaf(x+sin(a)*h*i/22+sin(b)*9,cos(a)*h*i/22+cos(b)*12,b,12.69,17,.5+rand()*.72,0xffffff,false)
    }
  }
  const tex=new T.DataTexture(px,W,H)
  tex.colorSpace=T.SRGBColorSpace
  tex.generateMipmaps=true
  tex.magFilter=T.LinearFilter
  tex.minFilter=T.LinearMipmapLinearFilter
  tex.needsUpdate=true
  return tex
}

