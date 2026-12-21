import { readFileSync, readdirSync, realpathSync, statSync } from 'node:fs'
import { join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

export const root = fileURLToPath(new URL('../', import.meta.url))
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const json = name => JSON.parse(readFileSync(name, 'utf8'))

export function gameFile(folder, path) {
  if (typeof path !== 'string' || !/^[\w.-]+(?:\/[\w.-]+)*$/.test(path) || path.split('/').some(x => x.startsWith('.'))) {
    throw Error('Invalid game path ' + path)
  }
  const file = resolve(folder,path)
  if (!realpathSync(file).startsWith(realpathSync(folder) + sep) || !statSync(file).isFile()) {
    throw Error('Expected a regular file inside the game directory')
  }
  return file
}

export function discover(parent = join(root, 'games')) {
  const ids = new Set(), titles = []
  for (const dir of readdirSync(parent, {withFileTypes:true}).sort((a,b) => a.name.localeCompare(b.name))) {
    if (!dir.isDirectory() || dir.name.startsWith('.')) continue
    if (!slug.test(dir.name)) throw Error('Invalid project folder ' + dir.name)
    const folder = join(parent,dir.name)
    const records = json(gameFile(folder,'games.json'))
    const {scripts} = json(gameFile(folder,'package.json'))
    gameFile(folder,'package-lock.json')
    if (!Array.isArray(records) || !records.length) throw Error('No game records in ' + dir.name)
    for (const item of records) {
      const {id,entry,cover,guide,build,output,controls} = item
      if (typeof id !== 'string' || !slug.test(id) || ids.has(id)) throw Error('Invalid or duplicate game ID ' + id)
      for (const key of ['title','description','genre','entry','cover','guide','build','output']) {
        if (typeof item[key] !== 'string' || !item[key].trim()) throw Error('Missing ' + key + ' for ' + id)
      }
      if (!/^[\w-]+\.html$/.test(output) || !/\.html$/.test(entry) || !/\.(jpg|png)$/.test(cover) || !/\.md$/.test(guide)) {
        throw Error('Check the entry, build, cover and guide extensions for ' + id)
      }
      if (!Array.isArray(controls) || !controls.length || controls.some(pair => !Array.isArray(pair) ||
          pair.length !== 2 || pair.some(t => typeof t !== 'string' || !t.trim()))) throw Error('Invalid controls for ' + id)
      for (const path of [entry,cover,guide]) gameFile(folder,path)
      for (const cmd of ['dev','test',build]) {
        if (!slug.test(cmd) || !Object.hasOwn(scripts,cmd)) throw Error('Missing script ' + cmd + ' for ' + id)
      }
      ids.add(id)
      titles.push({...item, folder, project:dir.name})
    }
  }
  if (!titles.length) throw Error('No games registered')
  return titles
}

export function select(titles, id) {
  if (!id) return titles
  const entry = titles.find(title => title.id === id)
  if (!entry) throw Error('Choose a game ID from npm run list')
  return [entry]
}

export function projects(titles) {
  return [...new Map(titles.map(game => [game.folder,game])).values()]
}
