// Run from the repository root after npm run build. Optional dependency: playwright.
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const { chromium } = createRequire(import.meta.url)('playwright')
const browser = await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH,
  args:['--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']})
try {
  const home=pathToFileURL(resolve('dist/index.html')).href
  const page=await browser.newPage({offline:true,viewport:{width:1440,height:900}})
  page.setDefaultTimeout(65000)
  const errors=[]
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', msg => {if(msg.type()==='error') errors.push(msg.text().slice(0,180))})
  const click=selector=>page.locator(selector).click()
  const wait=selector=>page.locator(selector).waitFor({state:'visible'})
  const shot=async name=>{
    if(!process.env.GALLERY_SHOTS)return
    mkdirSync(process.env.GALLERY_SHOTS,{recursive:true})
    await page.screenshot({path:resolve(process.env.GALLERY_SHOTS,name+'.jpg'),fullPage:true,quality:88})
  }
  await page.goto(home)
  await page.evaluate(()=>document.fonts.ready)
  await shot('desktop')
  await page.setViewportSize({width:390,height:844})
  await shot('phone')
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await click('#controls')
  await wait('dialog[open] dl')
  await page.keyboard.press('Escape')
  await page.setViewportSize({width:1220,height:760})
  await page.keyboard.press('ArrowRight')
  assert.equal(await page.locator('.card[aria-pressed=true]').count(),1)
  const games=await page.locator('.card strong').allTextContents()
  for (const [i,title] of games.entries()) {
    await page.goto(home)
    await page.locator('.card').nth(i).click()
    assert.equal(await page.locator('h1').textContent(),title)
    const href=await page.getAttribute('#play','href')
    await click('#play')
    await page.waitForURL('**/'+href)
    if (href==='the-last-dawn.html') {
      await page.locator('#previewSun:enabled').waitFor({state:'attached'})
      await click('#openWitness')
      await wait('#wsCue[data-action=skip]')
    } else if(href==='the-ashen-crown.html'){
      await click('#practice')
      await wait('#quick')
      await click('#directed')
      await wait('#directed[aria-pressed=true]')
    } else if (href==='the-three-vigils.html'||href==='three-journeys.html') {
      await page.locator('#loading').waitFor({state:'hidden'})
      await page.keyboard.press('Space')
      await wait('#bottom.following')
    } else {
      await wait('canvas')
    }
    assert.deepEqual(errors,[])
    console.log(title,'passed')
    await shot(href.slice(0,-5))
    await page.goBack()
    assert.equal(await page.locator('h1').textContent(),title)
  }
} finally {
  await browser.close()
}
