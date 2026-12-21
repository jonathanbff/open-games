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



