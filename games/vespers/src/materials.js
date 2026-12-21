import * as T from 'three'
import wall from '../assets/large_sandstone_blocks_diff.jpg'
import wallN from '../assets/large_sandstone_blocks_nor_gl.jpg'
import wallR from '../assets/large_sandstone_blocks_rough.jpg'
import trim from '../assets/plaster_stone_wall_01_diff.jpg'
import trimN from '../assets/plaster_stone_wall_01_nor_gl.jpg'
import stone from '../assets/marble_rock_01_diff.jpg'
import stoneN from '../assets/marble_rock_01_nor_gl.jpg'
import stoneR from '../assets/marble_rock_01_rough.jpg'
import oak from '../assets/weathered_brown_planks_diff.jpg'

export async function materials() {
  const loader = new T.TextureLoader()
  const [a,b,c,d,e,f,g,h,i] = await Promise.all([wall,wallN,wallR,trim,trimN,stone,stoneN,stoneR,oak].map(async (src,n) => {
    const tex=await loader.loadAsync(src)
    tex.wrapS=tex.wrapT=T.RepeatWrapping
    if([0,3,5,8].includes(n)) tex.colorSpace=T.SRGBColorSpace
    tex.anisotropy=n>=5?8:4
    return tex
  }))
  const material=(map,normalMap,roughnessMap,color,scale,roughness=.91) =>
    new T.MeshStandardMaterial({map,normalMap,roughnessMap,color,normalScale:new T.Vector2(scale,scale),roughness})
  return {
    stone:material(a,b,c,new T.Color(1.16,1.10,1.05),1),
    trim:material(d,e,null,0xb3afa8,.95,.71),
    dark:material(f,g,h,0x706461,.48,.57),
    gold:new T.MeshStandardMaterial({color:0xdbac63,roughness:.32,metalness:.82}),
    wood:material(i,null,null,0xc3a08a,0),
    marble:material(f,g,h,0xffffff,.09,.33)
  }
}

// A procedural high-dynamic-range interior panorama. The brightest sources
// are tall leaded windows, deliberately placed to glint on curved steel.
export function lightProbe(renderer) {
  const w=512,h=256, data=new Float32Array(w*h*4)
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){
    const u=x/w*Math.PI*2, v=y/h-.5
    const n=(y*w+x)*4
    const light = Math.pow(Math.abs(Math.cos(u)),2)
    const slat=Math.abs(Math.sin((u+.035)*7))
    const glass=v>-.029&&v<.29 && slat<.48 && Math.abs(v-.10)>.007
    const glint=glass ? .4+light*light*(Math.cos(u)<0?15:8) : 0
    const bounce=Math.max(0,Math.sin(u*10 + v*2))
    const sky=(.085+.08*bounce)*Math.max(0,1-Math.abs(v)*1.8)
    const fire=v<-.014 && v>-.052 && slat<.13 ? 3.3 : 0
    data[n]=sky+glint*(Math.cos(u)>0?1.23:.87)+fire
    data[n+1]=sky*.89+glint+fire*.55
    data[n+2]=sky*.78+glint*(Math.cos(u)>0?.69:1.36)+fire*.22
    data[n+3]=1
  }
  const panorama=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType)
  panorama.mapping=T.EquirectangularReflectionMapping
  panorama.needsUpdate=true
  const generator=new T.PMREMGenerator(renderer)
  const map=generator.fromEquirectangular(panorama).texture
  generator.dispose()
  panorama.dispose()
  return map
}
