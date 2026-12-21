import * as T from 'three'
import {buildCistern} from './crypt-masonry.js'
import {buildPool,mist} from './crypt-water.js'
import {dressCrypt,sanctuary} from './crypt-tombs.js'

function palette(source,pool) {
  function stone(reference,color,roughness,depth){
    const mat=source[reference].clone()
    mat.color.set(color)
    mat.roughness=roughness
    mat.normalScale.setScalar(depth)
    mat.vertexColors=true
    mat.shadowSide=T.DoubleSide
    return pool.wet(mat)
  }
  const bronze=source.gold.clone()
  bronze.color.setHex(0x9d652e)
  bronze.vertexColors=true
  bronze.metalness=.73
  bronze.roughness=.41
  bronze.emissive.setHex(0x261406)
  const gilt=bronze.clone()
  gilt.color.setHex(0xffca67)
  gilt.emissive.setHex(0x542405)
  gilt.metalness=.83
  gilt.roughness=.28
  const unlit=(value,multiplier)=>new T.MeshBasicMaterial({color:new T.Color(value).multiplyScalar(multiplier),vertexColors:true})
  return {
    brick:stone('stone',0xaec9bb,.92,1.27),
    edge:stone('trim',0xc2bfaa,.84,1.04),
    pillar:stone('marble',0x667e72,.73,.59),
    basalt:stone('dark',0x475751,.76,.41),
    road:stone('marble',0x82857a,.61,.36),
    bronze,gilt,
    wax:new T.MeshStandardMaterial({color:0xf5cf8d,emissive:0x6c3012,vertexColors:true}),
    bone:new T.MeshStandardMaterial({color:0xe8d4b4,roughness:.91,vertexColors:true}),
    void:new T.MeshStandardMaterial({color:0x1b170f,roughness:.95}),
    sky:unlit(0x96ffff,6.8),ember:unlit(0xff680a,6.0),
    opal:unlit(0xffad3e,2.38),awakening:unlit(0xff730e,1.22)
  }
}

function buildLights(scene,target){
  const sun=new T.DirectionalLight(0x76edff,7.95)
  sun.castShadow=true
  sun.target.position.set(0,2.5,-19.5)
  sun.position.set(-28,30.5,-26.5)
  sun.shadow.mapSize.set(2048,2048)
  Object.assign(sun.shadow.camera,{left:-34,right:34,bottom:-24,top:24,near:.5,far:84})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias=-.000157
  sun.shadow.normalBias=.022
  const dome=new T.HemisphereLight(0x9ac2db,0x3f9aa8,.428)
  const fill=new T.DirectionalLight(0x8bbdef,.257)
  fill.position.set(4,6,3)
  scene.add(sun,sun.target,dome,fill)
  const light=(r,power)=>new T.PointLight(0xff8127,power,r,1.85)
  const lamps=Array.from({length:4},()=>light(7.26,0))
  const heart=light(9.7,3.46)
  heart.position.copy(target)
  heart.position.z+=1.351
  const high=light(6.2,4.6)
  high.position.set(0,3.484,-34.31)
  scene.add(heart,high,...lamps)
  return {sun,lamps,heart,high}
}


