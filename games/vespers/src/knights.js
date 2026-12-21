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


const clothMats = []





const LEG=.452




