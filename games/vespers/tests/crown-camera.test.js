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

test('Lock and unlock preserve the view and keep the duel framed',()=>{
  for(const aspect of [16/9,9/16]){
    const {game,camera,move,focus}=setup(false,aspect)
    const target={x:1.7,z:-.4,hp:30,kind:'guard'}
    move(game,1/60,'play')
    game.lock=target
    for(let j=0;j<145;j++){
      const before=camera.rotation.y
      move(game,1/60,'play')
      assert.ok(Math.abs(arc(camera.rotation.y-before))<=2.421/60)
    }
    near(arc(focus.yaw-bearing(game.p,target)),0,.002)
    const pos=new Vector3(target.x,1,target.z).project(camera)
    const hero=new Vector3(0,1,0).project(camera)
    assert.ok(Math.abs(hero.x)<.85&&Math.abs(pos.x)<.85&&pos.x-hero.x>.13)
    const last=camera.rotation.y
    game.lock=null
    move(game,1/60,'play')
    near(arc(camera.rotation.y-last),0,.001)
    near(focus.aim,0)
  }
})

test('Sweeping the boom catches thin doors and round pillars regardless of stride',()=>{
  const p={x:0,z:0}
  near(boomLimit(p,0,4,[{x:0,z:2,w:5,d:.04}],.2),1.78/4)
  near(boomLimit(p,4,0,[{x:2,z:0,r:.31}],.2),1.49/4)
  near(boomLimit(p,0,4,[{x:.97,z:2,r:.31}],.2),1)
  near(boomLimit({x:12,z:0},4,0,[],.2),.2)
  near(boomLimit({x:0,z:-75},0,-4,[],.2),.2)
})

test('The camera anticipates a pillar at sprint speed and returns gradually',()=>{
  const {game,move,camera,focus}=setup()
  const pillar={x:0,z:2,r:.61}
  game.colliders=[pillar]
  let shortest=Infinity,largest=0
  for(let i=0;i<180;i++) {
    game.p.x=-4+i*(3.75/60)
    const before=focus.arm
    move(game,1/60,'play')
    largest=Math.max(largest,Math.abs(focus.arm-before))
    shortest=Math.min(shortest,focus.arm)
    assert.ok(!inObstacle(camera.position.x,camera.position.z,.18,pillar))
  }
  assert.ok(shortest<1.3&&largest<.19)
  near(focus.arm,4.08,.01)
})

test('A changing demo target and a moving gate waypoint never whip the lens around',()=>{
  for(const hz of [20,30,60])for(const reduced of [false,true]){
    const {game,camera,move}=setup(reduced)
    const actors=[{kind:'hound',x:2,z:2,hp:34},{kind:'guard',x:-2,z:1,hp:70}]
    const director={target:null}
    let yaw=0,speed=0
    for(let i=0;i<9*hz;i++){
      const t=i/hz
      director.target=t<1?actors[i%2]:t<3?actors[0]:t<5?actors[1]:{x:0,z:-15,type:'path'}
      if(t>5)game.p.z-=2/hz
      move(game,1/hz,'play',director)
      const next=arc(camera.rotation.y-yaw)*hz
      assert.ok(Math.abs(next)<=(reduced?.786:1.021))
      assert.ok(Math.abs(next-speed)*hz<=(reduced?1.92:2.481))
      assert.ok(Math.abs(camera.rotation.y)<1.32)
      speed=next
      yaw=camera.rotation.y
    }
    near(camera.rotation.y,0,.002)
  }
})
