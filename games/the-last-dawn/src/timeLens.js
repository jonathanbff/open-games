import {years,yearLabel,eraName} from './chronology.js'
import './timeLens.css'

const icon=path=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`
const arrow=icon('M5 12h14m-6-6 6 6-6 6')

function side(name){
  return `<div class="lensSide">
    <label>
      <span aria-hidden="true"></span>${icon('m6 9 6 6 6-6')}
      <select id="lens${name}" aria-label="${name} era">
        ${years.map(y=>`<option value="${y}">${eraName(y)}</option>`).join('')}
      </select>
    </label>
    <button id="lensVisit${name}"><span></span>${arrow}</button>
  </div>`
}

// The two captures share the same projection. Only their clipping boundary moves.
// At an endpoint export the photograph itself, without labels or the divider.
async function saveView(left,right,a,b,split){
  let image=split===0?right:left
  let name=yearLabel(split===0?b:a)
  if(split>0&&split<100){
    const {width:w,height:h}=left,x=Math.round(w*split/100)
    image=document.createElement('canvas')
    image.width=w;image.height=h
    const c=image.getContext('2d')
    c.drawImage(right,0,0,w,h)
    c.drawImage(left,0,0,x,h,0,0,x,h)
    const scale=Math.min(w/1200,h/640)
    c.fillStyle='#edcd98'
    c.fillRect(x,0,Math.max(1,scale),h)
    const shade=c.createLinearGradient(0,h,0,h-126*scale)
    shade.addColorStop(0,'#060509dc');shade.addColorStop(1,'#06050900')
    c.fillStyle=shade;c.fillRect(0,h-126*scale,w,126*scale)
    c.fillStyle='#fff2d6';c.shadowColor='#000';c.shadowBlur=6*scale
    c.font=`500 ${32*scale}px Cinzel,Georgia,serif`
    c.fillText(yearLabel(a),36*scale,h-30*scale)
    c.textAlign='right';c.fillText(yearLabel(b),w-36*scale,h-30*scale)
    c.font=`500 ${19*scale}px Cinzel,Georgia,serif`
    c.textAlign='center';c.fillText('Hagia Sophia  ·  The Last Dawn',w/2,h-34*scale)
    name+='-'+yearLabel(b)
  }
  const blob=await new Promise(resolve=>image.toBlob(resolve,'image/png'))
  if(!blob)throw Error('Could not encode the frame')
  const link=document.createElement('a')
  link.href=URL.createObjectURL(blob)
  link.download='Hagia-Sophia-'+name+'.png'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}

// capture(year) returns a fresh 2D canvas. All renderer calls are serialized
// because the three periods use a single WebGL context and shared scene.
export function openTimeLens({year,capture,close,visiting=false}){
  const dialog=document.createElement('dialog')
  dialog.id='timeLens'
  dialog.setAttribute('aria-labelledby','lensTitle')
  dialog.innerHTML=`
    <div class="lensFrames" aria-hidden="true"></div>
    <input id="lensSplit" type="range" min="0" max="100" step=".1" value="50"
      aria-label="Reveal the left era" aria-describedby="lensHelp" autofocus>
    <div class="lensBoundary" aria-hidden="true">
      <i></i><span>${icon('m8.5 7-5 5 5 5M15.5 7l5 5-5 5')}</span>
    </div>
    <header>
      <h2 id="lensTitle">${icon('M12 2v20M9 4a8.55 8.55 0 0 0 0 16m6-16a8.55 8.55 0 0 1 0 16M15 8l2-2m-2 6 4-4m-4 8 5-5m-3 7 2-2')}Time lens</h2>
      <button id="lensReset" title="Reset comparison" aria-label="Reset comparison">
        ${icon('M4 5v6h6M4 11a8.2 8.2 0 1 1 1 6')}<span>Reset</span>
      </button>
      <button id="lensSave" title="Save comparison as PNG" aria-label="Save comparison as PNG">
        ${icon('M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5')}<span>Save PNG</span>
      </button>
      <button id="lensExit" aria-label="Close and return to the original view" title="Return to the original view (Esc)">
        ${icon('m6 6 12 12M6 18 18 6')}
      </button>
    </header>
    <div class="lensBase">
      ${side('Left')}
      <div class="lensTools">
        <button id="lensSwap" title="Swap sides" aria-label="Swap sides">
          ${icon('M3 8h17l-4-4m5 12H4l4 4')}<span>Swap sides</span>
        </button>
        <div id="lensHelp">Drag to compare<span> · Use ← → to refine</span></div>
      </div>
      ${side('Right')}
    </div>
    <div class="lensStatus" role="status"><span></span><button hidden>Try again</button></div>`
  const el=selector=>dialog.querySelector(selector)
  const fields=[el('#lensLeft'),el('#lensRight')]
  const visits=[el('#lensVisitLeft'),el('#lensVisitRight')]
  const slider=el('#lensSplit'),save=el('#lensSave'),swap=el('#lensSwap'),reset=el('#lensReset')
  const frames=el('.lensFrames'),status=el('.lensStatus'),retry=el('.lensStatus button')
  const original=[year,year===2026?1453:2026]
  const images=new Map()
  let pair=[...original],busy=false,saving=false,closing=false,destination,resizeTimer,noticeTimer
  let ratio=innerWidth/innerHeight

  function reveal(value){
    slider.value=value
    const amount=slider.valueAsNumber
    dialog.style.setProperty('--reveal',amount+'%')
    slider.setAttribute('aria-valuetext',yearLabel(pair[0])+' '+Math.round(amount)+'%, '+yearLabel(pair[1])+' '+Math.round(100-amount)+'%')
    updateSave()
  }
  function updateSave(){
    const single=slider.valueAsNumber===0||slider.valueAsNumber===100
    save.disabled=saving||busy||!retry.hidden
    save.querySelector('span').textContent=saving?'Saving…':single?'Save view':'Save PNG'
    save.title=saving?'Saving PNG':single?'Save the full view as PNG':'Save comparison as PNG'
    save.setAttribute('aria-label',save.title)
  }
  function labelSides(){
    pair.forEach((y,i)=>{
      fields[i].value=y
      fields[i].parentElement.querySelector('span').textContent=yearLabel(y)
      visits[i].querySelector('span').textContent=!visiting&&y===year?'Return':'Visit'
      visits[i].setAttribute('aria-label',(!visiting&&y===year?'Return to ':'Visit ')+eraName(y))
    })
  }
  function message(text='',failed=false){
    clearTimeout(noticeTimer)
    el('.lensStatus span').textContent=text
    retry.hidden=!failed
    status.hidden=!text
  }
  function unmount(){
    clearTimeout(noticeTimer);clearTimeout(resizeTimer)
    window.removeEventListener('resize',onResize)
    images.clear()
    dialog.close()
    dialog.remove()
    close(destination)
  }
  function leave(next){
    if(closing)return
    closing=true;destination=next
    if(!busy)unmount()
    else message('Returning to the walk…')
  }
  async function display(){
    labelSides()
    reveal(slider.value)
    message()
    const focus=dialog.contains(document.activeElement)?document.activeElement:null
    try{
      for(const y of pair){
        if(images.has(y))continue
        busy=true
        dialog.setAttribute('aria-busy','true')
        for(const control of [save,slider,swap,reset,...fields,...visits])control.disabled=true
        message('Preparing '+yearLabel(y)+'…')
        await new Promise(resolve=>requestAnimationFrame(resolve))
        if(closing)return
        const canvas=await capture(y)
        if(closing)return
        if(!canvas?.width||!canvas.height)throw new Error('Missing time lens capture')
        images.set(y,canvas)
      }
      frames.replaceChildren(...pair.map(y=>images.get(y)))
      message()
    }catch(error){
      console.warn('Time lens capture failed',error)
      frames.replaceChildren()
      message('Could not capture this view.',true)
    }finally{
      busy=false
      if(closing)unmount()
      else{
        dialog.setAttribute('aria-busy','false')
        for(const control of [swap,reset,...fields,...visits])control.disabled=false
        slider.disabled=!retry.hidden
        updateSave()
        if(!retry.hidden)retry.focus()
        else if(!focus||focus===retry||focus===dialog||focus===slider)slider.focus({preventScroll:true})
        else if(document.activeElement===document.body)focus.focus({preventScroll:true})
        if(Math.abs(innerWidth/innerHeight-ratio)>.001)onResize()
      }
    }
  }
  function onResize(){
    clearTimeout(resizeTimer)
    resizeTimer=setTimeout(()=>{
      if(busy||closing||Math.abs(innerWidth/innerHeight-ratio)<=.001)return
      ratio=innerWidth/innerHeight
      images.clear()
      display()
    },200)
  }
  fields.forEach((field,i)=>{
    field.onchange=()=>{
      const next=Number(field.value)
      if(next===pair[1-i])pair.reverse()
      else pair[i]=next
      if(slider.valueAsNumber===0||slider.valueAsNumber===100)slider.value=50
      display()
    }
    visits[i].onclick=()=>leave(pair[i])
  })
  swap.onclick=()=>{pair.reverse();display()}
  reset.onclick=()=>{pair=[...original];slider.value=50;display()}
  retry.onclick=display
  slider.oninput=()=>reveal(slider.value)
  save.onclick=async()=>{
    saving=true
    updateSave()
    try{await saveView(images.get(pair[0]),images.get(pair[1]),...pair,slider.valueAsNumber)}
    catch(error){
      console.warn('Could not save the time lens image',error)
      if(closing||busy||!retry.hidden)return
      message('PNG export unavailable.')
      noticeTimer=setTimeout(()=>message(),2400)
    }finally{
      saving=false
      if(!closing)updateSave()
    }
  }
  el('#lensExit').onclick=()=>leave()
  dialog.oncancel=event=>{event.preventDefault();leave()}
  dialog.onclose=()=>leave()
  dialog.onkeyup=event=>event.stopPropagation()
  dialog.onkeydown=event=>{
    event.stopPropagation()
    if(event.metaKey||event.ctrlKey||event.altKey)return
    if(event.code==='Escape'||event.shiftKey&&event.code==='KeyL'){
      event.preventDefault()
      if(!event.repeat)leave()
      return
    }
    if(slider.disabled||fields.includes(event.target))return
    const n=slider.valueAsNumber,d=event.shiftKey?10:1
    const value={ArrowRight:n+d,ArrowLeft:n-d,ArrowUp:n+d,ArrowDown:n-d,
      PageUp:n+10,PageDown:n-10,Home:0,End:100,Space:event.target===slider?50:null}[event.code]
    if(value!=null){event.preventDefault();reveal(value)}
  }
  window.addEventListener('resize',onResize)
  document.body.append(dialog)
  dialog.showModal()
  display()
  return ()=>leave()
}

