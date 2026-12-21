// Print one page per game. Run node tools/controls.mjs after the build,
// or supply a single ID, e.g. node tools/controls.mjs the-ashen-crown.
import { writeFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { root, discover, select } from './catalog.mjs'

const titles = select(discover(),process.argv[2])
const esc = text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const dist=join(root,'dist')
const cards=titles.map(game=>{
  const file=game.id+'.html'
  if (!statSync(join(dist,file)).isFile()) throw Error('Build the collection first')
  const rows=game.controls.map(([label,key])=>
    '<tr><th scope="row">'+esc(label)+'</th><td>'+esc(key)+'</td></tr>').join('')
  return '<section><small>OPEN GAMES &nbsp; / &nbsp; '+esc(game.genre)+'</small>'+
    '<h1>'+esc(game.title)+'</h1><p>'+esc(game.description)+'</p>'+
    '<table><caption>Controls</caption>'+rows+'</table>'+
    '<a href="./'+file+'">Play '+esc(game.title)+'</a></section>'
})
const style=[
  'body{max-width:44rem;margin:2rem auto;padding:0 1em;color:#201c16;font:16px/1.5 system-ui}',
  'section{padding:2em 0;border-top:2px solid #977335;break-after:page;break-inside:avoid}',
  'section:last-child{break-after:auto}h1{font:2.4em Georgia,serif;margin:.4em 0}',
  'table{border-collapse:collapse;width:100%;margin:2em 0}caption{text-align:left;font-weight:bold}',
  'th,td{padding:1em 0;border-bottom:1px solid #ddd}th{text-align:left;font-weight:400}',
  'td{text-align:right;font-weight:650}a{color:#62490c}@media print{a{display:none}}'
].join('')
writeFileSync(join(dist,'controls.html'),'<!doctype html><html lang="en"><meta charset="utf-8">'+
  '<meta name="viewport" content="width=device-width,initial-scale=1"><title>Open Games · Controls</title>'+
  '<style>'+style+'</style><body>'+cards.join('')+'</body></html>')
console.log(titles.length,'control sheets in dist/controls.html')
