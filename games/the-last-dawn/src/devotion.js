import {leanToStand,PRAYER,SEATED} from './offering.js'
// Painted face points along the stand's local +Z. The order also indexes
// the four quadrants of the tempera texture used in furnish.js.
export const shrines=[
  [-4.4,21.3,.38,'Mother of God'],
  [4.4,21.3,-.38,'Christ'],
  [-7.6,-9.7,.51,'Saint Nicholas'],
  [7.6,-9.7,-.51,'Archangel Gabriel']
]

export function facingIcon(p,service){
  if(!service||p.y>.4)return -1
  for(let i=0;i<shrines.length;i++){
    const [x,z,a]=shrines[i],dx=p.x-x,dz=p.z-z
    const d2=dx*dx+dz*dz
    if(d2>2.48**2)continue
    const d=Math.sqrt(d2)
    if(dx*Math.sin(a)+dz*Math.cos(a)<Math.max(.36,.54*d))continue
    const line=dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw)
    // Take the center of the painted board as the gaze target.
    if(line*Math.cos(p.pitch)-.265*Math.sin(p.pitch)>.86*Math.hypot(d,.265))return i
  }
  return -1
}

export const cues=[
  [0,'Sign of the cross'],
  [1.54,'Forehead'],
  [3.01,'Chest'],
  [4.48,'Right shoulder'],
  [6.17,'Left shoulder'],
  [8,'Bow'],
  [10.6,'The Jesus Prayer']
]
export function devotionalPose(age,reduced){
  const phase=cues.findLastIndex(([start])=>age>=start)
  const bow=phase===5&&!reduced?Math.sin(Math.PI*(age-8)/2.6)**2:0
  return {phase,bow}
}

// The walker sets the real eye position and gaze afresh every frame.
// A bow offsets this frame only, without taking control of the view.
export function devotion(panel,sound){
  const guide=panel.querySelector('strong'),end=panel.querySelector('small')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let active=null
  const offering={lit:0,index:-1,age:0}
  const hasCandle=i=>!!(offering.lit&(1<<i))
  function leave(){
    active=null
    offering.index=-1
    sound.endPrayer()
    sound.praying=false
    panel.classList.remove('praying','still')
    panel.setAttribute('aria-hidden','true')
  }
  function start(index,p,time,touch,skip=false){
    if(index<0||active)return
    const first=!hasCandle(index)&&!skip
    const delay=first&&!reduced.matches?PRAYER:0
    if(first&&reduced.matches)offering.lit|=1<<index
    offering.index=delay?index:-1
    offering.age=0
    active={index,x:p.x,z:p.z,pitch:p.pitch,yaw:p.yaw,since:time,last:-1,delay}
    sound.praying=true
    sound.beginPrayer?.(delay)
    panel.classList.toggle('guided',reduced.matches)
    end.textContent=(touch?'Tap':'Press E')+' or walk away to finish'
    if(!delay)showWords()
  }
  function showWords(){
    panel.setAttribute('aria-hidden','false')
    panel.classList.add('praying')
    guide.textContent=cues[0][1]
  }
  function update(index,p,time,camera){
    if(!active)return
    if(active.index!==index||Math.hypot(p.x-active.x,p.z-active.z)>.14){leave();return}
    const elapsed=sound.prayerTime??(time-active.since)
    const age=elapsed-active.delay
    if(active.delay&&elapsed>=SEATED)offering.lit|=1<<index
    if(age<0){
      offering.age=elapsed
      leanToStand(camera,shrines[index],active,elapsed)
      return
    }
    if(offering.index!==-1){offering.index=-1;showWords()}
    active.handTime=reduced.matches?null:age
    const {phase,bow}=devotionalPose(age,reduced.matches)
    if(phase!==active.last){
      panel.dataset.step=phase
      guide.textContent=cues[phase][1]
      active.last=phase
    }
    if(age>10.7&&!panel.classList.contains('still'))panel.classList.add('still')
    if(bow){
      camera.position.y-=.177*bow
      camera.rotation.x-=.216*bow
    }
  }
  return {start,leave,update,offering,hasCandle,get handTime(){return active?.handTime},get active(){return !!active}}
}
