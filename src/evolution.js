// Liturgical east is +X. Heights and lengths are in metres. This is a study
// model of the permanent building. The order of the works and the treatment
// of the lost fabric are interpretive. See reconstruction notes for sources.
import * as T from 'three'
const { PI, sin, cos, abs, max, min, hypot, sqrt }=Math, turn=PI*2
const signs=[-1,1],saturate=x=>max(0,min(1,x))
const cream=0xead4aa,white=0xf2e4c8,limestone=0xc3a984,ashlar=0xaa8866,
      brick=0xad5e42,old=0x8e513e,red=0xaf4833, ochre=0xe4ba85,
      lead=0x677279, edge=0x969fa2, seam=0x41474a,bronze=0x77502d,gold=0xdfab46,
      glass=0x2b2b2a, shadow=0x251e19, oak=0x81522f, linen=0xe7cca0
// Surface index: dressed stone, brick, lead, unjointed, wood, plaster.
const STONE=0,BRICK=1,ROOF=2,PLAIN=3,WOOD=4,PLASTER=5
const yAxis=new T.Vector3(0,1,0)
function noiseTexture(){
  const n=256,data=new Uint8Array(n*n)
  let seed=12345
  for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=seed>>>24}
  const map=new T.DataTexture(data,n,n,T.RedFormat)
  map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
  map.needsUpdate=true
  return map
}
import {earlierChurch} from './memory.js'
function material(noise,plane,facing){
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,side:T.DoubleSide,clipShadows:true,clippingPlanes:[plane]})
  mat.onBeforeCompile=shader=>{
    shader.uniforms.grainAtlas={value:noise}
    shader.uniforms.facing=facing
    shader.uniforms.collapse=facing.collapse
    shader.vertexShader='attribute float fabric;varying float surface;varying vec3 at,axis;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\n at=position;axis=normal;surface=fabric;')
    shader.fragmentShader='varying vec3 at,axis;varying float surface; uniform sampler2D grainAtlas; uniform float facing,collapse;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
      // A cutaway locates the damaged sector. The exact fracture is unknown.
      float edgeLoss=0.;
      if(abs(collapse)>.001 && at.y>22.){
        float reach=sign(collapse)*at.x;
        float jag=.52*sin(3.8*at.z+at.y)+.21*sin(at.x+5.8*at.y);
        float span=min(reach-4.,22.-reach);
        float sector=min(span,min(at.y-27.,.68*reach+1.-abs(at.z)))+jag-13.*(1.-abs(collapse));
        if(sector>0.)discard;
        edgeLoss=smoothstep(-1.47,0.,sector);
      }
      vec3 nA=abs(axis);
      vec2 xy=nA.y>.62?at.xz:vec2((nA.x>nA.z?at.z:at.x),at.y);
      float grain=texture2D(grainAtlas,xy*.078).r;
      float stain=texture2D(grainAtlas,xy*.0013).r;
      float w=texture2D(grainAtlas,xy*.0077).r;
      float age=.94+.08*stain+.052*(grain-.5)+.045*(w-.5);
      if(surface<1.5){
        vec2 cells=xy*(surface<.5?vec2(.89,1.83):vec2(1.65,4.45));
        cells.x+=.5*mod(floor(cells.y),2.);
        vec2 gap=min(fract(cells),1.-fract(cells));
        float grime=texture2D(grainAtlas,(floor(cells)+.5)/256.).r;
        float joint=1.-smoothstep(.006,.06,min(gap.x,gap.y));
        float fade=1.-smoothstep(.16,.75,fwidth(cells.y));
        age*=1.+.19*(grime-.5)+.14*(w-.5);
        age*=(1.+(surface<.5?-.18:.43)*joint*fade);
        if(surface>.5){
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.47,.275,.156),joint*fade*.32);
          // A light marble skin is reported for the early facades. The late
          // church leaves patches of masonry visible in this interpretation.
          vec2 slabs=xy*vec2(.59,.92);
          float d=min(.5-abs(fract(slabs.x)-.5),.5-abs(fract(slabs.y)-.5));
          vec2 blocks=vec2(.7,1.64)*xy;
          float repair=texture2D(grainAtlas,(floor(blocks)+.5)/256.).r;
          float wear=.26*stain+.24*w+.5*repair;
          float stoneMask=smoothstep(.0,.42,facing-.35*wear);
          float faceValue=.94+.14*texture2D(grainAtlas,(floor(slabs)+.5)/256.).r;
          faceValue*=.82+.18*smoothstep(.0,.024,d);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.715,.635,.506)*faceValue,stoneMask);
        }
      }else if(surface<2.5){
        vec2 panels=xy*vec2(.83,.51);
        vec2 d=min(fract(panels),1.-fract(panels));
        float line=1.-smoothstep(.003,.037,min(d.x,d.y));
        float roofStain=texture2D(grainAtlas,(floor(panels)+.5)/256.).r;
        age*=1.+.151*(roofStain-.5)-.27*line*(1.-smoothstep(.28,.8,fwidth(panels.x)))+.12*(w-.5);
      }else if(surface>4.5)age*=.8+.24*stain+.14*w;
      float base=smoothstep(-.2,2.95,at.y);
      if(at.y>-.2&&abs(axis.y)<.55)age*=.67+.33*base;
      diffuseColor.rgb=mix(diffuseColor.rgb*age,vec3(.99,.34,.035),edgeLoss);`)
    shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',
      '#include <roughnessmap_fragment>\n if(surface>1.5&&surface<2.5)roughnessFactor=.61;')
  }
  return mat
}

// Merge indexed primitives by construction phase. A moving section plane
// uncovers masonry upwards, preserving the scale and proportions of every bay.
function build(scene,noise,facing,walkStage=-1){
  const walk=walkStage>=0
  let frame=new T.Matrix4(),seq=3125
  const rand=()=>((seq=(Math.imul(seq,1664525)+1013904223)>>>0)/4294967296)
  const groups=[],shapes=new Map(),colors=new Map()
  const v=(x,y,z)=>new T.Vector3(x,y,z),unit=new T.BoxGeometry()
  const point=v(),nn=new T.Matrix3()
  let xyz,norm,tint,surf,idx
  function layer(start,end,fn){
    if(walk&&(walkStage<start||walkStage>end))return
    xyz=[];norm=[];tint=[];surf=[];idx=[]
    fn()
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
    g.setAttribute('color',new T.Float32BufferAttribute(tint,3))
    g.setAttribute('fabric',new T.Float32BufferAttribute(surf,1))
    g.setIndex(idx);g.computeBoundingBox()
    // The full-size shell shares these elevations. Its ground, near-field
    // entrance and courtyard are separately modelled to allow free passage.
    if(walk){g.rotateY(PI/2);groups.push(g);return}
    const plane=new T.Plane(v(0,-1,0),100)
    const mesh=new T.Mesh(g,material(noise,plane,facing))
    mesh.castShadow=true;mesh.receiveShadow=true;mesh.visible=false
    scene.add(mesh)
    // Coarsen the upper envelope in plan to frame the model from any bearing.
    const silhouette=new Map()
    for(let j=0;j<xyz.length;j+=3){
      const x=xyz[j],y=xyz[j+1],z=xyz[j+2],key=Math.round(x*.252)*100+Math.round(z*.252)
      if((silhouette.get(key)?.y??-100)<y)silhouette.set(key,{x,y,z})
    }
    groups.push({mesh,plane,start,end,t:0,min:g.boundingBox.min.y-.1,max:g.boundingBox.max.y+.2,envelope:[...silhouette.values()]})
  }
  function at(x,y,z,yaw,fn){
    const prev=frame
    frame=frame.clone().multiply(new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z))
    fn();frame=prev
  }
  function put(g,c,k,x=0,y=0,z=0,w=1,h=1,d=1,q=null){
    if(walkStage===3&&k===BRICK){k=STONE;c=0xe1d6c3}
    const m=frame.clone().multiply(new T.Matrix4().compose(v(x,y,z),q||new T.Quaternion(),v(w,h,d)))
    nn.getNormalMatrix(m)
    const offset=xyz.length/3,p=g.attributes.position,n=g.attributes.normal
    if(!colors.has(c))colors.set(c,new T.Color(c))
    const col=colors.get(c),value=1+(rand()-.5)*(k===BRICK?.142:.061)
    for(let i=0;i<p.count;i++){
      point.fromBufferAttribute(p,i).applyMatrix4(m);xyz.push(point.x,point.y,point.z)
      point.fromBufferAttribute(n,i).applyMatrix3(nn).normalize();norm.push(point.x,point.y,point.z)
      tint.push(col.r*value,col.g*value,col.b*value);surf.push(k)
    }
    if(g.index)for(const i of g.index.array)idx.push(offset+i)
    else for(let i=0;i<p.count;i++)idx.push(i+offset)
  }
  function sheet(nx,ny,fn,c,k=PLAIN){
    const pts=[],ids=[]
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      pts.push(...fn(i/nx,j/ny))
      const a=j*(nx+1)+i,b=a+nx+1
      if(j<ny&&i<nx)ids.push(a,a+1,b,b,a+1,b+1)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(ids)
    g.computeVertexNormals();put(g,c,k)
  }
  function box(x,y,z,w,h,d,c=cream,k=STONE,q=null){put(unit,c,k,x,y,z,w,h,d,q)}
  function cyl(x,y,z,r,h,c=cream,k=STONE,rt=r,n=20){
    const ratio=rt/r,key=n+'/'+ratio
    if(!shapes.has(key))shapes.set(key,new T.CylinderGeometry(ratio,1,1,n))
    put(shapes.get(key),c,k,x,y,z,r,h,r)
  }
  function bar(a,b,w,c,k=PLAIN,depth=w){
    const dir=v(...b).sub(v(...a)),l=dir.length()
    if(l<.001)return
    const mid=v(...a).addScaledVector(dir,.5)
    box(mid.x,mid.y,mid.z,w,l,depth,c,k,new T.Quaternion().setFromUnitVectors(yAxis,dir.normalize()))
  }
  function arch(x,y,z,r,t,d,c,k=STONE,rise=r,bands=14){
    const p=(u,f,s)=>[x+(r+t*f)*cos(u*PI),y+(rise+t*f)*sin(u*PI),z+d*s]
    for(const s of [-.5,.5])sheet(bands,1,(u,v)=>p(u,v,s),c,k)
    for(const t of [0,1])sheet(bands,1,(u,v)=>p(u,t,v-.5),c,k)
  }
  function cornice(w,d,y,c=cream){
    box(0,y-.31,0,w+.28,.26,d+.28,c)
    box(0,y-.14,0,w+.36,.105,d+.36,old,BRICK)
    box(0,y+.047,0,w+.56,.231,d+.56,c)
  }
  function flat(w,d,y){
    cornice(w,d,y-.215)
    box(0,y,0,w+.49,.18,d+.49,lead,ROOF)
    for(let i=-Math.floor(w*.32);i<=Math.floor(w*.32);i++)
      box(i*1.5,y+.113,0,.064,.075,d+.51,edge,PLAIN)
  }
  // Recesses use arched transoms, returning brick and slender mullions.
  function light(x,y,z,w,h,c=cream,bars=2,door=false){
    const r=w*.5,sy=y+h-r,b=min(.236,.124*w)
    box(x,(y+sy)*.5,z,w,sy-y,.089,door?oak:glass,PLAIN)
    sheet(12,1,(u,v)=>[x+r*cos(u*PI),sy+r*sin(u*PI)*v,z+.046],door?oak:glass)
    arch(x,sy,z+.071,r,b,.23,c,STONE,r,10)
    for(const s of signs)box(x+s*(r+b*.44),(y+sy)*.5,z+.08,b,sy-y+.02,.21,c)
    box(x,y-.059,z+.12,w+2*b+.12,.13,.389,c)
    for(let j=1;j<bars;j++){
      const offset=w*j/bars-r,len=sy-y+sqrt(r*r-offset*offset)
      box(x+offset,y+len/2,z+.08,b*.48,len,.089,door?bronze:limestone)
    }
    if(!door)for(let i=y+1;i<sy+.2;i+=1.14)box(x,i,z+.08,w,.071,.08,ashlar)
    if(door)for(const dy of [.27,.72])box(x,y+h*dy,z+.08,w,.101,.07,bronze,PLAIN)
  }
  function column(x,z,y,h,r,stone){
    cyl(x,y+h*.48,z,r,h*.95,stone,STONE,r*.84,12)
    for(const f of [y+.22,y+h-.35])cyl(x,f,z,r*1.24,.29,white,STONE,r*1.18,12)
    cyl(x,y+h-.47,z,r*.89,.82,cream,STONE,r*1.51,10)
    box(x,y+h-.098,z,r*3.22,.21,r*3.22,white)
    box(x,y+.13,z,r*2.68,.26,r*2.68,limestone)
  }
  function arcade(length,n,y,h,r,c,d,arc){
    const step=length/n
    for(let i=0;i<=n;i++){
      const x=i*step-length*.5
      column(x,0,y,h,r,c)
      if(i<n)arch(x+step/2,y+h,0,step/2,.37,d,brick,BRICK,arc)
    }
  }
  function scaffold(x,y,z,w,h,rot=0){
    at(x,y,z,rot,()=>{
      const n=Math.ceil(w/4),m=Math.ceil(h/3.4)
      for(let j=0;j<=n;j++){
        const a=w*(j/n-.5),b=a+w/n
        for(const s of signs)box(a,h*.5,s*.75,.154,h+.6,.154,oak,WOOD)
        for(let k=0;k<m;k++){
          const f=k*h/m
          box(a,f+.42,0,.167,.137,1.96,bronze,WOOD)
          if(j<n){
            bar([a,f+.46,.87],[b,f+.46+h/m,.87],.113,oak,WOOD)
            box((a+b)*.5,f+.43,0,w/n,.12,1.52,k%3===0?oak:ashlar,WOOD)
          }
        }
      }
    })
  }
  function cap(x,y,z,r,h,n,half=false,start=0){
    const sector=half?PI:turn
    function p(u,v,f=0){
      const a=start+u*sector,phi=v*PI*.5
      return [x+(r+f)*cos(phi)*sin(a),y+(h+f)*sin(phi),z+(r+f)*cos(phi)*cos(a)]
    }
    sheet(n*3,18,(u,v)=>p(u,v),lead,ROOF)
    for(let j=0;j<n;j++){
      sheet(1,16,(u,v)=>p((j+.055*u)/n,.982*v,.049),edge)
      sheet(1,16,(u,v)=>p((j+.055+.024*u)/n,.982*v,.032),seam)
    }
    sheet(3*n,1,(u,v)=>[x+r*sin(start+u*sector),y-v*.18,z+r*cos(start+u*sector)],seam)
  }
  function cross(x,y,z,h){
    cyl(x,y+.15,z,.64,.31,bronze,PLAIN,.39)
    box(x,y+h*.51,z,.32,h,.304,gold,PLAIN)
    box(x,y+h*.68,z,.32,.297,h*.71,gold,PLAIN)
  }
  function finial(x,y,z,h){
    cyl(x,y+h*.47,z,h*.13,h*.94,gold,PLAIN,.04)
    for(const f of [.12,.45,.68])cyl(x,y+h*f,z,h*(.14-.067*f),h*.081,gold,PLAIN)
    const r=h*.137
    at(x,y+h*.98,z,0,()=>{
      sheet(32,1,(u,v)=>{
        const a=turn*(u*.83+.085)+PI*.5,rr=r*(1-v*.43*sin(PI*u))
        return [cos(a)*rr,sin(a)*rr,.03]
      },gold)
    })
  }

  // Ground plane, foundation courses and raised marble stylobate.
  function plinth(x,z,w,d){
    at(x,0,z,0,()=>{
      box(0,-2.88,0,w+.25,.97,d+.25,0x47372c)
      box(0,-2.28,0,w+.42,.23,d+.42,0xb1894f,PLAIN)
      box(0,-1.51,0,w,1.32,d,0x78553a)
      box(0,-.77,0,w+.25,.23,d+.25,0xc89f74)
      box(0,-.342,0,w,.684,d,0xc6b394)
      for(const s of signs){
        box(0,.002,s*(d/2-1.1),w-2.2,.04,.079,0x655039)
        box(s*(w/2-1.1),.002,0,.079,.04,d-2.2,0x655039)
      }
    })
  }
  if(!walk){
  layer(0,5,()=>plinth(-22,0,151,101))
  layer(6,7,()=>plinth(-9,6.5,132,122))
  layer(0,7,()=>{
    box(-7,-.12,0,84,.32,68.4,0xd2c4a9)
    for(const s of signs){
      for(const z of [15.93,25.4,33.42]){
        box(0,.17,s*z,69.1,.38,z<33?1.5:1.98,limestone)
      }
      for(const x of [-48.8,-44,-35,35])box(x,.33,s*18,1.52,.64,31.7,limestone)
      for(const end of signs){
        const x=end*17.9,z=s*16.04
        box(x,.77,z,6.46,1.66,5.94,ashlar)
        box(x,.82,s*28.52,7.35,1.78,9.64,ashlar)
        box(x,.36,s*20,5.43,.79,22.5,limestone)
        box(end*31.48,.39,s*8.03,5.3,.87,5.22,ashlar)
        for(const level of [0,1,2]){
          box(x,.19+.34*level,z,7.51-.39*level,.35,7.12-.39*level,level===0?ashlar:limestone)
        }
      }
    }
    for(const x of [-48.8,-44,-35])box(x,.31,0,1.52,.64,20,limestone)
    cyl(35,.049,0,8.69,.43,cream,STONE,8.69,10)
    for(let i=-2;i<=2;i++)at(35,0,0,PI/2+i*PI/5,()=>box(0,.47,8.12,5.74,.76,1.59,ashlar))
  })
  layer(0,0,()=>{
    for(const s of signs){
      for(const z of [16.2,33.6]){
        for(let x=-41;x<=39;x+=8)box(x,.76,z*s,.124,2.11,.13,oak,WOOD)
        box(-1,1.49,z*s,80,.054,.054,linen,PLAIN)
      }
      for(const i of [-1,1])for(let k=0;k<3;k++){
        const z=s*(37.94+2.52*k),x=i*12.6
        for(let j=0;j<7;j++){
          const h=1+Math.floor(rand()*3)
          box(x+j*2.08,.36*h-.24,z,1.93,h*.72,1.45,rand()>.5?limestone:ashlar)
        }
      }
    }
    for(const x of [-26,29])for(let i=0;i<7;i++)box(x,.1+i*.19,4.32,1.21,.192,11,oak,WOOD)
    for(let i=0;i<40;i++){
      const a=i*turn/40
      bar([15.93*cos(a),.076,15.93*sin(a)],[15.93*cos(a+turn/40),.076,15.93*sin(a+turn/40)],.082,old)
    }
    // Low brick courses recessed in the atrium leave an open working yard.
    for(const z of [-31,31])box(-70,.26,z,42,1,2.78,ashlar)
    box(-90,.26,0,2.39,1,62,ashlar)
  })
  // Four massive supports and two ranks of arcades.
  layer(1,7,()=>{
    for(const s of signs){
      for(const e of signs){
        const x=e*17.91,z=s*15.97
        box(x,12,z,5.77,24,4.6,brick,BRICK)
        box(x,11.72,s*28.52,6.42,23.47,9.17,brick,BRICK)
        // Paired transverse arches brace the secondary piers.
        at(x,0,0,PI/2,()=>{
          for(const y of [8.01,19.66])arch(-s*21.12,y,0,3.21,.96,5.19,limestone)
        })
        for(const y of [2.41,8.24,12.1,19.65,23.84]){
          box(x,y,z,6.18,.38,5,cream)
          box(x,y,s*28.52,6.65,.38,9.32,cream)
        }
        box(31.48*e,11.76,8.03*s,3.28,23.76,3.22,brick,BRICK)
        at(16*e,0,0,e*PI/2+s*PI/3,()=>at(0,0,13.93,0,()=>{
          for(const f of [0,12])arcade(15.94,f?5:3,f,f?4.42:8.14,f?.41:.61,0x7c3d36,.96,f?1.33:2.73)
        }))
      }
      for(const y of [0,12]){
        at(0,y,s*15.93,0,()=>arcade(28,y?7:5,0,y?7.45:8.13,y?.51:.82,0x4d6351,1.31,y?2.03:2.8))
        at(0,y,s*25.1,0,()=>arcade(64,10,0,7.7,.53,0x62715e,1.26,3.48))
      }
      // The gallery on this side rests on the lower arcades and transverse
      // vaults. Leave a few bays uncovered while the piers are being raised.
      for(const z of [16.02,25.1,32.66])box(-.18,11.64,s*z,69.37,.84,2.16,limestone)
      for(let i=-4;i<=4;i++){
        const x=i*7.41
        at(x,0,s*20.45,PI/2,()=>{
          arch(0,8.08,0,4.51,.68,1.04,brick,BRICK,3.12)
          box(0,11.61,0,9.1,.77,1.52,limestone)
        })
        box(x,11.62,s*28.94,1.53,.77,8.06,limestone)
        if(i<0||abs(i)===2){
          box(x,11.68,s*24.78,7.38,.76,17.61,limestone)
        }
      }
      box(0,11.9,s*16.02,32,.44,2.18,white)
      for(const e of signs)at(e*16,0,0,e*PI/2+s*PI/3,()=>at(0,0,13.93,0,()=>{
        box(0,11.37,0,16.19,1.28,1.59,brick,BRICK)
        box(0,12.01,0,16.23,.31,1.76,white)
      }))
      for(let i=-4;i<=4;i++)at(7.41*i,0,s*32.6,PI/2,()=>{
        arch(s*3.66,7.69,0,3.72,.61,1.07,brick,BRICK,3.47)
      })
      box(0,3.81,s*33.42,69.22,7.52,1.52,brick,BRICK)
      for(let j=0;j<9;j++)box(-32+j*8,7.49,s*33.42,2.06,6.14,1.87,brick,BRICK)
      for(const x of [35,-35,-44])box(x,2.1,s*21,1.56,4.2,24,brick,BRICK)
    }
    for(const x of [-48.8,-44,-35]){
      at(x,0,0,-PI/2,()=>arcade(66,9,0,6.51,.82,limestone,1.4,3.4))
    }
    for(const x of [-35,-44,-48.8])box(x,10.51,0,1.61,1.32,67.31,brick,BRICK)
    box(-39.58,11.41,0,10.16,1.03,67.82,limestone)
  })
  layer(1,1,()=>{
    for(const s of signs){
      for(const x of [-17.91,17.91])scaffold(x,0,s*12.39,8.29,25.62)
      scaffold(0,0,s*35.74,29,12.4)
      scaffold(0,0,s*13.61,23,14.59)
      for(const x of [-44,-35])scaffold(x,0,s*16,25,11.21,PI/2)
    }
    for(let i=0;i<7;i++)box(2,.1+i*.19,4.32,1.21,.192,11,oak,WOOD)
    for(const side of signs){
      box(0,21.84,side*15.93,32,.74,1.67,cream)
      box(0,23.12,side*25.1,33,.74,1.67,cream)
      scaffold(-66.5,0,side*28.4,35,6.61)
      for(let i=0;i<=9;i++)column(-51.78-i*3.84,side*29.49,0,5.2,.39,white)
      box(-70,1.44,side*33.74,42,3.4,.75,brick,BRICK)
    }
    box(-90.23,1.43,0,1.16,3.39,68.21,brick,BRICK)
  })
  }
  function sideFacade(s,masonry,k){
    at(0,0,s*34.09,s===1?0:PI,()=>{
      for(const y of [5.4,16.46])for(let i=-4;i<=4;i++){
        const x=7.57*i
        box(x,y,-.35,7.59,11.1,1.62,masonry,k)
        for(const f of signs)light(x+1.42*f,y-3.45,.481,2.29,6.83,limestone,2)
        arch(x,y+1.19,.67,2.97,.36,.389,cream,STONE,3.11)
        for(const f of signs)box(x+3.46*f,y,.51,.51,10.94,.53,limestone)
      }
      box(0,22.81,-.34,68.93,1.85,1.61,masonry,k)
      for(const y of [1.21,11.31,12.08,22.91])box(0,y,.51,68.9,.32,1.02,cream)
      box(0,.62,.49,69,1.19,1.47,ashlar)
      for(const x of [-17.8,17.8]){
        box(x,12.05,.87,7.71,24.6,3.29,masonry,k)
        box(x,25.25,-7.74,7.73,2.92,20.8,masonry,k)
        box(x,26.92,-7.74,8.01,.45,21.19,lead,ROOF)
        for(let j=-1;j<=1;j++)light(x+j*1.62,19.29,2.56,1,3,cream,1)
        for(const y of [1.2,11.31,23.51,26.3])box(x,y,2.58,7.95,.34,.67,cream)
      }
      for(const deck of [1.4,12.2]){
        // Corner access towers and the long sloping side roofs.
        for(const e of signs){
          const x=(e===1?-37.39:31.02)*(walk?s:1)
          if(walk&&deck<2)box(x,.32,-.04,9.12,.78,8.8,limestone)
          box(x,deck+4.87,-.04,8.88,11.93,8.46,masonry,k)
          for(let j=-1;j<=1;j++)light(x+2.06*j,deck+4.37+j,4.26,.96,2.57,limestone,1)
          if(deck>2)at(x,0,-.04,0,()=>flat(9.11,8.9,23.31))
        }
      }
      at(0,0,-9.12,0,()=>flat(69.22,20.04,24.24))
    })
  }
  function terminal(e,masonry,k){
    at(e*35,0,0,e*PI/2,()=>{
      if(e===1){
        for(const s of signs){
          box(21.22*s,11.95,0,26.92,24.11,1.46,masonry,k)
          for(const y of [3.1,14.4])for(let j=0;j<5;j++)
            light((10.9+4.96*j)*s,y,.76,2.91,6.66,cream,3)
          for(const y of [1.01,11.5,12.6,22.96])box(21.19*s,y,.83,26.93,.39,1,limestone)
        }
        // Faceted apse and radiating windows.
        for(let j=-2;j<=2;j++)at(0,0,0,j*PI/5,()=>at(0,0,8.15,0,()=>{
          box(0,9,0,5.69,18,1.28,masonry,k)
          light(0,10.1,.706,2.79,6.47,cream,3)
          light(0,2.26,.706,2.31,4.32,limestone,2)
          for(const y of [.73,8.41,9.14,17.91])box(0,y,.55,6.26,.32,.92,limestone)
        }))
        cap(0,18.24,0,9.14,7.13,13,true,-PI*.5)
      }else{
        if(walk)box(0,17.025,4.41,69.2,12.18,9.72,masonry,k)
        else box(0,11.56,4.41,69.2,23.11,9.72,masonry,k)
        at(0,0,4.41,0,()=>flat(69.55,10.38,23.21))
        if(!walk)box(0,5.42,11.66,68.74,10.82,5.87,masonry,k)
        at(0,0,11.66,0,()=>flat(69.02,6.13,11.21))
        for(let i=-4;i<=4;i++){
          const x=i*7.46
          for(let j=-1;j<=1;j++)light(x+j*1.73,13.73,9.36,1.26,6.93,cream,2)
          arch(x,18.09,9.39,2.92,.41,.59,cream,STONE,3.15)
          if(walk)continue
          light(x,.36,14.71,i?3.09:4.19,i?6.25:7.29,cream,2,true)
          arch(x,6.28,14.86,2.67,.41,.47,limestone)
        }
        box(0,11.8,9.33,69,.39,.85,cream)
      }
    })
  }
  for(const [from,to,c,k] of [[2,6,brick,BRICK],[7,7,0xbd6b51,PLASTER]])layer(from,to,()=>{
    for(const s of signs){sideFacade(s,c,k);terminal(s,c,k)}
  })
  // Haunches, hemicycles, drum and pendentives. The inner faces of the
  // great arches stay visible while the dome is still open.
  layer(2,7,()=>{
    for(const s of signs)box(0,11.71,s*24.82,69.51,.8,17.57,limestone)
    for(const s of signs){
      for(const e of signs){
        const x=e*17.79,z=s*17.89
        at(x,0,z,0,()=>{
          box(0,29.49,0,6.67,10.76,7.19,brick,BRICK)
          for(const side of signs){
            box(side*2.99,30.49,0,.78,12.76,7.49,limestone)
            box(0,30.5,side*3.38,6.19,12.8,.8,ashlar)
          }
          cornice(6.82,7.46,35.1)
          box(0,36.62,0,6.34,3.43,6.82,brick,BRICK)
          for(let i=0;i<4;i++)at(0,0,0,i*PI/2,()=>{
            for(const j of signs)light(j*1.19,35.64,3.451,1.41,2.01,cream,1)
          })
          flat(6.72,7.13,38.48)
          cyl(0,39.07,0,4.62,1.32,lead,ROOF,.68,4)
        })
        at(x,0,s*23.1,s===1?0:PI,()=>{
          // Pair of sloping masonry stays spanning the aisle roof.
          for(const w of signs){
            box(w*2.79,29.58,.8,1.41,5.06,9.65,brick,BRICK)
            const a=[w*2.79,35.54,-3.56],b=[w*2.79,29.76,6.76]
            bar(a,b,1.56,brick,BRICK,3.62)
            bar([a[0],a[1]+1.95,a[2]],[b[0],b[1]+1.95,b[2]],1.75,lead,ROOF,.32)
          }
        })
      }
      at(0,0,s*16.12,s<0?PI:0,()=>{
        arch(0,24.1,1.81,15.935,2.46,6.05,brick,BRICK,15.935,48)
        for(const [rad,dep,th,c] of [[15.73,4.87,.35,cream],[16.27,4.93,.18,limestone],
          [17.83,4.95,.37,cream],[18.32,2.11,.33,lead]])
          arch(0,24.1,dep,rad,th,rad>18?6.94:.52,c,rad>18?ROOF:STONE,rad,48)
      })
      at(s*16.08,0,0,s*PI/2,()=>{
        arch(0,24.1,.28,15.935,1.16,1.12,brick,BRICK,15.935,48)
        // Closed half-dome on a half-cylinder with five drum openings.
        sheet(54,1,(u,v)=>[17.02*cos(u*PI),22.86+v*4.7,17.02*sin(u*PI)],brick,BRICK)
        for(let j=-2;j<=2;j++)at(0,0,0,j*PI/5,()=>{
          light(0,24.41,17.08,2.17,2.91,cream,2)
          for(const t of signs)box(t*3.26,25.64,16.77,.8,3.81,.91,limestone)
        })
        for(const y of [24.51,27.65])sheet(50,1,(u,v)=>[17.49*cos(u*PI),y+v*.29,17.49*sin(u*PI)],cream,STONE)
        cap(0,27.91,0,17.67,13.65,24,true,-PI*.5)
        for(const a of [-PI/3,PI/3])at(0,0,0,a,()=>cap(0,23.98,13.59,7.84,3.41,10,true,-PI*.5))
      })
    }
    for(let i=0;i<4;i++)at(0,0,0,i*PI/2,()=>{
      sheet(20,20,(u,t)=>{
        const r=15.935*sqrt(2-t*t),a=Math.acos(min(1,15.935/r)),b=a+u*(PI/2-2*a)
        return [r*cos(b),24.1+15.935*t,r*sin(b)]
      },brick,BRICK)
    })
    for(const [y,r,h,c] of [[40.19,17.29,.51,cream],[40.7,17.59,.36,ashlar]]){
      sheet(120,1,(u,v)=>[r*cos(u*turn),y+v*h,r*sin(u*turn)],c,STONE)
      sheet(120,1,(u,v)=>[(r-1.59*v)*cos(u*turn),y+h,(r-1.59*v)*sin(u*turn)],c,STONE)
    }
  })
  layer(2,2,()=>{
    for(let i=0;i<12;i++)at(0,0,0,i*turn/12,()=>{
      for(const x of signs){
        box(x*3.9,12,14.69,.41,24.58,.41,oak,WOOD)
        for(const y of [0,6,12,18])
          bar([x*3.9,y,14.71],[-x*3.9,y+6,14.71],.153,oak,WOOD)
      }
      bar([-4,24.04,15.27],[4,24.04,15.27],.53,oak,WOOD,1.93)
      scaffold(0,24.06,15.43,8,17.82)
      bar([0,40.24,16.01],[0,49.6,0],.32,oak,WOOD)
      bar([0,39.8,16.01],[0,39.8,0],.32,oak,WOOD)
      bar([0,39.8,7.89],[0,44.72,7.89],.19,oak,WOOD)
    })
    for(const s of signs){
      box(-70,2.92,s*33.74,42,6.11,.75,brick,BRICK)
      for(let i=0;i<=9;i++)column(-51.78-i*3.84,s*29.49,0,5.2,.39,white)
    }
    box(-90.23,2.92,0,1.16,6.11,68.21,brick,BRICK)
    for(const s of signs)scaffold(-17.72,0,s*36.88,10.79,28.59)
  })
  for(const [start,end,wide] of [[2,3,true],[4,7,false]])layer(start,end,()=>{
    for(const s of signs)at(0,0,s*18.51,s===1?0:PI,()=>{
      sheet(56,1,(u,v)=>[16.18*cos(u*PI),23.75+v*(.8+16.05*sin(u*PI)),1.28],brick,BRICK)
      const n=wide?4:5
      for(let j=-n;j<=n;j++)light(j*(wide?3.12:2.61),25.19,1.37,wide?2.46:1.63,wide?7.09:.4+5.99,cream,wide?3:2)
      for(let j=-2;j<=2;j++)light(j*3.79,wide?32.52:32.13,1.37,wide?2.57:2.14,6.34-.602*abs(j),cream,wide?3:2)
      for(const y of [24.38,31.72])box(0,y,1.4,y<25?32:27,.41,.59,limestone)
    })
  })


  for(const [first,last,early] of [[3,3,true],[4,7,false]])layer(first,last,()=>{
    const top=early?43.9:44.82,r=early?17.71:17.25
    cyl(0,(40.7+top)/2,0,r,top-40.7,brick,BRICK,r,120)
    for(let j=0;j<40;j++)at(0,0,0,j*turn/40,()=>{
      light(0,41.23,r,.98,top-41.57,cream,2)
      at(0,0,0,PI/40,()=>{
        box(0,42.62,r+.24,.89,3.48,1.48,ashlar)
        bar([0,top+.42,r-.32],[0,43.16,r+1.28],1.13,brick,BRICK,1.14)
        bar([0,top+.98,r-.32],[0,43.77,r+1.39],1.21,lead,ROOF,.18)
        box(0,41.14,r+.72,1.12,.24,.85,cream)
      })
    })
    cyl(0,top-.124,0,r+.16,.26,cream,STONE,r+.24,120)
    cap(0,top,0,r+.49,early?7.74:12.18,80)
  })
  layer(3,3,()=>cross(0,51.64,0,3.56))
  layer(4,5,()=>cross(0,57,0,3.56))
  // Portico surrounding the western court.
  if(!walk)layer(3,5,()=>{
    box(-70.27,-.105,0,41.38,.38,67.93,cream)
    function portico(w,n){
      arcade(w,n,0,5.18,.39,white,.88,1.3)
      for(let i=0;i<=n;i+=3)box(w*(i/n-.5),2.61,0,1.27,5.23,1.32,cream)
      box(0,3.56,-4.44,w,7.22,.74,brick,BRICK)
      for(let i=0;i<=n;i++){
        const x=w*(i/n-.5)
        box(x,3.56,-4.92,.58,7.21,.63,limestone)
        if(i<n)light(x+w/(2*n),2.72,-4.91,1.36,2.86,limestone,2)
      }
      box(0,7.12,-2.16,w+.73,.74,5.53,limestone)
      box(0,7.56,-2.16,w+.97,.22,5.84,lead,ROOF)
    }
    at(-86,0,0,PI/2,()=>portico(67.41,18))
    for(const s of signs)at(-67.69,0,29.49*s,s>0?PI:0,()=>portico(36.76,9))
    for(const s of signs){
      box(-88.29,3.57,s*33.76,4.87,7.23,.79,brick,BRICK)
      at(-88.39,0,s*34.21,s===1?0:PI,()=>light(0,2.72,0,1.34,2.86,limestone,2))
    }
    at(-90.86,0,0,-PI/2,()=>{
      box(0,4.03,0,12.84,8.42,3.22,limestone)
      for(const j of [-1,0,1])light(3.94*j,.31,1.68,2.69,5.43,white,2,true)
      flat(13.57,3.38,8.44)
    })
    cyl(-67,.31,0,4.42,.45,limestone)
    cyl(-67,.56,0,3.73,.42,white)
    cyl(-67,.795,0,3.46,.12,0x4e8282)
    cyl(-67,1.51,0,.44,1.31,white)
    cyl(-67,2.21,0,.5,.61,white,STONE,1.76)
  })
  layer(3,7,()=>{
    // Circular treasury by the north-east corner.
    at(28,0,-39.47,0,()=>{
      cyl(0,6.61,0,7.14,13.66,old,BRICK,7.14,40)
      for(let j=0;j<10;j++)at(0,0,0,j*turn/10,()=>light(0,7.18,7.18,1.11,3.63))
      cyl(0,13.53,0,7.41,.4,cream,STONE,7.41,40)
      cap(0,13.78,0,7.49,4.9,20)
    })
    at(-33.15,0,40.33,0,()=>{
      box(0,4.64,0,14.5,9.61,13,brick,BRICK)
      flat(14.5,13,9.53)
      cyl(0,10.51,0,6.37,2.03,cream,STONE,6.37,8)
      cap(0,11.59,0,6.63,4.46,20)
      for(const s of signs)at(0,0,0,s*PI/2,()=>{
        for(const j of [-1,0,1])light(3.62*j,2.78,7.31,1.72,4.6)
      })
      for(const j of [-1,0,1])light(3.52*j,.41,6.57,2.2,6.86,cream,2,true)
    })
  })
  layer(5,7,()=>{
    for(const s of signs){
      for(const e of signs){
        at(17.84*e,0,35.24*s,s===1?0:PI,()=>{
          for(const t of signs){
            box(t*2.51,9.8,2.57,2.1,19.85,7.73,ashlar)
            box(t*2.51,22.02,1.03,2.11,6.24,4.73,limestone)
            bar([t*2.51,25.83,-.23],[t*2.51,18.01,6.02],2.13,ashlar,STONE,3.28)
            bar([t*2.51,27.42,.68],[t*2.51,18.75,7.56],2.29,lead,ROOF,.31)
            for(const y of [2,11.6])box(t*2.51,y,2.58,2.28,.26,7.98,limestone)
          }
        })
      }
      for(const x of [11.41,25.82])at(38.24,0,x*s,PI/2,()=>{
        box(0,8.32,0,5.11,16.91,9.7,ashlar)
        box(0,18.26,-1.52,4.86,6.35,6.74,limestone)
        bar([0,22.34,-3],[0,14.34,4.63],5.13,ashlar,STONE,4.87)
        bar([0,25.92,-3.09],[0,16.03,6.4],5.22,lead,ROOF,.241)
        box(0,1.13,0,5.62,2.31,10.03,limestone)
      })
      for(const z of [10.86,24.61])at(-52.3,0,z*s,-PI/2,()=>{
        box(0,6.26,0,3.46,12.84,5.53,ashlar)
        box(0,14.33,.59,3.21,5.64,3.94,brick,BRICK)
        arch(-.1,14.86,0,1.19,.32,3.61,cream)
        bar([0,22.53,-9.15],[0,16.36,1.23],3.37,old,BRICK,3.07)
        bar([0,24.41,-9.17],[0,18.36,1.28],3.45,lead,ROOF,.34)
      })
    }
  })
  function minaret(x,z,r,redBrick,h){
    at(x,0,z,0,()=>{
      const stone=redBrick?red:white,k=redBrick?BRICK:STONE
      box(0,5.83,0,7.02,12.03,7.02,limestone)
      cornice(7,7,11.73)
      cyl(0,15.47,0,3.88,7.43,stone,k,r,12)
      cyl(0,(19+h)/2,0,r,h-19,stone,k,r*.86,24)
      for(const y of [18.66,19.13,h-3.14,h-2.71])cyl(0,y,0,r+.221,.239,cream,STONE,r+.221,24)
      for(let j=0;j<24;j++)at(0,0,0,turn*j/24,()=>{
        bar([0,19.12,r],[0,h-3.11,r*.86],.111,redBrick?old:limestone)
        box(0,h+.65,r+1.05,.139,1.51,.169,white)
      })
      for(let i=0;i<7;i++)cyl(0,h-2.29+i*.343,0,r-.22+i*.218,.361,i===6?white:limestone,STONE,r+.06+i*.218,24)
      cyl(0,h+.59,0,r+1,.91,cream,STONE,r+1,24)
      cyl(0,h+1.19,0,r+1.22,.21,white,STONE,r+1.22,24)
      cyl(0,h+4.51,0,r*.779,9.47,stone,k,r*.779,24)
      for(let j=0;j<8;j++)at(0,0,0,j*PI/4,()=>light(0,h+6.23,r*.778,.36,1.57,cream,1))
      cyl(0,h+9.13,0,r*.92,.49,cream)
      cyl(0,h+14.29,0,r,10.37,lead,ROOF,.089,28)
      finial(0,h+19.43,0,1.87)
    })
  }
  function tomb(x,z,r,h){
    at(x,0,z,PI/8,()=>{
      cyl(0,h*.42,0,r,h*.88,white,STONE,r,8)
      cyl(0,h*.842,0,r+.25,.41,limestone,STONE,r+.25,8)
      cyl(0,h*.925,0,r*.806,h*.193,cream,STONE,r*.806,16)
      for(let i=0;i<8;i++)at(0,0,0,(i+.5)*PI/4,()=>{
        for(const s of signs)light(s*r*.154,1.7,r*.926,1.28,h*.433)
      })
      cap(0,h,0,.84*r,.676*r,28)
      finial(0,h+.676*r,0,1.62)
    })
  }
  layer(6,6,()=>{
    // Surviving wings of the portico suggest the court's gradual loss.
    for(const s of signs){
      box(-61.23,1.11,s*32.91,21.72,2.68,.93,ashlar)
      for(let i=0;i<6;i++)column(-51.7-i*3.68,s*28.55,0,i<4?5.16:2.78,.43,cream)
      for(let i=0;i<3;i++)arch(-53.54-i*3.68,5.16,s*28.55,1.84,.44,.91,brick,BRICK,1.37)
    }
  })
  layer(6,7,()=>{
    minaret(39.6,37.3,2.23,true,41.1)
    minaret(40,-36.56,1.96,false,42.63)
    for(const s of signs)minaret(-47.7,37.92*s,2.53,false,43.32)
    finial(0,57,0,3.73)
    tomb(20,52,10.81,12.11)
    tomb(-2,53,10.29,10.93)
  })
  layer(7,7,()=>{
    tomb(-21,54,8.49,9.1)
    if(walk)return
    // The pointed roof of Mahmud I's fountain in the western courtyard.
    at(-61.5,0,19,0,()=>{
      cyl(0,.08,0,7.51,.47,limestone)
      cyl(0,1.5,0,3.64,2.91,cream)
      for(let i=0;i<8;i++)at(0,0,0,i*PI/4,()=>column(0,5.62,0,5.63,.279,white))
      cyl(0,5.88,0,7.98,.61,bronze,WOOD,8.16,8)
      cyl(0,6.93,0,8.19,1.56,lead,ROOF,3.66,8)
      cap(0,7.72,0,3.73,2.91,16)
      finial(0,10.63,0,1.62)
    })
  })
  return groups
}

// Keep the interactive construction study independent of the material
// and collision pipeline used by the full-scale surrounding scene.
export function elevationSkin(year){
  return build(null,null,null,year===537?3:year===1453?5:7)
}


export function evolution(canvas,manual=false){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:true})
  renderer.localClippingEnabled=true
  renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-90,90,60,-60,1,600)
  const light=new T.DirectionalLight(0xffe9c9,3.71)
  light.position.set(96,104,-48);light.castShadow=true
  Object.assign(light.shadow.camera,{left:-111,right:111,bottom:-105,top:105,near:1,far:342})
  light.shadow.camera.updateProjectionMatrix()
  light.shadow.mapSize.setScalar(min(renderer.capabilities.maxTextureSize,2048))
  light.shadow.normalBias=.105;light.shadow.bias=-.00012
  const rim=new T.DirectionalLight(0xffe3c4,1.37)
  rim.position.set(-82,36,52)
  scene.add(new T.HemisphereLight(0xe9edff,0xcfb09b,1.26),light,rim)
  const backdrop=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    depthWrite:false,depthTest:false,
    vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:'varying vec2 p;void main(){float q=exp(-1.9*dot(p,p));gl_FragColor=vec4(mix(vec3(.060,.057,.053),vec3(.249,.218,.183),q),1.);}'
  }))
  backdrop.frustumCulled=false;backdrop.renderOrder=-10;scene.add(backdrop)
  const base=new T.Mesh(new T.PlaneGeometry(640,640),new T.ShadowMaterial({opacity:.19}))
  base.position.y=-3.41;base.rotation.x=-PI/2;base.receiveShadow=true
  scene.add(base)
  const grain=noiseTexture(),facing={value:0,collapse:{value:0}},groups=build(scene,grain,facing)
  const ghost=earlierChurch(scene)
  const state={a:.79,b:.445,k:1,x:0,y:0,z:0},to={...state}
  let autoCenter=0,fitHeight=0
  let stage=-1,moved=false,id=0,w=1,h=1,dead=false,prev=performance.now(),dirty=true
  const pointer=new Map()
  function resize(){
    w=max(1,canvas.clientWidth);h=max(1,canvas.clientHeight)
    renderer.setPixelRatio(min(2,devicePixelRatio,2592/max(w,h)))
    renderer.setSize(w,h,false);dirty=true
  }
  function reset(){
    const early=stage===0
    Object.assign(to,{a:early?.45:.78,b:early?.937:stage===1?.617:.451,k:1,
      x:0,y:0,z:0})
    moved=false;dirty=true
  }
  function show(index){
    const first=stage===-1
    stage=min(7,max(0,index|0))
    if(!moved)reset()
    if(first){Object.assign(state,to);facing.value=[0,0,0,1,1,.326,.225,0][stage]}
    for(const g of groups){
      g.on=stage>=g.start&&stage<=g.end
      if(first)g.t=+g.on
      if(!g.on&&g.end<stage)g.t=0
      g.mesh.visible=g.t>0
      g.plane.constant=g.on?g.max:g.min
    }
    renderer.shadowMap.needsUpdate=true;dirty=true
  }
  function illustrate({bearing,elevation,scale,cut=0,outline=false,burn=0,follow=false}={}){
    facing.collapse.value=cut
    ghost(outline,burn)
    if(follow&&!moved){
      const turn=Math.PI*2
      const a=bearing+turn*Math.round((state.a-bearing)/turn)
      Object.assign(to,{a,b:elevation,k:scale,x:0,y:0,z:0})
    }
    dirty=true
  }
  function zoom(factor){to.k=max(.6,min(4.8,to.k*factor));moved=true;dirty=true}
  function pair(){
    const [a,b]=pointer.values()
    return a&&b?hypot(a.x-b.x,a.y-b.y):0
  }
  function down(e){
    canvas.setPointerCapture(e.pointerId)
    pointer.set(e.pointerId,{x:e.clientX,y:e.clientY})
    canvas.style.cursor='grabbing'
  }
  function move(e){
    const old=pointer.get(e.pointerId)
    if(!old)return
    const dx=e.clientX-old.x,dy=e.clientY-old.y,length=pair()
    old.x=e.clientX;old.y=e.clientY
    if(length>0)zoom(pair()/length)
    else if(e.shiftKey||e.buttons===2){
      const s=(camera.top-camera.bottom)/h
      to.x-=dx*s*cos(to.a);to.z+=dx*s*sin(to.a);to.y+=dy*s
    }else{
      to.a-=dx*.008
      to.b=max(.075,min(PI*.497,to.b+dy*.0061))
    }
    moved=true;dirty=true
  }
  function up(e){pointer.delete(e.pointerId);if(!pointer.size)canvas.style.cursor='grab'}
  function wheel(e){e.preventDefault();zoom(Math.exp(-max(-165,min(165,e.deltaY))*.00172))}
  const events={pointerdown:down,pointermove:move,pointerup:up,pointercancel:up,lostpointercapture:up,wheel,contextmenu:e=>e.preventDefault(),dblclick:reset}
  for(const [k,fn] of Object.entries(events))canvas.addEventListener(k,fn,{passive:false})
  const oldTouch=canvas.style.touchAction,oldCursor=canvas.style.cursor
  canvas.style.touchAction='none';canvas.style.cursor='grab'
  const observer=new ResizeObserver(resize);if(!manual)observer.observe(canvas)
  function draw(now){
    if(dead)return
    if(!manual)id=requestAnimationFrame(draw)
    const dt=min(.065,max(0,(now-prev)*.001));prev=now
    if(stage<0||!dirty||w<=1||h<=1)return
    dirty=false
    const finish=[0,0,0,1,1,.326,.225,0][stage]
    if(abs(facing.value-finish)>.001){
      facing.value+=(finish-facing.value)*(1-Math.exp(-dt*5.4));dirty=true
    }
    for(const key of Object.keys(state)){
      const diff=to[key]-state[key]
      if(abs(diff)<.00016)state[key]=to[key]
      else{state[key]+=diff*(1-Math.exp(-dt*12.7));dirty=true}
    }
    for(const g of groups){
      if(+g.on===g.t)continue
      g.t=saturate(g.t+dt*(g.on?1.36:-2.1))
      g.mesh.visible=g.t>0
      g.plane.constant=g.min+(g.max-g.min)*g.t*g.t*(3-2*g.t)
      renderer.shadowMap.needsUpdate=true;dirty=true
    }
    const {a,b,k,x,y,z}=state,aspect=w/h,late=stage>=6
    const length=late?132:151,depth=late?122:101
    const cx=late?-9:-22,cz=late?6.5:0
    const span=abs(cos(a))*length+abs(sin(a))*depth
    const tall=(abs(sin(a))*length+abs(cos(a))*depth)*sin(b)
    let upper=tall*.5
    const lower=-tall*.5-3.41*cos(b)
    const ux=-sin(a)*sin(b),uz=-cos(a)*sin(b),uy=cos(b)
    for(const g of groups)if(g.on)for(const p of g.envelope)
      upper=max(upper,(p.x-cx)*ux+(p.z-cz)*uz+p.y*uy)
    const desiredHeight=max(span/aspect,upper-lower)*1.086,desiredCenter=(upper+lower)*.5
    const ease=fitHeight?1-Math.exp(-dt*15):1
    autoCenter+=(desiredCenter-autoCenter)*ease
    fitHeight+=(desiredHeight-fitHeight)*ease
    if(abs(desiredHeight-fitHeight)+abs(desiredCenter-autoCenter)>.001)dirty=true
    const height=fitHeight/k
    Object.assign(camera,{left:-height*aspect/2,right:height*aspect/2,top:height/2,bottom:-height/2})
    const tx=cx+x+ux*autoCenter,ty=y+uy*autoCenter,tz=cz+z+uz*autoCenter
    camera.position.set(tx+248*sin(a)*cos(b),ty+248*sin(b),tz+248*cos(a)*cos(b))
    camera.lookAt(tx,ty,tz);camera.updateProjectionMatrix()
    renderer.render(scene,camera)
  }
  if(!manual){resize();id=requestAnimationFrame(draw)}
  function shot(i,a,b,k,width,height){
    if(!manual)throw Error('Requires a manual clock')
    if(width!==w||height!==h){
      w=width;h=height;renderer.setPixelRatio(1);renderer.setSize(w,h,false)
      fitHeight=0
    }
    moved=true
    if(i!==stage)show(i)
    Object.assign(state,{a,b,k});Object.assign(to,state)
    dirty=true;draw(prev+1000/30)
  }
  function dispose(){
    dead=true;cancelAnimationFrame(id);observer.disconnect()
    for(const [k,fn] of Object.entries(events))canvas.removeEventListener(k,fn)
    canvas.style.touchAction=oldTouch;canvas.style.cursor=oldCursor
    scene.traverse(obj=>{obj.geometry?.dispose();obj.material?.dispose()})
    grain.dispose();light.shadow.dispose();renderer.dispose()
  }
  function capture(callback){
    renderer.render(scene,camera)
    canvas.toBlob(callback,'image/jpeg',.97)
  }
  return {show,resize,dispose,reset,zoom,capture,shot,illustrate}
}
