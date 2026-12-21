import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync, rmSync, mkdirSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { discover, projects, select } from '../tools/catalog.mjs'

const games = discover()
test('titles share a package install but retain distinct launches', () => {
  assert.equal(projects(games.filter(g => g.project === 'vespers')).length, 1)
  assert.equal(new Set(games.map(g=>join(g.folder,g.entry))).size,games.length)
  assert.equal(new Set(games.map(g=>join(g.folder,g.output))).size,games.length)
  for (const title of games) assert.deepEqual(select(games,title.id),[title])
  assert.throws(()=>select(games,'missing-title'),/Choose a game ID/)
})

function fixture(t) {
  const temp = mkdtempSync(join(tmpdir(),'catalog-test-'))
  t.after(()=>rmSync(temp,{recursive:true,force:true}))
  const base = join(temp,'game')
  mkdirSync(base)
  const save = (name,body) => writeFileSync(join(base,name),JSON.stringify(body))
  save('package.json',{scripts:{dev:'vite',build:'build',test:'test'}})
  save('package-lock.json',{})
  for (const file of ['cover.jpg','README.md','index.html']) save(file,'content')
  const entry = {id:'game',title:'Game',description:'Play',genre:'Adventure',controls:[['Move','W']],
    entry:'index.html',output:'Game.html',build:'build',cover:'cover.jpg',guide:'README.md'}
  return {temp,base,entry,register: records=>save('games.json',records)}
}

test('adding a project needs no changes to the launcher', t => {
  const {temp,entry,register} = fixture(t)
  register([entry])
  assert.equal(discover(temp)[0].id,'game')
  register([entry,entry])
  assert.throws(()=>discover(temp),/duplicate/)
})

test('reject malformed entries before any build is run', t => {
  const {temp,entry,register} = fixture(t)
  for (const patch of [{id:'a/b'},{cover:'../other.jpg'},{entry:'/index.html'},
    {controls:[]},{output:'../file.html'},{build:'absent'},{guide:'absent.md'}]) {
    register([{...entry,...patch}])
    assert.throws(()=>discover(temp))
  }
})

test('a cover cannot link outside its game directory', {skip:process.platform==='win32'}, t => {
  const {temp,base,entry,register} = fixture(t)
  writeFileSync(join(temp,'other.jpg'),'')
  symlinkSync(join(temp,'other.jpg'),join(base,'link.jpg'))
  register([{...entry,cover:'link.jpg'}])
  assert.throws(()=>discover(temp),/inside the game directory/)
})
