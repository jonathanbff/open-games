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
test('A missed relic can be collected after killing the king and unlocks the bells',()=>{
 const g=new Campaign()
 g.restore({...g.run,zone:2,gifts:[1,2],lit:[0,1,2,3],relics:[1,2],kills:[0,1,2,10,11,12,13,20]})
 assert.equal(g.boss.hp,0)
 const a=coffers[0]
 g.p.x=a.x;g.p.z=a.z+1.22
 assert.equal(g.location,0)
 assert.equal(g.prompt.g,a)
 assert.equal(g.interact(),true)
 assert.equal(g.run.zone,2)
 g.p.x=throne.x;g.p.z=throne.z+1.48
 assert.equal(g.interact(),true)
 g.choose(2)
 assert.equal(g.ending,2)
 assert.equal(g.mode,'won')
})
test('Malformed saves are rejected before restoring loadout or positioning the hero',()=>{
 const {run}=new Campaign()
 for(const patch of [{gifts:[4]},{time:-1},{lit:[1,1]},{zone:2,gifts:[]},{relics:[8]},{kills:[-1]}]){
   assert.equal(validSave({...run,...patch}),false)
 }
})
