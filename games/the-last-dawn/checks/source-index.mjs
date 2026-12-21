// Print a reverse index of cited sources without contacting any websites.
// Example: node checks/source-index.mjs dome
import assert from 'node:assert/strict'
import { entries, eras, sources } from '../src/history.js'
import { cityEvents } from '../src/cityHistory.js'
import { chapters } from '../src/witnessRecord.js'

const index = new Map()
function cite(reference, location) {
  assert(reference?.url && reference.title, 'Missing source for ' + location)
  const url = new URL(reference.url)
  assert(['http:', 'https:'].includes(url.protocol))
  // Keep page anchors. Different parts of a long work support different claims.
  if (!index.has(url.href)) index.set(url.href, { title: reference.title, uses: new Set() })
  index.get(url.href).uses.add(location)
}
for (const [name, list] of [['Church', entries], ['Construction', eras]]) {
  for (const entry of list) for (const key of entry.sources) {
    cite(sources[key], name + ' · ' + entry.year + ' · ' + entry.title)
  }
}
for (const event of cityEvents) for (const ref of event.sources) {
  cite(ref, 'City · ' + event.date + ' · ' + event.title)
}
for (const leaf of chapters) {
  cite({ title: leaf.source, url: leaf.url }, 'Diary · ' + leaf.title + ' · ' + leaf.document)
}

const query = process.argv.slice(2).join(' ').toLowerCase()
const rows = [...index].sort((a,b) => a[1].title.localeCompare(b[1].title, 'en'))
let count = 0
for (const [url, {title, uses}] of rows) {
  if (![title, url, ...uses].join(' ').toLowerCase().includes(query)) continue
  console.log('### [' + title + '](' + url + ')\n')
  for (const location of uses) console.log('- ' + location)
  console.log('')
  count++
}
console.error(count + ' of ' + index.size + ' source links shown')
