import './journal.css'
import { walks, stops, nearStop, createRecord } from './journalData.js'
import { sources } from './history.js'
import { outdoor } from './access.js'

const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`
const arrow = icon('M4 12H20 M14 6L20 12L14 18')
const count = n => String(n).padStart(2, '0')
const repeat = (n, draw) => Array.from({length:n}, (_, i) => draw(i)).join('')
const plateSource = stop => {
  const file = 'art/' + stop.plate + '.jpg'
  return window.dawnFiles?.[file] ?? './' + file
}



