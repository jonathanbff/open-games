// The Last Witness · draw the visitor's own view, in ink and ochre.
// Work at the scale of the paper, independent of device pixel ratio.
const W=960,H=600
const {abs,min,max,floor,sin}=Math
const clamp=x=>x<0?0:x>1?1:x
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}

// Two running sums give a local tone estimate in constant time per pixel.
// Reflect neither the bright sky nor black borders back into the drawing.
function inkWash(values,w,h,r,scratch){
  const out=new Float32Array(w*h),n=1/(2*r+1)
  for(let y=0;y<h;y++){
    const row=w*y
    let sum=values[row]*(r+1)
    for(let j=1;j<=r;j++)sum+=values[row+min(j,w-1)]
    for(let x=0;x<w;x++){
      scratch[row+x]=sum*n
      sum+=values[row+min(x+r+1,w-1)]-values[row+max(0,x-r)]
    }
  }
  for(let x=0;x<w;x++){
    let sum=scratch[x]*(r+1)
    for(let j=1;j<=r;j++)sum+=scratch[x+w*min(j,h-1)]
    for(let y=0;y<h;y++){
      out[x+y*w]=sum*n
      sum+=scratch[x+w*min(y+r+1,h-1)]-scratch[x+w*max(0,y-r)]
    }
  }
  return out
}

function hatch(phase,pressure){
  const d=abs(phase-floor(phase)-.5)
  return clamp((pressure-d)*5+.4)
}

// Deterministic, with no canvas dependency. Raw RGBA in, opaque RGBA out.
export function engrave(rgba,w=W,h=H){
  const n=w*h,lum=new Float32Array(n),hist=new Uint32Array(256)
  for(let i=0,j=0;i<n;i++,j+=4){
    const l=(.266*rgba[j]+.621*rgba[j+1]+.113*rgba[j+2])|0
    hist[l]++
    lum[i]=l
  }
  // Set paper and black points separately for every visit. Leave room for
  // window edges when the player stands in a very dim aisle.
  function quantile(f){
    let q=0
    for(let i=0;i<256;i++)if((q+=hist[i])>=f*n)return i
    return 255
  }
  const low=quantile(.015),span=max(57,quantile(.95)-low)
  for(let i=0;i<n;i++)lum[i]=clamp((lum[i]-low)/span)
  const scratch=new Float32Array(n)
  const fine=inkWash(lum,w,h,1,scratch)
  const mid=inkWash(fine,w,h,3,scratch)
  const wide=inkWash(mid,w,h,21,scratch)
  const body=inkWash(wide,w,h,11,scratch)
  const out=new Uint8ClampedArray(n*4)
  // Small shifts in the hand over a long ruling. Resolve the brush phases
  // per axis rather than calling sin for every sample of each layer.
  function waves(f,g){
    const a=new Float32Array(w),b=new Float32Array(w)
    const c=new Float32Array(h),d=new Float32Array(h)
    for(let x=0;x<w;x++){a[x]=sin(x*f);b[x]=Math.cos(x*f)}
    for(let y=0;y<h;y++){c[y]=sin(y*g);d[y]=Math.cos(y*g)}
    return (x,y)=>a[x]*d[y]+b[x]*c[y]
  }
  const curl=waves(.058,.021),furl=waves(-.029,.041),wave=waves(.037,.138)
  const ragA=waves(.18,.21),ragB=waves(-.055,.24),ragC=waves(.018,.033)
  let seed=1453

  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
    const j=i*4,light=lum[i],a=fine[i],b=mid[i],c=wide[i],base=body[i]
    seed=(Math.imul(seed,1664525)+1013904223)|0
    const nib=(seed>>23)/512,grit=((seed>>13)&1023)/1024-.5,fiber=((seed>>4)&511)/512-.5
    const dark=clamp((.5-c)*2),detail=1+.76*dark
    // Uneven loading of a split nib. Emphasise the dark side of a line
    // at two scales, leaving fine white breaks between adjacent marks.
    const pool=clamp(detail*((b-a)*6.9+(a-light)*4.8+(c-b)*1.1)-.043+grit*.094)
    const relief=clamp((a-b)*4.2+(light-a)*3.2)
    const shade=clamp(.78-.48*b-.24*a-.14*light+.74*(base-b)+1.03*(c-b)+1.22*(b-a))
    const warm=clamp((rgba[j]-rgba[j+2]-min(42,rgba[j]*.23))/91)
    const wobble=.23*curl(x,y)+.19*furl(x,y)+.081*grit
    const diagonal=hatch(.137*x+.11*y+wobble+1.32*base, .009+.21*shade)
    const cross=hatch(.171*x-.068*y-wobble+.087*wave(x,y)+1.81*base,.017+.166*shade)
    const short=hatch(.041*x+.222*y+wobble-.94*base,.021+.19*shade)
    const h1=diagonal*smooth((shade-.18+nib*.062)/.34)
    const h2=cross*smooth((shade-.46+fiber*.16)/.29)
    const h3=short*smooth((shade-.68+grit*.09)/.27)
    const stroke=.43*h1+.302*h2+.227*h3
    const ink=clamp((.84*pool+stroke*(.88+.31*nib)+.47*shade*shade-.19*relief))
    // Feather ragged margins, suggesting a page rather than a rectangular photo.
    const margin=min(x,w-x-1,y,h-y-1)
    const rough=8*ragA(x,y)+5*ragB(x,y)+7*ragC(x,y)
    const edge=smooth((margin-2+rough+grit*12)/42)
    const wash=clamp(.21*shade+.65*warm+.15*(base-.45)+.066*nib)
    const v=4*grit+8*fiber+1.9*wave(x,y)
    out[j]=242+edge*(v-194*ink-10*wash)
    out[j+1]=226+edge*(v-193*ink-48*wash)
    out[j+2]=189+edge*(v-165*ink-77*wash)
    out[j+3]=255
  }
  return out
}

// Draw the feather once and rotate its shaft around the pen point.
function sheet(w=W,h=H){
  const el=document.createElement('canvas')
  el.width=w;el.height=h
  return el.getContext('2d')
}
function pen(){
  const c=sheet(150,208)
  c.translate(15,193)
  const path=(d,color)=>{
    c.fillStyle=color
    c.fill(new Path2D(d))
  }
  const vane=c.createLinearGradient(37,-125,92,-87)
  for(const [at,color] of [[0,'#221a1a'],[.23,'#6c4933'],[.45,'#c79854'],[.52,'#fbdd9c'],[.57,'#9f6c41'],[1,'#3c2a25']])vane.addColorStop(at,color)
  c.shadowColor='#28150bc7';c.shadowOffsetX=3;c.shadowOffsetY=6;c.shadowBlur=7
  path('M15-28 C12-82 45-134 117-177 Q128-149 103-116 L89-108 L100-112 Q95-101 78-91 L91-97 Q62-48 15-28',vane)
  c.shadowColor='transparent'
  for(let i=1;i<21;i++){
    const t=i/21,x=14+102*t**1.34,y=-27-148*t,a=t*(1-t)
    c.strokeStyle=i%2?'#21100c77':'#ffe0ab88';c.lineWidth=1.5-t
    c.beginPath()
    c.moveTo(x-22*a,y-118*a);c.quadraticCurveTo(x-19*a,y-55*a,x,y)
    c.quadraticCurveTo(x+42*a,y-14*a,x+98*a,y-60*a)
    c.stroke()
  }
  path('M0 0 C27-71 62-114 116-174 C66-114 18-24 0 0','#683d22')
  path('M3-8 Q29-81 110-167 Q46-94 6-9','#fff0bb')
  path('M0 0 L1-10 L7-20 L13-17 L5-5 Z','#281914')
  path('M0 0 L7-17 L10-16 L5-6 Z','#d7a361')
  path('M8-21 L10-25 L16-22 L14-18 Z','#452216')
  return c.canvas
}

// Broken edges make each pass deposit a different amount of ink.
function spread(){
  const c=sheet(224,224)
  const g=c.createRadialGradient(112,112,8,112,112,110)
  for(const [p,a] of [[0,1],[.24,.89],[.57,.44],[1,0]])g.addColorStop(p,'rgba(0,0,0,'+a+')')
  c.fillStyle=g;c.fillRect(0,0,224,224)
  return c.canvas
}
function storePlate(page){
  // Leave room in local storage for other leaves and saved game viewpoints.
  for(const [w,q] of [[624,.68],[584,.57],[512,.49],[400,.38],[320,.23]]){
    const c=sheet(w,w*H/W)
    c.imageSmoothingQuality='high'
    c.drawImage(page,0,0,c.canvas.width,c.canvas.height)
    const jpeg=c.canvas.toDataURL('image/jpeg',q)
    if(jpeg.length<=100000)return jpeg
  }
  throw Error('Could not fit this drawing in the diary.')
}

export function createInk(source,canvas,{onProgress,onDone,reduced=false}={}){
  canvas.width=W;canvas.height=H
  const ink=canvas.getContext('2d'),plate=sheet(),mask=sheet(),developed=sheet()
  const feather=pen(),stamp=spread()
  const scale=max(W/source.width,H/source.height)
  const w=source.width*scale,h=source.height*scale
  plate.imageSmoothingQuality='high'
  plate.drawImage(source,(W-w)/2,(H-h)/2,w,h)
  const pixels=plate.getImageData(0,0,W,H)
  pixels.data.set(engrave(pixels.data))
  plate.putImageData(pixels,0,0)
  const oldCursor=canvas.style.cursor,oldTouch=canvas.style.touchAction
  canvas.style.cursor='none';canvas.style.touchAction='none'
  let pointer=null,tip=null,progress=0,disposed=false,queue=0,autoFrame=0
  const listeners=new AbortController()
  const listen=(name,fn)=>canvas.addEventListener(name,fn,{signal:listeners.signal})
  function paint(){
    queue=0
    // A faint preparatory drawing remains visible in the unswept areas.
    ink.fillStyle='#f2e2bd';ink.fillRect(0,0,W,H)
    ink.globalAlpha=.235+.765*progress**2
    ink.drawImage(plate.canvas,0,0);ink.globalAlpha=1
    developed.globalCompositeOperation='copy'
    developed.drawImage(plate.canvas,0,0)
    developed.globalCompositeOperation='destination-in'
    developed.drawImage(mask.canvas,0,0)
    ink.drawImage(developed.canvas,0,0)
    if(tip){
      ink.save();ink.translate(tip.x,tip.y)
      if(!reduced)ink.rotate(tip.angle)
      ink.drawImage(feather,-15,-193);ink.restore()
    }
  }
  function request(){
    if(!queue&&!disposed)queue=requestAnimationFrame(paint)
  }
  function lift(){
    if(pointer!=null&&canvas.hasPointerCapture(pointer))canvas.releasePointerCapture(pointer)
    pointer=null;tip=null
  }
  function stop(){
    cancelAnimationFrame(queue);cancelAnimationFrame(autoFrame)
    queue=autoFrame=0
    listeners.abort();lift()
    canvas.style.cursor=oldCursor;canvas.style.touchAction=oldTouch
  }
  function destroy(){
    if(disposed)return
    disposed=true;stop()
  }
  function finish(){
    if(disposed||progress===1)return
    stop();progress=1
    ink.drawImage(plate.canvas,0,0)
    onProgress?.(1)
    if(!disposed)onDone?.(storePlate(plate.canvas))
  }
  function stroke(x,y,automatic=false){
    const dx=x-(tip?.x??x),dy=y-(tip?.y??y)
    const length=Math.hypot(dx,dy)
    const steps=max(1,Math.ceil(length/19))
    for(let k=0;k<steps;k++){
      const u=k/steps
      mask.drawImage(stamp,x-u*dx-112,y-u*dy-112)
    }
    tip={x,y,angle:clamp(dx*.01+.5)*.25-.125}
    if(!automatic){
      const next=progress+(length?length/2570:.027)
      if(next>=1){finish();return}
      progress=next;onProgress?.(progress)
    }
    request()
  }
  function position(e){
    const rect=canvas.getBoundingClientRect()
    return [W*clamp((e.clientX-rect.left)/rect.width),H*clamp((e.clientY-rect.top)/rect.height)]
  }
  listen('pointerdown',e=>{
    if(pointer!=null||autoFrame||e.button!==0)return
    e.preventDefault();pointer=e.pointerId;tip=null
    canvas.setPointerCapture(pointer)
    stroke(...position(e))
  })
  listen('pointermove',e=>{
    if(autoFrame)return
    if(e.pointerId===pointer){
      const events=e.getCoalescedEvents?.()
      for(const sample of events?.length?events:[e]){
        if(pointer==null)break
        const [x,y]=position(sample)
        if(x!==tip.x||y!==tip.y)stroke(x,y)
      }
    }else if(pointer==null&&e.pointerType==='mouse'){
      const [x,y]=position(e)
      tip={x,y,angle:0};request()
    }
  })
  listen('pointerleave',()=>{if(pointer==null&&!autoFrame){tip=null;request()}})
  for(const name of ['pointerup','pointercancel','lostpointercapture'])listen(name,e=>{
    if(e.pointerId===pointer){lift();request()}
  })
  function auto(){
    if(disposed||progress===1||autoFrame)return
    if(reduced){finish();return}
    lift()
    const start=performance.now(),from=progress
    const duration=1250+3180*(1-from)
    function line(now){
      const u=clamp((now-start)/duration)
      if(u===1){finish();return}
      const angle=Math.PI*6*u
      stroke(W*(.5-.435*Math.cos(angle)),58+484*u+17*sin(angle*3),true)
      progress=from+u*(1-from);onProgress?.(progress)
      if(!disposed&&progress!==1)autoFrame=requestAnimationFrame(line)
    }
    autoFrame=requestAnimationFrame(line)
  }
  paint();onProgress?.(0)
  return {finish,auto,destroy}
}
