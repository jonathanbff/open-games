import test from 'node:test'
import assert from 'node:assert/strict'
import {weaponInput} from '../src/crown/duel-controls.js'
import {Campaign} from '../src/crown/simulation.js'
import {shots,inputs} from '../tools/duel-film.js'

function session(solo=true){
  const events=[],weapon=weaponInput(),dt=1/60
  weapon.setQuick(true)
  const g=new Campaign([],null,(type,a)=>events.push([type,a.line]))
  g.startPractice(solo)
  const tick=(input={})=>{weapon.read(dt,input);g.step(dt,input)}
  return {g,weapon,tick,events}
}






