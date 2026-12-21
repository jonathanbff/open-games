import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'

// A periodic spectrum of short waves. R/G hold the gradient and B is a
// folded-light caustic, sampled in two independently drifting directions.
function spectrum(){
  const n=256,pixels=new Uint8Array(n*n*4)
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const u=2*Math.PI*i/n,v=2*Math.PI*j/n,p=4*(j*n+i)
    let dx=0,dy=0,h=0
    for(let k=0;k<13;k++){
      const a=(k*11)%17-8,b=(k*7)%15-7
      const wave=Math.cos(u*a+v*b+1.31*k+.36*Math.sin(2*u-4*v))
      dx+=wave*a*.028
      dy+=wave*b*.027
      if(k<7)h+=wave*.59
    }
    pixels[p]=T.MathUtils.clamp(128+dx*93,0,255)
    pixels[p+1]=T.MathUtils.clamp(128+dy*93,0,255)
    pixels[p+2]=255*Math.exp(-h*h*13)
    pixels[p+3]=255
  }
  const tex=new T.DataTexture(pixels,n,n)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.magFilter=T.LinearFilter
  tex.minFilter=T.LinearMipmapLinearFilter
  tex.generateMipmaps=true
  tex.needsUpdate=true
  return tex
}

const waterShader={
  name:'The black pool',
  uniforms:{...Reflector.ReflectorShader.uniforms,swells:{value:null},clock:{value:0}},
  vertexShader:`
    varying vec4 projected;
    varying vec3 surface;
    uniform mat4 textureMatrix;
    void main(){
      projected=textureMatrix*vec4(position,1.);
      surface=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:`
    uniform float clock;
    uniform sampler2D swells, tDiffuse;
    varying vec4 projected;
    varying vec3 surface;
    void main(){
      vec2 p=surface.xz;
      float t=clock;
      vec3 v=cameraPosition-surface;
      float distanceToEye=length(v);
      v/=distanceToEye;
      vec3 a=texture2D(swells,p*vec2(.11,.33)+vec2(t*.021,t*.018)).rgb;
      vec3 b=texture2D(swells,p.yx*vec2(.24,.44)+vec2(-t*.027,t*.016)).rgb;
      vec2 slopes=(a.xy-.5)+.61*(b.yx-.5);
      // Concentric capillary waves beneath the dripping pendentives.
      vec2 pool=mod(p+vec2(1.17,1.19),vec2(5.37,7.5))-vec2(2.685,3.75);
      float r=length(pool);
      float phase=mod(t*.92+floor(p.x*.2)+floor(p.y*.133)*.37,2.24);
      float crest=r-phase;
      slopes+=pool/max(r,.01)*.57*sin(crest*34.)*exp(-13.*crest*crest)*(1.-smoothstep(1.,2.18,r));
      vec3 normal=normalize(vec3(slopes.x*.099,1.,slopes.y*.142));
      float fresnel=pow(1.-clamp(dot(normal,v),0.,1.),3.);
      vec2 uv=projected.xy/projected.w;
      uv+=slopes*vec2(.014,.063)*(.61+.39*fresnel);
      vec3 radiance=texture2D(tDiffuse,clamp(uv,.002,.998)).rgb;
      float jewel=pow(max(0.,dot(reflect(-v,normal),normalize(vec3(-1.,1.,-.25)))),56.);
      float stain=sin(p.x*2.+p.y*.6+a.x)*.13+.87;
      vec3 floorLight=vec3(.003,.045,.046)*stain*(.61+.78*a.b*b.b);
      float pier=length(mod(p+vec2(0.,1.75),7.5)-3.75);
      float rim=.39+.61*smoothstep(.81,1.68,pier);
      vec3 color=mix(floorLight,radiance*vec3(.81,.95,.985),.41+.48*fresnel);
      color+=vec3(.08,.46,.52)*jewel;
      color*=rim*(.58+.42*smoothstep(1.96,2.81,abs(p.x)));
      gl_FragColor=vec4(color,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
}

const wash=`
  varying vec3 cisternPoint;
  uniform sampler2D cryptWaves;
  uniform vec2 walker;
  uniform float cryptTime;
`


