// Portable edition. All resources, shader programs and font licenses travel with the file.
import fs from 'node:fs'
import path from 'node:path'
const read=p=>fs.readFileSync(p,'utf8')
const uri=p=>'data:'+({'.woff2':'font/woff2','.woff':'font/woff','.mp3':'audio/mpeg','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.bin':'application/octet-stream'}[path.extname(p)])+';base64,'+fs.readFileSync(p).toString('base64')
const files={}
for(const f of [...fs.readdirSync('dist/art').filter(f=>f!=='dawn.jpg').map(f=>'art/'+f),'transport.bin','transport-537.bin','transport-2026.bin','chant.mp3','response.mp3','prayer.mp3','invocation.mp3','gesture.bin','grip.bin','construction.mp3','constantinople.mp3'])files[f]=uri('dist/'+f)
let html=read('dist/index.html')
const licenses=['three','@fontsource/cinzel','@fontsource-variable/manrope'].map(p=>p+'\n'+read('node_modules/'+p+'/LICENSE')).join('\n\n')+'\n\n'+read('notes/lettering.md')+'\n\nWebXR generic-hand · adapted mesh\n'+read('notes/webxr-hand.txt')+'\n\nCity collection\n\nMuseum photographs of four coins and two portrait medals, both faces, from The Metropolitan Museum of Art and Cleveland Museum of Art (CC0). See the collection for accession numbers, dates and permanent links. Eleven city scenes are AI illustrations of hypothetical views.'
fs.writeFileSync('notes/licenses.txt',licenses)
const script=read('dist/'+html.match(/src="\.\/(assets\/[^"]+\.js)"/)[1])
const css=read('dist/'+html.match(/href="\.\/(assets\/[^"]+\.css)"/)[1]).replace(/url\(\.\/([^)]*)\)/g,(_,f)=>'url('+uri('dist/assets/'+f)+')').replace('../art/dawn.jpg',uri('dist/art/dawn.jpg'))
html=html.replace(/<link rel="preload"[^>]*>/,'').replaceAll('./seal.svg',uri('dist/seal.svg'))
 .replace(/<link rel="stylesheet"[^>]*>/,()=>'<style>'+css+'</style>')
 .replace(/<script type="module"[^>]*><\/script>/,()=>
 '<script>window.dawnFiles='+JSON.stringify(files)+'</script><script type="module">'+script.replaceAll('</script','<\\/script')+'</script>')
 .replace(/<\/body>(?=\s*<\/html>\s*$)/,()=>'<script type="text/plain" id="licenses">'+licenses+'</script></body>')
fs.writeFileSync('The-Last-Dawn-Sophia.html',html)
console.log('Portable HTML size',html.length)
