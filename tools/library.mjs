import { spawnSync } from 'node:child_process'
import { join, extname } from 'node:path'
import { mkdirSync, copyFileSync, writeFileSync, readFileSync, createReadStream } from 'node:fs'
import { createServer } from 'node:http'
import { discover, gameFile, projects, root, select } from './catalog.mjs'

const [task, id] = process.argv.slice(2)
const games = select(discover(),id)
const dist = join(root,'dist')

function npm({folder}, ...args) {
  const result = process.env.npm_execpath
    ? spawnSync(process.execPath, [process.env.npm_execpath,...args], {cwd:folder,stdio:'inherit'})
    : spawnSync('npm', args, {cwd:folder,stdio:'inherit'})
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status || 1)
}

function build() {
  const routes = new Map()
  function asset(path, type, source) {
    const dest = join(dist,path)
    copyFileSync(source,dest)
    routes.set('/'+path, {dest,type})
  }
  mkdirSync(join(dist,'covers'),{recursive:true})
  const entries = games.map(game => {
    console.log('\nBuilding ' + game.title)
    npm(game,'run',game.build)
    const {id,title,genre,description,controls,cover,output,folder} = game
    const extension = extname(cover)
    const image = 'covers/'+id+extension
    const href = id+'.html'
    asset(image,extension === '.jpg' ? 'image/jpeg' : 'image/png',gameFile(folder,cover))
    asset(href,'text/html',gameFile(folder,output))
    return {id,title,genre,description,controls,image,href}
  })
  for (const family of ['Cinzel','Manrope']) {
    for (const ext of ['.woff2','-LICENSE.txt']) {
      const file = family + ext
      asset(file,ext === '.woff2' ? 'font/woff2' : 'text/plain',join(root,'games','vespers','assets',file))
    }
  }
  // Keep the launcher readable over file URLs. It fetches no scripts or JSON.
  const layout = name => readFileSync(join(root,'library',name),'utf8')
  const html = layout('index.html').replace('/* STYLE */',()=>layout('style.css'))
    .replace('/* CATALOG */',()=>JSON.stringify(entries).replaceAll('<','\\u003c'))
    .replace('/* SCRIPT */',()=>layout('app.js'))
  const dest = join(dist,'index.html')
  writeFileSync(dest,html)
  routes.set('/index.html',{dest,type:'text/html'})
  routes.set('/',routes.get('/index.html'))
  console.log('\nOpen dist/index.html for the offline collection.')
  return routes
}

function serve(routes) {
  const server = createServer((req,res) => {
    const asset = routes.get(req.url.split('?')[0])
    if (!asset || !['GET','HEAD'].includes(req.method)) return res.writeHead(404).end()
    res.writeHead(200, {'Content-Type':asset.type, 'X-Content-Type-Options':'nosniff','Cache-Control':'no-store'})
    if (req.method === 'HEAD') return res.end()
    createReadStream(asset.dest).on('error',()=>res.destroy()).pipe(res)
  })
  server.listen(Number(process.env.PORT ?? 4173),'127.0.0.1',() => {
    console.log('Open Games  http://127.0.0.1:' + server.address().port + '/')
  })
}

switch (task) {
  case 'list':
    for (const game of games) console.log(game.id.padEnd(22), game.title, '·', 'games/' + game.project + '/' + game.entry)
    break
  case 'setup':
    for (const game of projects(games)) npm(game,'ci','--no-audit','--no-fund')
    break
  case 'test':
    for (const game of projects(games)) npm(game,'test')
    break
  case 'dev':
    if (!id) {
      console.log('Use npm run dev -- <game-id> for live editing. Starting the collection.')
      serve(build())
    } else npm(games[0],'run','dev','--','--open','/'+games[0].entry)
    break
  case 'start': serve(build()); break
  case 'build': build(); break
  default: throw Error('Choose list, setup, test, dev, start or build')
}
