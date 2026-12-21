import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {arc,bearing,inObstacle} from '../src/crown/simulation.js'
import {boomLimit,createCameraRig} from '../src/crown/camera.js'

function setup(reduced=false,aspect=16/9) {
  const camera=new PerspectiveCamera(57,aspect,.054,445)
  const game={p:{x:0,z:0,speed:0,hp:100},colliders:[]}
  return {game,camera,...createCameraRig(camera,reduced)}
}
const near=(a,b,tol=.0001)=>assert.ok(Math.abs(a-b)<=tol,a+' vs '+b)

test('Changing speed, striking and evading leave the lens and horizon steady',()=>{
  const {game,camera,move,focus}=setup()
  move(game,1/60,'play')
  const position=camera.position.clone()
  for(const action of ['attack','block','dodge','idle']){
    game.p.action=action
    for(let i=0;i<60;i++){
      game.p.distance=i*.14
      game.p.speed=Math.sin(i/60*Math.PI)*4
      move(game,1/60,'play')
      near(camera.position.distanceTo(position),0)
      near(camera.fov,55)
      near(camera.rotation.z,0)
    }
  }
  focus.yaw=1.38
  focus.pitch=.25
  move(game,1/60,'play')
  near(camera.rotation.y,1.38)
  near(camera.rotation.x,-.25)
})




