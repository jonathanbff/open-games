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
export function makeDuelHud(stage){
  const root=$('duel'),dial=$('lines'),speech=$('duelStatus')
  const arms=lines.map((key,i)=>{
    const g=document.createElementNS('http://www.w3.org/2000/svg','g')
    g.setAttribute('transform','rotate('+((i-1)*90)+' 60 60)')
    g.innerHTML='<path class="point" d="M60 16 65 29 60 41 55 29Z"/><path class="fuller" d="M60 21V36"/><path class="threat" d="M51 9 60 4 69 9 60 13Z"/>'
    dial.append(g)
    return g
  })
  let feedback='',duration=0
  return {
    reset(){root.hidden=true;duration=0},
    event(type){
      const message={counter:'Counterstrike',guard:'Deflected',parry:'Perfect block',riposte:'Riposte',block:'Blocked'}
      if(message[type]){feedback=message[type];duration=.56}
    },
    update(g,dt,preview,directed){
      duration=Math.max(0,duration-dt)
      const p=g.p
      if(g.practice){
        const meter=$('drillEnergy')
        meter.classList.toggle('low',p.stamina<20)
        meter.firstElementChild.style.transform='scaleX('+Math.max(0,p.stamina/100)+')'
        let note=''
        if(!directed){
          if(duration>0)note=feedback
          else if(g.riposteTime>0)note='Riposte'
          else if(p.action==='block')note='Guard'
          else if(p.stamina<12)note='Recover stamina'
          else if(p.action==='idle'&&readDuel(g).defense)note=g.parryCooldown>0?'Block now':'Parry now'
        }
        text($('exchange'),note)
      }
      root.hidden=!directed||preview||p.hp<=0||!(g.practice||g.lock||p.engaged||p.action==='prepare'||p.action==='attack'||p.action==='block')
      if(root.hidden)return
      const d=readDuel(g)
      const side=g.practice&&!stage.focus.visor
      root.classList.toggle('aside',side)
      if(!side&&!stage.focus.visor&&d.foe){
        const aim=stage.project(d.foe,d.foe.kind==='king'?1.65:1.22)
        const x=aim?Math.min(.88,Math.max(.12,aim[0])):.5
        const y=aim?Math.min(.71,Math.max(.24,aim[1])):.5
        root.style.left=x*100+'%';root.style.top=y*100+'%'
      }else{root.style.left='';root.style.top=''}
      for(let i=0;i<4;i++){
        const key=lines[i],el=arms[i]
        el.classList.toggle('mine',key===d.own)
        el.classList.toggle('incoming',key===d.incoming)
      }
      if(root.dataset.signal!==d.signal)root.dataset.signal=d.signal
      const draw=p.action==='prepare'?p.charge:0
      $('pull').style.strokeDashoffset=String(100-100*draw)
      $('reserve').style.transform='scaleX('+Math.max(0,p.stamina/100)+')'
      text($('lineName'),names[d.own])
      const response=(duration>0&&!d.signal)?feedback:d.result
      text(speech,response&&d.hint?response+' · '+d.hint:response)
      speech.hidden=!speech.textContent
    }
  }
}
