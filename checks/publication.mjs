// Review staged bytes, including files whose working copy changed after staging.
// Print paths and categories only. Never echo matching secret material.
import { chdir } from 'node:process'
import { execFileSync } from 'node:child_process'
const git = (...args) => execFileSync('git', args, { maxBuffer: 10 * 1024 * 1024 })
chdir(git('rev-parse', '--show-toplevel').toString().trimEnd())
const entries = git('ls-files', '--stage', '-z').toString().split('\0').filter(Boolean)
const patterns = [
  ['workstation path', /(?:[a-z]:\\users\\|\/(?:home|Users|private\/var|var\/folders|Volumes|mnt\/data)\/|file:\/\/\/)/i],
  ['private key', /-----BEGIN [\w ]*PRIVATE KEY|ssh-(?:rsa|ed25519) [A-Za-z0-9+/=]{24,}/],
  ['access token', /(?:gh[pousr]_|github_pat_|xox[bpar]-|sk-(?:proj-)?|AIzaSy|AKIA|ASIA)[a-z0-9_-]{16,}/i],
  ['credentialed URL', /https?:\/\/[^\s/]{1,80}:[^\s/]{1,80}@/],
  ['credential assignment', /\b(?:api[_-]?key|secret|token|password|authorization|_authToken)\s*["']?\s*[:=]\s*["'][^\s"']{6,}/i],
  ['email address', /\b[\w.%+-]+@[\w.-]+\.[a-z]{2,}\b/i]
]
function imageTags(data) {
  for (let p = 2; p + 4 <= data.length && data[p] === 255;) {
    const kind = data[p + 1]
    if (kind === 218 || kind === 217) return false
    if ([225, 237, 254].includes(kind)) return true
    p += data.readUInt16BE(p + 2) + 2
  }
  return true
}
let count = 0
for (const entry of entries) {
  const separator = entry.indexOf('\t')
  const [mode, sha, stage] = entry.slice(0, separator).split(' ')
  const file = entry.slice(separator + 1)
  const flag = reason => { console.error(JSON.stringify(file), reason); count++ }
  if (!/^100(644|755)$/.test(mode) || stage !== '0') { flag('unresolved or non-regular file'); continue }
  if (/(^|\/)(\.env[^/]*|\.npmrc|\.codex|\.openai|node_modules|tmp|dist)(\/|$)|\.(?:mov|mp4|heic|zip|pem|key|pfx|log|wav|vrec|pcm|amc|asf|csv|xlsx|ndjson|docx)$/i.test(file)) {
    flag('local or unreviewed file')
    continue
  }
  if (Number(git('cat-file', '-s', sha)) > 6 * 1024 * 1024) { flag('large file'); continue }
  const data = git('cat-file', 'blob', sha)
  if (/\.jpe?g$/i.test(file) && imageTags(data)) flag('JPEG metadata or malformed header')
  if (/\.mp3$/i.test(file) && (data.toString('ascii',0,3) === 'ID3' || data.subarray(-128,-125).toString() === 'TAG')) flag('audio tags')
  if (/\.png$/i.test(file)) {
    for (let p=8; p+12<=data.length; p+=12+data.readUInt32BE(p)) {
      if (/^(eXIf|tEXt|zTXt|iTXt)$/.test(data.toString('ascii',p+4,p+8))) flag('PNG metadata')
    }
  }
  if (/\.(?:png|jpe?g|mp3|glb|bin)$/i.test(file)) continue
  if (/\.woff2$/i.test(file)) {
    if (data.length < 48 || data.toString('latin1',0,4) !== 'wOF2' ||
        data.readUInt32BE(8) !== data.length || data.readUInt32BE(40) !== 0) flag('invalid font or private font data')
    continue
  }
  const text = data.toString('utf8')
  if (text.includes('\0')) flag('unexpected binary')
  for (const [reason, pattern] of patterns) if (pattern.test(text)) flag(reason)
}
console.log(entries.length, 'indexed files checked,', count, 'findings')
if (count) process.exitCode = 1
