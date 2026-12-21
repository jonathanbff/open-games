import * as T from 'three'

const TAU = Math.PI * 2
const {sin, cos, abs, sqrt, min, max, pow, floor} = Math
const sat = n => min(1,max(0,n))
const smooth = n => (n=sat(n),n*n*(3-2*n))
const byte = n => min(255,max(0,n))|0
const iron = 0, brass = 1, hide = 2, mail = 3, strap = 4
const white = [1,1,1], dark = [.33,.29,.27], black = [.09,.08,.08], edge = [1.38,1.35,1.28]
const shade = (n,c=white) => [n*c[0],n*c[1],n*c[2]]

function texture(data, w, h, color=false) {
  const t = new T.DataTexture(data,w,h)
  if (color) t.colorSpace = T.SRGBColorSpace
  t.magFilter = T.LinearFilter
  t.minFilter = T.LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.anisotropy = 4
  t.needsUpdate = true
  return t
}

function randomGrid(seed) {
  const grid = new Float32Array(65536)
  for (let i=0;i<grid.length;i++) {
    seed = (Math.imul(1664525,seed)+1013904223)>>>0
    grid[i] = seed / 4294967296
  }
  const at = (x,y) => grid[(x&255) | ((y&255)<<8)]
  return (x,y) => {
    const ix=floor(x), iy=floor(y), f=smooth(x-ix), g=smooth(y-iy)
    return (at(ix,iy)*(1-f)+at(ix+1,iy)*f)*(1-g)+(at(ix,iy+1)*(1-f)+at(ix+1,iy+1)*f)*g
  }
}

// One packed finish atlas for every rigid part. RGB, microsurface height,
// roughness and metalness all share the same spots of oxidation and wear.
let sharedMetal
function harnessMaterial() {
  if (sharedMetal) return sharedMetal
  const n = randomGrid(41703), size = 512
  const color=new Uint8Array(size*size*4), orm=new Uint8Array(color.length)
  for (let y=0;y<size;y++) for (let x=0;x<size;x++) {
    const i=(y*size+x)*4, finish=(x>>8)+2*(y>>8)
    const coarse=n(x*.037,y*.037), medium=n(x*.18,y*.18), fine=n(x,y)
    const scratch=max(0,n(x*.62,y*.06+x*.15)-.82)*5
    const pitted=max(0,.46-(.55*coarse+.26*medium+.19*fine))*2.7
    let r,g,b,rough,metal,height
    if (finish===mail) {
      const row=floor(y/5), u=((x+5*(row&1))%10)-5, v=(y%5)-2
      const d=sqrt((u+v*(row&1?.65:-.65))**2*.09+v*v*.17)
      const ring=sat(1-abs(d-1)*1.7)
      r=36+ring*(72+24*v)+fine*20; g=r*.98; b=r*.95
      rough=147+fine*40; metal=176; height=ring*167
    } else if (finish===hide) {
      // Oiled hide. The creases catch dirt while the high grain polishes
      // down where hands or a mail sleeve rub against the leather.
      const grain=n(.29*x+.74*medium,.42*y+.48*coarse)
      const crease=smooth((.105-abs(grain-.42))*10)*(.36+.64*medium)
      const wear=smooth((coarse+.51*medium-.81)*1.9)
      const fleck=max(0,fine-.91)*9
      r=65+31*coarse+17*fine+21*medium+scratch*32-21*crease+wear*23+fleck*12
      rough=163+fine*33+28*crease-32*wear;metal=0
      height=91+medium*27+fine*37-crease*53+scratch*22
      // The narrow strip at the bottom of the hide quadrant carries a
      // pair of saddle-stitched seams. Its long axis follows each strap.
      if(y>=466){
        const d=abs(488-y),x0=(x+floor(y/16)*3)%11
        const hole=smooth(2.1-abs(x0-1))*smooth(2-abs(d-13))
        const thread=smooth(1.4-abs(d-13+.1*(x0-5)))*smooth((x0-1)*1.5)*smooth(10-x0)
        const crease=smooth(2-abs(d-10))+.87*smooth(1.5-abs(d-16))
        r+=17*wear+24*smooth(d-17)-32*crease-54*hole+77*thread
        height+=64*thread-49*hole-56*crease
        rough+=31*thread-19*smooth(d-17)
      }
      g=r*.614+wear*6; b=r*.389+wear*6
    } else {
      const brush=n(x*.105,y*.91+x*.28+coarse)
      const score=smooth((abs(brush-.49)-.401)*14)
      const oxide=smooth((.45-coarse-.19*medium)*3.25)
      r=(finish===brass?163:141)+coarse*29+medium*19+fine*13+brush*11+scratch*44-69*pitted+score*18
      g=r*(finish===brass?.72:1)-34*pitted-10*oxide
      b=r*(finish===brass?.41:1.02)-46*pitted-17*oxide
      rough=83+52*medium+21*fine+19*brush-46*scratch+93*pitted-34*score+23*oxide
      metal=214-pitted*101-26*oxide
      height=125+coarse*30+fine*11-scratch*38-pitted*53-31*score
    }
    color[i]=byte(r); color[i+1]=byte(g); color[i+2]=byte(b); color[i+3]=255
    orm[i]=byte(height); orm[i+1]=byte(rough); orm[i+2]=byte(metal); orm[i+3]=255
  }
  const packed=texture(orm,size,size)
  sharedMetal = new T.MeshStandardMaterial({
    map:texture(color,size,size,true), bumpMap:packed, bumpScale:.0014,
    roughnessMap:packed, metalnessMap:packed, metalness:1, roughness:1,
    vertexColors:true, side:T.DoubleSide,
  })
  return sharedMetal
}

// Cross with splayed, notched ends and a pierced central lozenge.
function armsDistance(x,y) {
  const a=max(abs(x),abs(y)), b=min(abs(x),abs(y))
  const span=.172, radius=.036+.049*pow(sat((a-.065)/.105),1.75)
  const fork=max(0,.027-b)*.42
  const blade=max(b-radius,a-span+fork)
  const lozenge=abs(x)+abs(y)
  const star=max(abs(abs(x)-.079)+.58*abs(abs(y)-.078)-.013,
                 abs(abs(y)-.078)-.019)
  return min(max(min(blade,lozenge-.091),.018-lozenge),star)
}

const clothMats = {}
function mantleMaterial(kind) {
  if (clothMats[kind]) return clothMats[kind]
  const guide=kind!=='hero'
  const n=randomGrid(guide?1094:1723), w=guide?256:512,h=2*w
  const colors=new Uint8Array(w*h*4), grain=new Uint8Array(colors.length)
  const base={hero:[228,217,192],guard:[64,58,54],hound:[62,71,69],king:[123,35,31]}[kind]
  const dye=guide?[225,174,96]:[128,32,22]
  const mud=guide?[45,36,31]:[55,43,30]
  for (let y=0;y<h;y++) {
    const t=y/h
    for (let x=0;x<w;x++) {
      const u=x/w,i=(y*w+x)*4
      const a=n(x/65,y/76), b=n(x/18,y/16), c=n(x/4,y/5), f=n(x,y)
      const warp=n(x,y/25),weft=n(x/17,y),woven=(warp+weft+f-1.5)
      const fringe=1-t-.026*(1-n(x/11,418))-.011*f
      const margin=min(u,1-u)
      const seam=min(abs(margin-.023),abs(margin-.033),abs(t-.032))
      const thread=seam<.0019 && (y%9<6)
      const X=abs(u-.5)*.761,Y=(t-.312)*1.308
      const crown=min(abs(sqrt(X*X+Y*Y)-.094)-.012,max(X-.017,abs(Y+.035)-.168),
          max(abs(X-.095+Y*.27)-.013,abs(Y+.061)-.104))
      const d=(guide?crown:armsDistance(X,Y))+.008*(c+f-1)+.003*(b-.5)
      const bleach=smooth((c*.37+f*.33+b*.3-.58)*4.5)
      const stitch=(margin>.038&&margin<.049)||(margin>.061&&margin<.077&&abs(sin(137*t))>.475)
      const piping=!guide&&t>.086&&t<.113
      const welt=piping?smooth(2-abs(t-.099)*920):0
      const whipstitch=piping?smooth(1.4-abs(t-.094)*950)*smooth(2.8-abs((x%7)-3)):0
      const pigment=welt?.62*welt:stitch?(guide?.81:.59):sat(.71-d*360)*(1-.8*pow(f,7)*c)*(1-.36*pow(b,4))*(1-.52*bleach)
      const faded=.79+.17*a+.13*c+.085*woven
      const twill=sin(2.08*x+.94*y+b)*cos(1.54*y-.52*x)
      const relief=(d<0?18:0)+(thread?38:0)+37*woven+19*c+19*twill+44*whipstitch-36*welt
      let light=faded*(1-.17*(margin<.023))*(1-.11*(seam<.003))*(1+.16*thread)
      light*=1-.23*smooth(1-t*9)-.11*smooth((.11-margin)*10)
      light*=1+.034*twill+.13*whipstitch-.18*welt
      const soil=.56*a+.26*b+.18*c
      const splash=smooth((n(x/2.3,y/3)+.51*b-1.036)*7)*smooth((t-.46)*3)
      const dirty=sat(smooth((t-.578+(soil-.54)*.61+(f-.5)*.082)*2.6)
                       +.64*splash+.47*smooth((.33-soil)*5)+.2*smooth((.03-fringe)*28))
      const wear=sat((.012-fringe)*70)+sat((.023-margin)*33)
      for(let ch=0;ch<3;ch++) {
        const fabric=base[ch]+(dye[ch]-base[ch])*pigment
        colors[i+ch]=byte((fabric+(mud[ch]-fabric)*dirty)*light+wear*f*37)
      }
      const hole=smooth((t-.81)*5)*max(0,.37-b)*max(0,.33-c)
      colors[i+3]=fringe<0 || (hole>.023 && f>.12) || margin<.003*f ? 0:255
      grain[i]=byte(122+relief+41*dirty)
      grain[i+1]=grain[i+2]=grain[i]
      grain[i+3]=255
    }
  }
  const mat=new T.MeshStandardMaterial({
    map:texture(colors,w,h,true),bumpMap:texture(grain,w,h),bumpScale:.0015,
    side:T.DoubleSide, roughness:.95, alphaTest:.47,vertexColors:true
  })
  return clothMats[kind]=mat
}

// Parametric panels are baked into a single indexed mesh per bone. Y goes
// down through each profile, azimuth 0 is the wearer's back.
function bone(parent,x,y,z,name) {
  const joint=new T.Group()
  joint.name=name
  joint.position.set(x,y,z)
  parent.add(joint)
  const xyz=[],rgb=[],uv=[],idx=[]
  function surface(mat, tint, count, rows, fn) {
    let first=xyz.length/3
    const u0=(mat%2)*.5+.005,v0=(mat>>1)*.5+.005
    for (let j=0;j<=rows;j++) for (let i=0;i<=count;i++) {
      const u=i/count, v=j/rows
      const [x,y,z,tone=1]=fn(j,u,v)
      xyz.push(x,y,z); rgb.push(tint[0]*tone,tint[1]*tone,tint[2]*tone)
      if(mat===strap)uv.push(.005+.49*v,(469+38*u)/512)
      else uv.push(u0+.49*u,v0+(mat===hide?.397:.49)*v)
      if (i<count && j<rows) {
        const a=first+j*(count+1)+i,b=a+count+1
        idx.push(a,b,a+1,b,b+1,a+1)
      }
    }
  }
  function loft(mat,tint,rows,count=18,start=0,end=TAU) {
    surface(mat,tint,count,rows.length-1,(j,u)=>{
      const [y,rx,rz,cx=0,cz=0,sag=0,tone=1]=rows[j],t=start+(end-start)*u
      return [cx+sin(t)*rx,y-sag*cos(t)**2,cz+cos(t)*rz,tone]
    })
  }
  function band(mat,tint,y,rx,rz,h,cx=0,cz=0,sag=0,num=18) {
    loft(mat,tint,[
      [y+h*.5,rx-.005,rz-.005,cx,cz,sag,.62],
      [y+h*.5-.002,rx,rz,cx,cz,sag],
      [y-h*.5+.002,rx,rz,cx,cz,sag],
      [y-h*.5,rx-.005,rz-.005,cx,cz,sag,.4]
    ],num)
  }
  function stud(x,y,z,r=.006,mat=brass,tint=white) {
    surface(mat,tint,7,4,(j,u)=>{
      const a=j*Math.PI/4,d=r*sin(a)
      return [x+d*sin(TAU*u),y+r*cos(a),z+d*cos(TAU*u)]
    })
  }
  function studs(y,rx,rz,num,r=.005,cx=0,cz=0,sag=0,mat=brass,tint=white) {
    for(let i=0;i<num;i++) {
      const t=TAU*i/num
      stud(cx+sin(t)*rx,y-sag*cos(t)**2,cz+cos(t)*rz,r,mat,tint)
    }
  }
  function finish() {
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    g.setIndex(idx)
    g.computeVertexNormals()
    const mesh=new T.Mesh(g,harnessMaterial())
    mesh.castShadow=mesh.receiveShadow=true
    joint.add(mesh)
    return joint
  }
  return {joint,surface,loft,band,stud,studs,finish}
}

function greatHelm(body,guide) {
  const k=bone(body,0,.618,-.014,'Great helm')
  const steel=guide?[.44,.45,.45]:[.69,.68,.651]
  // Coif seen through the eye-slit and at the nape.
  k.loft(mail,dark,[[.22,.102,.125],[.11,.108,.119],[.013,.116,.121],[-.038,.13,.133]],28)
  k.loft(iron,steel,[
    [.315,.0001,.0001],[.313,.07,.077],[.306,.102,.117],
    [.301,.112,.126],[.296,.114,.128],[.275,.115,.129],
    [.214,.12,.136],[.190,.122,.14],[.187,.121,.14,0,0,0,.62],
    [.185,.114,.131,0,0,0,.35]
  ],40)
  k.loft(iron,steel,[
    [.188,.121,.14],[.165,.123,.14]
  ],28,-2.2,2.2)
  k.loft(iron,black,[[.199,.116,.134],[.157,.115,.13]],24)
  k.loft(iron,steel,[
    [.168,.116,.133,0,0,0,.45],[.166,.123,.142],[.164,.124,.142],
    [.124,.125,.144,0,-.002],[.063,.127,.144,0,-.005],
    [.031,.128,.145,0,-.007],[.023,.13,.147,0,-.008],
    [.014,.13,.148,0,-.008,0,.6],[.011,.124,.142,0,-.008,0,.25],
    [.009,.108,.124,0,-.008,0,.2]
  ],40)
  k.band(iron,edge,.295,.116,.13,.009,0,0,0,40)
  k.band(iron,dark,.262,.118,.132,.012,0,0,0,40)
  k.band(brass,white,.267,.119,.133,.004,0,0,0,40)
  k.band(iron,dark,.199,.124,.141,.022,0,0,0,40)
  k.band(iron,edge,.19,.125,.142,.006,0,0,0,40)
  k.band(iron,edge,.028,.132,.149,.008,0,-.008,0,40)
  k.band(iron,dark,.045,.131,.148,.018,0,-.007,0,40)
  // Rolled iron seams and vertical join plates.
  for (const side of [-1,1]) {
    const front=side===-1
    const widths=front?[.021,.017,.011,.012,.011,.015,.023]:[.014,.009,.009,.011,.01,.011,.014]
    const ys=[.295,.264,.21,.189,.166,.064,.027]
    const zs=[.132,.135,.142,.145,.145,.147,.151]
    k.surface(front?brass:iron,front?white:edge,6,6,(j,u)=>{
      const dx=(u*2-1)*widths[j]*side
      return [dx,ys[j],side*(zs[j]+.003*min(u*9,(1-u)*9,1)-dx*dx*3.2)-(j>4?.007:0),u===0||u===1?.36:1]
    })
    for (const j of [1,2,5]) k.stud(0,ys[j],side*(zs[j]+.003)-(j===5?.007:0),.0042,front?iron:brass)
    k.loft(iron,dark,[[.263,.119,.135],[.208,.123,.14],[.129,.127,.146],[.055,.129,.147]],3,side*1.49,side*1.49+.071)
    for (const y of [.087,.147,.235]) k.stud(side*(.132-y*.044),y,.004,.0045,iron,edge)
    for(let row=0;row<4;row++) for(let i=0;i<4;i++) {
      const a=side*(.225+i*.152+(row%2)*.065)
      k.stud(.125*sin(a),.08+row*.018,-.145*cos(a)-.003,.0048,iron,black)
    }
  }
  k.studs(.28,.115,.129,14,.0034,0,0,0,iron,edge)
  k.studs(.2,.124,.141,16,.0042,0,0,0,brass)
  k.studs(.045,.131,.148,18,.0043,0,-.007,0,iron,edge)
  // Small hammer-set peens along the lower plate join.
  for (const u of [-.42,-.22,.22,.42]) {
    k.stud(.124*sin(u),.152,.143*cos(u)-.001,.0037,iron,edge)
    k.stud(.129*sin(u),.064,.145*cos(u)-.005,.0035,iron,edge)
  }
  const helmet=k.finish()
  const g=helmet.children[0].geometry, p=g.attributes.position
  for(let i=0;i<p.count;i++) {
    // A raised dome over the brow band, with a rolled skirt at the nape.
    const y=p.getY(i)
    const crown=smooth((y-.182)/.141)
    const taper=1-.061*smooth((y-.082)/.15)-.172*crown
    const radial=min(1,(p.getX(i)**2+p.getZ(i)**2)/.016)
    p.setX(i,p.getX(i)*taper)
    p.setZ(i,p.getZ(i)*taper-.012*crown)
    p.setY(i,y+crown*(.013-.035*radial))
  }
  g.computeVertexNormals()
  return helmet
}

// Shared tailoring coordinates keep the fastening sewn to the cowl.
function collarPoint(u,f,guide) {
  const angle=u*(2.73+.211*f)
  const sx=sin(angle),cz=cos(angle),side=sx*sx
  const open=smooth(f/.68),back=max(0,cz)
  const loose=sin(8.25*f+3.32*sx+1.38*sin(4.58*angle+f))
  const fold=.014*loose+.012*sin(11*angle+3*f)+.006*sin(22*angle-f*7)
  const hem=.028*sin(2.1*angle-.46)+.019*cos(4.6*angle-.51)+.008*sin(8*angle)
  const span=guide?.151:.227+.026*sx
  const x=sx*(.139+span*open+.004*f*f+fold*f*.62)*(1+.101*cz*cz)
  const y=.647+.007*sin(3.34*angle)-side*(.007+.069*open-.032*sin(Math.PI*f)**4)-.196*f*f*(1-side*(1-f))
              +hem*f*f+.014*loose-.024*f*back
  const z=cz*(.135+(.086+.067*back)*sqrt(f)+fold)*(1+.43*side)+.011*f
            +.023*back*sin(f*10.8+2.91*sx+1.34)*sin(f*Math.PI)
  return [x,y,z,loose]
}

// Leatherwork is batched with the plate it is buckled to. A fitting's local
// axes run along its belt, across it and away from the wearer respectively.
const russet=[1.19,.886,.68],cordovan=[.65,.484,.414],latten=[1.39,1.29,1.08]
function buckle(b,seat,w,h,r) {
  b.surface(brass,latten,20,5,(j,u,v)=>{
    const a=u*TAU,x=sin(a),y=cos(a)
    const f=1/max(abs(x),abs(y),.735)
    return seat(x*f*(w+r*cos(v*TAU)),y*f*(h+r*cos(v*TAU)),r*sin(v*TAU))
  })
  b.surface(brass,white,6,2,(j,u,v)=>
    seat((2*v-1)*w,r*.7*sin(u*TAU),r*(.63*cos(u*TAU)+.36*sin(v*Math.PI))))
}

function vest(b) {
  // Leather over the ribs, open at the centre to show the polished keel.
  // Interpolate the same cross-sections to fit the shoulder baldric.
  const panels=[
    [.516,.224,.175,-.003],[.46,.235,.183,-.007],
    [.393,.228,.184,-.011],[.34,.221,.182,-.012],
    [.279,.205,.171,-.004],[.229,.202,.169,0],
    [.185,.201,.168,0],[.122,.201,.17,0],[.087,.205,.17,0]
  ]
  for(const k of [-1,1]) {
    b.surface(hide,cordovan,28,panels.length-1,(j,u)=>{
      const [y,x,z,cz]=panels[j]
      const a=.283+u*(1.863+.04*sin(1.4*j))
      const channel=1-cos(7*TAU*u)
      const bulge=.0021*channel+.0015*sin(19*u+j*3)
      return [k*(x+bulge)*sin(a),y,cz-(z+bulge)*cos(a),.64+.29*channel]
    })
    // Rolled placket with peened brass rivets on each front edge.
    b.surface(strap,russet,4,panels.length-1,(j,u)=>{
      const [y,x,z,cz]=panels[j],a=.274+.104*u
      return [k*(x+.009)*sin(a),y,cz-(z+.009)*cos(a),.79+.32*sin(Math.PI*u)]
    })
    for(const j of [1,2,3,4,5,6,7]){
      const [y,x,z,cz]=panels[j]
      b.stud(k*(x+.009)*.32,y,cz-(z+.009)*.947,.0049)
    }
    // Two short cinches join the front and back at the exposed flank.
    for(const j of [3,5]){
      const [y,x,z,cz]=panels[j]
      const side=(s,t,d)=>[k*(x+.011+d)*cos(s/x),y+t,cz+(z+.011+d)*sin(s/x)]
      b.surface(strap,russet,4,13,(j,u,v)=>side((v-.5)*.324,.037*(u-.5),.002*sin(Math.PI*u)))
      buckle(b,(s,t,d)=>side(s+.033,t,d+.006),.019,.022,.0036)
      b.stud(...side(-.068,0,.002),.005,brass,latten)
      b.stud(...side(.085,0,.002),.005,brass,latten)
    }
  }
  const cross=(s,t,d)=>{
    const x=.155-.3*s+.79*t,y=.493-.402*s-.603*t
    let j=1
    while(j<panels.length-1 && y<panels[j][0])j++
    const a=panels[j-1],b=panels[j],f=sat((a[0]-y)/(a[0]-b[0]))
    const at=i=>a[i]+f*(b[i]-a[i])
    return [x,y,at(3)-(at(2)+.017)*sqrt(max(.06,1-(x/(at(1)+.013))**2))-d]
  }
  b.surface(strap,russet,6,22,(j,u,v)=>cross(v,.053*(u-.5),.004*sin(Math.PI*u)))
  buckle(b,(s,t,d)=>cross(.54+s*2,t,.009+d),.028,.03,.005)
  for(const t of [.29,.367,.438,.663,.747,.832])
    b.stud(...cross(t,0,.004),.0045,t<.5?hide:brass,t<.5?black:latten)

  // The loose side of the shoulder cape is pinned down on a small tab.
  const tab=(u,v)=>{
    const f=.37+.496*v,a=.383+.045*(u-.5)+.021*v
    const [x,y,z]=collarPoint(a,f,false)
    const d=.006+.003*sin(Math.PI*u)
    return [x+d*.88,y+d*(1-v),z+d*.57]
  }
  b.surface(strap,cordovan,6,14,(j,u,v)=>tab(u,v))
  for(const v of [.136,.83]){
    const [x,y,z]=tab(.5,v)
    b.stud(x,y,z,.011,brass,latten)
    b.stud(x+.007,y+.006*(1-v),z+.005,.006,iron,dark)
  }
}

function swordBelt(b) {
  // The blade side sits a little lower under its load. Each quarter has
  // its own strip of hide so individual stitches hold up at close range.
  const waist=(a,t,d)=>{
    const s=sin(a),c=cos(a)
    return [(.214+d)*s,.079-.017*s-.008*c*c+t,-(.18+d)*c]
  }
  for(let i=0;i<4;i++){
    b.surface(strap,russet,6,13,(j,u,v)=>{
      const edge=abs(u-.5)*2
      return [...waist((i+v)*TAU/4,.077*(u-.5),.004-.009*edge**6),1-.53*edge**7]
    })
    for(const t of [.28,.63,1.06,1.46]){
      const a=i*TAU/4+t
      if(i===0 && t<1.12)continue
      b.stud(...waist(a,0,.004),.0068,brass,latten)
    }
  }
  // Thread a tapered tongue through an open cast frame and a keeper.
  b.surface(strap,shade(.82,russet),6,14,(j,u,v)=>{
    const taper=1-.67*smooth((v-.84)*6.25)
    return waist(-.18+1.22*v,.061*taper*(u-.5),.009+.002*sin(Math.PI*u))
  })
  buckle(b,(s,t,d)=>waist(s/.214,t,.017+d),.043,.041,.0067)
  b.surface(brass,latten,4,3,(j,u,v)=>waist(.318+.082*u,.077*(v-.5),.012+.006*sin(Math.PI*u)))
  for(const a of [.504,.662,.82])b.stud(...waist(a,0,.011),.0046,hide,black)
  b.stud(...waist(.971,0,.011),.007,brass,latten)
  // A leather case sits on the right hip. A raised gusset under the
  // overlapping flap gives it volume even in grazing firelight.
  b.loft(hide,cordovan,[
    [.057,.024,.048,.209,.005],[.029,.046,.075,.218,.007],
    [-.027,.05,.072,.223,.007],[-.078,.046,.066,.226,.009],
    [-.098,.034,.05,.225,.01],[-.102,.002,.002,.225,.011]
  ],16)
  b.surface(hide,russet,14,6,(j,u,v)=>{
    const a=(u-.5)*2.87
    return [.22+(.03+.029*smooth(v*2))*cos(a),.063-.069*v-.04*v*cos(a),
      .006+.077*sin(a),1-.36*v**7]
  })
  b.surface(strap,cordovan,4,8,(j,u,v)=>[
    .244+.039*sin(.31+v*2.28),.071-.146*v,.006+.026*(u-.5)
  ])
  buckle(b,(s,t,d)=>[.287+d,-.031+s,.006+t],.014,.017,.0035)
  b.stud(.277,-.062,.007,.0057,brass,latten)
}

function breastplate(root,guide) {
  const b=bone(root,0,.934,0,'Harness')
  const plate=guide?[.37,.39,.4]:[.64,.67,.68]
  b.loft(mail,white,[
    [.678,.097,.107,0,-.012],[.601,.122,.123,0,-.012],[.558,.177,.147],
    [.525,.242,.135],[.407,.223,.14],[.188,.185,.136],
    [0,.194,.15]
  ],28)
  // Shift and repeat the mail atlas over smaller panels on the skirt.
  for (let j=0;j<4;j++) for(let i=0;i<2;i++) {
    const start=j*Math.PI/2, end=start+Math.PI/2, y=-i*.111
    b.loft(mail,shade(.82),[
      [y,.206+i*.014,.16+i*.009,0,0,.018*i],
      [y-.111,.22+i*.014,.169+i*.009,0,0,.018*(i+1)]
    ],9,start,end)
  }
  b.band(hide,dark,-.221,.238,.181,.018,0,0,.036,36)
  b.loft(iron,plate,[
    [.559,.161,.139],[.535,.208,.157],[.462,.225,.177,0,-.005],
    [.34,.21,.173,0,-.012],[.257,.189,.159],[.246,.176,.148,0,0,0,.37]
  ],28)
  for(let i=0;i<3;i++) {
    const y=.28-i*.052
    b.loft(iron,shade(.92-.08*i,plate),[
      [y,.182,.147,0,0,.025,.53],[y-.051,.191,.161,0,0,.024],
      [y-.058,.191,.16,0,0,.024,.87],[y-.061,.185,.156,0,0,.024,.3]
    ],24)
  }
  for (const side of [-1,1]) {
    // Tassets covering the upper leg at the front.
    for(let i=0;i<3;i++) {
      const y=.064-i*.07
      const x=side*(.098+.008*i)
      b.loft(iron,plate,[
        [y,.088,.047,x,-.127,0,.5],[y-.053,.099,.057,x,-.135],
        [y-.078,.099,.059,x,-.135],[y-.086,.095,.051,x,-.135,0,.3]
      ],14)
      b.stud(x+side*.072,y-.06,-.174,.005)
    }
    b.stud(side*.17,.484,-.107,.017,brass)
    b.stud(side*.17,.484,-.119,.009,iron,edge)
  }
  if(guide){
    b.band(hide,white,.074,.206,.173,.076,0,0,.007,28)
    b.band(hide,dark,.108,.207,.174,.007,0,0,.007,28)
    b.band(hide,dark,.039,.207,.174,.007,0,0,.007,28)
    b.studs(.076,.206,.174,16,.006,0,0,.007)
    b.band(brass,white,.068,.054,.018,.078,0,-.173,0,8)
    b.band(hide,dark,.068,.04,.013,.057,0,-.183,0,8)
  }else{
    vest(b)
    swordBelt(b)
  }
  // Leather purse, folded lip and buckle.
  b.loft(hide,[.82,.72,.66],[
    [.066,.047,.069,-.205],[.044,.068,.096,-.208],
    [-.044,.066,.085,-.217],[-.099,.062,.069,-.219],[-.11,.002,.002,-.219]
  ],12)
  b.band(hide,white,.02,.073,.096,.069,-.215,0,0,14)
  b.stud(-.289,.001,.013,.011)
  const body=b.finish()
  const geo=body.children[0].geometry
  const attr=geo.attributes.position.setUsage(T.DynamicDrawUsage)
  const affected=[]
  for(let i=0;i<attr.count;i++) {
    const x=attr.getX(i), y=attr.getY(i), z=attr.getZ(i)
    if(y<0 && (y<-.106 || abs(x)<.216 || abs(z)>.11)) {
      const left=smooth((.052-x)/.104)
      affected.push({i,x,y,z,left})
    }
  }
  const drape=(a,b,fall=0)=>{
    // Keep the tassets above the upper thigh, and let the flared rear links
    // slide past each other under the mantle.
    for(const v of affected) {
      const angle=a*v.left+b*(1-v.left)
      const depth=angle*(v.z<0?1:.71*(1-fall))
      attr.setZ(v.i,v.z+(v.y-.049)*depth)
      attr.setY(v.i,v.y*(1-depth*depth*.33))
    }
    attr.needsUpdate=true
  }
  return {body,drape}
}

// Turn the buckle toward the outside of the limb so it clears the joints.
function binding(part,side,guide,y,rx,rz,h,tint,z=0) {
  if(guide){
    part.band(hide,tint,y,rx,rz,h,0,z)
    return
  }
  const fit=(a,t,d)=>[side*(rx+d)*sin(a),y+t,z+(rz+d)*cos(a)]
  part.surface(strap,tint,4,24,(j,u,v)=>{
    const edge=abs(u-.5)*2
    return [...fit(v*TAU,h*(u-.5),.002-.006*edge**5),1-.47*edge**6]
  })
  buckle(part,(s,t,d)=>fit(1.08+s/rx,t,.006+d),.016,h*.54,.0033)
  part.stud(...fit(1.08-.034/rx,0,.002),.0047,brass,latten)
}

function sleeve(parent,s,guide) {
  const upper=bone(parent,.248*s,.499,0,'Pauldron')
  const plate=guide?[.31,.32,.315]:[.55,.56,.57]
  upper.loft(mail,white,[[.071,.059,.065],[0,.083,.105],[-.212,.073,.079],[-.35,.061,.066]],16)
  // Overlapping lames. The rolled lips catch grazing light.
  for(let i=2;i>=0;i--) {
    const y=-.054-i*.052, x=(.006+.005*i)*s, a=.1-i*.009,b=.13-i*.013
    upper.loft(iron,shade(.9-i*.05,plate),[
      [y+.072,a-.008,b-.009,x,0,.014,.42],
      [y+.032,a,b,x,0,.019],
      [y,a+.004,b+.003,x,0,.022],
      [y-.006,a-.002,b-.003,x,0,.022,.24]
    ],20)
    upper.band(iron,shade(.77),y+.005,a+.005,b+.004,.006,x,0,.022,20)
    for(const f of [-1,1]) upper.stud(x+s*a*.54,y-.002,f*b*.86,.0046)
  }
  upper.loft(iron,plate,[
    [.105,.002,.002,-.02*s],[.102,.048,.051,-.017*s],
    [.09,.082,.086,-.012*s],[.065,.104,.118,-.005*s],
    [.029,.117,.135],[.013,.12,.141,0,0,.022],
    [-.004,.121,.142,0,0,.022],[-.011,.114,.134,0,0,.022,.27]
  ],24)
  upper.band(iron,dark,.004,.124,.145,.017,0,0,.022,24)
  upper.band(brass,shade(.76),-.003,.125,.145,.006,0,0,.022,24)
  upper.studs(.014,.12,.141,12,.0053,0,0,.022,iron,edge)
  binding(upper,s,guide,-.218,.079,.084,.034,white)
  upper.band(iron,plate,-.253,.077,.082,.032)
  upper.finish()
  const arm=bone(upper.joint,0,-.32,0,'Vambrace')
  arm.loft(mail,dark,[[.067,.058,.058],[-.059,.068,.076],[-.239,.043,.05]],16)
  arm.loft(iron,plate,[
    [.059,.03,.042,0,.018],[.032,.07,.083,0,.014],
    [-.016,.081,.092,0,.013],[-.062,.067,.074,0,.008],
    [-.07,.05,.065,0,0,0,.6]
  ],18)
  arm.band(iron,shade(.67),-.022,.081,.095,.008,0,.014)
  arm.stud(.081*s,-.012,.027,.009)
  arm.loft(iron,shade(.54,plate),[
    [-.055,.062,.066],[-.073,.078,.083],
    [-.107,.075,.078],[-.186,.058,.065],[-.229,.049,.055],[-.243,.047,.053]
  ],18)
  arm.band(iron,shade(.6),-.077,.079,.085,.009)
  binding(arm,s,guide,-.111,.077,.082,.034,shade(.74))
  arm.band(hide,shade(.67),-.209,.061,.064,.034)
  arm.stud(.03*s,-.212,.055,.005)
  arm.loft(hide,shade(.76),[
    [-.206,.062,.068],[-.213,.065,.07],[-.268,.051,.058],[-.281,.05,.059]
  ],16)
  arm.band(iron,shade(.61,plate),-.239,.061,.066,.024)
  arm.band(hide,dark,-.277,.056,.063,.022)
  arm.finish()
  // Pivot inside the leather cuff. The padded palm overlaps the cuff as
  // the hand flexes so the hinge is never exposed between the two pieces.
  const wrist=bone(arm.joint,0,-.273,0,'Gauntlet')
  wrist.loft(hide,dark,[
    [.037,.032,.038],[.009,.044,.05],[-.027,.041,.056],[-.089,.039,.053],
    [-.126,.037,.048],[-.141,.001,.001]
  ],16)
  wrist.loft(hide,shade(.65),[
    [.01,.045,.055],[-.049,.05,.064,s*.004,-.003],
    [-.082,.049,.061,s*.006],[-.113,.04,.051,s*.003],[-.126,.032,.043]
  ],16)
  for(let i=0;i<4;i++) {
    const z=(i-1.6)*.028,y=-.096+.008*i
    wrist.loft(hide,shade(.54),[
      [y+.028,.018,.015,.031*s,z],[y,.019,.016,.035*s,z],
      [y-.03,.019,.015,.028*s,z],[y-.046,.012,.014,.012*s,z]
    ],8)
    wrist.stud(.05*s,y+.006,z,.0041,iron,plate)
  }
  wrist.loft(hide,white,[[-.034,.014,.015,-.029*s,-.037],[-.073,.027,.022,-.04*s,-.045],[-.099,.014,.012,-.034*s,-.01]],10)
  return {upper:upper.joint,arm:arm.joint,wrist:wrist.finish()}
}

const LEG=.452
function leg(root,s,guide) {
  const plate=guide?[.36,.37,.38]:[.59,.57,.55]
  const thigh=bone(root,s*.106,.934,0,'Cuisses')
  thigh.loft(hide,dark,[[.045,.094,.112],[-.20,.104,.113],[-.416,.078,.079]],16)
  thigh.loft(iron,plate,[
    [-.147,.09,.113],[-.279,.097,.099],[-.402,.082,.088],[-.423,.074,.081]
  ],16)
  thigh.band(hide,white,-.306,.098,.102,.037)
  thigh.band(iron,edge,-.391,.086,.093,.012)
  thigh.finish()
  const shin=bone(thigh.joint,0,-LEG,0,'Greave')
  shin.loft(mail,white,[[.078,.074,.078],[0,.081,.089],[-.132,.068,.079]],14)
  shin.loft(iron,plate,[
    [.085,.012,.014,0,-.045],[.078,.067,.052,0,-.045],[.029,.093,.076,0,-.05],
    [-.033,.09,.069,0,-.048],[-.083,.071,.051,0,-.058]
  ],16)
  shin.stud(.091*s,.008,-.054,.009)
  shin.loft(hide,dark,[[-.057,.067,.076],[-.19,.077,.082],[-.43,.057,.069]],16)
  shin.loft(iron,plate,[
    [-.076,.081,.092],[-.104,.085,.093],[-.191,.086,.097,0,.008],
    [-.298,.071,.084,0,.005],[-.382,.063,.073],[-.404,.059,.071]
  ],18)
  shin.band(iron,edge,-.087,.085,.095,.016)
  binding(shin,s,guide,-.141,.088,.101,.032,white,.006)
  binding(shin,s,guide,-.332,.069,.078,.026,white)
  shin.band(iron,dark,-.393,.062,.072,.02)
  shin.stud(s*.073,-.139,.061,.006)
  shin.stud(s*.057,-.331,.04,.006)
  shin.finish()
  const boot=bone(shin.joint,0,-LEG,0,'Sabatons')
  boot.loft(hide,shade(.52),[
    [.084,.054,.066],[.047,.062,.071],[.002,.066,.089,0,-.01],
    [-.036,.071,.126,0,-.042],[-.061,.074,.154,0,-.067],
    [-.079,.077,.159,0,-.067],[-.091,.076,.16,0,-.067],[-.091,.001,.001,0,-.067]
  ],18)
  boot.band(hide,black,-.087,.079,.163,.019,0,-.067)
  boot.band(hide,black,-.091,.069,.061,.018,0,.029)
  boot.loft(iron,shade(.63,plate),[
    [.049,.064,.079],[.01,.07,.087],[-.046,.074,.091,0,.001],
    [-.064,.071,.09,0,.002],[-.069,.067,.085]
  ],18)
  boot.band(iron,plate,-.058,.076,.094,.013)
  boot.band(hide,white,.022,.07,.087,.028)
  boot.stud(.07*s,.023,0,.006)
  boot.stud(0,.022,.087,.005)
  for (let i=0;i<4;i++) {
    const u=i/3,y=.018-.049*u,z=-.064-.108*u
    boot.loft(iron,plate,[
      [y,.041,.034,0,z],[y-.006,.059,.044,0,z],
      [y-.023,.072-.008*u,.052,0,z],[-.068,.074-.008*u,.057,0,z],
      [-.076,.071-.008*u,.055,0,z,0,.45]
    ],16)
  }
  return {thigh:thigh.joint,shin:shin.joint,boot:boot.finish()}
}

// The marks on the hem, pleats and contact shadows live in rest coordinates,
// so the weave follows the material rather than swimming over the surface.
function mantle(parent,kind) {
  const guide=kind!=='hero', king=kind==='king', light=kind==='hound'
  const cols=guide?42:76, rows=guide?30:60
  const pos=[],uv=[],rgb=[],indices=[],rest=[]
  const noise=randomGrid(guide?891:612)
  const vertex=(x,y,z,u,t,ao) => {
    pos.push(x,y,z);uv.push((u+1)/2,t);rgb.push(ao,ao,ao)
  }
  const quad=(a,b)=>indices.push(a,b,a+1,b,b+1,a+1)
  for (let j=0;j<=rows;j++) {
    const t=j/rows
    const shoulder=smooth(t*10),flare=smooth((t-.43)*1.59)
    const width=.319+.018*shoulder-.079*smooth((t-.13)*2.63)+.127*flare
    for (let i=0;i<=cols;i++) {
      const u=i/cols*2-1, e=abs(u), taper=e*e
      const k=1-smooth(t*3)
      const tendril=sin(u*8.3+3.1*t)+.41*sin(u*6.4-t*5)
      const pleat=u*15.4+1.24*tendril+.84*sin(5.3*u+2.6*t)+.66*sin(11*t-3*u+.36)
      const ripple=cos(pleat)+.38*cos(pleat*1.86+.44)+.14*sin(pleat*3.31-.6)
      const amp=.008+.017*shoulder+.014*flare
      const torn=.017*sin(31*u)+.023*cos(11*u+2)+.025*noise(59*u,11)
      const x=u*width+.009*sin(pleat*1.9)*t+.013*u*sin(t*12+u*3)
      const length=king?1.352:light?.772:guide?1.06:1.275
      const y=.627-length*t-.06*taper*k+(.061*taper+.027*ripple+torn)*t**5+.011*sin(6*u+7*t)
      const z=.188+.043*shoulder+.032*t+.024*flare-(.098-.05*flare)*taper
               +amp*ripple+.009*sin(11*t+5*u)+.023*k*taper
               -.074*(1-smooth(t*6.6))*(1-taper)
      // Deep, stationary occlusion in the valleys. Nearby folds move together.
      const ao=(.816+.13*min(1,ripple))*(.46+.54*smooth((t-.108)*10))*(1-.27*e**9)
      vertex(x,y,z,u,t,ao)
      rest.push(x,y,z,u,t,t*t,taper,ripple,pleat)
      if(i<cols && j<rows) quad(j*(cols+1)+i,(j+1)*(cols+1)+i)
    }
  }
  // A loose, bias-cut shoulder mantle wraps round the tops of the pauldrons.
  // Its low point hangs to one side beneath the resting weight of the hood.
  const offset=pos.length/3
  const cowlRows=guide?19:28
  for(let j=0;j<=cowlRows;j++) for(let i=0;i<=cols;i++) {
    const u=i/cols*2-1, f=j/cowlRows
    const [x,y,z,loose]=collarPoint(u,f,guide)
    const selvage=j===cowlRows?.53:j===cowlRows-1?.94:1
    vertex(x,y,z,u,guide?.033+.128*f:.009+.098*f,selvage*(.84+.107*loose-.12*f**9))
    if (i<cols && j<cowlRows) quad(offset+j*(cols+1)+i,offset+(j+1)*(cols+1)+i)
  }
  const g = new T.BufferGeometry()
  const positions=new T.Float32BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage)
  g.setAttribute('position',positions)
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  g.attributes.normal.setUsage(T.DynamicDrawUsage)
  g.boundingSphere=new T.Sphere(new T.Vector3(0,0,.25),1.15)
  const mesh=new T.Mesh(g,mantleMaterial(kind))
  mesh.name='Wind-torn mantle'
  mesh.castShadow=mesh.receiveShadow=true
  parent.add(mesh)
  const a=positions.array, normal=g.attributes.normal
  const collar=a.slice(offset*3)
  let compressed=false
  const stride=(cols+1)*3
  // Finite differences avoid a full indexed-normal rebuild and leave the
  // static neck roll alone.
  function updateNormals() {
    const n=normal.array
    let p=0
    for(let j=0;j<=rows;j++) for(let i=0;i<=cols;i++,p+=3) {
      const l=i?p-3:p, r=i===cols?p:p+3
      const t=j?p-stride:p, b=j===rows?p:p+stride
      const ux=a[r]-a[l], uy=a[r+1]-a[l+1], uz=a[r+2]-a[l+2]
      const vx=a[b]-a[t], vy=a[b+1]-a[t+1], vz=a[b+2]-a[t+2]
      const x=vy*uz-vz*uy, y=vz*ux-vx*uz, z=vx*uy-vy*ux
      const inv=1/sqrt(x*x+y*y+z*z+1e-24)
      n[p]=x*inv
      n[p+1]=y*inv
      n[p+2]=z*inv
    }
    normal.needsUpdate=true
  }
  let drag=0,dragSpeed=0,hang=0,bend=0,sway=0,trail=0,heelL=0,heelR=0
  const initialPhase=guide?.7:2.3
  const rotation=new T.Matrix4()
  return function update(dt,time,phase,walk,run,turn,left,right,arms,bow,twist,falling,strafe) {
    const wind=sin(time*.89+initialPhase), gust=sin(time*1.43+.7)
    // Heavy cloth follows changes of guard and momentum after the hips.
    // A greave can push a fold out quickly, but the fold falls back slower.
    const follow=1-Math.exp(-10*dt)
    hang+=(walk-hang)*follow
    trail+=(run-trail)*follow
    bend+=(bow-bend)*follow
    sway+=(twist-sway)*follow
    heelL+=(left-heelL)*(1-Math.exp(-(left>heelL?29:11)*dt))
    heelR+=(right-heelR)*(1-Math.exp(-(right>heelR?29:11)*dt))
    const target=.032*wind+.021*gust-.137*Math.tanh(turn*.58)-.18*sway+.16*strafe
    dragSpeed+=(30*(target-drag)-10*dragSpeed)*dt
    drag+=dragSpeed*dt
    const wave=phase-.76
    const liftL=arms[0].lift, liftR=arms[1].lift
    const m=rotation.makeRotationFromQuaternion(parent.quaternion).elements
    for(let index=0,k=0;index<rest.length;index+=9,k+=3) {
      const x=rest[index],y=rest[index+1],z=rest[index+2]
      const u=rest[index+3],t=rest[index+4],q=rest[index+5],e=rest[index+6]
      const ripple=rest[index+7],pleat=rest[index+8]
      const flap=sin(t*9.1-time*3.25+u*4.4+.6*ripple)*(1-falling)
      const lift=sin(phase*2-5*t+u*3)
      const swing=sin(wave-t*2.9)
      const draft=(.012+.016*hang+.013*trail)*flap
      const fall=t*q
      const push=max(heelL*sat(.72-u*1.55),heelR*sat(.72+u*1.55))
      const loose=.012*wind*sin(pleat+t*3)
      const elbow=(u>0?liftR:liftL)*smooth((e-.29)*1.5)*min(.35,1.19*t)*smooth((.71-t)*3.8)
      let X=x+q*(drag+.019*flap+.033*swing*hang-.124*sway)+t*loose
      let Y=y+q*(.016*flap+.032*hang+.055*trail+.012*lift*hang+.11*abs(drag)-.047*bend+.052*abs(sway))
      let Z=z+q*(draft+.062*hang+.12*trail+loose-.179*bend)+fall*(.022*gust+.019*lift*hang)
                      +q*push*.56*(1-.82*e)+elbow+.097*q*abs(sway)
      // Push the cloth out along the floor normal during crouches and falls.
      const floorY=parent.position.y+X*m[1]+Y*m[5]+Z*m[9]
      if(floorY<.017) {
        const d=.017-floorY
        X+=d*m[1];Y+=d*m[5];Z+=d*m[9]+.021*ripple*m[5]
      }
      a[k]=X;a[k+1]=Y;a[k+2]=Z
    }
    positions.needsUpdate=true
    // The short shoulder mantle is normally static, but must compress
    // independently of the hanging cloak when the wearer lands on it.
    if(falling>.54) {
      for(let i=0,p=offset*3;i<collar.length;i+=3,p+=3) {
        const x=collar[i],y=collar[i+1],z=collar[i+2]
        const clearance=parent.position.y+x*m[1]+y*m[5]+z*m[9]
        const lift=max(0,.008-clearance)
        a[p]=x+lift*m[1]
        a[p+1]=y+lift*m[5]
        a[p+2]=z+lift*m[9]
      }
      compressed=true
      g.computeVertexNormals()
    } else {
      if(compressed) {
        a.set(collar,offset*3)
        compressed=false
        g.computeVertexNormals()
      }
      updateNormals()
    }
  }
}

export {bone, greatHelm, breastplate, sleeve, leg, mantle, LEG, TAU, iron, brass, hide, mail, white, dark, black, edge, shade}

