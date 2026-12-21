import {coins} from './coins.js'
import {plates,photo} from './exhibits.js'
import './collection.css'

export function collection({pause,visit}){
  const shelf=document.createElement('dialog')
  shelf.id='cabinet'
  shelf.setAttribute('aria-label','Historical collection')
  shelf.innerHTML=`
    <header><h2>Collection</h2><nav aria-label="Collection type"><button data-set="views">City scenes</button><button data-set="coins">Coins &amp; medals</button></nav>
    <button id="cabClose" aria-label="Close collection">×</button></header>
    <div id="cabPhoto"><img draggable="false" alt="">
      <div id="cabZoom"><button id="cabMinus" aria-label="Zoom out">−</button><button id="cabReset">Fit</button><button id="cabPlus" aria-label="Zoom in">+</button></div>
    </div>
    <article>
      <div id="cabNav"><button aria-label="Previous item" id="cabPrev">Prev</button><span id="cabCount"></span><button aria-label="Next item" id="cabNext">Next</button></div>
      <small id="cabType"></small><h3 id="cabTitle"></h3><p id="cabDate"></p>
      <button id="cabFlip"></button>
      <p id="cabText"></p><p id="cabNote"></p>
      <a target="_blank" rel="noreferrer" id="cabSource"></a>
      <button id="cabVisit">View on timeline</button>
    </article>
    <nav id="cabRail" aria-label="Collection items"></nav>`
  document.body.append(shelf)
  const $=name=>shelf.querySelector('#cab'+name)
  const area=$('Photo'),pic=area.querySelector('img'),rail=$('Rail')
  const tabs=[...shelf.querySelectorAll('button[data-set]')]
  const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
  let items,index,reverse,zoom=1,x=0,y=0,drag=null
  function adjust(factor,cx=0,cy=0){
    const next=Math.max(1,Math.min(5,zoom*factor))
    x=cx+(x-cx)*next/zoom;y=cy+(y-cy)*next/zoom;zoom=next
    const limit=(v,size)=>Math.sign(v)*Math.min(Math.abs(v),(zoom-1)*size/2)
    x=limit(x,area.clientWidth);y=limit(y,area.clientHeight)
    area.style.cursor=zoom>1?'grab':'zoom-in'
    pic.style.transform='translate('+x+'px,'+y+'px) scale('+zoom+')'
    $('Minus').disabled=zoom===1;$('Plus').disabled=zoom>=5
  }
  tabs[0].onclick=()=>open(plates[0]);tabs[1].onclick=()=>open(coins[0])
  $('Flip').onclick=()=>show(index,!reverse)
  $('Visit').onclick=()=>{shelf.close();visit(items[index].year)}
  $('Close').onclick=()=>shelf.close()
  $('Next').onclick=()=>show(index+1);$('Prev').onclick=()=>show(index-1)
  $('Plus').onclick=()=>adjust(1.48);$('Minus').onclick=()=>adjust(1/1.48);$('Reset').onclick=()=>adjust(0)
  shelf.onkeydown=e=>{
    e.stopPropagation()
    if(e.code==='ArrowLeft')show(index-1)
    else if(e.code==='ArrowRight')show(index+1)
    else if(e.key==='+'||e.key==='=')adjust(1.5)
    else if(e.key==='-')adjust(.67)
    else if(e.code==='KeyR'&&items===coins)show(index,!reverse)
    else return
    e.preventDefault()
  }
  function local(e){const r=area.getBoundingClientRect();return [e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2]}
  area.addEventListener('wheel',e=>{e.preventDefault();adjust(Math.exp(-e.deltaY*.003),...local(e))},{passive:false})
  area.onpointerdown=e=>{
    if(e.target.closest('button'))return
    drag=[e.clientX,e.clientY,x,y];area.setPointerCapture(e.pointerId)
  }
  area.onpointermove=e=>{if(drag){x=drag[2]+e.clientX-drag[0];y=drag[3]+e.clientY-drag[1];adjust(1)}}
  area.onpointerup=e=>{
    if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<4)adjust(zoom===1?2.4:0,...local(e))
    drag=null
  }
  area.onpointercancel=area.onlostpointercapture=()=>{drag=null}
  return open
}
