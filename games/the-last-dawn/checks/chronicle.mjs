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
import {plates,cutaway} from '../src/exhibits.js'
import {coins} from '../src/coins.js'
let media,clock,loads=0,gain,plays=0
globalThis.window={dawnFiles:{'constantinople.mp3':'embedded track'}}
globalThis.fetch=async url=>{
  assert.equal(url,'embedded track')
  loads++
  return {ok:true,arrayBuffer:async()=>new ArrayBuffer(12)}
}
globalThis.AudioContext=class{
 constructor(){clock=this;this.currentTime=0}
 resume(){return Promise.resolve()}
 decodeAudioData(){return Promise.resolve({duration:254.57})}
 createGain(){
   gain={setTargetAtTime(v){gain.value=v}}
   return {gain,connect(){},disconnect(){}}
 }
 createBufferSource(){
   return {start(t,offset){media=this;this.offset=offset;plays++},connect(){},stop(){this.stopped=true},disconnect(){}}
 }
}
const voice=createCityVoice()
const pending=voice.play(0)
voice.pause()
assert.equal(await pending,false)
const stale=voice.play(1),latest=voice.play(18)
assert.deepEqual(await Promise.all([stale,latest]),[false,true])
assert.equal(plays,1)
assert(Math.abs(media.offset-163.406)<.001)
voice.mute(true);assert.equal(gain.value,0)
voice.mute(false);assert.equal(gain.value,1)
for(const entry of [...coins,...plates]){
  assert(cityEvents.some(e=>e.year===entry.year))
  for(const path of [entry.image,entry.reverse].filter(Boolean))assert(readFileSync('public/'+path).length>8000)
  if(entry.reverse)assert(entry.url.startsWith('https:')&&entry.reverseUrl.startsWith('https:'))
  else assert(cutaway(entry.year,entry.year===-650?2:7,9)===1)
}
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
 assert(Math.abs(media.offset-time-1)<.001)
 clock.currentTime+=1
 voice.pause()
 assert(media.stopped&&Math.abs(voice.position()-time-2)<.001)
 assert(await voice.play(i,voice.position()-time))
 time+=voice.duration(i)
 update(e,2.64,900)
 if(!['fire','collapse','sack','conquest'].includes(e.kind))
   for(const o of model.children.filter(o=>o.isPoints))assert.equal(o.visible,false)
}
assert(await voice.play(0))
const totalPlays=plays
let elapsed=0
for(let i=0;i<cityEvents.length;i++){
  clock.currentTime+=voice.duration(i)
  elapsed+=voice.duration(i)
  assert(Math.abs(voice.position()-elapsed)<.001)
}
media.onended()
assert.equal(voice.position(),254.57)
assert.equal(loads,1)
assert.equal(totalPlays,plays)
voice.dispose()
assert(links>=16&&references.size>=50)
assert(Math.abs(time-254.57)<.01)
assert(readFileSync('public/constantinople.mp3').length>3000000)
console.log(cityEvents.length,'city events,',references.size,'distinct citations,',links,'links to building tour,',captions.length,'timed captions, clean cuts and fire resets checked.')
