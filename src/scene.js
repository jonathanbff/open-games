import * as T from 'three'
import {Model} from './model'
import {basilica} from './basilica'
import {dress} from './furnish'
import {renderHall} from './light'
import {gather} from './people'
import {atmosphere} from './air'
export async function create(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(73,innerWidth/innerHeight,.038,149)
  const m=new Model();basilica(m);dress(m)
  const populate=gather(m)
  const light=await renderHall(m,scene,camera,document.querySelector('#world'))
  light.resize()
  const animate=populate(scene,light)
  animate(0,-1)
  light.shadows()
  const ignite=atmosphere(scene,m,light.U)
  return {m,camera,light,ignite,scene,animate}
}
