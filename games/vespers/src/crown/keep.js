import * as T from 'three'
import { courtBatch,seedRandom,tau } from '../lands/court-batch.js'
import { galleryGlass } from '../glass.js'
import { weather } from '../lands/watch-landscape.js'
import { ground,passage } from './keep-masonry.js'
import { emberCourt } from './keep-ember.js'
import { cloisterCourt,royalCourt } from './keep-cathedral.js'

const {abs,sin,cos,max,min,PI}=Math
const clamp=x=>max(0,min(1,x))

function brocade(){
  const w=256,h=512,pixels=new Uint8Array(w*h*4)
  for(let i=0;i<w;i++)for(let j=0;j<h;j++){
    const x=abs(i/w-.5),y=j/h,t=j/w-1.14
    const edge=min(.5-x,min(y,1-y)*2)
    const ray=Math.atan2(t,x),r=Math.hypot(t,x)
    const crown=x<.294&&t>-.15&&t<.055+.188*abs(cos(10.7*x))**6
    const spire=(x<.028&&t>.12&&t<.309)||(abs(t-.261)<.024&&x<.069)
    const ring=abs(r-.365)<.013||(abs(r-.398)<.012&&cos(ray*50)>.09)
    const decoration=edge<.019||abs(edge-.065)<.011||
      (abs(edge-.041)<.02&&cos(j*.25+i*.23)>.4)
    const color=crown||spire||ring||decoration?.98:.01
    const v=.84+.063*sin(j*2.63)+.069*cos(i*2.61)+.057*sin(tau*x*4)
    const k=4*(j*w+i)
    pixels[k]=(151+101*color)*v
    pixels[k+1]=(19+174*color)*v
    pixels[k+2]=(29+72*color)*v
    pixels[k+3]=255
  }
  const map=new T.DataTexture(pixels,w,h)
  map.colorSpace=T.SRGBColorSpace
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true
  return new T.MeshStandardMaterial({map,roughness:.97,emissive:0x200203})
}




