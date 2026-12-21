// Compare the spoken tracks against their own timelines. Requires ffprobe.
// Use node checks/caption-clock.mjs from the project root.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { cues } from '../src/devotion.js'

const seconds = stamp => {
  assert(/^\d{2}:[0-5]\d:[0-5]\d\.\d{3}$/.test(stamp), 'Invalid time ' + stamp)
  return stamp.split(':').reduce((a, b) => a * 60 + Number(b), 0)
}
const tracks = [
  ['audio-guide', 'construction', 44],
  ['constantinople', 'constantinople', 54],
  ['invocation', 'invocation', 3]
]
for (const [name, file, expected] of tracks) {
  const duration = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries',
    'format=duration', '-of', 'csv=p=0', 'public/' + file + '.mp3']))
  assert(duration > 0)
  const prayer = file === 'invocation'
  // Invocation captions run on the gesture clock. The final line stays
  // visible into the reverb, up to the beginning of the bow.
  const limit = prayer ? cues.find(([,label]) => label === 'Bow')[0] : duration
  const [header, ...blocks] = readFileSync('notes/' + name + '.vtt','utf8').trim().split(/\r?\n\r?\n/)
  assert.equal(header, 'WEBVTT')
  assert.equal(blocks.length, expected, name)
  let last = 0
  for (const [i, block] of blocks.entries()) {
    const [range, ...copy] = block.split(/\r?\n/)
    const [start,end] = range.split(' --> ').map(seconds)
    const label = name + ' cue ' + (i + 1)
    assert(start >= last && end > start && end <= limit + .01, label)
    assert(copy.length && copy.every(line => line.trim()), label)
    if (prayer) {
      assert.equal(copy.length,2,label)
      assert(/\p{Script=Greek}/u.test(copy[0]) && /[A-Za-z]/.test(copy[1]), label)
      assert(start >= 1.02 && start < 1.02 + duration, label)
    }
    last = end
  }
  assert(limit-last < 1, name + ' missing final cue')
  console.log(name, blocks.length, 'cues checked. Last cue ends at', last.toFixed(3))
}
