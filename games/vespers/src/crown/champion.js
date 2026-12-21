// The demonstration knight uses the same inputs, stamina and timings as
// manual play. Commit to a foe through each exchange and pause to recover
// after a kill or interaction before looking for a new objective.
import {coffers,thresholds,distance,bearing,arc,clamp} from './simulation.js'
const passages=thresholds.map(g=>({x:0,z:g.z-9,type:'path'}))
export class Champion{
 constructor(){
  this.route=[];this.timer=0;this.target=null
  this.running=false;this.recover=0
 }
 input(game,dt){
  const me=game.p,z=game.zone,prior=this.target
  if(me.hp<=0||game.hitStop>0)return {}
  // Give up the end of a swing to sidestep the king's telegraphed blast.
  const king=game.boss
  if(z===2&&king.action==='cast'&&king.phase>.59&&king.phase<.72&&distance(me,king)<5.55&&
    (me.action==='idle'||me.action==='attack'&&me.phase>.67))return {dodge:true}
  const busy=!['idle','block'].includes(me.action)
  if(busy){
   if(me.action==='cast'||prior?.hp===0)this.recover=.27
   return {}
  }
  const near=game.nearest(z===2?24:8.5)
  if(this.recover>0&&(!near||distance(me,near)>3.5)){
   this.recover-=dt
   return {}
  }
  this.recover=0
  let target=near
  if(prior?.kind&&game.living(prior)&&prior.zone===z&&near&&distance(me,prior)<distance(me,near)+1.1)
   target=prior
  if(!target){
   if(!game.run.relics.includes(z))target=coffers[z]
   else if(game.run.gifts.length>z)target=passages[z]
   else target=game.targets.sort((a,b)=>distance(me,a)-distance(me,b))[0]
  }
  if(!target)return {}
  const d=distance(me,target),fight=!!target.kind
  if(prior!==target){
   this.target=target;this.timer=0;this.route=[]
   // Save the run for a long crossing of clear ground.
   this.running=!fight&&d>8.5
  }
  const info=game.prompt
  if(info&&!info.locked&&(!fight||d>5))return {use:true}
  if(me.hp<me.maxHp*.48&&me.flasks>0&&(!fight||d>3||target.action==='stun'))return {heal:true}

  let motion=bearing(me,target)
  const angle=Math.abs(arc(motion-me.yaw))
  if(fight){
   const foes=game.enemiesNear(5.5)
   const brute=foes.find(e=>e.kind==='king')
   if(brute?.action==='cast'&&brute.phase>.30&&brute.phase<.72)return {}
   if(me.focus>=100&&d<3.65&&(brute||foes.length>1))return {nova:true}
   const threat=foes.find(e=>e.action==='attack'&&e.phase<.64&&distance(me,e)<e.reach+.82)
   if(threat){
    const left=(.64-threat.phase)*threat.period
    if(left<.17)return {block:true}
    if(angle<.55&&d<2.36)return {}
   }else if(d<2.13&&angle<.58&&game.clearLine(me,target)){
    // Leave a beat between cuts. A shield counter can start immediately.
    if(me.elapsed>.095&&me.stamina>=13)return {attack:true}
    return {}
   }
  }

  this.timer-=dt
  const margin=target.type==='path'?0:1.25
  const k=d?Math.max(0,1-margin/d):0
  const aim={x:me.x+(target.x-me.x)*k,z:me.z+(target.z-me.z)*k}
  if(!game.clearLine(me,aim,.415)){
   if(this.timer<=0){this.route=game.detour(me,aim);this.timer=.65}
   while(this.route.length&&distance(me,this.route[0])<.43)this.route.shift()
   if(this.route.length)motion=bearing(me,this.route[0])
  }
  if(d<5)this.running=false
  const turn=clamp(1.48-Math.abs(arc(motion-me.yaw))*.63,.12,1)
  const approach=target.type==='path'?1:clamp((d-1.7)*.78,.22,1)
  const amount=Math.min(turn,approach)
  return {yaw:motion,x:-Math.sin(motion)*amount,z:-Math.cos(motion)*amount,sprint:this.running&&amount>.94}
 }
}
