import * as T from 'three'

const TAU=Math.PI*2,{sin,cos,floor}=Math
const mix=(a,b,x)=>a+(b-a)*x
const smooth=x=>x*x*(3-2*x)
const clamp=x=>Math.max(0,Math.min(1,x))

// Periodic noise used by the geology, cloud deck, fire and wind-packed snow.
export function weather(random) {
  const bytes=new Uint8Array(256*256)
  for(let i=0;i<bytes.length;i++)bytes[i]=random()*256
  const map=new T.DataTexture(bytes,256,256,T.RedFormat)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.needsUpdate=true
  function noise(x,y) {
    const i=floor(x),j=floor(y),u=smooth(x-i),v=smooth(y-j)
    const a=i&255,b=(i+1)&255,c=(j&255)<<8,d=((j+1)&255)<<8
    return mix(mix(bytes[c+a],bytes[c+b],u),mix(bytes[d+a],bytes[d+b],u),v)/255
  }
  return {map,noise}
}

const common=/*glsl*/`
  uniform sampler2D weatherMap;
  uniform vec3 daystar;
  float noise2d(vec2 p) {return texture2D(weatherMap,p/256.).r;}
  float fbm(vec2 p) {
    mat2 oct=mat2(1.76,1.14,-1.14,1.76);
    float a=.51 * noise2d(p); p=oct*p;
    a+=.25 * noise2d(p); p=oct*p;
    a+=.14 * noise2d(p); p=oct*p;
    a+=.07 * noise2d(p); p=oct*p;
    return a+.03 * noise2d(p);
  }
`
const output=/*glsl*/`
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`




