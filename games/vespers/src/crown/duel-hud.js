import {lines,opposite} from './duel-controls.js'
import {arc,bearing,distance} from './simulation.js'

const names={high:'Overhead',left:'Left cut',right:'Right cut',thrust:'Thrust'}
const command={left:'← Left',right:'Right →',high:'↑ High',thrust:'↓ Thrust'}
export function readDuel(g){
  const p=g.p
  let foe=g.lock,soon=.92
  // Use the most immediate reachable threat for the outer mark. Preserve
  // the lock when a distant second attacker starts a swing out of reach.
  for(const a of g.stage){
    if(a.action!=='attack'||a.hp<=0||a.hidden||!a.pending)continue
    const t=(.64-a.phase)*a.period
    if(t<=0||t>=soon||distance(p,a)>a.reach+.52||Math.abs(arc(bearing(p,a)-p.yaw))>1.77)continue
    if(g.clearLine&&!g.clearLine(p,a))continue
    soon=t;foe=a
  }
  const incoming=soon<.92?foe.line:null
  const selected=(p.action==='attack'||p.action==='prepare')?p.line:p.guardLine
  const own=names[selected]?selected:'right'
  const open=g.counterLine
  const ready=open&&open===own
  const defense=!!incoming&&soon<=.24
  const riposte=g.riposteTime>0
  const guarded=foe?.guardLine===own&&!p.feint
  let hint='',result='',signal=''
  if(p.action==='attack'){
    result=p.blocked?'Deflected':p.counter?'Counterstrike':p.riposte?'Riposte':p.feint?'Feint':p.sequence>=3?'Finisher':''
  }else if(riposte){
    signal='riposte';hint='Strike now';result='Riposte'
  }else if(p.action==='hit'){result='Hit'}
  else if(p.action==='block'){
    signal='guard';result='Guard'
  }else if(ready){
    signal='counter';hint='Strike now';result='Counter'
  }else if(defense){
    const canParry=!(g.parryCooldown>0)
    signal=canParry?'block':'guard';hint='Block now';result=canParry?'Parry':'Guard'
  }else if(incoming){
    hint='Set '+command[opposite[incoming]]
    result=names[incoming]+' coming'
  }else if(p.action==='prepare'){
    result=p.feint?'Feint':p.charge>=1?'Fully drawn':'Winding up'
    hint=guarded?'Switch direction':'Release to strike'
  }else if(p.stamina<12){result='Recover stamina'}
  else if(guarded){result='Guarded';hint='Switch direction'}
  return {own,incoming,foe,signal,hint,result,ready,defense,guarded}
}

const $=id=>document.getElementById(id)
function text(node,value){if(node.textContent!==value)node.textContent=value}
