import test from 'node:test'
import assert from 'node:assert/strict'
import {Line3,Vector3,PerspectiveCamera} from 'three'
import {clips,sha,fields} from '../src/crown/capture-data.js'
import {sample,strikes,ankleLift} from '../src/crown/capture.js'
import {makeFighter} from '../src/crown/actors.js'
import {Campaign} from '../src/crown/simulation.js'
import {createCameraRig} from '../src/crown/camera.js'

test('every retargeted channel has a source and a continuous 60 Hz sample range',()=>{
  const ids=new Set()
  for(const [name,take] of Object.entries(clips)){
    ids.add(take.id)
    for(const file of [take.id+'.amc',take.id.split('_')[0]+'.asf'])
      assert.match(sha[file],/^[0-9a-f]{64}$/)
    const n=(take.last-take.first)/2
    assert.equal(Buffer.from(take.data,'base64').length,(n+1)*fields.length*2)
    let prior=sample(name,0)
    for(let i=1;i<=n;i++){
      const current=sample(name,i/n)
      const midway=sample(name,(i-.5)/n)
      for(const k of fields){
        assert.ok(Math.abs((prior[k]+current[k])*.5-midway[k])<1e-6)
        assert.ok(Math.abs(prior[k]-current[k])<.23,name+' '+k+' at '+i)
      }
      prior=current
    }
  }
  assert.equal(ids.size,14)
  assert.deepEqual(strikes.map(n=>clips[n].id),['02_08','02_09','02_07'])
  assert.equal(clips.block.id,'144_07')
  assert.ok(sample('block',50/82).ly-sample('block',0).ly>.22)
  for(const name of ['walk','run'])assert.deepEqual(sample(name,0),sample(name,1))
  for(const run of [0,.5,1]){
    assert.equal(ankleLift(0,run),0);assert.equal(ankleLift(1,run),0)
    assert.ok(ankleLift(.5,run)>.96)
  }
})

test('practice can repeat indefinitely without campaign damage, items or saves',()=>{
  const events=[]
  const game=new Campaign([],null,type=>events.push(type))
  game.startPractice()
  const p=game.p,enemy=game.lock
  for(let i=0;i<900;i++)game.step(1/60,{attack:i%240<120,block:i%240>170,use:true})
  game.checkpoint()
  assert.equal(game.mode,'play')
  assert.ok(Math.abs(enemy.x)<1e-9)
  assert.equal(p.hp,p.maxHp);assert.equal(enemy.hp,enemy.maxHp)
  assert.ok(events.includes('hit'))
  assert.equal(events.includes('save'),false)
  assert.deepEqual(game.run.kills,[])
  game.startPractice(true)
  assert.equal(game.lock,null)
  assert.equal(game.nearest(),undefined)
  const first=Math.ceil(.54*60),second=Math.ceil(.57*60)
  for(let i=0;i<=first+second;i++){
    game.step(1/60,{attack:true})
    assert.equal(game.p.action,'attack')
    assert.equal(game.p.combo,i<first?0:i<first+second?1:2)
  }
  game.newGame(1)
  assert.equal(game.practice,false)
  assert.equal(events.at(-1),'save')
})

test('the sparring camera keeps the boots and helms in view on desktop and portrait screens',()=>{
  for(const aspect of [16/9,1.2,9/16]){
    const game=new Campaign()
    game.startPractice()
    const camera=new PerspectiveCamera(55,aspect,.054,445)
    const rig=createCameraRig(camera)
    for(let n=0;n<300;n++){
      game.step(1/60,{block:n>35})
      rig.move(game,1/60,'play')
      for(const a of [game.p,game.lock])for(const y of [0,1.92]){
        const pos=new Vector3(a.x,y,a.z).project(camera)
        assert.ok(Math.abs(pos.x)<1&&Math.abs(pos.y)<1)
      }
    }
  }
})

test('the attacker shortens the weapon arm to meet a close shield at multiple frame rates',()=>{
  const hero=makeFighter(),enemy=makeFighter('guard')
  const boss=new Vector3(),point=new Vector3(),edge=new Line3()
  for(const hz of [30,60,120])for(const d of [1.1,1.66]){
    const p={action:'idle',engaged:true}
    const foe={action:'attack',combo:d<1.3?2:1,alert:true,period:1.15}
    enemy.root.position.z=-d
    enemy.root.rotation.y=Math.PI
    const impact=.64*foe.period
    for(let i=0;i<=Math.ceil(hz*impact);i++){
      const t=Math.min(impact,i/hz)
      const dt=i===0?0:t-(i-1)/hz
      if(t>=impact-.16)p.action='block'
      foe.phase=t/foe.period
      hero.update(dt,t,p,null,d)
      enemy.update(dt,t,foe,hero.buckler,d,p.action==='block')
    }
    hero.buckler.localToWorld(boss.set(0,0,-.113))
    enemy.tip.parent.getWorldPosition(edge.start)
    enemy.tip.getWorldPosition(edge.end)
    edge.closestPointToPoint(boss,true,point)
    const miss=boss.distanceTo(point)
    assert.ok(miss<.14,hz+' Hz at '+d+' m, gap '+miss)
  }
})

test('a guarded strike is stopped by the shield before resuming the ward',()=>{
  const game=new Campaign()
  game.startPractice()
  const foe=game.lock
  for(let n=0;n<158&&!foe.blocked;n++)game.step(1/60,{block:true})
  assert.equal(foe.action,'attack')
  assert.equal(foe.blocked,true)
  for(let n=0;n<60;n++)game.step(1/60)
  assert.equal(foe.blocked,false)
})
