import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {readFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {chapters} from '../src/witnessRecord.js'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH,
  args:['--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']})
try{
  const p=await browser.newPage({viewport:{width:1280,height:800},acceptDownloads:true,offline:true})
  p.setDefaultTimeout(60000)
  const errors=[]
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,220))})
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  const click=sel=>p.locator(sel).click()
  const press=key=>p.keyboard.press(key)
  const wait=sel=>p.waitForSelector(sel,{state:'attached'})
  const go=name=>p.goto(pathToFileURL(resolve(name)).href,{waitUntil:'domcontentloaded'})
  const shot=async name=>{
    if(!process.env.DAWN_SHOTS)return
    mkdirSync(process.env.DAWN_SHOTS,{recursive:true})
    await p.waitForTimeout(350)
    await p.screenshot({path:resolve(process.env.DAWN_SHOTS,name+'.jpg'),quality:92})
  }
  const act=name=>p.locator('#witness').getByRole('button',{name,exact:true}).click()
  const cue=name=>wait('#wsCue[data-action='+name+']')
  const leaf=()=>wait('#witness[open][data-page=leaf]')
  const ready=()=>wait('#previewSun:enabled')
  const open=async()=>{await ready();await click('#openWitness')}
  const travel=async()=>{
    await act('Travel to viewpoint')
    await cue('draw');await press('Enter')
    await wait('#witness[open] canvas')
  }
  await go('The-Last-Dawn-Sophia.html')
  await open()
  await cue('skip');await press('Tab');await cue('open')
  await press('Enter');await act('Contents');await act('Replay opening')
  await cue('skip');await press('Enter');await cue('open')
  await press('Enter');await wait('#witness[open][data-page=prologue]');await shot('wStart');await act('Take up the pen')
  const key='the-last-dawn.witness.1'
  for(const [i,c] of chapters.entries()){
    if(i>0)await travel()
    if(i===0){
      const r=await p.locator('#witness canvas').boundingBox()
      await p.mouse.move(r.x+r.width*.13,r.y+r.height*.12)
      await p.mouse.down()
      for(let n=0;n<5;n++)await p.mouse.move(r.x+r.width*(n%2?.13:.87),r.y+r.height*(.25+n*.14),{steps:6})
      await p.mouse.up()
    }else if(i===1)await act('Draw automatically')
    else await act('Finish sketch')
    await leaf()
    if(i===0)await p.locator('#witness textarea').fill('A candle <script> in the morning.')
    await act('Find document')
    await cue('align');await press('Enter');await cue('collect')
    if(i===9)await shot('wMarket')
    await press('Enter');await leaf()
    await wait('#witness .ws-right a[href]')
    assert.equal(await p.locator('#witness .ws-right a[href]').getAttribute('href'),c.url)
    await p.locator('#witness .ws-right img').evaluate(el=>el.decode())
    assert.equal(await p.evaluate(k=>Object.values(JSON.parse(localStorage.getItem(k)).pages).filter(x=>x.filed).length,key),i+1)
    console.log('Filed',i+1,c.title)
    if(i===0||i===1||i===2||i===14){
      const sel=i===0||i===14?'City history':i===1?'Construction · Piers':'Construction · Footprint'
      await act(sel);await wait('#museum[open]')
      await click('#exitMuseum');await leaf()
    }
    if([0,2,3,9,14].includes(i))await shot('wView'+i)
    if(i===0){
      await act('Inspect illustration')
      await shot('wDetail')
      await act('Inspect illustration')
    }
    if(i===1){
      await p.reload();await open();await leaf()
    }else if(i<chapters.length-1)await act('Next place')
  }
  await p.reload();await open()
  await act('Bind my book');await wait('#witness[data-page=ending]')
  await shot('wBound')
  const [volume]=await Promise.all([p.waitForEvent('download'),act('Download book')])
  const file=await volume.path(),html=readFileSync(file,'utf8')
  assert.equal(html.match(/<article>/g).length,chapters.length)
  assert.equal(html.match(/<aside>/g).length,chapters.length)
  assert(html.includes('&lt;script&gt;'))
  assert(!html.includes('<script>'))
  console.log('Book saved, testing print edition')
  const copy=await browser.newPage({offline:true})
  const filled=await copy.evaluate(async html=>{
    document.open();document.write(html);document.close()
    const drawings=Array.from(document.images)
    await Promise.all(drawings.map(img=>img.decode()))
    return new Set(drawings.map(img=>img.src)).size
  },html)
  assert.equal(filled,16)
  await copy.close()
  await act('Read again');await act('Next page');await act('Previous page')
  await act('Free walk');await wait('#veil.away')
  assert(await p.locator('#witnessWalk').isHidden())
  await p.reload();await ready()
  assert.equal(await p.locator('#witnessTitle').innerText().then(s=>s.toLowerCase()),'read diary')
  await open();await wait('#witness[open][data-page=ending]')
  assert.deepEqual(errors,[])
  console.log('All 16 book entries, 4 history visits, replay, reload, auto and manual ink, binding, export and free walk passed.')
}finally{await browser.close()}
