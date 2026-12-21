import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { createRecord, nearStop, stops, walks } from '../src/journalData.js'
import { entries, sources } from '../src/history.js'
import { configureWalk, restrictedTarget } from '../src/access.js'
import { cityIndex, district } from '../src/district.js'
import { clearAt } from '../src/chronology.js'
import { places, special, place } from '../src/places.js'

assert.deepEqual(walks.map(w => w.id), ['537','1453','city','today'])
assert.equal(stops.length, new Set(stops.map(s => s.id)).size)
const grid = cityIndex(district(1453))
const actor = { p:{}, stop(){} }
const indoor = new Set([...places, ...Object.values(special)])
const saved = new Map()
const storage = { getItem:k => saved.get(k), setItem:(k,v) => saved.set(k,v) }
const record = createRecord(storage)
assert.equal(record.alerts, false)
place(actor, places[0])
assert.equal(nearStop(1453, actor.p, true), null)
let time = 0
for (const s of stops) {
  assert(entries.includes(s.note))
  for (const key of [...s.note.sources, s.extraSource].filter(Boolean)) {
    assert(['http:','https:'].includes(new URL(sources[key].url).protocol), key)
  }
  if (!['plan','section'].includes(s.plate)) {
    assert(statSync(new URL('../public/art/' + s.plate + '.jpg', import.meta.url)).size > 1000)
  }
  assert.equal(restrictedTarget(s.place), s.city)
  if (s.city) assert.equal(s.year, 1453)
  // All indoor poses have collision coverage across furnished modes in walk.mjs.
  else assert(indoor.has(s.place), s.id)
  place(actor, s.place)
  const bounds = []
  configureWalk(bounds, s.year, grid)
  const p = actor.p
  assert(clearAt(p,bounds), s.id)
  assert.equal(nearStop(s.year, p), s)
  assert.equal(nearStop(s.year, p, true), s)
  assert.notEqual(nearStop(s.year, {...p, y:p.y + 12}, true), s)
  assert.notEqual(nearStop(s.year, {...p, yaw:p.yaw + Math.PI, pitch:-p.pitch}, true), s)
  assert.equal(nearStop(s.year, {...p, angle:0}), null)
  if (s.style) assert.notEqual(nearStop(s.year, p, true, false), s)
  if (s.city) for (const year of [537,2026]) assert.equal(nearStop(year, p), null)
  for (let i=0; i<7; ++i) assert.equal(record.sample(s.year, p, true, time+=200), null)
  assert.equal(record.sample(s.year, p, true, time+=200), s)
  assert.equal(record.sample(s.year, p, true, time+=200), null)
}

assert.equal(record.visited.size, stops.length)
record.toggleAlerts()
const restored = createRecord(storage)
assert.equal(restored.alerts, true)
assert.deepEqual(restored.visited, record.visited)
assert.equal(saved.size, 1)
const stale = createRecord({ getItem:()=>JSON.stringify({ visited:['removed', stops[0].id], alerts:1 }) })
assert.deepEqual([...stale.visited], [stops[0].id])
assert.equal(stale.alerts, false)
const blocked = createRecord({ getItem:()=>'{', setItem:()=>{ throw Error('quota') } })
assert.equal(blocked.visited.size, 0)
const dome = stops.find(s => s.note.id === 'firstdome')
place(actor, dome.place)
actor.p.yaw = Math.PI
assert.equal(nearStop(537, actor.p, true), dome)
const sample = t => blocked.sample(537, actor.p, true, t)
for (const t of [0,600,1100,7400,8000,8600]) assert.equal(sample(t), null)
blocked.pause()
for (const t of [8800,9400,9900]) assert.equal(sample(t), null)
assert.equal(sample(10200), dome)
assert.equal(blocked.local, false)
assert(blocked.visited.has(dome.id))
assert.equal(createRecord(null).local, false)
const market = stops.find(s => s.note.id === 'market')
const slow = createRecord(null)
place(actor, market.place)
for (const t of [0,3200]) assert.equal(slow.sample(1453,actor.p,true,t), null)
assert.equal(slow.sample(1453,actor.p,true,6400), market)
console.log(`${walks.length} field walks and ${stops.length} viewpoints checked with sources, art, access, gaze, dwell time and local storage.`)
