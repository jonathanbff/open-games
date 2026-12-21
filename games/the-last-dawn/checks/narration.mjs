import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const lines=readFileSync('notes/audio-guide.vtt','utf8').trim().split(/\n\n/).slice(1)
const script=readFileSync('src/tour.js','utf8')
const timeline=JSON.parse(script.match(/const chapters=(\[.*?\])/)[1].replace('duration','160.32'))
let prev=0
const cues=lines.map(block=>{
 const [code,caption]=block.split('\n')
 const [start,end]=code.split(' --> ').map(s=>s.split(':').reduce((t,d)=>t*60+Number(d),0))
 assert(start>=prev&&end>start&&end<=160.32&&caption)
 prev=end
 return {start,end,caption}
})
assert.equal(cues.length,44)
for(const [n,t] of timeline.slice(0,-1).entries()){
 const items=cues.filter(c=>c.start>=t&&c.start<timeline[n+1])
 assert(items.length>2&&items[0].start-t<.4)
}
const audio=readFileSync('public/construction.mp3')
assert(audio.length>2500000)
console.log('Narration has 44 ordered captions across 8 complete chapters.')
