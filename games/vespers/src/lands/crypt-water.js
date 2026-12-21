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

export function buildPool(scene,renderer){
  const map=spectrum(),clock={value:0},walker={value:new T.Vector2()}
  const plane=new Reflector(new T.PlaneGeometry(55,62),{textureWidth:480,textureHeight:270,multisample:0,shader:waterShader})
  const rt=plane.getRenderTarget()
  if(renderer?.extensions&&!renderer.extensions.has('EXT_color_buffer_float')&&!renderer.extensions.has('EXT_color_buffer_half_float'))rt.texture.type=T.UnsignedByteType
  plane.name='Crypt · Floodwater'
  plane.material.uniforms.swells.value=map
  plane.material.uniforms.clock=clock
  plane.position.set(0,-.236,-20.5)
  plane.rotation.x=-Math.PI/2
  scene.add(plane)
  const resolution=new T.Vector2()
  return {
    // The masonry shares its light patterns with the water below. Darkening
    // the base simulates saturated limestone along the tide mark.
    wet(mat){
      mat.onBeforeCompile=shader=>{
        Object.assign(shader.uniforms,{cryptTime:clock,cryptWaves:{value:map},walker})
        shader.vertexShader='varying vec3 cisternPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          vec4 localStone=vec4(position,1.);
          #ifdef USE_INSTANCING
            localStone=instanceMatrix*localStone;
          #endif
          cisternPoint=(modelMatrix*localStone).xyz;
        `)
        shader.fragmentShader=wash+shader.fragmentShader.replace('#include <opaque_fragment>',`
          vec2 faceUV=cisternPoint.xz+.76*cisternPoint.y;
          vec3 waveA=texture2D(cryptWaves,faceUV*.226+cryptTime*vec2(.021,.018)).rgb;
          vec3 waveB=texture2D(cryptWaves,faceUV.yx*.307+cryptTime*vec2(-.031,.016)).rgb;
          float damp=1.-smoothstep(.012,1.82,cisternPoint.y+.23*waveA.r);
          float overWater=smoothstep(1.68,2.47,abs(cisternPoint.x));
          float pool=damp*overWater;
          outgoingLight*=1.-pool*.48;
          outgoingLight+=vec3(.012,.132,.145)*pool*(.33+waveA.b*waveB.b*1.9);
          vec2 sole=walker-cisternPoint.xz;
          outgoingLight*=1.-.72*exp(-dot(sole,sole)*8.)*(1.-smoothstep(.05,.3,cisternPoint.y));
          #include <opaque_fragment>
        `)
      }
      mat.customProgramCacheKey=()=> 'cistern-wash'
      return mat
    },
    update(time,player){
      clock.value=time
      walker.value.set(player.x,player.z)
      if(renderer?.getDrawingBufferSize){
        renderer.getDrawingBufferSize(resolution)
        const ratio=Math.min(.53,Math.sqrt(465000/Math.max(1,resolution.x*resolution.y)))
        rt.setSize(Math.max(144,Math.round(resolution.x*ratio)),Math.max(144,Math.round(resolution.y*ratio)))
      }
    }
  }
}

// Thin mist around each shaft. The main renderer integrates actual light
// through the grilles, this adds the denser damp air beneath each oculus.
export function mist(scene,shafts){
  const geometry=new T.CylinderGeometry(1.26,1.68,1,28,1,true)
  const uniforms={time:{value:0}}
  const mat=new T.ShaderMaterial({
    uniforms,blending:T.AdditiveBlending,transparent:true,depthWrite:false,
    vertexShader:`
      varying vec3 shell;
      varying vec3 at;
      void main(){
        vec3 p=position;
        shell=position;
        float t=.5-p.y;
        p.x+=t*8.18;
        p.z+=t*2.045;
        p.y=8.18-t*8.39;
        vec4 world=modelMatrix*instanceMatrix*vec4(p,1.);
        at=world.xyz;
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader:`
      uniform float time;
      varying vec3 shell;
      varying vec3 at;
      void main(){
        vec3 V=cameraPosition-at;
        float distanceToEye=length(V);
        vec3 normal=normalize(vec3(shell.x,shell.x+.25*shell.z,shell.z));
        float edge=pow(max(0.,dot(normal,V/distanceToEye)),2.4);
        float drape=.86+.14*sin(at.y*2.+time+sin(at.x*5.+at.z));
        float fog=1.-smoothstep(10.,38.,distanceToEye);
        gl_FragColor=vec4(.065,.40,.57,.14*edge*drape*fog*smoothstep(-.2,1.,at.y));
      }`
  })
  const rays=new T.InstancedMesh(geometry,mat,shafts.length)
  const m=new T.Matrix4()
  shafts.forEach(([x,z],i)=>rays.setMatrixAt(i,m.makeTranslation(x,0,z)))
  rays.name='Crypt · Shafts of mist'
  rays.frustumCulled=false
  rays.renderOrder=2
  scene.add(rays)
  return t=>{uniforms.time.value=t}
}
