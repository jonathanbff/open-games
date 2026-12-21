import fs from 'node:fs/promises'
import {build} from 'esbuild'
const bundle=async entry=>(await build({
 entryPoints:[entry], bundle:true,minify:true,write:false,
 target:'es2022',format:'iife',loader:{'.jpg':'dataurl','.woff2':'dataurl'}
})).outputFiles[0].text
const [html,js,css]=await Promise.all([fs.readFile('crown.html','utf8'),bundle('src/crown/main.js'),bundle('crown.css')])
let notices=''
for(const name of ['Three','Cinzel','Manrope'])notices+='\n'+await fs.readFile('assets/'+name+'-LICENSE.txt','utf8')
const out=html.replace('<link rel="stylesheet" href="./crown.css">',()=>'<style>'+css+'</style>')
 .replace('<script type="module" src="./src/crown/main.js"></script>',()=>'<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>')
 .replace('</html>',()=>'<!--'+notices.replaceAll('--','—')+'-->\n</html>')
await fs.writeFile('The-Ashen-Crown.html',out)
console.log('The-Ashen-Crown.html  '+(Buffer.byteLength(out)/1e6).toFixed(2)+' MB, self-contained')
