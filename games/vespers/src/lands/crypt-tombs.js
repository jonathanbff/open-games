import { Mason } from './crypt-masonry.js'

const {PI,cos,sin,abs}=Math,tau=PI*2
function slab(g,x,z,w,d,y,mat,light,rand){
  // Chipped octagonal flags, with a narrow bevel catching the skylight.
  const cuts=Array.from({length:4},()=>.009+rand()**3*.079)
  const outline=(s,h)=>{
    const a=x-w*.5+s,b=x+w*.5-s,c=z-d*.5+s,e=z+d*.5-s
    return [[a,h,c+cuts[0]],[a,h,e-cuts[1]],[a+cuts[1],h,e],[b-cuts[2],h,e],[b,h,e-cuts[2]],[b,h,c+cuts[3]],[b-cuts[3],h,c],[a+cuts[0],h,c]]
  }
  const top=outline(.013,y),rim=outline(0,y-.018)
  g.face(mat,top,light)
  for(let i=0;i<8;i++){
    const j=(i+1)%8
    g.face(mat,[top[j],top[i],rim[i],rim[j]],light*1.13)
  }
}

function cluster(g,flames,x,y,z,n,rand){
  for(let i=0;i<n;i++){
    const d=Math.sqrt(i)*.106
    candle(g,flames,x+sin(2.38*i)*d,y,z+cos(2.38*i)*d,.10+rand()*.224+(i?0:.13),.031+rand()*.019)
  }
}





