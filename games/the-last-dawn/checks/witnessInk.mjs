import assert from 'node:assert/strict'
import {createInk,engrave} from '../src/witnessInk.js'

// Compare the margins, line and blank paper across a hard light boundary.
const w=320,h=200,frame=new Uint8ClampedArray(w*h*4)
for(let i=0;i<w*h;i++)frame.fill(i%w<w/2?34:222,i*4,i*4+4)
const image=engrave(frame,w,h)
assert.deepEqual(image,engrave(frame,w,h))
const sample=(x,y=h/2)=>image.subarray((y*w+x)*4,(y*w+x+1)*4)
assert(sample(159)[0]+110<sample(230)[0])
assert(sample(0)[0]>220)
assert(sample(55)[0]>sample(55)[2])
assert(image.every((v,i)=>i%4!==3||v===255))

// The lifecycle tests need only a canvas call sink. Browser review verifies
// the artwork, the appearance of the feather and the real JPEG compressor.
const frames=new Map()
let next=0
globalThis.requestAnimationFrame=f=>{frames.set(++next,f);return next}
globalThis.cancelAnimationFrame=id=>frames.delete(id)
function tick(ms){
  for(const [id,f] of [...frames])if(frames.delete(id))f(performance.now()+ms)
}
globalThis.Path2D=class {}
class Canvas extends EventTarget{
  style={cursor:'crosshair',touchAction:'pan-y'}
  width=390;height=844
  setPointerCapture(id){this.pointer=id}
  releasePointerCapture(){this.pointer=null}
  hasPointerCapture(id){return this.pointer===id}
  getBoundingClientRect(){return {left:0,top:0,width:480,height:300}}
  toDataURL(){return 'data:image/jpeg;base64,'+'a'.repeat(this.width>600?105000:72500)}
  getContext(){
    const gradient=()=>({addColorStop(){}})
    return new Proxy({
      canvas:this,createLinearGradient:gradient,createRadialGradient:gradient,
      getImageData:()=>({data:new Uint8ClampedArray(960*600*4)})
    },{get:(obj,k)=>obj[k]??(()=>{})})
  }
  pen(name,x){
    this.dispatchEvent(Object.assign(new Event(name),
      {button:0,pointerId:9,pointerType:'touch',clientX:x,clientY:140}))
  }
}
globalThis.document={createElement:()=>new Canvas()}
const page=new Canvas(),progress=[],pages=[]
const start=(reduced=false)=>createInk(new Canvas(),page,{
  reduced,onProgress:f=>progress.push(f),onDone:jpeg=>pages.push(jpeg)
})
const one=start()
assert.equal(page.width,960)
assert.equal(page.height,600)
page.pen('pointerdown',90)
page.pen('pointermove',325)
tick(30)
page.pen('pointerup',325)
tick(45)
assert(progress.at(-1)>0&&progress.at(-1)<1)
assert(!pages.length)
one.auto();tick(240);tick(5500)
one.finish();one.destroy();one.auto()
assert.equal(pages.length,1)
assert.equal(progress.at(-1),1)
assert(pages[0].length<=100000)
assert.equal(frames.size,0)
assert.equal(page.style.cursor,'crosshair')
assert.equal(page.style.touchAction,'pan-y')

const two=start()
two.auto();tick(250);two.destroy();tick(6500);two.finish()
assert.equal(pages.length,1)
assert.equal(frames.size,0)
const three=start(true)
three.auto()
assert.equal(pages.length,2)
assert.equal(frames.size,0)
const four=start()
page.pen('pointerdown',0)
for(const x of [480,0,480,0])page.pen('pointermove',x)
assert.equal(pages.length,3)
assert.equal(page.pointer,null)
assert.equal(frames.size,0)
four.destroy()
console.log('Diary ink passed. Contrast, pointer drawing, pause on lift, auto, JPEG fallback, reduced motion and cancellation verified.')
