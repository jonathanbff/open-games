import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
const html=readFileSync('The-Last-Dawn-Sophia.html','utf8')
const parts=html.match(/window\.dawnFiles=(\{[^<]+\})<\/script>/)
assert(parts,'Missing asset manifest')
const manifest=JSON.parse(parts[1])
const exists=file=>html.includes(readFileSync(file).toString('base64'))
for(const f of readdirSync('public/art'))assert(exists('public/art/'+f),f)
for(const f of readdirSync('dist/assets'))if(f.includes('.woff'))assert(exists('dist/assets/'+f),f)
assert(exists('public/seal.svg'))
for(const [path,uri] of Object.entries(manifest)){
  const bytes=Buffer.from(uri.split(',')[1],'base64')
  assert(bytes.equals(readFileSync('public/'+path)),path)
}
assert(!/<script [^>]*src=|<link [^>]*stylesheet|<img [^>]*src="(?!data:)/.test(html))
assert(!html.includes('__capture'))
assert(!html.includes('../art/dawn.jpg'))
for(const id of ['openJournal','openLens','openViews'])assert(html.includes('id="'+id+'"'),id)
console.log(Object.keys(manifest).length,'embedded resources match the source files. Cover, fonts and seal present. No development capture route.')

