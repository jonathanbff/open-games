// Run node checks/check-build.mjs after a full npm run build.
import { readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { discover, root } from '../tools/catalog.mjs'

const dist=join(root,'dist')
const launcher=readFileSync(join(dist,'index.html'),'utf8')
const entries=JSON.parse(launcher.match(/const games = (.+)$/m)[1])
const games=discover()
assert.deepEqual(entries.map(entry=>entry.id),games.map(game=>game.id))
const digest=file=>createHash('sha256').update(readFileSync(file)).digest('hex')
for(const [i,game] of games.entries()){
  const item=entries[i]
  assert.equal(item.title,game.title)
  assert.deepEqual(item.controls,game.controls)
  assert.equal(item.href,game.id+'.html')
  assert.equal(item.image,'covers/'+game.id+'.'+game.cover.split('.').pop())
  for (const [copy,source] of [[item.image,game.cover],[item.href,game.output]]){
    const file=join(dist,copy)
    const hash=digest(file)
    assert.equal(hash,digest(join(game.folder,source)),copy+' is out of date')
    console.log(hash,statSync(file).size,copy)
  }
}
for(const font of ['Cinzel','Manrope']){
  for(const suffix of ['.woff2','-LICENSE.txt']){
    const file=font+suffix
    assert.equal(digest(join(dist,file)),digest(join(root,'games/vespers/assets',file)))
  }
}
console.log(games.length,'playable files, covers and font notices match their sources.')
