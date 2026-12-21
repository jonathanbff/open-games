// Optional isolated UI check. Run from sophia with Playwright available to
// Node and CHROME_PATH pointing to Chrome if not using Playwright's browser.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
import {build} from 'vite'
const {chromium}=createRequire(import.meta.url)('playwright')
const bundle=await build({
  configFile:false,logLevel:'error',
  build:{lib:{entry:'src/timeLens.js',name:'Lens',formats:['iife']},write:false}
})
const files=(bundle[0]??bundle).output
const js=files.find(f=>f.type==='chunk').code
const css=files.find(f=>f.fileName.endsWith('.css')).source
const preview=process.argv.includes('--preview')
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH})
const errors=[]
try{
  for(const mobile of [false,true]){
    const viewport=mobile?{width:360,height:762}:{width:1200,height:760}
    const page=await browser.newPage({viewport,hasTouch:mobile,reducedMotion:'reduce'})
    page.setDefaultTimeout(4000)
    page.on('pageerror',e=>errors.push(e.message))
    await page.route(/^https?:\/\//,r=>r.request().isNavigationRequest()?r.fulfill({contentType:'text/html',body:'<!doctype html><button>Return</button>'}):r.abort())
    await page.goto('http://127.0.0.1/time-lens')
    const base=readFileSync('src/style.css','utf8').replace(/@import[^;]+;/g,'')
    await page.addStyleTag({content:base+css})
    await page.addScriptTag({content:js})
    const images=preview?[537,1453,'today'].map(y=>'data:image/jpeg;base64,'+readFileSync('stills/'+y+'-nave.jpg').toString('base64')):null
    if(preview){
      for(const [family,file] of [['Cinzel','@fontsource/cinzel/files/cinzel-latin-500-normal.woff2'],['Manrope Variable','@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2']]){
        const src=readFileSync('node_modules/'+file).toString('base64')
        await page.addStyleTag({content:`@font-face{font-family:'${family}';src:url(data:font/woff2;base64,${src})}`})
      }
    }
    await page.evaluate(images=>{
      window.state={calls:[],closed:[],active:0,failed:false}
      window.show=()=>Lens.openTimeLens({
        year:1453,
        async capture(y){
          if(state.active)throw Error('Concurrent captures')
          state.active++
          state.calls.push(y)
          try{
            await new Promise(done=>setTimeout(done,45))
            if(state.failed){state.failed=false;throw Error('Test failure')}
            const c=document.createElement('canvas')
            c.width=innerWidth;c.height=innerHeight
            const ctx=c.getContext('2d')
            if(images){
              const img=new Image()
              img.src=images[[537,1453,2026].indexOf(y)]
              await img.decode()
              const scale=Math.max(c.width/img.width,c.height/img.height)
              ctx.drawImage(img,(c.width-img.width*scale)/2,(c.height-img.height*scale)/2,img.width*scale,img.height*scale)
            }else{
              ctx.fillStyle=({537:'#333',1453:'#800',2026:'#008'})[y]
              ctx.fillRect(0,0,c.width,c.height)
            }
            return c
          }finally{state.active--}
        },
        close(next){state.closed.push([next??null,state.active])}
      })
      show()
    },images)
    const ready=()=>page.waitForSelector('#timeLens[aria-busy="false"] #lensSave:enabled')
    const values=()=>page.evaluate(()=>[lensLeft.value,lensRight.value,lensSplit.value])
    await ready()
    assert.deepEqual(await values(),['1453','2026','50'])
    assert.equal(await page.evaluate(()=>document.activeElement.id),'lensSplit')
    if(preview)console.log((await page.screenshot({type:'jpeg',quality:80})).toString('base64'))
    await page.keyboard.press('ArrowRight')
    assert.equal((await values())[2],'51')
    if(mobile)await page.touchscreen.tap(90,350)
    else{
      await page.mouse.move(612,380)
      await page.mouse.down();await page.mouse.move(300,400,{steps:5});await page.mouse.up()
    }
    assert(Math.abs(Number((await values())[2])-25)<.4,'Slider follows the pointer')
    await page.locator('#lensRight').selectOption('537')
    await ready()
    await page.click('#lensSwap')
    assert.deepEqual((await values()).slice(0,2),['537','1453'])
    await page.locator('#lensLeft').selectOption('1453')
    assert.deepEqual((await values()).slice(0,2),['1453','537'])
    await page.click('#lensReset')
    assert.deepEqual(await values(),['1453','2026','50'])
    assert.deepEqual(await page.evaluate(()=>state.calls),[1453,2026,537])
    if(!mobile){
      for(const [key,file] of [['Space','1453-Today'],['Home','Today'],['End','1453']]){
        await page.focus('#lensSplit')
        await page.keyboard.press(key)
        const result=page.waitForEvent('download',{timeout:12000})
        await page.click('#lensSave')
        const download=await result
        assert.equal(download.suggestedFilename(),'Hagia-Sophia-'+file+'.png')
        const png=readFileSync(await download.path())
        assert.equal(png.readUInt32BE(16),viewport.width)
        assert.equal(png.readUInt32BE(20),viewport.height)
      }
    }
    await page.click('#lensVisitRight')
    await page.evaluate(()=>{state.failed=true;show()})
    await page.locator('.lensStatus button').click()
    await ready()
    await page.keyboard.press('Shift+L')
    await page.evaluate(()=>{show()})
    await page.waitForFunction(()=>state.active>0)
    await page.keyboard.press('Escape')
    await page.waitForSelector('#timeLens',{state:'detached'})
    assert.deepEqual(await page.evaluate(()=>state.closed),[[2026,0],[null,0],[null,0]])
    await page.close()
  }
  assert.deepEqual(errors,[])
  console.log('Time lens verified on desktop and touch layouts.')
}finally{await browser.close()}
