import * as T from 'three'
import {streetside,motion,streetHeight} from './streetLife.js'
import {makeFigures} from './streetFigures.js'

const vertexShader=`
attribute vec4 tint;
varying vec3 P,N;varying vec2 U;varying vec4 shade;
void main(){
  P=(modelMatrix*vec4(position,1.)).xyz;
  N=mat3(modelMatrix)*normal;
  shade=tint;U=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
const surface=`
uniform sampler2D facesMap,linensMap;
vec2 cell(vec2 uv,float i){
  return (vec2(mod(i,2.),1.-floor(.5*i))+.009+.982*uv)*.5;
}
void main(){
  vec3 v=normalize(cameraPosition-P);
  vec3 n=normalize(N);if(dot(v,n)<0.)n=-n;
  float dist=distance(P,cameraPosition);
  float k=floor(shade.a+.2);
  vec3 a=shade.rgb;
  float metal=0.,skin=0.;
  if(k==17.){
    a*=texture2D(facesMap,cell(vec2(fract(U.x),U.y),floor(U.x))).rgb;skin=1.;
  }else if(k==30.){
    a*=texture2D(linensMap,cell(U,3.)).rgb;skin=1.;
  }else if(k==33.){skin=1.;a*=vec3(.95,.86,.79);}
  else if(k==31.)a*=texture2D(linensMap,cell(vec2(.02+.108*U.y,fract(U.x*4.)),2.)).rgb*1.18;
  else if(k==16.){
    vec2 uv=1.-abs(fract(U*vec2(1.05,.535))*2.-1.);
    bool pale=a.r>.61;
    vec3 wool=texture2D(linensMap,cell(uv,pale?0.:1.)).rgb;
    a*=mix(vec3(1.),wool*(pale?1.32:2.4),.63);
    a*=.96+.108*noise(U*vec2(144.,252.));
  }else if(k==3.)metal=.68;
  else if(k==19.)a*=.59+.23*noise(U*34.);
  else if(k==20.){
    a*=.936+.078*noise(U*vec2(13.,96.))+.039*noise(U*198.);
    metal=.046;
  }
  float alt=smoothstep(.01,.36,sun.y);
  vec3 sunTint=mix(vec3(1.53,.616,.281),vec3(1.14,.951,.747),alt);
  float lit=illumination(P,n);
  float nl=max(0.,dot(n,sun));
  vec3 hemi=mix(vec3(.197,.166,.141),vec3(.48,.62,.872),.5+.5*n.y);
  vec3 ambient=hemi*(.49+.47*smoothstep(.0,.74,P.y-floorAltitude));
  vec3 surface=pow(max(vec3(.005),a),vec3(2.12));
  vec3 light=ambient+sunTint*lit*(.82+1.36*alt)*nl;
  vec3 col=surface*light;
  float rim=pow(1.-max(.0,dot(v,n)),3.);
  col+=lit*sunTint*(.028+.067*skin)*rim*max(0.,-dot(v,sun));
  col+=surface*skin*vec3(.154,.051,.017)*lit;
  col+=vec3(.36,.41,.48)*(.011+metal*.63)*rim;
  col+=lit*sunTint*(.012+.047*skin+metal*.47)*pow(max(0.,dot(normalize(v+sun),n)),36.);
  for(int i=0;i<3;i++){
    vec3 l=lanterns[i]-P;
    float d=dot(l,l);
    if(d<4.)col+=a*vec3(.396,.135,.034)*(.32+max(0.,dot(normalize(l),n)))*(.9+.065*sin(time*15.))*(1.-smoothstep(.39,4.,d))/(.1+d);
  }
  vec3 haze=vec3(.287,.371,.49)+vec3(.37,.187,.088)*pow(max(dot(-v,sun),0.),3.);
  gl_FragColor=vec4(mix(col,haze,1.-exp(-.00054*dist))*max(.36,daylight),1.);
}`

export function residents(renderer,U,base,cityShader){
  const scene=new T.Scene(),pool=new Map(),near=[],eyeCache=new T.Vector3()
  scene.name='1453 · Residents';scene.visible=false
  const mat=new T.ShaderMaterial({
    vertexShader,fragmentShader:cityShader.slice(0,cityShader.indexOf('void main(){'))+surface,
    side:T.DoubleSide,uniforms:{...U,facesMap:base.facesMap,linensMap:base.linensMap}
  })
  const create=makeFigures(mat)
  const occluders=new T.WebGLRenderTarget(1024,1024,{format:T.RedFormat,
    depthTexture:new T.DepthTexture(1024,1024,T.UnsignedIntType)})
  const depth=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide})
  const shadowEye=new T.OrthographicCamera(-23,23,23,-23,.1,118)
  U.residentMap={value:occluders.depthTexture}
  U.residentSpace={value:new T.Matrix4()}
  U.hasResidents={value:0}
  U.feet={value:Array.from({length:12},()=>new T.Vector3())}
  let records,visible=false,last=-1
  function enable(state){
    visible=state
    if(!state){near.length=0;scene.visible=false;U.hasResidents.value=0}
  }
  function update(index,eye,open,time){
    scene.visible=false;U.hasResidents.value=0;near.length=0
    if(!visible||!open||index.year!==1453)return
    if(!records){
      records=streetside(index)
      index.residents=near
    }
    const dt=last<0?0:Math.min(.12,Math.max(0,time-last))
    last=time
    for(const row of pool.values())row.used=0
    const candidates=[]
    for(const b of records){
      if(Math.abs(b.x-eye.x)>85+b.length||Math.abs(b.z-eye.z)>85+b.length)continue
      const clock=time-(b.waited||0)
      let at=motion(b,clock)
      let d=Math.hypot(at.x-eye.x,at.z-eye.z)
      if(d>82)continue
      // A passerby stops short and resumes only after the visitor steps aside.
      if(b.line&&d<1.19){
        const prior=motion(b,clock-dt)
        if(Math.hypot(prior.x-eye.x,prior.z-eye.z)>d+.00001){
          b.waited=(b.waited||0)+dt
          at=prior
          d=Math.hypot(at.x-eye.x,at.z-eye.z)
        }
      }
      if(d<.42)continue
      if(b.line)at.stride*=T.MathUtils.smoothstep(d,1.19,1.72)
      at.y=streetHeight(at.x,at.z)
      candidates.push({at,b,d})
    }
    candidates.sort((a,b)=>a.d-b.d)
    let foot=0
    for(const {at,b,d} of candidates.slice(0,30)){
      if(!pool.has(b.kind))pool.set(b.kind,{objects:[],used:0})
      const row=pool.get(b.kind)
      let actor=row.objects[row.used++]
      if(!actor){
        actor=create(b.kind)
        row.objects.push(actor);scene.add(actor.root)
      }
      actor.root.visible=true
      actor.pose(at,b,time,eye)
      if(foot<12){
        // Track both actual soles, including a lifted foot on the swing.
        actor.root.updateMatrix()
        for(const shoe of actor.shoes)U.feet.value[foot++].set(0,.004,.037)
          .applyMatrix4(shoe.matrix).applyMatrix4(actor.root.matrix)
      }
      if(d<3)near.push(at)
    }
    for(const row of pool.values())for(let j=row.used;j<row.objects.length;j++)row.objects[j].root.visible=false
    if(!candidates.length)return
    scene.visible=true
    if(candidates[0].d>37)return
    while(foot<12)U.feet.value[foot++].set(0,-300,0)
    // Moving silhouettes have their own depth pass. Static architecture and
    // distant shores remain in the two cached cascades.
    eyeCache.copy(eye);eyeCache.y=U.floorAltitude.value+.9
    shadowEye.position.copy(eyeCache).addScaledVector(U.sun.value,55)
    shadowEye.lookAt(eyeCache);shadowEye.updateMatrixWorld()
    U.residentSpace.value.multiplyMatrices(shadowEye.projectionMatrix,shadowEye.matrixWorldInverse)
    renderer.setRenderTarget(occluders)
    scene.overrideMaterial=depth
    renderer.render(scene,shadowEye)
    scene.overrideMaterial=null
    U.hasResidents.value=1
  }
  return {scene,enable,update}
}
