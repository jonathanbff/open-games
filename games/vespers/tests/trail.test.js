import test from 'node:test'
import assert from 'node:assert/strict'
import {Trail,centre,pace} from '../src/lands/trail.js'
for(const chapter of [0,1,2]){
 test('Route '+(chapter+1)+' completes once at different frame rates',()=>{
  for(const rate of [20,30,60,120]){
   const r=new Trail(chapter)
   assert.equal(r.light(),false)
   for(let i=0;i<rate*24;i++){
    r.update(1/rate,0,0,true)
    const {guide:g,player:p}=r
    assert.ok(Math.hypot(g.x-p.x,g.z-p.z)>1)
    assert.ok(Math.abs(p.x-centre(chapter,r.progress))<.2)
    assert.ok(p.speed<pace+.04)
   }
   assert.equal(r.progress,32)
   assert.ok(r.canLight)
   assert.ok(r.light())
   assert.equal(r.light(),false)
   r.update(1/rate,-2.74,1.24)
   assert.equal(r.progress,32)
   assert.equal(r.player.speed,0)
  }
 })
 test('Route '+(chapter+1)+' remains passable on either side and in reverse',()=>{
  for(const sign of [1,-1]){
   const r=new Trail(chapter)
   let gap=10
   for(let i=0;i<30*30;i++){
    r.update(1/30,i<440?2.74:-2.74,sign*1.24)
    const {guide:g,player:p}=r
    gap=Math.min(gap,Math.hypot(g.x-p.x,g.z-p.z))
    assert.ok(Math.abs(p.x-centre(chapter,r.progress))<1.44)
    assert.ok(p.z<=0&&p.z>=-32)
    if(i===435)assert.equal(r.canLight,true)
   }
   assert.ok(gap>.91,'Small gap '+gap)
   assert.equal(r.progress,0)
   assert.equal(r.canLight,false)
  }
 })
}
