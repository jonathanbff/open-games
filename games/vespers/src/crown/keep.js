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

function palette(source){
  const mat=(key,color,roughness,scale=.55)=>{
    const m=source[key].clone()
    m.name=key
    m.color.set(color)
    m.roughness=roughness
    m.normalScale.setScalar(scale)
    return m
  }
  const m={
    stone:mat('stone',0xd0c7bf,.94,1.17),trim:mat('trim',0xd3c8bb,.81,.94),
    dark:mat('dark',0x797580,.69),plaster:mat('trim',0xffead6,.98),
    cobble:mat('marble',0xd9d6d2,.67,.91),polished:mat('marble',0xc8bfbb,.39,.157),
    slate:mat('marble',0x606d8b,.81,.72),maroon:mat('marble',0xb2483a,.6,.24),
    oak:mat('wood',0xa6927d,.84),wood:mat('wood',0xe3c19e,.68),
    iron:mat('dark',0x605457,.428,.52),gold:mat('gold',0xe1a556,.39),banner:brocade(),
    leaf:new T.MeshLambertMaterial({color:0xffffff}),
    rich:new T.MeshStandardMaterial({color:0xffffff,roughness:.73}),
    light:new T.MeshBasicMaterial({color:new T.Color(3.91,1.161,.23)}),
    coal:new T.MeshBasicMaterial({color:new T.Color(3.28,1.14,.228)}),
    void:new T.MeshBasicMaterial({color:0x0d0d16}),
    jewel:new T.MeshBasicMaterial({color:new T.Color(2.7,2.1,2.23)}),
    glass:typeof document==='undefined'?new T.MeshBasicMaterial():galleryGlass()
  }
  m.iron.metalness=.6
  m.gold.metalness=.72
  m.gold.emissive.setHex(0x241004)
  m.glass.fog=true
  m.glass.color.multiplyScalar(.62)
  for(const k of ['light','coal','void','glass','jewel','polished','cobble'])m[k].userData.casts=false
  return m
}



