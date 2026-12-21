import * as T from 'three'
import {world,level} from '../../src/peninsula.js'
export const A=33.5*Math.PI/180
export const at=(w,h,s)=>{let [x,z]=world(w,s);return [x,level(4557,1380)+h,z]}
export function siege(city){
 const g=new T.Group()
 city.add(g);g.rotation.y=A;g.position.set(...at(4608,5.5,1380))
 let seed=6657
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const p=document.createElement('canvas')
 p.width=p.height=512
 const c=p.getContext('2d')
 const img=c.createImageData(512,512)
 for(let i=0;i<img.data.length;i+=4){img.data[i]=rand()*255;img.data[i+1]=rand()*255;img.data[i+2]=rand()*255;img.data[i+3]=255}
 c.putImageData(img,0,0)
 const tex=new T.CanvasTexture(p)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 let flash={value:0}
 function mat(k,flag=false){
   return new T.ShaderMaterial({uniforms:{flash,tex:{value:tex},tint:{value:new T.Color(k)}},side:T.DoubleSide,
    vertexShader:`varying vec3 P,N,L;varying vec2 V;
    void main(){P=(modelMatrix*vec4(position,1.)).xyz;N=normalize(mat3(modelMatrix)*normal);L=position;V=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform vec3 tint;uniform sampler2D tex;uniform float flash;varying vec3 P,N,L;varying vec2 V;
    float noise(vec2 p){
      vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return texture2D(tex,(a+f+.5)/512.).x;
    }
    void main(){
      vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
      vec3 v=normalize(cameraPosition-P);
      vec2 uv=V*vec2(10.,29.);
      float rust=noise(uv*2.)+.46*noise(uv*5.)+.37*noise(uv*13.)+.13*noise(uv*82.);
      vec3 grit=texture2D(tex,uv*.36).rgb-.5;
      n=normalize(n+grit*.154);
      vec3 l=normalize(vec3(-.65,.23,-.42));
      float shine=pow(max(dot(reflect(-v,n),l),0.),27.);
      float rim=pow(1.-max(0.,dot(n,v)),3.);
      float d=max(dot(l,n),0.);
      vec3 a=tint*(.43+.52*rust+.21*grit.y);
      ${flag?`float edge=min(V.y,1.-V.y);float r=length((V-vec2(.36,.51))*vec2(1.7,1.));
      if((edge<.06&&edge>.048)||(edge<.033&&edge>.018)||(r<.25&&length((V-vec2(.429,.526))*vec2(1.7,1.))>.195))a=vec3(.9,.51,.13);
      if(V.x>.98+grit.y*.04||abs(V.y-.5)<max(0.,(V.x-.61)*1.19))discard;
      d=.27+.55*abs(dot(n,l));shine*=.05;`:`a=mix(a,vec3(.011,.026,.022),smoothstep(.89,1.50,rust)*.87);
      float line=pow(abs(cos(V.x*87.9646)),32.);
      if(V.y<.19||V.y>.94)a*=.2;else a*=1.-.38*line;`}
      vec3 sky=vec3(.62,.72,.96)*(.174+.25*n.y);
      vec3 col=a*(max(sky,.036)+d*vec3(.85,.52,.34)+flash*vec3(5.,1.56,.21));
      col+=vec3(1.,.69,.34)*(shine*.52+rim*(.13+d*.71))+.023*max(0.,n.y);
      gl_FragColor=vec4(col,1.);
    }`})
 }
 const bronze=mat(0x593e26),bright=mat(0x906231),wood=mat(0x604031),cloth=mat(0x9b1915)
 const banner=mat(0xbc170e,true)
 let barrel=new T.Group()
 barrel.position.set(0,1.25,0);barrel.rotation.x=.112;g.add(barrel)
 const lathe=(group,data,m)=>{
   const mesh=new T.Mesh(new T.LatheGeometry(data.map(([y,x])=>new T.Vector2(x,y)),128),m)
   mesh.rotation.x=-Math.PI/2;group.add(mesh);return mesh
 }
 lathe(barrel,[[-2,.22],[-2,.38],[-1.85,.51],[-1.81,.54],[-1.73,.54],[-1.69,.48],[-1.6,.49],[-1.53,.55],[-1.51,.58],[-1.34,.58],[-1.28,.52],[-.48,.54],[-.31,.58],[-.16,.64],[.48,.65],[.6,.68],[.88,.67],[1.12,.626],[1.7,.596],[2.83,.568],[3.28,.591],[3.47,.635],[3.78,.633],[3.82,.602],[3.85,.465],[3.83,.393],[3.69,.36],[2.65,.36],[1.1,.36],[.4,.34]],bronze)
 for(let [p,r] of [[-.8,.555],[-.6,.56],[-.12,.66],[.12,.66],[.52,.68],[.77,.69],[.88,.687],[1.09,.646],[1.19,.642],[2.78,.59],[2.9,.59],[3.24,.61],[3.47,.649],[3.59,.644],[3.75,.646]]){
    lathe(barrel,[[p-.042,r-.04],[p-.027,r],[p,r+.009],[p+.028,r],[p+.046,r-.039]],bright)
 }
 const mesh=(obj,geom,m,x,y,z)=>{const part=new T.Mesh(geom,m);obj.add(part);part.position.set(x,y,z);return part}
 for(let i=0;i<38;i++){
   const ang=i*2*Math.PI/38
   const ring=mesh(barrel,new T.TorusGeometry(.052,.008,4,8),bright,.656*Math.sin(ang),.656*Math.cos(ang),-.327)
   ring.rotation.set(0,0,-ang);ring.rotateX(-Math.PI/2);ring.scale.y=2.05
 }
 for(const s of [-1,1])for(let j=0;j<3;j++)mesh(g,new T.BoxGeometry(.38,.24,6.7-j*.13),wood,s*(.48+.06*j),.42+j*.23,-.87)
 for(let i=0;i<12;i++)mesh(g,new T.BoxGeometry(2.54,.21,.41),wood,0,.25,1.96-i*.539)
 const flags=[]
 for(let [x,z,top,len] of [[-1.12,-4.5,4.52,2.39],[.61,-5.2,5.64,2.57],[-4.04,-11.8,4.51,2.38],[4.62,-14.1,5.9,3.01]]){
   const s=Math.sign(x)
   mesh(g,new T.CylinderGeometry(.029,.056,top,12),wood,x,top*.5,z)
   mesh(g,new T.SphereGeometry(.073,14,11),bright,x,top,z)
   mesh(g,new T.ConeGeometry(.053,.45,10),bright,x,top+.24,z)
   const flag=mesh(g,new T.PlaneGeometry(1,1,54,26),banner,x,top-.21,z)
   flags.push([flag.geometry,len,s])
 }
 return (clock)=>{
   g.visible=clock>=0
   if(!g.visible)return
   let t=Math.max(0,clock-.875)
   flash.value=clock<.875?0:6*Math.exp(-t*13)
   barrel.position.z=t>0?.285*(1-Math.exp(-29*t)):0
   for(const [geo,len,s] of flags){
     const pos=geo.attributes.position
     for(let i=0;i<pos.count;i++){
       const u=i%55/54,v=Math.floor(i/55)/26
       const a=clock*8-u*10+s+v*1.1
       pos.setXYZ(i,(.55*s+.19*Math.sin(a*.63))*u*len+.25*u*Math.sin(a),-v*len*.57-.12*u+.118*u*Math.sin(2*a+v),.61*u*len+.29*Math.sin(a)*u)
     }
     pos.needsUpdate=true;geo.computeVertexNormals()
   }
 }
}
