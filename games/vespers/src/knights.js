import * as T from 'three'

const TAU = Math.PI * 2
const {sin, cos, abs, sqrt, min, max, pow, floor} = Math
const sat = n => min(1,max(0,n))
const smooth = n => (n=sat(n),n*n*(3-2*n))
const byte = n => min(255,max(0,n))|0
const iron = 0, brass = 1, hide = 2, mail = 3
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
      r=68+32*coarse+16*fine+23*medium+scratch*34
      g=r*.61; b=r*.39
      rough=164+fine*42;metal=0;height=medium*92+fine*40
    } else {
      r=(finish===brass?164:144)+coarse*29+medium*19+fine*16+scratch*44-69*pitted
      g=r*(finish===brass?.72:1)-34*pitted
      b=r*(finish===brass?.41:1.02)-46*pitted
      rough=100+45*medium+28*fine-46*scratch+97*pitted
      metal=211-pitted*111
      height=125+coarse*30+fine*11-scratch*38-pitted*53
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

const clothMats = []
function mantleMaterial(guide) {
  if (clothMats[+guide]) return clothMats[+guide]
  const n=randomGrid(guide?1094:1723), w=512,h=1024
  const colors=new Uint8Array(w*h*4), grain=new Uint8Array(colors.length)
  const base=guide?[61,60,57]:[228,217,192]
  const dye=guide?[202,156,86]:[130,48,37]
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
      const d=armsDistance((u-.5)*.761,(t-.315)*1.308)+.008*(c+f-1)+.003*(b-.5)
      const bleach=smooth((c*.37+f*.33+b*.3-.58)*4.5)
      const pigment=sat(.71-d*360)*(1-.8*pow(f,7)*c)*(1-.36*pow(b,4))*(1-.52*bleach)
      const faded=.79+.17*a+.13*c+.085*woven
      const relief=(d<0?18:0)+(thread?38:0)+37*woven+19*c
      let light=faded*(1-.17*(margin<.023))*(1-.11*(seam<.003))*(1+.16*thread)
      light*=1-.23*smooth(1-t*9)-.11*smooth((.11-margin)*10)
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
  return clothMats[+guide]=mat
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
      uv.push(u0+.49*u,v0+.49*v)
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




const LEG=.452




