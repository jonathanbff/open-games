// Check relative Markdown paths as GitHub sees them, including exact case.
import { execFileSync } from 'node:child_process'
const git = (...args) => execFileSync('git',args,{encoding:'utf8'})
const tracked = new Set(git('ls-files','-z').split('\0').filter(Boolean))
const folders = new Set()
for (const name of tracked) {
  const parts = name.split('/')
  while (parts.length > 1) {
    parts.pop()
    folders.add(parts.join('/'))
  }
}
let links = 0
const missing = []
for (const name of tracked) {
  if (!name.endsWith('.md')) continue
  const base = new URL(name,'https://project.invalid/')
  const markdown = git('show', ':' + name).replace(/^\x60{3}[\s\S]*?^\x60{3}/gm, '')
  for (const match of markdown.matchAll(/\]\(([^)\s]+)\)/g)) {
    const raw = match[1]
    if (raw.startsWith('#') || /^[a-z]+:|^\/\//i.test(raw)) continue
    const path = decodeURIComponent(new URL(raw,base).pathname.slice(1)).replace(/\/$/, '')
    if (path && !tracked.has(path) && !folders.has(path)) missing.push(name + ' → ' + path)
    links++
  }
}
console.log(links, 'local links checked in staged guides')
if (missing.length) {
  console.error(missing.join('\n'))
  process.exitCode = 1
}
