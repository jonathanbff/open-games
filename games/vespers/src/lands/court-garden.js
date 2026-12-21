import * as T from 'three'
import {seedRandom,spine,tau} from './court-batch.js'
const {sin,cos,abs,min,max,floor,sqrt,PI}=Math

// Eight botanical cutouts packed into a single mipmapped texture. Drawing
// individual lances, veins and petals keeps crowns lacy at the sky line.
function herbarium() {
  const N=252,W=N*4,H=N*2,px=new Uint8Array(W*H*4),rand=seedRandom(57011)
  let cell=0
  function leaf(x,y,a,w,h,k,colour=0xffffff,blade=true) {
    const C=cos(a),S=sin(a)
    const dx=abs(w*C)+abs(h*S),dy=abs(w*S)+abs(h*C)
    const left=max(4,floor(x-dx)),right=min(N-4,x+dx)
    const base=max(4,floor(y-dy)),top=min(N-4,y+dy)
    for(let v=base;v<=top;v++)for(let u=left;u<=right;u++){
      const s=((u-x)*C-(v-y)*S)/w, t=((v-y)*C+(u-x)*S)/h
      const edge=blade?abs(s)+t*t:s*s+t*t
      if(edge>1)continue
      const light=k*(.82+.111*t+.054*rand()+.141*(s>0)+.193*(abs(s)<.059))
      const p=4*((v+N*(cell>>2))*W+u+N*(cell&3))
      px[p]=min(255,(colour>>16)*light)
      px[p+1]=min(255,(colour>>8&255)*light)
      px[p+2]=min(255,(colour&255)*light)
      px[p+3]=255
    }
  }
  for(cell=0;cell<3;cell++) {
    const cypress=cell===1
    leaf(126,109,0,2.66,118,.51)
    for(const side of [-1,1])for(let j=0;j<9;j++) {
      const y=25+j*22+rand()*11
      const a=side*(.58+.573*rand())
      const len=(.68+rand()*.32)*(84-j*3.8)
      leaf(126+sin(a)*len*.5,y+cos(a)*len*.5,a,1.881,len*.57,.65)
      const n=cypress?28:7
      for(let i=0;i<n;i++) {
        const x=126+sin(a)*len*i/n
        const h=y+cos(a)*len*i/n
        const b=a+(.33+rand()*.64)*(i%2?-1:1)
        const r=(cypress?6:12.7)*(1+rand()*.83)
        const bright=.51+.47*(i/n)+rand()*.31
        leaf(x+sin(b)*r*.8,h+cos(b)*r*.8,b,cypress?2.9:cell===2?4.4:8.3,r,bright)
      }
    }
    for(let i=0;i<8;i++)leaf(126+rand()*17-8,208+i*2,rand()-.5,4,20,1)
  }
  cell=3
  for(let j=0;j<8;j++){
    const a=(rand()-.5)*.72,h=88+rand()*93,x=67+118*rand()
    leaf(x+h*sin(a)*.5,5+h*cos(a)*.5,a,1.61,h*.59,.8,0x8ba849)
    for(let i=0;i<9;i++){
      const b=a+(i%2?.67:-.67),d=h*.093*i
      leaf(x+sin(a)*d+sin(b)*18,7+cos(a)*d+cos(b)*18,b,4.6,22,.69+rand()*.46,0x89a559)
    }
    for(let i=0;i<19;i++){
      const d=h+3*i
      leaf(x+sin(a)*d+(i%2?6:-6),7+cos(a)*d,a+(i%2?.56:-.56),4.86-i*.138,7,.72+rand()*.43, i<10?0x7652d1:0xaba4ff,false)
    }
  }
  cell=4
  for(let j=0;j<7;j++){
    const count=13-j,r=81-j*12
    for(let i=0;i<count;i++){
      const a=tau*((i+rand()*.32)/count+j*.265)
      leaf(126+r*sin(a),126+r*cos(a),a+rand()*.47,35-3.7*j,37-j*4.1,
        1.27-.077*j-rand()*.197,0xffffff,false)
    }
  }
  for(let i=0;i<18;i++)leaf(126+rand()*17-8,126+rand()*17-8,rand(),2,4,1.13,0xffc647)
  cell=5
  for(let j=0;j<109;j++) {
    const a=(rand()-.5)*1.5,x=55+rand()*138,h=25+rand()*96
    leaf(x+sin(a)*h,cos(a)*h,a,2+rand()*4,h,.39+rand()*.83)
  }
  cell=6
  for(let j=0;j<6;j++){
    const a=(j-2.5)*.125,x=64+j*23,h=145+rand()*76
    for(let i=0;i<44;i++){
      const s=rand(),w=4+17*(1-s)
      leaf(x+sin(a)*h*s+w*(rand()*2-1),cos(a)*h*s,rand()-.5,w*.67,w*.82,.51+rand()*.721,0xffffff,false)
    }
  }
  cell=7
  for(let j=0;j<6;j++) {
    const a=(j-2.5)*.089,x=48+j*29,h=101+rand()*117
    leaf(x+sin(a)*h/2,cos(a)*h/2,a,1.66,h*.65,.68)
    for(let i=0;i<22;i++){
      const b=(i%2?.64:-.64)+a
      leaf(x+sin(a)*h*i/22+sin(b)*9,cos(a)*h*i/22+cos(b)*12,b,12.69,17,.5+rand()*.72,0xffffff,false)
    }
  }
  const tex=new T.DataTexture(px,W,H)
  tex.colorSpace=T.SRGBColorSpace
  tex.generateMipmaps=true
  tex.magFilter=T.LinearFilter
  tex.minFilter=T.LinearMipmapLinearFilter
  tex.needsUpdate=true
  return tex
}

export function garden(g,m) {
  const {quad,lathe,oval,grid,tube,box}=g,rand=seedRandom(101643)
  const time={value:0}
  const greens=[0x538339,0x8aa736,0x92a545,0xbdc34a,0x689055,0x40813e,0x82ab41]
  const petal=[0xdc2b46,0xf95566,0xffe89d,0xffe6cc,0xffac8e]
  const pick=a=>a[floor(rand()*a.length)]
  const leaves=new T.MeshLambertMaterial({
    map:herbarium(),alphaTest:.385,name:'Leaves, flowers and needles'
  })
  leaves.onBeforeCompile=shader=>{
    shader.uniforms.breeze=time
    shader.vertexShader='uniform float breeze;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float wave = position.z*.96 + breeze*1.48;
      float wind = sin(wave + position.y*1.73) + .54*cos(wave*1.725+position.x*2.);
      transformed.x += wind*min(.024,.015*position.y);
      transformed.z += sin(wave*.8+position.x*2.45)*.012;
    `)
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight += diffuseColor.rgb*.235;
      #include <opaque_fragment>
    `)
  }
  function spray(id,x,y,z,w,h,az,tilt,tint,k=1) {
    const u=(id%4)/4,v=(id>>2)/2
    const dx=.5*w*cos(az),dz=-.5*w*sin(az)
    const X=x+sin(az)*h*sin(tilt),Z=z+cos(az)*h*sin(tilt),Y=y+h*cos(tilt)
    if(id<=2) {
      // Camber each fan of leaves around its stem. Flank leaves face
      // different directions and take a different amount of skylight.
      const bend=.183*w
      grid(leaves,2,1,(a,b)=>{
        const bow=a===.5?0:bend*(.519+.637*b)
        return [x+(X-x)*b+(2*a-1)*dx-bow*sin(az)*cos(tilt),
          y+(Y-y)*b+bow*sin(tilt),z+(Z-z)*b+(2*a-1)*dz-bow*cos(az)*cos(tilt),
          u+a*.25,v+b*.5,.748+.419*b]
      },tint,k)
      return
    }
    quad(leaves,[x-dx,y,z-dz,u,v,.63],[x+dx,y,z+dz,u+.25,v,.63],
      [X+dx,Y,Z+dz,u+.25,v+.5,1.18],[X-dx,Y,Z-dz,u,v+.5,1.18],tint,k)
  }
  function bloom(x,y,z,r,tint) {
    const a=rand()*tau,b=rand()*.78+.19
    spray(4,x-r*sin(a)*sin(b),y-r*cos(b),z-r*cos(a)*sin(b),r*2,r*2,a,b,tint,1.14)
  }
  function bush(x,y,z,r,flowers=0) {
    oval(m.leaf,x,y+.24*r,z,r*.74,r*.71,r*.74,0x31542b,.72,7,4)
    const n=14+floor(r*12)
    for(let i=0;i<n;i++){
      const a=i*2.39996,t=rand()*1.23+.3
      const dx=sin(a)*sin(t),dz=cos(a)*sin(t)
      const h=.19+cos(t)
      spray(0,x+r*.32*dx,y+r*.38*h,z+r*.32*dz,r*(.79+rand()*.37),r*(.89+rand()*.32),a,t*.95,pick(greens),.82+rand()*.44)
      if(i<flowers)bloom(x+dx*r*1.05,y+r*(.39+cos(t)),z+r*1.05*dz,.047+rand()*.059,pick(petal))
    }
  }
  function cypress(x,z,h,r){
    const lean=(rand()-.5)*.26
    tube(m.bark,[[x,0,z,.129],[x+.044,1.3,z,.104],[x+lean,h*.84,z,.06]])
    const width=f=>r*powCup(f)*(.889+sin(f*18)*.07)
    function powCup(f){return Math.pow(Math.sin(PI*f),.39)*(1.22-.68*f)}
    grid(m.leaf,9,20,(u,f)=>[
      x+lean*f+sin(tau*u)*width(f),.53+h*f,z+cos(tau*u)*width(f),u,f,.48+.431*f
    ],0x274327,.6)
    const tints=[0x234c2d,0x3f622d,0x3b5629,0x375d32,0x466833,0x364f22]
    for(let i=0;i<223;i++) {
      const f=rand()*.975,a=i*2.3999
      const b=width(f)*(.716+rand()*.217)
      const l=(1-f*.6)*(.53+rand()*.618)
      spray(1,x+lean*f+sin(a)*b,.503+h*f,z+cos(a)*b,max(.235,b*1.19),l,a,rand()*.381+.119,pick(tints),.69+rand()*.5)
    }
  }
  const foliageSeed=seedRandom(1935)
  function orchard(x,z,size,flowers,reach,lift) {
    const t=rand()*.55-.27
    const limb=(X,Y,Z,r)=>[x+X*size,Y*size+lift*min(1,Y/1.44),z+Z*size,r*size]
    tube(m.bark,[limb(0,0,0,.193),limb(-.09,.48,.04,.108),limb(t,1.521,.1,.115),limb(t+.02,2.1,0,.078)],8,0x79604a)
    for(let j=0;j<7;j++){
      const a=2.39*j,l=.63+rand()*.471
      const X=t+sin(a)*l+reach*.54,Y=2.14+rand()*.829,Z=cos(a)*l
      const end=limb(X,Y,Z,.026)
      tube(m.bark,[limb(t,1.44,.11,.064),limb(t+X*.41,1.928,.08+Z*.376,.05),limb(X*.95,Y-.338,Z*.845,.039),end],6,0x604930)
      for(let q=0;q<3;q++) {
        const centre=limb(X+.51*sin(a+q)+.19*reach,Y+rand()*.527-.091,Z+.42*cos(a+q),.009)
        tube(m.bark,[end,centre],4,0x674d31)
        const [cx,cy,cz]=centre,r=size*(.42+rand()*.41)
        oval(m.leaf,cx,cy,cz,r*.54,r*.352,r*.495,flowers?0x7d803c:0x557a38,.911,6,4)
        for(let j=0;j<9;j++){
          const b=tau*foliageSeed(),tilt=.63+1.92*foliageSeed()
          const d=r*.54*sin(tilt)
          spray(2,cx+sin(b)*d,cy+r*.418*cos(tilt),cz+cos(b)*d,
            r*.744,r*.678,b,tilt,greens[floor(foliageSeed()*greens.length)],1.264)
        }
        for(let i=0;i<22;i++) {
          const b=i*2.3999,tilt=.23+rand()*2.28
          const dx=sin(b)*sin(tilt)*r,dz=cos(b)*sin(tilt)*r,dy=cos(tilt)*r*.76
          spray(i%3?0:2,cx+.35*dx,cy+.3*dy,cz+.35*dz,r,r*.92,b,tilt,pick(greens),.83+.39*rand())
          if(flowers && i%2===0){
            spray(6,cx+dx*.75,cy+dy*.92,cz+dz*.75,r*.45,r*.5,b,2.735,pick([0xff8290,0xf7acab,0xffcdcf,0xe55482]),1.16)
          } else if(!flowers && i%6===0){
            oval(m.fruit,cx+dx*.814,cy+dy*.91-.121,cz+dz*.85,.064,.074,.06,0xff9312,1.25,6,4)
          }
        }
      }
    }
  }
  function vase(x,z,h) {
    const clay=[[.241,0],[.261,.046],[.253,.106],[.179,.163],[.143,.269],[.288,.342],[.358,.489],[.379,.71],[.312,.932],[.28,.979],[.346,1.028],[.346,1.1],[.309,1.14],[.263,1.071],[.001,1.02]]
    lathe(m.clay,x,0,z,clay.map(([r,y])=>[r*h,y*h]),17,0xffd39f)
    for(let i=0;i<16;i++) {
      const a=tau*i/16
      oval(m.trim,x+.38*h*sin(a),.676*h,z+.38*h*cos(a),.018,.029,.018,0xe0ca99,1,5,3)
    }
    for(let i=0;i<32;i++) {
      const a=tau*rand(),b=rand()*1.67
      spray(0,x,1.057*h,z,h*.31,h*(.471+rand()*.28),a,b,pick(greens))
      if(i%3===0)spray(6,x+.291*h*sin(a),1.21*h,z+.291*h*cos(a),.342*h,h*(.31+rand()*.39),a,2.56,pick([0xff4a66,0xc91b49,0xf57a84]))
    }
  }

  for(const side of [-1,1]){
    for(let j=0;j<242;j++) {
      const s=rand()*40-5
      const x=spine(s)+side*(2.23+rand()*.682)
      const lavender=sin(s*.84+side)>.16
      bush(x,.073,-s,.229+rand()*.344,lavender?1:5)
      for(let i=0;i<5;i++){
        const dx=spine(s)+side*(2.05+rand()*.27)
        spray(5,dx,.064,-s+rand()*.52,.22+rand()*.51,.175+rand()*.36,rand()*tau,rand()*.69,pick(greens))
      }
      if(lavender)for(let q=0;q<5;q++)spray(3,x,.16,-s,.41+rand()*.29,.54+rand()*.53,rand()*tau,rand()*.59,0xffffff,1.27)
    }
    for(let i=0;i<165;i++){
      const s=rand()*40-4
      const near=spine(s)+side*3.37
      const x=near+(7.1*side-near)*rand()
      bush(x,.141,-s,.46+rand()*.5,i%4===0?4:0)
    }
    for(let i=0;i<7;i++){
      const s=i*6.14-2.68+rand()*.971
      const x=side*(5.66+rand()*.93)
      cypress(x,-s,5.1+rand()*3.48,.578+rand()*.271)
    }
    cypress(side*3.096,-35.102,6.76,.619)
    cypress(side*4.04,-36.41,7.85,.76)
    const places=side===-1?[1.84,9.04,18.5,25.9,32.77]:[4.26,12.953,21.74,29.96]
    places.forEach((s,i)=>{
      const approach=s>=21
      const x=spine(s)+side*((approach?5.17:s<10?4.21:3.76)+rand()*.413)
      const flowers=(i+(side===1?1:0))%2===0
      orchard(x,-s,flowers?1.307+rand()*.23:1.096,flowers,-side*(approach?.37:.86),approach?1.4:0)
    })
    for(const s of [3.48,14.079,24.527,31.02])
      vase(spine(s)+side*2.183,-s,.87+rand()*.253)
    // Cascades spilling over the arcade cornices, with intermittent gaps.
    for(let i=0;i<11;i++) {
      const z=5.72-i*4
      for(let j=0;j<24;j++) {
        const a=rand()*2.9-1.45
        const depth=.28+(1-abs(a)*.59)*(1.5+.6*sin(i*7))*rand()
        spray(7,side*(7.481-.244*rand()),5.748,z+a,.49+rand()*.56,depth,-side*PI/2,PI-.122,0x4e792e)
        if(j%3===0)spray(6,side*7.159,5.531,z+a,.458,.491+rand()*.754,-side*PI/2,PI-.155,0xad8eda,1.16)
      }
    }
    for(let i=0;i<120;i++) {
      const z=5-rand()*41
      spray(7,side*7.586,5.78,z,.738,.661,-side*PI/2,PI-.2,pick(greens))
    }
  }
  for(let i=0;i<44;i++) {
    const x=rand()*14-7
    if(abs(x)>1.367)bush(x,.13,-36.32+rand(),.66+rand()*.384,4)
  }
  // Petals caught between paving joints.
  for(let i=0;i<610;i++){
    const s=rand()*37-3,x=spine(s)+(rand()<.5?-1:1)*Math.pow(rand(),.394)*1.83
    const a=rand()*tau,r=.007+rand()*.019
    const pt=q=>[x+sin(q)*r,.007,-s+cos(q)*r]
    quad(m.fruit,pt(a),pt(a+1.83),pt(a+3.321),pt(a+4.586),pick([0xc8695c,0xe8b4b8,0xffcfc4,0xba8642]))
  }
  return t=>{time.value=t}
}
