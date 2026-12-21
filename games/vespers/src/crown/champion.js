// A demonstration player. Uses exactly the same timed inputs and collisions as
// the keyboard controls, including the shield window, healing and item uses.
import {goals,coffers,thresholds,throne,distance,bearing,arc} from './simulation.js'
export class Champion{
 constructor(){
  this.route=[];this.timer=0;this.time=0;this.last=null
 }
 input(game,dt){
  this.time+=dt
  const me=game.p,z=game.zone,t=game.time,targets=game.targets
  const near=game.nearest(z===2?25:9)
  let target=near
  const box=coffers[z]
  if(!target){
   if(!game.run.relics.includes(z))target=box
   else if(game.run.gifts.length>z)target={x:0,z:thresholds[z].z-9,type:'path'}
   else target=targets.sort((a,b)=>distance(me,a)-distance(me,b))[0]
  }
  this.target=target
  if(!target||me.hp<=0)return {}
  const d=distance(me,target),fight=!!target.kind
  const info=game.prompt
  const steer={attack:false,sprint:d>6}
  if(info&&!info.locked&&(!fight||d>5)&&me.action==='idle'){
   steer.use=true
   return steer
  }
  if(me.hp<me.maxHp*.48&&me.flasks>0&&(!fight||d>3||target.action==='stun'))steer.heal=true
  let motion=bearing(me,target)
  if(fight){
   const threat=game.enemiesNear(4).find(e=>e.action==='attack'&&e.phase<.64)
   const brute=target.kind==='king'
   if(threat){
    const left=(.64-threat.phase)*threat.period
    if(left<.165)steer.block=true
    if(left<.32&&me.action==='attack'&&me.phase>.67&&game.p.stamina>38)steer.dodge=true
   }
   if(brute&&target.action==='cast'&&target.phase>.59&&target.phase<.72&&d<5.5)steer.dodge=true
   if(me.focus>=100&&d<4.5&&(brute||game.enemiesNear(5).length>1||game.time>10))steer.nova=true
   if(!steer.block&&!steer.dodge&&!steer.heal&&d<2.32&&(!threat||(.64-threat.phase)*threat.period>.71)&&me.stamina>=13)steer.attack=true
   if(steer.dodge)motion+=Math.PI*.55
   else if(d<1.67||steer.block)return steer
  }
  const end=target.type==='path'||target.type==='gate'?{x:0,z:target.z+1.08}:target
  if(this.last!==target&&this.last?.type!=='path')this.timer=0
  this.last=target
  this.timer-=dt
  const dx=end.x-me.x,dz=end.z-me.z
  const length=Math.hypot(dx,dz)
  const margin=target.type==='path'?0:1.25
  const aim={x:me.x+dx*Math.max(0,1-margin/length),z:me.z+dz*Math.max(0,1-margin/length)}
  if(!game.clearLine(me,aim,.415)){
   if(this.timer<=0){this.route=game.detour(me,aim);this.timer=.65}
   while(this.route.length&&distance(me,this.route[0])<.43)this.route.shift()
   if(this.route.length)motion=bearing(me,this.route[0])
  }
  steer.x=-Math.sin(motion);steer.z=-Math.cos(motion)
  return steer
 }
}
