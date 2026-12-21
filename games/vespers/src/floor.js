import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// One coplanar floor shared by the nave, east gallery and choir. The inlay,
// eroded grout, stone grain and mirror have separate resolutions.
export function buildFloor(scene,renderer,camera,materials) {
  const mirror=new T.PerspectiveCamera()
  const hdr=renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float')
  const rt=new T.WebGLRenderTarget(480,270,{type:hdr?T.HalfFloatType:T.UnsignedByteType,minFilter:T.LinearFilter,magFilter:T.LinearFilter})
  const projection=new T.Matrix4(), actors=new T.Vector4(), look=new T.Vector3()
  const parts=[[0,-12,6,36],[12,-27,18,6],[24,-36,6,24]]
  const floorGeo=mergeGeometries(parts.map(([x,z,w,h])=>{
    const geo=new T.PlaneGeometry(w,h).rotateX(-Math.PI/2).translate(x,0,z)
    const p=geo.attributes.position
    for(let j=0;j<4;j++)geo.attributes.uv.setXY(j,p.getX(j)*.38,-p.getZ(j)*.38)
    return geo
  }))
  const mat=materials.marble
  const pane=materials.glass.map
  pane.updateMatrix()
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{
      reflectView:{value:projection},mirrorMap:{value:rt.texture},actors:{value:actors},
      pane:{value:pane},paneMatrix:{value:pane.matrix}
    })
    shader.vertexShader='varying vec2 floorXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      floorXZ=position.xz;
    `)
    shader.fragmentShader=`
      varying vec2 floorXZ;
      uniform vec4 actors;
      uniform mat4 reflectView;
      uniform sampler2D mirrorMap, pane;
      uniform mat3 paneMatrix;
      float joint(float s, float width, float aa) {
        return 1.-smoothstep(width-aa, width+aa, abs(s));
      }
      float footAO(vec2 d) {
        return .5*exp(-dot(d,d)*7.)+.32*exp(-dot(d,d)*34.);
      }
    `+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 p=floorXZ;
      vec2 q=vec2(p.x+p.y,p.x-p.y)*.8;
      vec2 cell=floor(q);
      float tile=mod(cell.x+cell.y,2.);
      float seed=fract(sin(dot(cell,vec2(2.732,7.156)))*8712.179);
      vec2 edge=abs(fract(q)-.5);
      float gap=.5-max(edge.x,edge.y);
      float aa=min(.07,.7*fwidth(gap));
      float w=diffuseColor.r*.008;
      float seam=joint(gap,.005+w,aa);
      float bevel=joint(gap,.016+w,aa);
      float aisle=min(abs(p.x),abs(24.-p.x));
      float gutter=min(aisle,abs(p.y+27.));
      float lineAA=min(.04,.66*fwidth(gutter));
      float ribbon=joint(gutter-2.01,.17,lineAA);
      float brass=joint(abs(gutter-2.01)-.128,.009,lineAA);
      float band=joint(abs(gutter-2.01)-.086,.006,lineAA);
      float mosaic=joint(abs(fract((p.x+p.y)*2.)-.5)+abs(gutter-2.01)*5.,.26,lineAA*2.);
      vec3 tileColor=mix(vec3(.105,.099,.1),vec3(1.02,.974,.865),tile);
      vec3 border=mix(vec3(.145,.105,.085),vec3(1.6,1.14,.51),min(1.,brass+band+.75*mosaic));
      vec3 rock=mix(vec3(.265,.22,.17),diffuseColor.rgb,.69);
      diffuseColor.rgb=rock*(.78+seed*.32)*mix(tileColor,border,ribbon)*(1.-.7*seam-.12*bevel);
      float ao=(1.-.74*smoothstep(1.88,3.,gutter))*(1.-footAO(p-actors.xy))*(1.-footAO(p-actors.zw));
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(roughnessFactor+bevel*.18+(seed-.45)*.075,.165,.8);
    `).replace('#include <opaque_fragment>',`
      vec4 reflectAt=reflectView*vec4(p.x,0.,p.y,1.);
      vec2 tc=reflectAt.xy/reflectAt.w*.5+.5;
      vec2 wrinkle=texture2D(normalMap,vNormalMapUv).rg-.5;
      tc+=wrinkle*vec2(.018,.056)+vec2(.002,.004)*(seed-.5);
      vec2 dd=vec2(.0009,.0028)*(1.+bevel+seed);
      vec3 ref=texture2D(mirrorMap,tc).rgb*.4;
      ref+=.15*(texture2D(mirrorMap,tc+dd).rgb+texture2D(mirrorMap,tc-dd).rgb+
                 texture2D(mirrorMap,tc+vec2(-dd.x,dd.y)).rgb+texture2D(mirrorMap,tc+vec2(dd.x,-dd.y)).rgb);
      float grazing=pow(1.-clamp(cameraPosition.y/length(vViewPosition),0.,1.),3.);
      float spec=(.133+.44*grazing)*(.98-.9*bevel)*(.84+.32*seed);
      // Intersect a sun ray with the north glazing of the transept.
      // Colour the direct term only, preserving physical window shadows.
      float ray=(p.y+30.433)/6.8;
      float hit=p.x-12.*ray;
      float across=hit<9.?hit-6.:hit>15.?hit-18.:2.*(hit-(hit<12.?10.5:13.5));
      vec2 paneUV=(paneMatrix*vec3(vec2(across,10.*ray)/2.5,1.)).xy;
      vec3 tint=texture2D(pane,paneUV,2.5).rgb;
      float pass=(1.-smoothstep(1.16,1.29,abs(across)))*smoothstep(1.35,1.55,10.*ray)*(1.-smoothstep(5.7,5.86,10.*ray));
      outgoingLight+=(reflectedLight.directDiffuse+reflectedLight.directSpecular)*pass*(vec3(.10,.10,.13)+tint*vec3(1.4,1.8,3.8)-vec3(1.));
      outgoingLight=mix(outgoingLight-.91*reflectedLight.indirectSpecular,ref,spec)*ao;
      #include <opaque_fragment>
    `)
  }
  const floor=new T.Mesh(floorGeo,mat)
  floor.receiveShadow=true
  floor.name='Polished inlaid marble'
  scene.add(floor)
  return {
    resize(w,h) {rt.setSize(Math.max(200,Math.round(w*.48)),Math.max(160,Math.round(h*.48)))},
    draw(player,guide) {
      actors.set(player.x,player.z,guide.x,guide.z)
      mirror.position.copy(camera.position)
      mirror.position.y*=-1
      camera.getWorldDirection(look)
      look.y*=-1
      mirror.up.set(0,-1,0)
      mirror.lookAt(look.add(mirror.position))
      mirror.projectionMatrix.copy(camera.projectionMatrix)
      mirror.updateMatrixWorld()
      projection.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
      floor.visible=false
      renderer.shadowMap.autoUpdate=false
      renderer.setRenderTarget(rt)
      renderer.render(scene,mirror)
      renderer.setRenderTarget(null)
      renderer.shadowMap.autoUpdate=true
      floor.visible=true
    }
  }
}
