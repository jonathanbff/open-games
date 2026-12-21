import fs from 'node:fs/promises'
import {build} from 'esbuild'
import {resolve} from 'node:path'

// This is a separate capture build. Keep gameplay, lighting and assets shared
// with the release. Replace the real-time frame loop with a fixed clock.
const src=await fs.readFile('src/main.js','utf8')
const base=src.slice(0,src.indexOf('function tick('))
const init=src.slice(src.indexOf('async function start()'),src.indexOf('  resize()\n  inputs()'))
const film=await fs.readFile('tools/film.js','utf8')
const code=base.replace("const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches","const reduced=false")
.replace('  camera.updateMatrixWorld()',`
  if (vertical && index<2 && weight>0) {
    // Reframe the altar in a narrow portrait frame while retaining the
    // game's normal follow camera along the aisles.
    const a=Math.atan2(x-p.x,z-p.z)
    const b=Math.atan2(x-station.x,z-station.z)
    const target=a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*.414
    const aim=target-camera.rotation.y
    camera.rotation.y+=Math.atan2(Math.sin(aim),Math.cos(aim))*weight
  }
  camera.updateMatrixWorld()`)+init+film
const result=await build({stdin:{contents:code,resolveDir:resolve('src'),loader:'js'},bundle:true,write:false,minify:true,format:'iife',target:'es2022',loader:{'.jpg':'dataurl','.woff2':'dataurl'}})
const js=result.outputFiles[0].text
const font=(await fs.readFile('assets/Cinzel.woff2')).toString('base64')
const html=(await fs.readFile('index.html','utf8'))
.replace(/<link rel="stylesheet".+?>/,'<style>@font-face{font-family:Cinzel;src:url(data:font/woff2;base64,'+font+')}body{background:#130f0d;color:#efdaba;font:17px Georgia;text-align:center}body>svg,main>*:not(canvas){display:none}canvas{max-width:90vw;max-height:78vh}a,button{display:inline-block;padding:12px;color:inherit;background:#352817}</style>')
.replace(/<script type="module".*?<\/script>/,()=>'<p id="status">Preparing Vespers…</p><div id="saves"></div><script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>')
await fs.mkdir('dist',{recursive:true})
await fs.writeFile('dist/film.html',html)
