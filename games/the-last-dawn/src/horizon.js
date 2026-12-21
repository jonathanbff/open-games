import * as T from 'three'
import {Model,PI,cos,sin,rng} from './model.js'
import {world,portAngle,banks} from './peninsula.js'
import {hornTraffic} from './port.js'

// Distant, non-walkable Galata. The rising north bank is in world space
// so the tower shifts against the quays as the observer walks west.
const towerW=840,towerD=469
const coast=w=>-1435-.226*(w-635)-.00014*(w-635)**2+32*sin(w*.007)
function altitude(w,d){
  return -26+Math.min(1,Math.max(d,0)/530)*(39+25*cos(.0021*(w-830))+7*sin(.013*w)+5*sin(.026*d))+.014*d
}
export function northShore(year,U){
  const m=new Model(),group=new T.Group(),r=rng(304),modern=year===2026
  m.patch=3000
  m.surface(165,24,(u,v)=>{
    const w=-950+u*4440,d=v*1070-6,[x,z]=world(w,coast(w)-d)
    return [x,v===0?-34:altitude(w,d),z]
  },'turf',0x667045)
  for(let i=0;i<1930;i++){
    const w=-726+r()*3670,d=17+r()**1.43*983
    const y=altitude(w,d),[x,z]=world(w,coast(w)-d)
    const built=modern||Math.abs(w-775+d*.2)<(year===537?395:687)-d*.27
    const green=!built||r()<(year===537?.6:modern?.13:.29)
    if(green){
      const h=6+r()*14
      m.cyl(x,y+h*.27,z,2+r()*5,h,'turf',r()<.5?0x31452f:0x545838,.6,5)
    }else{
      const h=(modern?11:5)+r()*(modern?21:12),l=13+14*r(),b=8+12*r()
      const tint=[0xedddc3,0xb88761,0xd1bead,0xbba786,0xf6e3c8,0xbebbaa][Math.floor(r()*6)]
      m.at(x,y,z,r()*.78-.12,()=>{
        m.box(0,h/2-4,0,l,h+8,b,'house',tint)
        if(!modern||r()>.42)m.box(0,h,0,l+.9,3.1,b+.9,'shingles',r()>.5?0xa84c32:0x82422e)
      })
    }
  }
  if(year!==537){
    const [x,z]=world(towerW,coast(towerW)-towerD),Y=altitude(towerW,towerD),h=modern?49:44
    m.at(x,Y,z,portAngle,()=>{
      m.cyl(0,h/2-5,0,9.3,h+10,'masonry',0xd3c4ab,8.1,18)
      for(const y of [h-11,h])m.cyl(0,y,0,9.4,2,'ashlar',0xead5ae,9.7,18)
      if(modern)m.cyl(0,h+10,0,10,19.7,'lead',0x454b4c,.07,18)
      else for(let i=0;i<14;i++)m.box(8.9*sin(i*PI/7),h+1.7,8.9*cos(i*PI/7),2.4,3.2,2.4,'masonry',0xd3c4ab)
      for(let i=0;i<14;i++)m.panel(8.52*sin(i*PI/7),h-5,8.52*cos(i*PI/7),2.23,6,'pane',0x251b15,i*PI/7)
    })
  }
  // Project the skyline into the last band of the depth range without
  // widening the street camera or drawing every neighbourhood.
  const material=new T.ShaderMaterial({side:T.DoubleSide,uniforms:U,
   vertexShader:`attribute vec4 tint;varying vec4 paint;varying vec3 N,P;
    void main(){N=normal;paint=tint;P=position;
      gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      float z=gl_Position.w;
      gl_Position.z=z*(1.000045-.19/(max(1.,z)+560.));
    }`,
   fragmentShader:`varying vec4 paint;varying vec3 N,P;uniform float daylight;uniform vec3 sun;
    void main(){
      float d=length(P-cameraPosition);
      vec3 L=normalize(P-cameraPosition),albedo=paint.rgb;
      if(paint.w>68.)albedo*=1.-.35*step(.53,fract((P.x+P.z)*.31))*step(.45,fract(P.y*.27));
      vec3 c=albedo*albedo*(vec3(.29,.34,.44)+vec3(.76,.49,.265)*max(0.,dot(normalize(N),sun)));
      float glare=pow(max(0.,dot(L,sun)),4.);
      vec3 haze=vec3(.496,.505,.564)+glare*vec3(.55,.224,.105);
      c=mix(c,haze,.37+.46*smoothstep(311.,2050.,d));
      gl_FragColor=vec4(c*max(.36,daylight),1.);
    }`})
  m.finish(g=>{
    const item=new T.Mesh(g,material)
    item.frustumCulled=false
    group.add(item)
  })
  return group
}
export function horn(m,year){
  hornTraffic(m,year)
  const now=year===2026,iron=0x353539
  for(let j=-31;j<=31;j++){
    const z=x=>banks(682)[0]-banks(682+x)[0]
    const x=j*4
    const angle=-Math.atan2(z(x+2)-z(x-2),4)
    m.at(x,0,z(x),angle,()=>{
      m.box(0,-.47,-.09,4.08/cos(angle),1.17,.59,'masonry',0xcdbda7)
      if(j%2===0){
        m.cyl(0,.33,-.165,.166,.72,now?'iron':'timber',now?iron:0x614631,.162,9)
        for(const y of [.25,.53])m.cyl(0,y,-.165,.18,.087,'iron',iron,.18,9)
        if(!now&&j%3===0)for(let n=0;n<4;n++)m.ring(0,.15+n*.042,-.165,.21,.03,'linen',0xaf8857,14)
      }
      if(now)for(const y of [.54,.91])m.box(0,y,-.165,4.09/cos(angle),.057,.061,'iron',iron)
    })
  }
}

