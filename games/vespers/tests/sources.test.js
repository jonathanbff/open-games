import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { clips, sha } from '../src/crown/capture-data.js'

test('each source take has one credit and the matching recording and skeleton entries', () => {
  const references = readFileSync(new URL('../REFERENCES.md',import.meta.url),'utf8')
  const credits = [...references.matchAll(/^\|\s*\x60(\d+_\d+)\x60\s*\|/gm)].map(row => row[1])
  const used = new Set(Object.values(clips).map(clip=>clip.id))
  assert.equal(credits.length,new Set(credits).size,'Duplicate CMU take in the reference table')
  assert.deepEqual(new Set(credits),used,'The CMU table and runtime recordings differ')
  for (const id of used) {
    const subject = id.split('_')[0]
    for (const file of [id+'.amc',subject+'.asf']) {
      assert.match(sha[file] ?? '',/^[0-9a-f]{64}$/,file)
    }
  }
  assert.match(references,/NSF EIA-0196217/)
})
