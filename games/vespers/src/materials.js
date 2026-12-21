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

