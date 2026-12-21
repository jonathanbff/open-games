// Run node checks/story-walk.mjs to print a spoiler-light field sheet.
// Add --archive to show chapter links and construction stages after a visit.
import assert from 'node:assert/strict'
import { chapters, stageName } from '../src/witnessRecord.js'
import { cityEvents } from '../src/cityHistory.js'

const archive = process.argv.includes('--archive')
const events = new Map(cityEvents.map(event => [event.id, event]))
const lines = ['# The Last Witness', '', archive
  ? 'Use these references after collecting the documents.'
  : 'Mark each place as you draw it. The diary and the text of the documents stay in the game.']
let previous
for (const [index, chapter] of chapters.entries()) {
  const { stop, title, clue, document, source, url, event, stage } = chapter
  assert(stop && clue, 'Missing viewpoint for ' + title)
  if (previous !== stop.city) {
    lines.push('', stop.city ? '## The city remembered' : '## Inside Hagia Sophia', '')
    previous = stop.city
  }
  lines.push('- [ ] **' + (index + 1) + ' · ' + stop.title + '** — ' + clue)
  if (!archive) continue
  lines.push('  - ' + document + ' · [' + source + '](' + url + ')')
  if (stage != null) {
    assert(stageName(stage), 'Unknown construction stage for ' + title)
    lines.push('  - Building · ' + stageName(stage))
  }
  if (event) {
    const entry = events.get(event)
    assert(entry, 'Unknown city event for ' + title)
    lines.push('  - City · ' + entry.date + ' · ' + entry.title)
  }
}
console.log(lines.join('\n'))
