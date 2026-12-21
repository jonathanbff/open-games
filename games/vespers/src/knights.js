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





const LEG=.452




