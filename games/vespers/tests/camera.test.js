import test from 'node:test'
import assert from 'node:assert/strict'
import {confine} from '../src/camera.js'
import {Procession} from '../src/path.js'

test('a dragged camera stays inside both bends without jumping between aisles',()=>{
  for(const direction of [-1.28,-.7,0,.7,1.28])for(const side of [-1,0,1]){
    const journey=new Procession()
    let last=null
    for(let i=0;i<1700;i++){
      journey.update(1/60,2.75,1.2*side)
      if(journey.canLight)journey.light()
      const a=journey.heading+direction
      const [x,z]=confine(journey.player.x+Math.sin(a)*2.8+.6*Math.cos(a),
        journey.player.z+Math.cos(a)*2.8-.6*Math.sin(a))
      const inside=(Math.abs(x)<=1.701&&z>=-28.761&&z<=5.21)||
        (Math.abs(x-24)<=1.701&&z>=-44.51&&z<=-25.239)||
        (Math.abs(z+27)<=1.761&&x>=-1.701&&x<=25.701)
      assert.ok(inside,'camera outside at '+[x,z])
      if(last)assert.ok(Math.hypot(last[0]-x,last[1]-z)<.45,'camera jump near '+[x,z])
      last=[x,z]
    }
  }
})
