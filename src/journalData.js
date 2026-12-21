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
  {
    id: '1453', year: 1453, label: '1453', title: 'The last morning',
    stops: [
      stop('door', 'The bow at the door', 'lunette',
        'Above the tallest door, a crowned man bows before Christ. Imagine an emperor pausing under this image and making the same gesture.',
        'The Book of Ceremonies records the act of reverence. No inscription names the kneeling emperor. Leo VI is one possible identification.',
        { place: special.door, caption: 'Reconstructed mosaic', radius: 4.6 }),
      stop('refuge', 'A place of shelter', 'plan',
        'Look back at the door you came through. How would this room sound if the galleries and the space between the columns filled with people?',
        'Doukas describes families seeking shelter here. He wrote later and was outside the city during the siege. Individual faces and movements are imagined.'),
      stop('icons', 'A quiet prayer', 'portable',
        'Follow the Virgin’s hand toward her child. Here you can light a candle and pray. Listen for the last syllable to fade beneath the dome.',
        'The gesture belongs to a Byzantine image type called the Hodegetria. The panels and their positions are invented. The prayer uses modern Greek pronunciation.',
        { place: special.icons, style: true, caption: 'Imagined icon panels' }),
      stop('stone', 'The interrupted line', 'inlay',
        'At the edge of the colored square, follow a green band of marble across the floor. What would the line do if the square disappeared?',
        'The Omphalion cuts across one band on the real pavement. The interruption suggests that craftspeople added the inlay later. Its date remains open.',
        { caption: 'Reconstructed stone patterns' }),
      stop('apse', 'A face in the gold', 'icons',
        'Above the eastern windows, find the child on the Virgin’s lap. Step backward to see how the curve of the apse holds both figures in view.',
        'Scholars connect the mosaic with a sermon preached in 867. Whether a similar image had occupied this surface before Iconoclasm remains uncertain.',
        { place: special.apse, caption: 'Reconstructed mosaic detail' }),
      stop('gallery', 'The winding ascent', 'plan',
        'Follow the ramp upward from the entrance hall. When the climb ends, turn toward the sanctuary and see which arches the balustrade hides.',
        'The church originally had four corner ramps. This route condenses the ascent into a single winding climb with an estimated slope.'),
      stop('deesis', 'A plea for mercy', 'deesis',
        'The Virgin and John turn inward. Christ looks straight at you. Move close enough to see how a few pieces of glass shape the shadows under the eyes.',
        'The Deësis is often linked to 1261. Its date is debated and much of the lower image has vanished. Compare this reconstruction with the surviving mosaic.',
        { caption: 'Reconstruction of the Deësis' }),
      stop('donors', 'Two imperial gifts', 'donors',
        'Find the purse and the document in the panel of Constantine IX and Zoe. Compare their gifts with those of John II and Irene nearby.',
        'Scholars think an earlier husband of Zoe once occupied Constantine’s place. Mosaicists could change both a ruler’s face and the name beside it.',
        { caption: 'Reconstructed donor portraits' })
    ]
  },
  {
    id: 'city', year: 1453, label: 'City', title: 'Constantinople',
    stops: [
      stop('rider', 'Above the square', 'detail-rider',
        'Look at the globe in Justinian’s left hand. Take one step to return from this raised view to the pavement of the Augustaion.',
        'The globe fell more than once and was restored around 1430–35. The pose follows Procopius. The height and surface of the monument are estimates.'),
      stop('market', 'Under the awnings', 'detail-stalls',
        'Start at the loaves and pottery. Turn toward the shutters across the street and follow the timbers that support the rooms overhead.',
        'Studies of trade and domestic architecture inform these shopfronts. The individual plots, merchants’ goods and arrangement of the stalls are imagined.'),
      stop('arena-walk', 'The Hippodrome', 'detail-court',
        'Leave the granite shaft out of view for a moment. On the base, who sits above the spectators? Follow the track to the coils of the Serpent Column.',
        'Theodosius I had the Egyptian obelisk raised here in 390. The reliefs survive. The condition of the track and the seating in 1453 is uncertain.'),
      stop('forum-walk', 'A column of purple', 'detail-porphyry',
        'Follow the joints between the drums of purple stone. Above them a cross has taken the place of the statue that once crowned the column.',
        'The round Forum of Constantine stood on the ceremonial avenue, the Mese. How much of its colonnade remained in 1453 is uncertain.'),
      stop('shipwrecks', 'The retreating shore', 'view-harbour',
        'Walk from the storehouses toward the moored boats. Picture mud slowly filling the basin until the waterfront itself becomes land.',
        'Excavators at Yenikapı found 37 shipwrecks from several centuries. The hulls preserve construction details. This particular shoreline and rigging are conjectural.',
        { caption: 'Illustration of the working harbour' }),
      stop('across-horn', 'Across the Golden Horn', 'view-queen',
        'Look beyond the masts for the hillside of Galata. Try to pick out its tower above the roofs across the inlet.',
        'The Genoese tower dates to 1348. Its medieval roof is uncertain. The buildings on the far shore are an impression seen from the peninsula.',
        { caption: 'Illustration of the peninsula' }),
      stop('water-road', 'A road for water', 'view-aqueduct',
        'Walk under the lower arches of the Aqueduct of Valens. Look back at the second tier where the valley opens below the channel.',
        'Water reached the capital from beyond the walls. This shortened crossing suggests how the channel kept its height. The valley and spans are approximations.',
        { caption: 'Illustration of the aqueduct' }),
      stop('outer-gate', 'The land walls', 'view-walls',
        'At the edge of the orchards, look straight through the first arch. A second line of masonry comes into view. Follow it from one tower to the next.',
        'The gateway combines features along the surviving walls. The open passage lets you see both lines. The walk makes no claim about which gates stood open that morning.',
        { caption: 'Illustration of the land walls' })
    ]
  },
  {
    id: 'today', year: 2026, label: 'Today', title: 'Layers of Istanbul',
    stops: [
      stop('door', 'At the threshold', 'surviving-portal',
        'Pause beneath the crowned figure before entering. Compare the surviving gold with the same doorway in 1453. Find the small portraits on either side of Christ.',
        'A heritage mission in June 2024 recorded the entrance mosaics visible. Visitor barriers and temporary conservation structures are omitted here.',
        { place: special.door, radius: 4.6, extraSource: 'mosque' }),
      stop('roundels', 'Eight names in gold', 'section',
        'Face the prayer niche. The roundels flanking the apse bear the names of Allah on the right and Muhammad on the left. Turn to find the other six.',
        'Mustafa İzzet Efendi designed the lettering for the nineteenth-century restoration. Each disk spans about 7.5 metres, with cloth stretched over linden wood.',
        { place: special.roundels }),
      stop('mosque', 'A window in the carpet', 'inlay',
        'Trace the edge of the turquoise wool carpet where it turns around the Omphalion. Switch to 1453 here to see the bands of marble continue across the nave.',
        'Heritage missions in 2020 and 2024 recorded this exposed pavement. The model approximates the individual cuts and colors of the stone.',
        { caption: 'Reconstructed stone patterns' }),
      stop('legacy', 'Two directions', 'plan',
        'From the west gallery, look at the prayer niche in the apse. Find the raised lodge to its left and the marble pulpit, the minbar, to its right.',
        'The mihrab marks the direction toward Mecca. Ottoman builders changed the interior over centuries. Hagia Sophia opened as a museum in 1935 and became a mosque again in 2020.'),
      stop('deesis', 'The surviving faces', 'surviving-deesis',
        'Look at the line where gold gives way to bare surface. Compare this view with the fuller figures imagined for 1453. How much survives around the eyes?',
        'The Virgin and John the Baptist plead with Christ for humanity. The lower portion of the scene is largely lost. A photograph records the surviving mosaic.'),
      stop('donors', 'A changing portrait', 'surviving-zoe',
        'Find the lettering around Constantine IX. Compare the scale and spacing of the figures with John II and Irene on the neighboring panel.',
        'Researchers have studied changes to Constantine’s portrait and inscription. The surviving surfaces preserve traces of more than one imperial marriage.')
    ]
  }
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
