import {arc} from './simulation.js'

// Cache the two neighbouring fixed steps. Use stable render proxies so camera,
// feet, weapons and HUD see the same time without changing collision or saves.
// Only the active courtyard needs samples, including during wave changes.
const linear=['x','z','speed','distance','turnRate']
const angles=['yaw','moveAngle']
const fields=[...linear,...angles,'action','phase','elapsed','combo']
export function makePresentation(game){
  const samples=new WeakMap(),stage=[]
  const view=Object.create(game,{
    stage:{value:stage},
    boss:{get:()=>samples.get(game.boss)?.out??game.boss}
  })
  function remember(a){
    let s=samples.get(a)
    if(!s){
      s={old:{},out:Object.create(a)}
      s.out.actor=a
      samples.set(a,s)
    }
    for(const k of fields)s.old[k]=a[k]
    return s
  }
  function read(a,alpha){
    const {old,out}=samples.get(a)||remember(a)
    for(const k of linear)out[k]=old[k]+(a[k]-old[k])*alpha
    for(const k of angles)out[k]=arc(old[k]+arc(a[k]-old[k])*alpha)
    const continuing=old.action===a.action&&old.combo===a.combo&&a.elapsed>=old.elapsed
    out.elapsed=continuing?old.elapsed+(a.elapsed-old.elapsed)*alpha:a.elapsed
    out.phase=continuing?old.phase+(a.phase-old.phase)*alpha:a.phase
    return out
  }
  return {
    beforeStep(){
      remember(game.p)
      for(const a of game.stage)remember(a)
    },
    sample(alpha){
      view.p=read(game.p,alpha)
      stage.length=0
      for(const a of game.stage)stage.push(read(a,alpha))
      view.lock=game.lock?samples.get(game.lock)?.out:null
      view.p.engaged=!!view.lock||!!view.nearest(5.2)
      return view
    }
  }
}
