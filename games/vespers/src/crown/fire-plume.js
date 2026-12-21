import * as T from 'three'

// Periodic 3D turbulence. Two independent advection fields, a scalar fuel
// field and high-frequency detail share a trilinear texture lookup.
export function flowVolume(random) {
  const N=64, bytes=new Uint8Array(N*N*N*4)
  const data=new Float32Array(32*32*32)
  for(let i=0;i<data.length;i++)data[i]=2*random()-1
  const smooth=x=>x*x*(3-2*x)
  const mix=(a,b,t)=>a+(b-a)*t
  function field(scale,x,y,z,phase){
    const mask=scale-1
    x*=scale/N;y*=scale/N;z*=scale/N
    const i=x|0,j=y|0,k=z|0
    const a=i,b=(i+1)&mask,c=j<<5,d=((j+1)&mask)<<5
    const e=k<<10,f=((k+1)&mask)<<10
    const u=smooth(x-i),v=smooth(y-j),w=smooth(z-k)
    return mix(
      mix(mix(data[(e+c+a)^phase],data[(e+c+b)^phase],u),
          mix(data[(e+d+a)^phase],data[(e+d+b)^phase],u),v),
      mix(mix(data[(f+c+a)^phase],data[(f+c+b)^phase],u),
          mix(data[(f+d+a)^phase],data[(f+d+b)^phase],u),v),w)
  }
  const pack=v=>Math.min(255,Math.max(0,127.5+v*145))
  for(let z=0,i=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++) {
    bytes[i++]=pack(.77*field(4,x,y,z,17052)+.29*field(8,x,y,z,2751))
    bytes[i++]=pack(.78*field(4,x,y,z,6529)+.31*field(8,x,y,z,10914))
    bytes[i++]=pack(.58*field(8,x,y,z,103)+.31*field(16,x,y,z,26768)+.18*field(32,x,y,z,6271))
    bytes[i++]=pack(.72*field(16,x,y,z,13612)+.37*field(32,x,y,z,21234))
  }
  const map=new T.Data3DTexture(bytes,N,N,N)
  map.wrapS=map.wrapT=map.wrapR=T.RepeatWrapping
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  return map
}

const output=`
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`
const fireBase=`
  attribute vec4 hearth;
  attribute vec2 seed;
  attribute float fired;
  uniform float time;
  uniform float gale;
  uniform float pixels;
  const vec2 wind=vec2(.927,-.375);
  const float pi=3.14159265;
  float hash(float x){return fract(sin(x)*1547.7219);}
  float pulse(float s){return .945+.054*sin(time*8.77+s*2.)+.032*sin(time*14.2+s);}
  float life(float age){return smoothstep(0.,.34,age);}
  float grow(float age){
    return (.12+.88*life(age))*(1.+.31*exp(-4.1*abs(age-.37)));
  }
  float atten(vec3 at){return 1.-smoothstep(31.,89.,distance(cameraPosition,at));}
`

// A site is one instance. Each primitive stores its slice or particle index
// in position.z. The activation attribute is shared by all four passes.
function batch(count,rows=1) {
  const geo=new T.InstancedBufferGeometry(),v=[],idx=[]
  for(let i=0;i<count;i++)for(let j=0;j<=rows;j++){
    const a=v.length/3
    v.push(-1,j/rows,i,1,j/rows,i)
    if(j<rows)idx.push(a,a+1,a+2,a+2,a+1,a+3)
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
  geo.setIndex(idx)
  return geo
}

