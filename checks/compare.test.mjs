import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync, mkdirSync, rmSync, symlinkSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { changes } from '../tools/compare.mjs'

test('source comparison excludes untracked names, hidden files and exports', t => {
  const base = mkdtempSync(join(tmpdir(),'games-compare-'))
  t.after(()=>rmSync(base,{recursive:true,force:true}))
  const folder=join(base,'library'), input=join(base,'local')
  for (const path of [folder,input]) {
    mkdirSync(join(path,'src'),{recursive:true})
    writeFileSync(join(path,'package.json'),'{"name":"abbey"}')
    writeFileSync(join(path,'src','entry.js'),'original')
  }
  assert.deepEqual(changes({folder},input),{changed:[],absent:[],untracked:0})
  writeFileSync(join(input,'src','entry.js'),'new')
  writeFileSync(join(input,'src','extra.js'),'')
  writeFileSync(join(input,'src','.hidden.js'),'')
  writeFileSync(join(input,'The-Last-Dawn-Sophia.html'),'')
  writeFileSync(join(folder,'src','other.js'),'')
  if (process.platform !== 'win32') symlinkSync(join(folder,'src'),join(input,'src','linked'))
  assert.deepEqual(changes({folder},input),{changed:['src/entry.js'],absent:['src/other.js'],untracked:1})
  writeFileSync(join(input,'package.json'),'{"name":"another"}')
  assert.throws(()=>changes({folder},input),/names differ/)
})
