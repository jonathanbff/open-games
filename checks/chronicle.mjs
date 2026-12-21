import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {cityEvents} from '../src/cityHistory.js'
import {createCityVoice,cityLines} from '../src/cityVoice.js'
import {atmosphere} from '../src/cityAnimationEffects.js'
import {Scene} from 'three'
const read=p=>readFileSync(p,'utf8')
assert.equal(cityEvents.length,27)
assert.equal(new Set(cityEvents.map(e=>e.id)).size,27)
const references=new Set(),tour=read('src/tour.js')
const captions=read('notes/constantinople.vtt').trim().split(/\n\n/).slice(1)
assert.equal(captions.length,2*cityEvents.length)
let media
globalThis.window={dawnFiles:{'constantinople.mp3':'embedded track'}}
globalThis.Audio=class{
 constructor(){media=this}
 addEventListener(event,fn){this[event]=fn}
 removeEventListener(){}
 removeAttribute(){}
 play(){return Promise.resolve()}
 pause(){}
 load(){}
}
const voice=createCityVoice()
const model=new Scene(),update=atmosphere(model)
const number=hms=>hms.split(':').reduce((t,x)=>t*60+Number(x),0)
let time=0,links=0
for(const [i,e] of cityEvents.entries()){
 if(i)assert(e.year>cityEvents[i-1].year)
 assert(e.title&&e.date&&e.note.length>70&&e.sources.length)
 for(const {title,url} of e.sources){
   assert(title&&new URL(url).protocol==='https:')
   references.add(url)
 }
 if(e.cue!=null){
   assert(tour.includes('['+e.cue+','),e.id)
   links++
 }
 const lines=cityLines(i,e.caption)
 assert.equal(lines.map(l=>l.text).join(' '),e.caption)
 assert(lines[1].start>.17&&lines[1].start<.87)
 for(const [j,line] of lines.entries()){
   const [stamp,text]=captions[i*2+j].split('\n')
   const [start,end]=stamp.split(' --> ').map(number)
   assert.equal(text,line.text)
   assert(start>=time-.001&&end>start&&end<=time+voice.duration(i)+.002)
   if(j)assert(Math.abs(start-time-voice.duration(i)*line.start)<.003)
 }
 assert(await voice.play(i,1))
 assert.equal(media.src,'embedded track')
 assert(Math.abs(media.currentTime-time-1)<.001)
 media.currentTime+=1
 voice.pause()
 assert(!voice.active()&&Math.abs(voice.time()-2)<.001)
 assert(await voice.play(i,voice.time()))
 time+=voice.duration(i)
 media.currentTime=time+.1
 media.timeupdate()
 assert(!voice.active())
 assert.equal(voice.time(),voice.duration(i))
 update(e,2.64,900)
 if(!['fire','collapse','sack','conquest'].includes(e.kind))
   for(const o of model.children.filter(o=>o.isPoints))assert.equal(o.visible,false)
}
voice.dispose()
assert(links>=16&&references.size>=50)
assert(Math.abs(time-254.57)<.01)
assert(readFileSync('public/constantinople.mp3').length>3000000)
console.log(cityEvents.length,'city events,',references.size,'distinct citations,',links,'links to building tour,',captions.length,'timed captions, clean cuts and fire resets checked.')
