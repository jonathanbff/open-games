import assert from 'node:assert/strict'
import {chapters,manuscript,readingCopy,stageName} from '../src/witnessRecord.js'
import {nearStop} from '../src/journalData.js'
import {cityEvents} from '../src/cityHistory.js'
import {place} from '../src/places.js'

const saved=new Map()
const storage=()=>({getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)})
const ink='data:image/jpeg;base64,YWJj'
let book=manuscript(storage)
assert(!book.started)
assert.equal(chapters.length,16)
assert.equal(new Set(chapters.map(c=>c.id)).size,16)
assert.equal(chapters.filter(c=>c.stop.city).length,8)
const stages=new Set()
for(const [i,c] of chapters.entries()){
  const actor={p:{},stop(){}}
  place(actor,c.stop.place)
  assert.equal(nearStop(1453,actor.p,false,true),c.stop)
  assert.equal(nearStop(1453,actor.p,true,true),c.stop)
  assert(c.event||c.stage!=null)
  if(c.event)assert(cityEvents.some(e=>e.id===c.event))
  if(c.stage!=null){assert(stageName(c.stage));stages.add(c.stage)}
  assert.equal(new URL(c.url).protocol,'https:')
  book.select(i)
  assert(!book.bind())
  assert(!book.collect(i))
  assert(!book.sketch(i,'data:image/svg+xml;base64,YWJj'))
  assert(book.sketch(i,ink))
  book.annotate(i,'<script>alert(1)</script> & '+c.title)
  assert(book.collect(i))
  book=manuscript(storage)
  assert.equal(book.current,i)
  assert.equal(book.drawn,i+1)
  assert.equal(book.count,i+1)
}
assert.equal(stages.size,6)
assert(!book.bound)
assert.equal(book.next(),-1)
assert(book.bind())
book=manuscript(storage)
assert(book.bound)
const html=readingCopy(book)
assert(!html.includes('<script>'))
assert(html.includes('&lt;script&gt;'))
assert.equal(html.match(/<article>/g).length,16)
assert.equal(html.match(/<aside>/g).length,16)
const key='the-last-dawn.witness.1'
const corrupt=JSON.parse(saved.get(key))
corrupt.pages[chapters[2].id].ink='bad'
saved.set(key,JSON.stringify(corrupt))
book=manuscript(storage)
assert(!book.bound)
assert.equal(book.count,15)
assert.equal(book.next(),2)
book=manuscript(()=>{throw Error('storage disabled')})
book.select(0);book.sketch(0,ink)
assert(!book.saved)
assert.equal(book.drawn,1)
assert(!readingCopy(book).includes('<aside>'))
console.log('The Last Witness · all 16 poses, history links, note escaping, local recovery and binding pass')
