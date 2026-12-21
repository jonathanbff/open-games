// Read-only comparison with an earlier source folder. No staging or remote calls.
import { lstatSync, readFileSync, readdirSync, realpathSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { discover, select } from './catalog.mjs'

const sources = new Set(['src','studio','tools','checks','tests'])
const isSource = name => /^[a-z0-9][\w.-]*\.(?:html|mjs|js|css|frag|sh|json)$/i.test(name)

export function changes(game, input) {
  const folder = realpathSync(input)
  if (!lstatSync(folder).isDirectory()) throw Error('Choose a project folder')
  const sourcePath = join(folder,'src')
  if (!lstatSync(sourcePath).isDirectory()) throw Error('Expected a source directory')
  const expected = JSON.parse(readFileSync(join(game.folder,'package.json'),'utf8'))
  const file = join(folder,'package.json')
  if (!lstatSync(file).isFile() || JSON.parse(readFileSync(file,'utf8')).name !== expected.name) {
    throw Error('The selected game and local package names differ')
  }
  const fixed = readdirSync(game.folder).filter(name =>
    isSource(name) && !name.endsWith('.json') &&
    (!name.endsWith('.html') || ['index.html','journeys.html','crown.html'].includes(name)))
  const list = base => {
    const files = new Set()
    function walk(path) {
      for (const item of readdirSync(path,{withFileTypes:true})) {
        if (!/^[a-z0-9][\w.-]*$/i.test(item.name)) continue
        const name = join(path,item.name)
        if (item.isDirectory() && !/^(tmp|node_modules|dist|coverage)/i.test(item.name)) walk(name)
        if (item.isFile() && isSource(item.name)) files.add(relative(base,name).split(sep).join('/'))
      }
    }
    for (const entry of readdirSync(base,{withFileTypes:true})) {
      if (entry.isDirectory() && sources.has(entry.name)) walk(join(base,entry.name))
      if (entry.isFile() && fixed.includes(entry.name)) files.add(entry.name)
    }
    return files
  }
  const publicCode = list(game.folder), local = list(folder)
  const result = {changed:[],absent:[],untracked:0}
  for (const name of publicCode) {
    if (!local.has(name)) result.absent.push(name)
    else if (!readFileSync(join(game.folder,name)).equals(readFileSync(join(folder,name)))) result.changed.push(name)
  }
  // Report counts only for unknown files to avoid putting private names in logs.
  for (const name of local) if (!publicCode.has(name)) result.untracked++
  return result
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [id,input] = process.argv.slice(2)
  if (!id || !input) throw Error('Use npm run compare -- <game-id> <source-folder>')
  const game = select(discover(),id)[0]
  const result = changes(game,input)
  console.log(game.project + ' · source comparison')
  for (const name of result.changed) console.log('Changed locally  ',name)
  for (const name of result.absent) console.log('Only in collection  ',name)
  console.log(result.changed.length,'changed,',result.absent.length,'collection only,',result.untracked,'additional local source files.')
  console.log('Media, dependency manifests, notes and generated output are outside this check.')
}
