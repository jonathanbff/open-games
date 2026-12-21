import * as T from 'three'
import {courtBatch,seedRandom,tau,spine} from './court-batch.js'
import {paving,cloister,skyline} from './court-stone.js'
import {garden} from './court-garden.js'
import {fountain} from './court-fountain.js'

function palette(materials) {
  function surface(name,source,tint,roughness,casts=true) {
    const material=materials[source].clone()
    material.name=name
    material.color.set(tint)
    material.roughness=roughness
    material.userData.casts=casts
    return material
  }
  const palette={
    stone:surface('Quarried sandstone','stone',new T.Color(1.92,1.72,1.51),.92),
    plaster:surface('Limewash','trim',new T.Color(1.36,1.39,1.43),.82),
    trim:surface('Pale limestone','trim',new T.Color(1.47,1.49,1.55),.73),
    paving:surface('Travertine','marble',new T.Color(1.17,1.18,1.18),.69),
    earth:surface('Moss and loam','stone',0x86735e,1,false),
    border:surface('Serpentine','marble',0xf3f4f1,.5,false),
    wood:surface('Walnut','wood',0xffffff,.74),
    bark:surface('Citrus bark','wood',0xc5b69a,.99),
    clay:surface('Fired clay','trim',new T.Color(1.23,.39,.21),.83),
    gold:surface('Hammered brass','gold',0xf3bd57,.38),
    green:surface('Verdigris','marble',0x8db6aa,.55),
    carved:surface('Carved Carrara marble','marble',new T.Color(1.81,1.94,2.03),.57),
    gilt:surface('Gold leaf','gold',0xffbf47,.347),
    leaf:new T.MeshLambertMaterial({name:'Foliage shade'}),
    fruit:new T.MeshStandardMaterial({name:'Oranges and petals',roughness:.63})
  }
  palette.paving.normalScale.setScalar(.46)
  palette.gilt.metalness=.685
  palette.gilt.emissive.setHex(0x472707)
  palette.carved.normalScale.setScalar(.17)
  palette.fruit.userData.casts=false
  return palette
}



