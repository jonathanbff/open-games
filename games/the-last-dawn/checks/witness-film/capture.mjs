import { createRequire } from 'node:module'
import { createServer } from 'vite'
import { stat, readdir } from 'node:fs/promises'
import { join } from 'node:path'

const { chromium } = createRequire(import.meta.url)('playwright')
const mode = process.argv[2] ?? 'boards'
if (!['boards', 'frames'].includes(mode)) throw Error('Choose boards or frames')
const server = await createServer({
  configFile: 'checks/witness-film/film.config.mjs',
  server: { host: '127.0.0.1', port: 0, strictPort: false, open: false }
})
let browser
try {
  await server.listen()
  browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH, headless: true,
    args: ['--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader',
           '--disable-background-timer-throttling']
  })
  const page = await browser.newPage({ viewport: { width: 405, height: 720 } })
  const address = server.resolvedUrls.local[0]
  await page.route('**/*', route => route.request().url().startsWith(address)
    ? route.continue() : route.abort())
  page.on('pageerror', error => console.error(error.message))
  await page.goto(address + 'checks/film.html?survey&mode=' + mode)
  await page.waitForFunction(() => /^(COMPLETE|FAILED)/.test(document.querySelector('#status').value),
    null, { timeout: 840000 })
  const status = await page.locator('#status').evaluate(node => node.value)
  if (!status.startsWith('COMPLETE ')) throw Error(status)
  const folder = status.slice(9)
  const files = (await readdir(folder)).filter(name => /^reel-\d{4}\.jpg$/.test(name))
  if (files.length !== (mode === 'boards' ? 22 : 250)) throw Error('Incomplete capture')
  for (const file of files) {
    if ((await stat(join(folder, file))).size < 4096) throw Error('Small frame ' + file)
  }
  console.log(files.length, 'frames captured in', folder)
} finally {
  await browser?.close()
  await server.close()
}
