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
// Check static HTML tags, excluding the print-edition template inside JS.
const markup=html.replace(/<script\b([^>]*)>[\s\S]*?<\/script>/gi,(_match,attrs)=>'<script'+attrs+'></script>')
assert(!/<script [^>]*src=|<link [^>]*stylesheet|<img [^>]*src=["'](?!data:)/i.test(markup))
const js=readFileSync('dist/assets/'+readdirSync('dist/assets').find(file=>file.endsWith('.js')),'utf8')
assert(html.includes('<script type="module">'+js.replaceAll('</script','<\\/script')+'</script>'),'Inline game must match the compiled module')
assert(html.includes('id="licenses"'))
assert(!html.includes('__capture'))
assert(!html.includes('../art/dawn.jpg'))
for(const id of ['openJournal','openLens','openViews','openWitness','witness'])assert(html.includes('id="'+id+'"'),id)
console.log(Object.keys(manifest).length,'embedded resources match the source files. Cover, fonts and seal present. No development capture route.')
