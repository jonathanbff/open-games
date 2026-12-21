// Exercise the privacy check in a throwaway Git index. No commit or remote.
import { spawnSync, execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { resolve, join } from 'node:path'
import assert from 'node:assert/strict'

const cwd = mkdtempSync(join(tmpdir(), 'publication-test-'))
const env = { ...process.env }
for (const name of Object.keys(env)) if (name.startsWith('GIT_')) delete env[name]
const git = (...args) => execFileSync('git',args,{cwd,env})
const check = resolve('checks/publication.mjs')
function staged(name, value) {
  writeFileSync(join(cwd,name),value)
  git('add','--force','--',name)
}
function expect(code, report) {
  const result = spawnSync(process.execPath,[check],{cwd,env,encoding:'utf8'})
  assert.equal(result.status,code,result.stderr)
  assert.match(result.stdout + result.stderr,report)
  assert(!result.stderr.includes('synthetic-test-value'), 'Matched data was disclosed')
}
try {
  git('init','-q')
  staged('notes.md','A public museum study')
  expect(0,/0 findings/)
  staged('notes.md','password' + ' = "synthetic-test-value"')
  writeFileSync(join(cwd,'notes.md'),'Clean working copy')
  expect(1,/credential assignment/)
  staged('notes.md','A clean replacement')
  staged('audio.mp3', Buffer.from('ID3'))
  staged('example.jpg',Buffer.from([255,216,255,225,0,2,255,218]))
  staged('.env','synthetic-test-value')
  expect(1,/3 findings/)
  console.log('Clean file, staged secret, audio, photo and environment cases passed.')
} finally {
  rmSync(cwd,{recursive:true,force:true})
}
