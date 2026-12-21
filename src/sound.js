import {rng,sin,cos} from './model'
import {canticles,duration} from './canticles.js'
const load=file=>fetch(window.dawnFiles?.[file+'.mp3']??'./'+file+'.mp3').then(r=>r.arrayBuffer())
const voices=Promise.all([load('chant'),load('response'),load('prayer')])
export class Acoustics{
  muted=false
  started=false
  cue=0
  activeVoices=[]
  mute(s){
    this.muted=s
    if(this.master)this.master.gain.setTargetAtTime(s?0:.81,this.ctx.currentTime,.07)
  }
  pause(){this.ctx?.suspend()}
  catchFlame(){
    if(this.started)this.play(this.grit,this.stepGain,.23,.72)
  }
}
