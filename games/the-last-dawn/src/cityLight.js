import * as T from 'three'

// Aerial perspective in world space. Azimuth and elevation are illustrative,
// with identical light at every date in a comparison.
export const skies=[
  ['Morning',-1.02,.48,-.41,0xffdeb3,4.62,0xbdcee5,1.38,0x95a5b4,.99],
  ['Noon',.37,1.72,.65,0xfff3df,3.52,0xcde5ff,1.52,0xb2c6d5,.96],
  ['Sunset',.86,.26,-.66,0xffb675,5.81,0xaabfe4,1.17,0xd6a78e,1.06]
]

export function aerialPass(renderer,scene,camera){
  const hdr=renderer.extensions.has('EXT_color_buffer_float')
  const target=new T.WebGLRenderTarget(2,2,{
    samples:Math.min(4,renderer.capabilities.maxSamples),
    type:hdr?T.HalfFloatType:T.UnsignedByteType,
    depthTexture:new T.DepthTexture(2,2,T.UnsignedIntType)
  })
  const dims=new T.Vector2(),sun=new T.Vector3(),eye=new T.Vector3()
  const program=new T.ShaderMaterial({
    depthWrite:false,depthTest:false,
    uniforms:{sceneMap:{value:target.texture},zMap:{value:target.depthTexture},
      texels:{value:dims},clip:{value:new T.Vector2()},sun:{value:sun},dir:{value:eye},
      cam:{value:camera.matrixWorld},tint:{value:new T.Color()},warm:{value:0}},
    vertexShader:`varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
    varying vec2 v;
    uniform sampler2D sceneMap,zMap;
    uniform vec2 texels,clip;
    uniform float warm;
    uniform mat4 cam;
    uniform vec3 dir,sun,tint;
    float z(vec2 uv){return clip.x*clip.y/mix(clip.y,clip.x,texture2D(zMap,uv).r);}
    float rand(vec2 x){return fract(52.982*.5*fract(dot(x,vec2(.06711056,.00583715))));}
    void main(){
      float depth=z(v);
      vec2 resolution=1./texels;
      vec3 ray=normalize(mat3(cam)*vec3((v-.5)*.72794*vec2(resolution.x/resolution.y,1.),-1.));
      float n=rand(gl_FragCoord.xy);
      float dist=depth*.72794*texels.y;
      // Pair samples across each point so an inclined, unbroken surface
      // cancels its own occlusion. Fine-scale contact and broad undercuts.
      float obscured=0.;
      vec2 turn=vec2(cos(n*3.14),sin(n*3.14));
      vec3 c=texture2D(sceneMap,v).rgb,glow=vec3(0.);
      for(int i=0;i<7;i++){
        float r=(1.6+float(i)*1.95)*clamp(resolution.y/750.,.78,1.55);
        vec2 hop=turn*texels*r;
        vec2 delta=depth-vec2(z(v-hop),z(v+hop));
        vec2 slope=delta/(dist*r+.0001);
        vec2 test=slope*inversesqrt(1.+slope*slope);
        float ao=dot(test*(1.-smoothstep(vec2(4.),vec2(17.),abs(slope))),vec2(.5));
        obscured+=max(0.,ao-.028);
        glow+=max(vec3(0.),texture2D(sceneMap,v+hop*1.72).rgb-vec3(.78));
        turn=mat2(-.7374,.6755,-.6755,-.7374)*turn;
      }
      c*=1.-min(.60,obscured*.24)*(1.-smoothstep(clip.x*54.,clip.x*102.,depth));
      c+=glow*.038;
      float a=dot(ray,sun);
      float haze=smoothstep(0.,1.,depth/(clip.x*120.));
      float blue=clamp(ray.y*3.+.35,0.,1.);
      vec3 sky=mix(tint,vec3(.18,.32,.48),blue);
      if(depth>clip.y*.996)c=sky;
      float scatter=.18*pow(max(a,0.),5.)+.36*pow(max(a,0.),39.);
      c+=scatter*vec3(1.32,1.,.68)*(.1+haze);
      c*=1.-.35*dot(v-.5,v-.5);
      c=mix(vec3(dot(c,vec3(.22,.66,.12))),c,1.04);
      gl_FragColor=vec4(max(c,vec3(.0)),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.rgb=clamp((gl_FragColor.rgb-.45)*1.072+.45+.011*(n-.5),0.,1.);
    }`
  })
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),program)
  quad.frustumCulled=false
  const screen=new T.OrthographicCamera(-1,1,1,-1,0,1)
  function draw(direction){
    renderer.getDrawingBufferSize(dims)
    target.setSize(dims.x,dims.y)
    dims.set(1/dims.x,1/dims.y)
    sun.copy(direction).normalize()
    program.uniforms.clip.value.set(camera.near,camera.far)
    program.uniforms.tint.value.copy(scene.fog.color)
    renderer.setRenderTarget(target)
    renderer.render(scene,camera)
    renderer.setRenderTarget(null)
    renderer.render(quad,screen)
  }
  return {draw,dispose(){quad.geometry.dispose();program.dispose();target.dispose()}}
}
