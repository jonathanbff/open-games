import test from 'node:test'
import assert from 'node:assert/strict'
import {Campaign,validSave,coffers,throne} from '../src/crown/simulation.js'

test('Last Stand cycles through the king and returns to normal waves without touching campaign saves',()=>{
 const stored=[]
 const g=new Campaign([],null,e=>{if(e==='save')stored.push(e)})
 g.startSiege()
 for(let n=1;n<=5;n++){
  assert.equal(g.wave,n)
  if(n===4){
   assert.equal(g.stage[0].kind,'king')
   g.boss.hp=100
   g.step(1/60)
   assert.equal(g.targets.length,3)
  }
  for(const enemy of g.stage)if(enemy.hp>0)g.wound(enemy,10000,g.p)
  // Account for the impact freeze and the frame that starts the countdown.
  for(let j=0;j<250;j++)g.step(1/60)
  assert.equal(g.wave,n)
  assert.ok(g.countdown>0&&g.countdown<.6)
  for(let j=0;j<40;j++)g.step(1/60)
 }
 assert.equal(g.wave,6)
 assert.equal(stored.length,0)
 assert.equal(g.p.flasks,g.p.maxFlasks)
})
