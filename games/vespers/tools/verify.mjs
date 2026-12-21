import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import vm from 'node:vm'

// The standalone file should load over file:// with network access off.
const filename=process.argv[2]||'Vespers.html'
const html=await fs.readFile(filename,'utf8')
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/gi)]
assert.equal(scripts.length,1)
new vm.Script(scripts[0][1],{filename})
assert.doesNotMatch(html,/<(?:script|img|link)\b[^>]*?(?:src|href)="(?!data:)/i)
const css=html.match(/<style>([\s\S]*?)<\/style>/i)[1]
for(const match of css.matchAll(/url\(["']?([^"')]+)/g))assert.match(match[1],/^data:/)
const materials=await fs.readFile('src/materials.js','utf8')
for(const match of materials.matchAll(/from '\.\.\/(assets\/[^']+\.jpg)'/g)){
  const file=await fs.readFile(match[1])
  assert.ok(html.includes(file.toString('base64')),match[1]+' missing')
}
for(const name of ['Cinzel','Manrope']){
  const file=await fs.readFile('assets/'+name+'.woff2')
  assert.ok(css.includes(file.toString('base64')),name+' missing')
}
console.log('Standalone script, all material maps, fonts and resource references verified.')
