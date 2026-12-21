import fs from 'node:fs/promises'
import vm from 'node:vm'
import {build} from 'esbuild'

const bundle=await build({
  define:{DUEL_FILM:JSON.stringify(process.argv.includes('--duel'))},
  entryPoints:['tools/crown-film.js'],bundle:true,write:false,minify:true,
  target:'es2022',format:'iife',loader:{'.jpg':'dataurl','.woff2':'dataurl'}
})
const js=bundle.outputFiles[0].text
new vm.Script(js,{filename:'crown-film.js'})
const font=await fs.readFile('assets/Cinzel.woff2','base64')
const licenses=await Promise.all(['Three','Cinzel'].map(name=>fs.readFile('assets/'+name+'-LICENSE.txt','utf8')))
const html=`<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>The Ashen Crown · Film recorder</title>
<link rel="icon" href="data:,">
<style>
@font-face{font-family:Cinzel;src:url(data:font/woff2;base64,${font}) format("woff2");font-weight:500}
body{background:#100d0c;color:#f6e5cd;margin:2vh 1vw;text-align:center;font:15px system-ui,sans-serif}
canvas{max-width:97vw;max-height:76vh}
a{display:inline-block;color:#ffcd83;border:1px solid #b28c57;padding:12px 22px;text-decoration:none}
#contact{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}img{width:100%}
</style></head>
<body><canvas id="view" width="1920" height="1080"></canvas>
<p id="status">Preparing The Ashen Crown…</p><div id="saves"></div><div id="contact"></div>
<script>${js.replace(/<\/script/gi,'<\\/script')}</script>
<!--${licenses.join('\n').replaceAll('--','—')}-->
</body></html>`
await fs.mkdir('dist/movie',{recursive:true})
await fs.writeFile('dist/crown-film.html',html)
console.log('dist/crown-film.html · '+(Buffer.byteLength(html)/1e6).toFixed(2)+' MB')
