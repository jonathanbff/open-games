import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {Campaign,arc} from '../src/crown/simulation.js'
import {makePresentation} from '../src/crown/presentation.js'
import {makeFighter} from '../src/crown/actors.js'
import {KeepSound} from '../src/crown/sound.js'

test('sub-frame poses share one timeline and never write into gameplay',()=>{
 const game=new Campaign(),frames=makePresentation(game)
 game.restore({...game.run,zone:2,gifts:[0,1]})
 game.lock=game.boss
 const p=game.p
 p.yaw=Math.PI-.01
 p.action='attack';p.phase=.36;p.elapsed=.3
 frames.beforeStep()
 p.yaw=-Math.PI+.01
 p.z-=.06;p.phase=.38;p.elapsed+=1/60
 const z=p.z
 const f=frames.sample(.5)
 assert.ok(Math.abs(f.p.z-z-.03)<1e-6)
 assert.ok(Math.abs(arc(f.p.yaw-Math.PI))<1e-8)
 assert.equal(f.p.phase,.37)
 assert.equal(f.boss,f.stage[0]);assert.equal(f.lock,f.boss)
 assert.equal(f.p.actor,p)
 const last=f.p
 assert.equal(frames.sample(.8).p,last)
 assert.equal(p.z,z);assert.equal(p.phase,.38)
 frames.beforeStep()
 p.action='hit';p.phase=0;p.elapsed=0
 assert.equal(frames.sample(.5).p.phase,0)
 game.restore()
 assert.equal(frames.sample(.1).p.z,6)
})

test('every held cut extends on impact and feeds the next stroke without a return flourish',()=>{
 const model=makeFighter()
 const tip=new T.Vector3(),last=tip.clone()
 for(const hz of [30,60,120]){
  const game=new Campaign(),p=game.p,contacts=[]
  for(const e of game.stage)e.hidden=true
  let peak=0
  for(let i=0;i<2.75*hz;i++){
   const prior=p.phase
   // Hold through the third contact. The remainder of the sample covers
   // the overhead recovery, including the return to the idle stance.
   game.step(1/hz,{attack:contacts.length<3})
   model.root.position.set(p.x,0,p.z)
   model.root.rotation.y=p.yaw
   model.update(1/hz,game.time,p)
   model.tip.getWorldPosition(tip)
   if(i>0)peak=Math.max(peak,tip.distanceTo(last)*hz)
   if(p.action==='attack'){
    if(prior<.44&&p.phase>=.44){
     // Interpolate to the exact contact phase. At 30 Hz an edge can
     // cross the centre line between two frame samples.
     const x=last.x+(tip.x-last.x)*(.44-prior)/(p.phase-prior)
     assert.ok(Math.abs(x)<.32,'lateral miss '+x+' at '+hz+' Hz on cut '+p.combo)
     assert.ok(p.z-tip.z>1.7)
     assert.ok(tip.y>.81&&tip.y<1.66)
     contacts.push(p.combo)
    }
    if(p.combo===0&&p.phase>.7||p.combo===1&&p.phase<.25)assert.ok(tip.x<-.17)
   }
   last.copy(tip)
  }
  assert.deepEqual(contacts,[0,1,2])
  assert.ok(peak<26,'peak tip speed '+peak)
 }
})

test('restarting a cut after one idle frame keeps the sword tip under control',()=>{
 const model=makeFighter(),tip=new T.Vector3(),last=tip.clone()
 // These recoveries must bring the blade back across the body.
 for(const [first,next] of [['right','right'],['left','left'],['right','high']]){
  for(const hz of [30,60,120]){
   const game=new Campaign()
   game.startPractice(true)
   const p=game.p
   let strokes=0,peak=0
   for(let i=0;i<hz*2;i++){
    const attack=i===Math.floor(.3*hz)||(strokes===1&&p.action==='idle')
    if(attack)strokes++
    const line=strokes===2?next:first
    game.step(1/hz,{line,attack})
    if(attack){
     assert.equal(p.action,'attack')
     assert.equal(p.line,line)
    }
    model.root.position.set(p.x,0,p.z)
    model.root.rotation.y=p.yaw
    model.update(1/hz,game.time,p)
    model.tip.getWorldPosition(tip)
    if(strokes===2)peak=Math.max(peak,tip.distanceTo(last)*hz)
    last.copy(tip)
   }
   assert.equal(strokes,2)
   assert.ok(peak<26,first+' to '+next+' at '+hz+' Hz peaked at '+peak+' m/s')
  }
 }
})

test('mid-cut interruption preserves the pose across refresh rates',()=>{
 const model=makeFighter(),tip=new T.Vector3(),helmet=tip.clone()
 const head=model.root.getObjectByName('Great helm')
 for(const hz of [30,60,120]){
  const dt=1/hz,p={action:'attack',combo:0,period:.54,phase:0,alert:true}
  const impact=Math.ceil(.44*p.period*hz)
  for(let i=0;i<=impact;i++){
   p.phase=i*dt/p.period
   model.update(dt,i*dt,p)
  }
  model.tip.getWorldPosition(tip);head.getWorldPosition(helmet)
  p.action='hit';p.phase=0
  model.update(dt,(impact+1)*dt,p)
  assert.ok(tip.distanceTo(model.tip.getWorldPosition(new T.Vector3()))<24*dt)
  assert.ok(helmet.distanceTo(head.getWorldPosition(new T.Vector3()))<4*dt)
 }
})

test('the armour foley follows planted feet, respecting distance, side and mute',()=>{
 const mix=new KeepSound(),notes=[]
 mix.ctx={};mix.foot=(...args)=>notes.push(args)
 const hero={x:0,z:0,speed:1.65}
 const hits=[hero,{x:2,z:0,speed:1.4},{x:30,z:0,speed:2.5}].map(actor=>({actor,side:-1,impact:.6}))
 mix.footfalls(hits,hero,0)
 assert.equal(notes.length,2)
 assert.ok(notes[0][2]<0&&notes[1][2]>0)
 assert.ok(notes[0][1]>notes[1][1])
 mix.muted=true
 mix.footfalls(hits,hero,0)
 assert.equal(notes.length,2)
})
