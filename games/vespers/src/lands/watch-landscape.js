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

function heavens(scene,uniforms) {
  const mesh=new T.Mesh(new T.SphereGeometry(395,40,24),new T.ShaderMaterial({
    uniforms,side:T.BackSide,depthWrite:false,
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      ${common}
      varying vec3 ray;
      uniform float hour;
      void main(){
        vec3 r=normalize(ray);
        float h=max(r.y,0.), ds=distance(daystar,r);
        vec3 horizon=vec3(1.66,.91,.68);
        vec3 haze=mix(horizon,vec3(.61,.56,.76),smoothstep(.01,.33,h));
        vec3 sky=mix(haze,vec3(.065,.19,.44),smoothstep(.12,.69,h));
        sky=mix(vec3(.44,.44,.63),sky,smoothstep(-.16,.075,r.y));
        // Two banks of stratocumulus, their lower edges catching the sunset.
        vec2 p=r.xz/max(.09,h+.14)*vec2(3.7,6.2)+vec2(29.+hour*.009,7.);
        float cloud=fbm(p+2.34*noise2d(p*.41));
        float edge=fbm(p+vec2(.08,.42)+2.34*noise2d(p*.41));
        float density=smoothstep(.43,.69,cloud)*smoothstep(.025,.19,h);
        float glow=clamp((cloud-edge)*2.6+.81-.86*cloud,0.,1.);
        vec3 clouds=mix(vec3(.29,.25,.385),vec3(1.66,.78,.52),glow);
        clouds+=vec3(1.72,.82,.35)*exp(-3.2*ds)*(.82+glow);
        sky=mix(sky,clouds,density);
        float wisps=fbm(r.xz/max(.1,h+.03)*vec2(6.,23.)-hour*.008);
        sky+=vec3(.54,.39,.29)*smoothstep(.49,.80,wisps)*smoothstep(.07,.23,h);
        sky+=vec3(2.2,.83,.25)*exp(-ds*6.3)+vec3(5.,1.95,.49)*exp(-ds*28.);
        sky+=vec3(18.,10.,4.6)*(1.-smoothstep(.014,.018,ds));
        gl_FragColor=vec4(sky,1.);
        ${output}
      }`
  }))
  mesh.name='Last light above the pass'
  mesh.renderOrder=-50
  mesh.frustumCulled=false
  scene.add(mesh)
  return mesh
}



