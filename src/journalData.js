import { entries } from './history.js'
import { places, special } from './places.js'
import { outdoor } from './access.js'

// One canonical pose and one existing historical note per stop. Overrides let
// the visitor face a particular detail, e.g. the mosaic above the entrance.
const notes = new Map(entries.map(note => [note.id, note]))
function stop(key, title, plate, prompt, evidence, options = {}) {
  const note = notes.get(key)
  const place = options.place ?? (Array.isArray(note.place) ? note.place : places[note.place])
  return { title, plate, prompt, evidence, note, place, ...options }
}

export const walks = [
  {
    id: '537', year: 537, label: '537', title: 'Justinian’s church',
    stops: [
      stop('gold', 'A church of light', 'view-works',
        'Start in the shadows of the entrance. Follow the light from a carved capital up to the vault. Where do your eyes come to rest without a face looking back?',
        'The cathedral opened in December 537. Surviving leaves, crosses and geometric motifs suggest how its lost vaults might have looked.',
        { caption: 'Illustration of the building works' }),
      stop('firstdome', 'The first dome', 'section',
        'Stand under the crown and follow one rib to the windows. Stay here and switch to 1453 to see how much higher the roof rises.',
        'Part of the roof fell in 558. Accounts describe a rise of twenty Byzantine feet in the rebuilding. The exact curve of the first dome is still debated.'),
      stop('ambo', 'The reader’s stair', 'plan',
        'Find the staircase facing the doors. Picture a reader climbing above a crowd, then descending on the other side toward the sanctuary.',
        'Falling masonry destroyed the first reading platform, the ambo. The model borrows its two stairs from Paul the Silentiary’s poem about the replacement.',
        { place: special.ambo, style: true }),
      stop('sanctuary', 'A screen of silver', 'plan',
        'Look through the central opening of the screen. The altar lies beyond it. Walk sideways and watch the columns close that view.',
        'Procopius admired the sanctuary’s silver. A poem of 563 describes twelve silver-clad supports and three doors. The arrangement at the dedication is uncertain.',
        { style: true, extraSource: 'procopius' }),
      stop('light', 'Lamps above the aisles', 'section',
        'From the gallery, trace the chains down to their lamps. Think of those small flames reflected in the gold after the last daylight faded.',
        'Paul describes pierced disks carrying glass vessels at different heights. The number of lamps overhead and the position of each flame are estimates.',
        { style: true })
    ]
  },
]

export const stops = walks.flatMap(walk => walk.stops.map(item => {
  item.id = walk.id + '-' + item.note.id
  item.walk = walk.id
  item.year = walk.year
  item.city = walk.id === 'city'
  return item
}))
const byId = new Map(stops.map(item => [item.id, item]))

// Use the same 3D view cone at the zenith as at ground level. A flat yaw
// comparison would fail on the dome, where the player may face any bearing.
export function nearStop(year, p, observing = false, furnished = true) {
  if (!p || p.angle != null || !Number.isFinite(p.y)) return null
  const city = outdoor(p)
  let closest = null, distance = Infinity
  for (const stop of stops) {
    if (year !== stop.year || city !== stop.city || (observing && stop.style && !furnished)) continue
    const [, x, y, z, pitch, yaw] = stop.place
    if (Math.abs(p.y - y) > 1.5) continue
    const d = Math.hypot(p.x - x, p.z - z)
    if (!(d < distance && d <= (stop.radius ?? (city ? 13 : 3.2)))) continue
    if (observing) {
      const dot = Math.cos(p.pitch) * Math.cos(pitch) * Math.cos(p.yaw - yaw) + Math.sin(p.pitch) * Math.sin(pitch)
      // The entrance spawn point is beneath the mosaic. Require a glance
      // upward for that visit, even if someone lingers in the doorway.
      if (!(dot > (stop.note.id === 'door' ? 0.85 : 0.65))) continue
    }
    closest = stop
    distance = d
  }
  return closest
}

const storageKey = 'the-last-dawn.field-journal.v1'
export function createRecord(storage) {
  let saved, local = !!storage
  try { saved = JSON.parse(storage?.getItem(storageKey) || '{}') } catch { saved = {} }
  const visited = new Set(Array.isArray(saved?.visited) ? saved.visited.filter(id => byId.has(id)) : [])
  let alerts = saved?.alerts === true
  function persist() {
    try { storage?.setItem(storageKey, JSON.stringify({ visited: [...visited], alerts })) }
    catch { local = false }
  }
  let last = -Infinity, candidate = null, dwell = 0
  return {
    visited,
    get local() { return local },
    get alerts() { return alerts },
    toggleAlerts() { alerts = !alerts; persist() },
    pause() { candidate = null },
    sample(year, p, furnished, now) {
      const elapsed = now - last
      if (elapsed < 160) return null
      // Slow city frames still count. A stalled renderer cannot complete
      // a visit in a single step, and a long pause breaks the observation.
      if (elapsed > 6000) candidate = null
      last = now
      const stop = nearStop(year, p, true, furnished)
      if (stop !== candidate) {
        dwell = 0
        candidate = stop
      } else if (stop && !visited.has(stop.id)) {
        dwell += Math.min(700, elapsed)
        if (dwell < 1400) return null
        visited.add(stop.id)
        persist()
        return stop
      }
      return null
    }
  }
}
