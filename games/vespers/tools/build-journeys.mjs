import fs from 'node:fs/promises'
import {build} from 'esbuild'

const bundle=async entry=>(await build({
 entryPoints:[entry],bundle:true,minify:true,write:false,
 target:'es2022',format:'iife',loader:{'.jpg':'dataurl','.woff2':'dataurl'}
})).outputFiles[0].text
const [html,js,css,record]=await Promise.all([
 fs.readFile('journeys.html','utf8'),bundle('src/lands/main.js'),bundle('journeys.css'),bundle('tools/tour-film.js')
])
let notices=''
for(const name of ['Three','Cinzel','Manrope'])notices+='\n'+await fs.readFile('assets/'+name+'-LICENSE.txt','utf8')
const page=(code,style)=>html.replace('<link rel="stylesheet" href="./journeys.css">',()=>'<style>'+style+'</style>')
 .replace('<script type="module" src="./src/lands/main.js"></script>',()=>'<script>'+code.replace(/<\/script/gi,'<\\/script')+'</script>')
 .replace('</html>',()=>'<!--'+notices.replaceAll('--','—')+'-->\n</html>')
const out=page(js,css)
const capture=page(record,css+' body{overflow:auto;text-align:center}main{position:static}canvas{position:static;width:auto;height:auto;max-width:97vw;max-height:76vh;margin:auto}main>section{display:none!important}a{display:inline-block;color:gold;padding:16px}#contact{width:100%;display:grid;grid-template-columns:1fr 1fr}img{width:100%}')
 .replace('</main>','</main><p id="status">Preparing Vespers…</p><div id="saves"></div><div id="contact"></div>')
await fs.mkdir('dist/movie',{recursive:true})
await fs.writeFile('Vespers-Journeys.html',out)
await fs.writeFile('dist/tour.html',capture)
console.log('Vespers-Journeys.html  '+(Buffer.byteLength(out)/1e6).toFixed(2)+' MB, self-contained')
