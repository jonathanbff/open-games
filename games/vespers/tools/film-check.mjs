// Run node tools/film-check.mjs from games/vespers after npm ci.
// This builds recorder pages only. The game never has to render a video.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { Script } from 'node:vm'

function check(file) {
  const html = readFileSync('dist/'+file,'utf8')
  const inline = [...html.matchAll(/<script>([\s\S]+?)<\/script>/gi)]
  assert.equal(inline.length,1,file)
  new Script(inline[0][1],{filename:file})
  assert.match(html, /<canvas\b/)
  assert.doesNotMatch(html,/<script\b[^>]*\bsrc=/i)
  assert.doesNotMatch(html,/<link\b[^>]+rel="stylesheet"/i)
  assert.match(html, /data:font\/woff2;base64,/)
  return inline[0][1]
}

function build(tool, file, ...args) {
  execFileSync(process.execPath,['tools/'+tool+'.mjs',...args],{stdio:'inherit'})
  return check(file)
}
build('film-build','film.html')
build('build-journeys','tour.html')
const campaign=build('build-crown-film','crown-film.html')
const duel=build('build-crown-film','crown-film.html','--duel')
assert(campaign !== duel,'Duel and campaign recorders are identical')
console.log('Abbey, three journeys, campaign and duel recorder scripts verified.')
