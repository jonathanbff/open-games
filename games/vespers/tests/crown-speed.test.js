import test from 'node:test'
import assert from 'node:assert/strict'
import {weaponInput} from '../src/crown/duel-controls.js'
import {Campaign} from '../src/crown/simulation.js'
import {shots,inputs} from '../tools/duel-film.js'

function session(solo=true){
  const events=[],weapon=weaponInput(),dt=1/60
  weapon.setQuick(true)
  const g=new Campaign([],null,(type,a)=>events.push([type,a.line]))
  g.startPractice(solo)
  const tick=(input={})=>{weapon.read(dt,input);g.step(dt,input)}
  return {g,weapon,tick,events}
}

test('Quick strikes from the first down event and a tap between ticks lands once',()=>{
  for(const fastTap of [false,true]){
    const {weapon,g,tick,events}=session(false)
    weapon.press()
    if(fastTap)weapon.release()
    tick()
    assert.equal(g.p.action,'attack')
    assert.equal(g.p.guardLine,'auto')
    if(!fastTap)weapon.release()
    let frames=0
    while(g.p.pending&&frames<24){tick();frames++}
    assert.equal(frames,15)
    assert.ok(events.some(([event])=>event==='hit'))
    for(let i=0;i<32;i++)tick()
    assert.equal(events.filter(([event])=>event==='swing').length,1)
  }
})

test('Holding Quick links three distinct cuts and releasing just before recovery stops cleanly',()=>{
  const {weapon,g,tick,events}=session()
  weapon.press()
  for(let i=0;i<107;i++)tick()
  assert.equal(g.p.action,'attack')
  assert.ok(g.p.phase>.8)
  weapon.release()
  for(let i=0;i<28;i++)tick()
  assert.deepEqual(events.filter(([e])=>e==='swing').map(([,line])=>line),['right','left','high'])
})

test('A shield tap after impact takes over during recovery and cancels a held chain',()=>{
  const {weapon,g,tick,events}=session()
  weapon.press()
  for(let i=0;i<17;i++)tick()
  tick({block:true})
  for(let i=0;i<3;i++)tick()
  assert.equal(g.p.action,'block')
  assert.ok(g.parryTime>0)
  for(let i=0;i<52;i++)tick()
  assert.equal(events.filter(([e])=>e==='swing').length,1)
})

test('Changing style forgets a held press and restores directional draws',()=>{
  const {weapon,g,tick}=session()
  weapon.press()
  weapon.setQuick(false)
  weapon.release()
  tick()
  assert.equal(g.p.action,'idle')
  weapon.pick('thrust')
  weapon.press()
  for(let i=0;i<11;i++)tick()
  assert.equal(g.p.action,'prepare')
  weapon.release()
  tick()
  assert.equal(g.p.action,'attack')
  assert.equal(g.p.line,'thrust')
})

test('The recorded sparring sequence shows actual blocks, ripostes, a feint and opposite counters',()=>{
  const expected=[['block'],['parry','riposte'],['feint','parry','riposte'],['counter','counter']]
  for(let n=0;n<shots.length;n++){
    const events=[]
    const game=new Campaign([],null,(type,actor)=>{
      if(type==='swing'&&actor.feint)events.push('feint')
      if(['hurt','block','counter','riposte','parry'].includes(type))events.push(type)
    })
    game.startPractice()
    for(let frame=0;frame<shots[n][0];frame++)game.step(1/60,inputs(n,frame))
    assert.deepEqual(events,expected[n])
  }
})

test('the guard’s blade stays on the far side of the buckler through contact and recoil',async()=>{
  const {makeFighter}=await import('../src/crown/actors.js')
  const {Vector3}=await import('three')
  const hero=makeFighter(),foe=makeFighter('guard')
  const grip=new Vector3(),tip=new Vector3(),point=new Vector3(),prev=new Vector3()
  for(const hz of [30,60,120])for(const shot of [0,1,2]){
    const g=new Campaign()
    g.startPractice()
    const p=g.p,enemy=g.lock,dt=1/hz
    let samples=0
    for(let n=0;n<shots[shot][0]*hz/60;n++){
      g.step(dt,inputs(shot,Math.round(n*60/hz)))
      for(const [actor,model] of [[p,hero],[enemy,foe]]){
        model.root.position.set(actor.x,0,actor.z)
        model.root.rotation.y=actor.yaw
      }
      const guard=p.action==='block'||p.action==='parry'
      const d=Math.hypot(p.x-enemy.x,p.z-enemy.z)
      hero.update(dt,n*dt,p,null,d,false)
      foe.update(dt,n*dt,enemy,hero.buckler,d,guard)
      foe.tip.getWorldPosition(tip)
      if(guard&&n>0)assert.ok(tip.distanceTo(prev)*hz<24,'blade snapped during a catch')
      prev.copy(tip)
      if(!guard||!['attack','stun'].includes(enemy.action))continue
      hero.buckler.worldToLocal(tip)
      hero.buckler.worldToLocal(foe.tip.parent.getWorldPosition(grip))
      for(let sample=10;sample<=100;sample++){
        point.copy(grip).lerp(tip,sample/100)
        if(Math.hypot(point.x,point.y)>.275)continue
        assert.ok(point.z<0,'sword passed through guard in shot '+shot+' at '+hz+' Hz')
        samples++
      }
    }
    assert.ok(samples>100,'expected contact across the face of the buckler')
  }
})
