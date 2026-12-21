import * as T from 'three'

// Values before exposure. Scattering is radiance per illuminated metre.
// The directional shadow tint comes from the actual light.
const grade = {
  scattering: .039,
  occlusion: .94,
  bloom: .165,
  threshold: .82,
  vignette: .255,
  contrast: .2,
  grain: .012
}

const triangle = /* glsl */`
  varying vec2 screenUV;
  void main() {
    screenUV = position.xy * .5 + .5;
    gl_Position = vec4(position.xy, 0., 1.);
  }
`
const depth = /* glsl */`
  uniform highp sampler2D sceneDepth;
  uniform vec2 clipPlanes;
  float distanceZ(vec2 uv) {
    float d = texture2D(sceneDepth, uv).r;
    return (clipPlanes.x * clipPlanes.y) /
           (clipPlanes.y * (1. - d) + clipPlanes.x * d);
  }
  // Fixed to pixels. Paused frames are still, and small strata of adjacent
  // rays fill in gaps between the relatively sparse longitudinal samples.
  float interleaved(vec2 p) {
    return fract(52.9829189 * fract(dot(p,vec2(.06711056,.00583715))));
  }
`

const scatter = /* glsl */`
  varying vec2 screenUV;
  uniform highp sampler2D packedSun;
  uniform mat4 shadowFromView;
  uniform vec2 halfSlope;
  uniform vec2 centreOffset;
  uniform vec3 toSun;
  uniform float hasSun;
  #include <packing>
  ${depth}

  // Normals reconstructed from two derivatives in camera space, then eight
  // short probes along a low-discrepancy spiral for contact occlusion.
  float contact(vec3 ray, float z, float seed) {
    vec3 p = ray * z;
    vec3 normal = cross(dFdx(p),dFdy(p));
    normal *= inversesqrt(max(1e-18,dot(normal,normal)));
    float angle = seed * 6.2831853;
    vec2 direction = vec2(cos(angle),sin(angle));
    const mat2 turn = mat2(-.737369, .67549, -.67549, -.737369);
    float total = 0.;
    float radius = min(.32, .095 * z);
    for(int i=0; i<8; ++i) {
      float t = (float(i) + .58) * .125;
      vec2 radial = direction * radius * t;
      vec2 offset = radial / (2. * halfSlope * z);
      float other = distanceZ(screenUV + offset);
      vec3 delta = ray * (other - z) + vec3(radial * (other/z),0.);
      float d2 = dot(delta,delta);
      float falloff = max(0., 1. - d2/(radius*radius));
      total += max(0., (dot(delta,normal)-.004) * inversesqrt(d2+.000025) - .08) * falloff;
      direction = turn * direction;
    }
    return min(.43,total*.165) * (1.-smoothstep(12.,25.,z));
  }

  // The directional light is orthographic, so each view ray is a straight
  // segment in its shadow atlas. One transform, then only increments.
  float litPath(vec3 ray, float distanceToSurface, float seed) {
    const int samples = 28;
    float stepLength = min(distanceToSurface, 34.) / float(samples);
    vec3 stepShadow = (shadowFromView * vec4(ray * stepLength,0.)).xyz;
    vec3 q = shadowFromView[3].xyz + stepShadow * seed;
    float transmittance = 1.;
    float extinction = exp(-.059 * stepLength);
    float path = 0.;
    for (int i=0; i<samples; ++i) {
      float nearest = unpackRGBAToDepth(texture2D(packedSun,q.xy));
      vec3 edge = min(q,1.-q);
      float coverage = clamp(min(min(edge.x,edge.y),edge.z)*56.,0.,1.);
      path += coverage * transmittance * step(q.z,nearest);
      q += stepShadow;
      transmittance *= extinction;
    }
    float forward = max(0., dot(ray,toSun));
    return hasSun * path * stepLength * (.81 + 1.02*forward*forward);
  }

  void main() {
    float z = distanceZ(screenUV);
    vec3 viewRay = vec3((2.*screenUV-1.+centreOffset)*halfSlope,-1.);
    float len = length(viewRay);
    float seed = interleaved(gl_FragCoord.xy);
    float ao = contact(viewRay,z,fract(seed+.478));
    float light = litPath(viewRay/len,z*len,seed);
    gl_FragColor = vec4(light,ao,z,1.);
  }
`

// Joint bilateral filtering. Keep the unblurred depth in B so the upsample
// can distinguish an arm or a pier from the sunlight on the far side.
const denoise = /* glsl */`
  varying vec2 screenUV;
  uniform sampler2D field;
  uniform vec2 texel;
  void main() {
    vec3 centre = texture2D(field,screenUV).rgb;
    vec2 sum = centre.rg * 1.45;
    float weights = 1.45;
    float scale = 1. / (.04 + .047 * centre.b);
    for (int i=-1; i<=1; ++i) for (int j=-1; j<=1; ++j) {
      if (i==0 && j==0) continue;
      vec3 tap = texture2D(field,screenUV + vec2(float(i),float(j))*texel).rgb;
      float dz = (tap.b-centre.b)*scale;
      float w = (i==0 || j==0 ? 1. : .70)/(1.+dz*dz);
      sum += tap.rg*w;
      weights += w;
    }
    gl_FragColor = vec4(sum / weights,centre.b,1.);
  }
`

// Downsample linear highlights before ACES compression. The soft knee keeps
// candle points stable as they pass between pixels.
const highlights = /* glsl */`
  varying vec2 screenUV;
  uniform sampler2D radiance;
  uniform vec2 texel;
  uniform float threshold;
  vec3 bright(vec2 p) {
    vec3 rgb = max(texture2D(radiance,p).rgb,vec3(0.));
    float peak = max(rgb.r,max(rgb.g,rgb.b));
    float knee = threshold*.53;
    float shoulder = clamp(peak - threshold + knee,0.,2.*knee);
    shoulder = shoulder*shoulder/(4.*knee);
    float contribution = max(peak-threshold,shoulder);
    return rgb * (min(contribution,6.)/max(.00001,peak));
  }
  void main() {
    vec2 d = texel*vec2(1.,-1.);
    gl_FragColor = vec4(.25*(bright(screenUV+texel)+bright(screenUV-texel)
                     + bright(screenUV+d)+bright(screenUV-d)),1.);
  }
`

const diffuse = /* glsl */`
  varying vec2 screenUV;
  uniform sampler2D glow;
  uniform vec2 texel;
  void main() {
    vec3 sum = vec3(0.);
    for(int i=-1; i<=1; ++i) for(int j=-1; j<=1; ++j) {
      float w = (i==0 ? 2. : 1.) * (j==0 ? 2. : 1.);
      vec2 uv = screenUV + vec2(float(i),float(j))*texel*1.5;
      sum += w * texture2D(glow,uv).rgb;
    }
    gl_FragColor = vec4(sum/16.,1.);
  }
`

const composite = /* glsl */`
  varying vec2 screenUV;
  uniform vec3 sunTint;
  uniform sampler2D radiance, field, glimmer, halo, veil;
  uniform vec2 fieldSize;
  uniform float scattering, occlusion, bloom, vignette, contrast, grain;
  ${depth}

  vec2 upsample(float z) {
    vec2 coord = screenUV*fieldSize-.5;
    vec2 f = fract(coord);
    vec2 origin = floor(coord) + .5;
    vec3 sum = vec3(0.);
    float scale = 1. / (.026+.021*z);
    for(int i=0; i<2; ++i) for(int j=0; j<2; ++j) {
      vec2 offset = vec2(float(i),float(j));
      vec3 tap = texture2D(field,(origin+offset)/fieldSize).rgb;
      vec2 tent = 1. - abs(f-offset);
      float dz = (z-tap.b)*scale;
      float w = tent.x*tent.y/(1.+dz*dz);
      sum += vec3(tap.rg,1.) * w;
    }
    // No matching depth at sub-pixel edges implies foreground coverage.
    return sum.xy/max(sum.z,.012);
  }

  void main() {
    float z = distanceZ(screenUV);
    vec2 air = upsample(z);
    vec3 color = texture2D(radiance,screenUV).rgb;
    color *= 1. - occlusion*air.y;
    color += sunTint * (scattering*air.x);
    vec3 glow = .19*texture2D(glimmer,screenUV).rgb +
                .42*texture2D(halo,screenUV).rgb +
                .39*texture2D(veil,screenUV).rgb;
    color += bloom * glow;
    vec2 d = screenUV*2.-1.;
    color *= 1.-vignette*smoothstep(.15,1.85,dot(d,d));
    gl_FragColor = vec4(max(color,vec3(0.)),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>

    // A gentle S-curve in display space. Black and white stay anchored.
    vec3 c = gl_FragColor.rgb;
    c += contrast*c*(1.-c)*(2.*c-1.);
    c += grain*(interleaved(gl_FragCoord.yx+vec2(71.,31.))-.5);
    gl_FragColor.rgb = clamp(c,0.,1.);
  }
`

function target(name, nearest=false) {
  const filter = nearest ? T.NearestFilter : T.LinearFilter
  const rt = new T.WebGLRenderTarget(1,1,{
    type:T.HalfFloatType, minFilter:filter, magFilter:filter, depthBuffer:false,
    generateMipmaps:false
  })
  rt.texture.name = name
  return rt
}

function sampleCount(renderer) {
  const gl = renderer.getContext()
  const supported = format => gl.getInternalformatParameter(gl.RENDERBUFFER,format,gl.SAMPLES)
  const rgb = supported(gl.RGBA16F), depth = supported(gl.DEPTH_COMPONENT24)
  // Several drivers only offer 4x, even for a nominal request for two.
  return [2,4].find(n => rgb?.includes(n) && depth?.includes(n)) ?? 0
}

export function createFinish(renderer,scene,camera,sun,options={}) {
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1
  if(!renderer.extensions.has('EXT_color_buffer_float') &&
     !renderer.extensions.has('EXT_color_buffer_half_float')) {
    return {
      resize(){},
      draw(){ renderer.setRenderTarget(null); renderer.render(scene,camera) },
      dispose(){}
    }
  }
  const availableSamples = sampleCount(renderer)
  const hdr = new T.WebGLRenderTarget(1,1,{
    type:T.HalfFloatType, colorSpace:T.LinearSRGBColorSpace,
    depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),
    depthBuffer:true, generateMipmaps:false
  })
  hdr.texture.name = 'Linear radiance'
  const raw = target('Sunlit metres and occlusion',true)
  const field = target('Filtered atmosphere',true)
  const glimmer = target('Highlights'), halo = target('Halo'), veil = target('Veil')
  const postCamera = new T.OrthographicCamera(-1,1,1,-1,0,1)
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
  const post = new T.Mesh(geometry,null)
  post.frustumCulled = false
  const common = {
    clipPlanes:new T.Vector2(), sceneDepth:hdr.depthTexture, radiance:hdr.texture
  }
  const make = (name,fragmentShader,values,toneMapped=false) => {
    const uniforms = {}
    for(const [key,value] of Object.entries(values)) uniforms[key]={value}
    return new T.ShaderMaterial({name,vertexShader:triangle,fragmentShader,uniforms,
      depthTest:false,depthWrite:false,blending:T.NoBlending,toneMapped})
  }
  const slope = new T.Vector2(), centre = new T.Vector2()
  const sunView = new T.Matrix4(), toSun = new T.Vector3(), aim = new T.Vector3()
  const sunTint = new T.Color()
  const fieldSize = new T.Vector2()
  const volume = make('Lancets',scatter,{
    ...common, packedSun:null, shadowFromView:sunView, halfSlope:slope,
    centreOffset:centre, toSun, hasSun:0
  })
  const soften = make('Bilateral atmosphere',denoise,{field:raw.texture,texel:new T.Vector2()})
  const extract = make('Highlight knee',highlights,{...common,threshold:options.threshold??grade.threshold,texel:new T.Vector2()})
  const medium = make('Diffusion',diffuse,{glow:glimmer.texture,texel:new T.Vector2()})
  const broad = make('Diffusion',diffuse,{glow:halo.texture,texel:new T.Vector2()})
  const finish = make('Film response',composite,{
    ...common,...grade,...options,field:field.texture,fieldSize,
    glimmer:glimmer.texture,halo:halo.texture,veil:veil.texture,sunTint
  },true)

  function resize(width,height,allowMSAA=true) {
    const w = Math.max(1,Math.round(width)), h = Math.max(1,Math.round(height))
    // Limit both the number of multisampled fragments and the ray budget.
    const samples=allowMSAA&&w*h*availableSamples<=3900000 ? availableSamples : 0
    if(hdr.samples!==samples&&w===hdr.width&&h===hdr.height)hdr.dispose()
    hdr.samples=samples
    hdr.setSize(w,h)
    const scale = Math.min(.5,Math.sqrt(365000/(w*h)))
    fieldSize.set(Math.ceil(w*scale),Math.ceil(h*scale))
    raw.setSize(fieldSize.x,fieldSize.y)
    field.setSize(fieldSize.x,fieldSize.y)
    glimmer.setSize(Math.ceil(w/4),Math.ceil(h/4))
    halo.setSize(Math.ceil(w/8),Math.ceil(h/8))
    veil.setSize(Math.ceil(w/24),Math.ceil(h/24))
    soften.uniforms.texel.value.set(1/field.width,1/field.height)
    extract.uniforms.texel.value.set(1/w,1/h)
    medium.uniforms.texel.value.set(1/glimmer.width,1/glimmer.height)
    broad.uniforms.texel.value.set(1/halo.width,1/halo.height)
  }

  function pass(material,out) {
    post.material=material
    renderer.setRenderTarget(out)
    renderer.render(post,postCamera)
  }

  function draw() {
    const autoClear = renderer.autoClear
    try {
      renderer.autoClear = true
      renderer.setRenderTarget(hdr)
      renderer.render(scene,camera)

      // The shadow target is allocated lazily during the scene pass.
      const shadow = sun.shadow
      const sunMap = shadow.map?.texture
      volume.uniforms.packedSun.value = sunMap ?? null
      volume.uniforms.hasSun.value = sunMap && sun.visible && sun.castShadow ? 1 : 0
      sunView.multiplyMatrices(shadow.matrix,camera.matrixWorld)
      toSun.setFromMatrixPosition(sun.matrixWorld)
        .sub(aim.setFromMatrixPosition(sun.target.matrixWorld))
        .transformDirection(camera.matrixWorldInverse)
      sunTint.copy(sun.color).multiplyScalar(sun.intensity/7.2)
      common.clipPlanes.set(camera.near,camera.far)
      const p = camera.projectionMatrix.elements
      slope.set(1/p[0],1/p[5])
      centre.set(p[8],p[9])

      renderer.autoClear = false
      pass(volume,raw)
      pass(soften,field)
      pass(extract,glimmer)
      pass(medium,halo)
      pass(broad,veil)
      pass(finish,null)
    } finally {
      renderer.autoClear = autoClear
      if(renderer.getRenderTarget() !== null) renderer.setRenderTarget(null)
    }
  }

  function dispose() {
    geometry.dispose()
    for(const m of [volume,soften,extract,medium,broad,finish]) m.dispose()
    for(const rt of [hdr,raw,field,glimmer,halo,veil]) rt.dispose()
  }
  return {resize,draw,dispose}
}
