import './chronicle.css'
import {collection} from './collection.js'
import {picture,photo,cutaway,plates} from './exhibits.js'
import {coins} from './coins.js'
import {skies} from './cityLight.js'
import {cityEvents} from './cityHistory.js'
import {createCityAnimation} from './cityAnimation.js'
import {createCityVoice,cityLines} from './cityVoice.js'

const icon=path=>`<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`
const playIcon=icon('<path fill="currentColor" d="M6 4l13 8-13 8z"/>')
const pauseIcon=icon('<path stroke-width="4" d="M7 5v14M17 5v14"/>')
const replayIcon=icon('<path d="M4 9a8.5 8.5 0 1 1 0 6M4 3v6h6"/>')
const forwardIcon=icon('<path d="M4 12h15m-6-6 6 6-6 6"/>')
const listIcon=icon('<path d="M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5"/>')
const backIcon=icon('<path d="M5 5v14M19 5 8 12l11 7Z"/>')
const nextIcon=icon('<path d="M19 5v14M5 5l11 7-11 7Z"/>')
const centerIcon=icon('<circle cx="12" cy="12" r="6"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>')
const audioIcon=icon('<path d="M11 4 6 9H3v6h3l5 5zM15 8q4 4 0 8M18 5q7 7 0 14"/>')
const muteIcon=icon('<path d="M11 4 6 9H3v6h3l5 5zM16 9l6 6m0-6-6 6"/>')
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
const count=n=>String(n).padStart(2,'0')
const last=cityEvents.length-1

export function chronicle(dialog,{showBuilding,walk}){
  const section=document.createElement('section')
  section.id='chronicle'
  section.hidden=true
  section.setAttribute('aria-label','The city and Hagia Sophia')
  section.innerHTML=`
    <div id="cityScene">
      <canvas id="cityModel" aria-label="Animated model of the historic peninsula. Drag to orbit. Choose a date below to visit a landmark."></canvas>
      <div id="cityStill" hidden><img alt=""><span></span></div>
      <div id="cityCamera" role="group" aria-label="Model view">
        <button id="cityCompare" title="Hold to compare with the previous event (B)" aria-pressed="false" hidden>
          ${icon('<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M12 2v20M6 8v8M9 8v8"/>')}
          <span>Hold to compare</span>
        </button>
        <button id="citySun" aria-label="Change sunlight" title="Change sunlight (L)">
          ${icon('<circle cx="12" cy="12" r="4.2"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>')}
          <span>Morning</span>
        </button>
        <button id="cityIllustrations" aria-pressed="true" aria-label="Show illustrations" title="Show illustrations during playback (I)">
          ${icon('<rect x="2" y="4" width="20" height="16" rx="1"/><path d="M2 17l6-6 4 4 3-3 7 7"/><circle cx="16" cy="9" r="1.3"/>')}
        </button>
        <button id="cityWideView" title="Expand the map (F)" aria-label="Expand the map" aria-pressed="false">
          ${icon('<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>')}
        </button>
        <button id="cityZoomOut" title="Zoom out" aria-label="Zoom out">−</button>
        <button id="cityZoomIn" title="Zoom in" aria-label="Zoom in">+</button>
        <button id="cityReset" title="Reset view" aria-label="Reset view">${centerIcon}</button>
        <button id="cityKeys" title="Controls and shortcuts (?)" aria-label="Controls and shortcuts">?</button>
      </div>
      <div id="citySceneName" hidden></div>
      <div id="cityStatus" role="status">Drawing the city…</div>
      <div id="cityHint">Select a landmark &nbsp; · &nbsp; Drag to orbit<span> &nbsp; · &nbsp; Scroll to zoom</span></div>
      <div id="cityCaption" hidden></div>
    </div>
    <aside id="cityStory" aria-label="Event details">
      <div id="cityIndex">
        <span id="cityNumber"></span>
        <button id="cityFootnotes" aria-controls="citySources">Sources</button>
        <button id="cityBrowse" aria-expanded="false" aria-controls="cityList">${listIcon} All events</button>
      </div>
      <div id="cityEntry" tabindex="0">
        <div id="cityHeading" aria-live="polite" aria-atomic="true">
          <div id="cityDate"></div>
          <h2 id="cityTitle"></h2>
        </div>
        <p id="cityText"></p>
        <div id="cityStudy">
          <button id="cityGallery" title="Explore illustrated scenes (G)"><img alt=""><span>City scenes</span></button>
          <button id="cityCoins" title="Inspect museum objects (M)"><img alt=""><span>Coins &amp; medals</span></button>
        </div>
        <div id="cityLinks">
          <button id="cityBuilding">Explore the building ${forwardIcon}</button>
          <button id="cityWalk"></button>
        </div>
        <details id="citySources">
          <summary>Historical note &amp; sources</summary>
          <p id="cityNote"></p>
          <div id="cityReferences"></div>
          <small>These models interpret historical evidence. Buildings, street patterns and sequences of damage are schematic.</small>
        </details>
      </div>
      <nav id="cityList" aria-label="All events" hidden></nav>
    </aside>
    <div id="cityPlayer" role="group" aria-label="Narrated city history">
      <button id="cityPrev" title="Previous event (←)" aria-label="Previous event">${backIcon}</button>
      <button id="cityPlay"></button>
      <button id="cityNext" title="Next event (→)" aria-label="Next event">${nextIcon}</button>
      <button id="cityReplay" title="Play from the beginning" aria-label="Play from the beginning">${replayIcon}</button>
      <output id="cityClock" aria-live="off"></output>
      <input type="range" id="citySeek" min="0" value="0" step="0.1" aria-label="City tour position">
      <button id="cityCC" aria-pressed="true" aria-label="Captions" title="Captions (C)">CC</button>
      <button id="cityVoice" aria-pressed="true" aria-label="Narration audio" title="Narration (V)"></button>
    </div>
    <nav id="cityRail" aria-label="Timeline"></nav>`
  dialog.querySelector('#modelView').before(section)
  const $=id=>section.querySelector('#city'+id)
  const rail=$('Rail'),list=$('List'),entry=$('Entry'),seek=$('Seek'),caption=$('Caption')
  const voice=createCityVoice(),starts=[0],captions=cityEvents.map((e,i)=>cityLines(i,e.caption))
  for(let i=0;i<=last;i++)starts.push(starts[i]+voice.duration(i))
  const total=starts.at(-1)
  seek.max=total
  seek.step='any'
  const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
  let index=0,elapsed=0,playing=false,narrated=true,cc=true
  let scene,creating,frameId,stamp,request=0,buffering=false,resumeAfterSeek=false
  let lastClock='',selected=false,comparing=false,resumeAfterCompare=false
  const compare=$('Compare')
  const current=()=>cityEvents[index]
  const inspect=collection({pause,visit:year=>select(cityEvents.findIndex(e=>e.year===year),false)})
  const still=$('Still'),art=still.querySelector('img')
  let illustrations=true,light=0,clearView=false,plate
  function view(){
    const alpha=illustrations&&plate&&!clearView&&!comparing&&art.complete&&art.naturalWidth?
      cutaway(current().year,elapsed,voice.duration(index)):0
    still.hidden=alpha===0
    still.style.opacity=alpha
  }
  function focusMap(){
    clearView=true
    view()
  }
  function collectionLinks(year){
    clearView=false
    plate=picture(year)
    if(plate){
      art.src=photo(plate.image)
      still.querySelector('span').textContent='AI illustration · '+plate.date
    }
    for(const [button,group] of [[$('Gallery'),plates],[$('Coins'),coins]]){
      const exhibit=group.findLast(item=>item.year<=year)??group[0]
      button.querySelector('img').src=photo(exhibit.image)
      button.onclick=()=>inspect(exhibit)
    }
  }
  art.onload=view
  const panel=document.createElement('dialog')
  panel.id='cityCommands'
  panel.setAttribute('aria-label','City controls')
  document.body.append(panel)
  panel.innerHTML=`<header><h2>City controls</h2><button aria-label="Close controls">×</button></header>
  <div></div><p>Drag to orbit. Scroll or pinch to zoom. Hold <kbd>B</kbd> to compare with the previous event. In the collection, press <kbd>R</kbd> to turn an object over.</p>`
  panel.querySelector('header button').onclick=()=>panel.close()
  const commands=[
    ['Play','K','Play or pause'],['WideView','F','Expand or restore map'],
    ['Prev','←','Previous event'],['Next','→','Next event'],
    ['Sun','L','Change sunlight'],['Illustrations','I','Toggle illustrations'],
    ['Voice','V','Toggle narration'],['CC','C','Toggle captions'],
    ['Gallery','G','City scenes'],['Coins','M','Coins & medals'],
    ['ZoomIn','+','Zoom in'],['ZoomOut','−','Zoom out'],
    ['Reset','0','Reset view'],['Footnotes','S','Read sources']
  ]
  function invoke(id){
    if(id==='Footnotes')expand(false)
    $(id).click()
  }
  for(const [id,key,label] of commands){
    const item=document.createElement('button')
    const cap=document.createElement('kbd');cap.textContent=key
    item.append(cap,label)
    item.onclick=()=>{panel.close();invoke(id)}
    panel.querySelector('div').appendChild(item)
  }
  $('Keys').onclick=()=>{
    for(const [i,[id]] of commands.entries())panel.querySelector('div').children[i].disabled=$(id).disabled
    pause()
    panel.showModal()
  }
  panel.onkeydown=e=>{
    e.stopPropagation()
    if(e.key==='?'||e.key==='/'){e.preventDefault();panel.close();return}
    if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return
    const command=commands.find(([,key])=>key===({'ArrowLeft':'←','ArrowRight':'→','-':'−','=':'+'}[e.key]||e.key.toUpperCase()))
    if(command){e.preventDefault();panel.close();invoke(command[0])}
  }
  const ended=()=>index===last&&elapsed>=voice.duration(index)-.001
  function comparisonAvailable(){
    compare.hidden=!index||!scene?.compare
    if(!compare.hidden)compare.setAttribute('aria-label','Hold to compare with '+cityEvents[index-1].date)
  }
  function before(){
    if(compare.hidden||comparing)return
    resumeAfterCompare=playing
    pause()
    comparing=true;view()
    scene.pause(true)
    scene.compare(cityEvents[index-1])
    compare.setAttribute('aria-pressed','true')
    $('Hint').hidden=true
    caption.hidden=false
    caption.textContent='Before · '+cityEvents[index-1].date
  }
  function after(resume=true){
    if(!comparing)return
    comparing=false
    scene.compare(null)
    compare.setAttribute('aria-pressed','false')
    if(resume&&resumeAfterCompare)play()
    else{
      scene.pause(elapsed>0)
      status()
    }
    resumeAfterCompare=false
  }
  function align(container,b,vertical=false){
    const amount=vertical?b.offsetTop+(b.offsetHeight-container.clientHeight)/2:
                           b.offsetLeft+(b.offsetWidth-container.clientWidth)/2
    container.scrollTo({[vertical?'top':'left']:amount,behavior:motion&&!vertical?'smooth':'instant'})
  }
  function updatePage(){
    const item=current()
    collectionLinks(item.year)
    $('Number').textContent='Event '+count(index+1)+' / '+cityEvents.length
    $('Date').textContent=item.date
    $('SceneName').textContent=item.date+'  ·  '+item.title
    $('Title').textContent=item.title
    $('Text').textContent=item.caption
    $('Note').textContent=item.note
    $('Sources').open=false
    $('References').replaceChildren(...item.sources.map(({title,url})=>{
      const a=document.createElement('a')
      a.textContent=title;a.href=url;a.target='_blank';a.rel='noopener noreferrer'
      return a
    }))
    $('Building').innerHTML=(item.stage<0?'First churches':'<span class="cityWide">Hagia Sophia in detail</span><span class="cityShort">Building tour</span>')+forwardIcon
    // Offer only the three full-size reconstructions. Name the destination
    // year explicitly so it cannot be confused with the selected event.
    const era=item.year<=562?537:item.year<=1453?1453:2026
    const [stop,where]=({arena:[6,'the Hippodrome'],constantine:[7,'the Forum'],valens:[11,'the aqueduct'],theodosius:[8,'the harbour'],'land-walls':[10,'the walls'],nika:[6,'the Hippodrome'],'fourth-crusade':[9,'the Golden Horn'],conquest:[10,'the walls'],recovery:[10,'the walls'],fossati:[9,'the Golden Horn'],sultanahmet:[6,'the square']})[item.id]||[0,'the city']
    const destination=era===1453?where:'inside Hagia Sophia'
    $('Walk').innerHTML='<span>Walk<span class="cityWide"> '+destination+'</span> · '+(era===2026?'Today':era)+'</span>'+forwardIcon
    $('Walk').onclick=()=>walk(era,stop)
    entry.scrollTop=0
    if(motion)entry.animate([{opacity:.2,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:300,easing:'ease-out'})
    for(const container of [rail,list]){
      container.querySelector('[aria-current]')?.removeAttribute('aria-current')
      container.children[index].setAttribute('aria-current','step')
    }
    align(rail,rail.children[index])
    $('Prev').disabled=index===0
    $('Next').disabled=index===last
    comparisonAvailable()
  }
  function transport(){
    $('Play').setAttribute('aria-busy',String(buffering))
    $('Play').innerHTML=playing?pauseIcon+'Pause':ended()?replayIcon+'Replay':playIcon+'Play'
    $('Play').title=(playing?'Pause':ended()?'Replay':'Play')+' city tour'
    $('Voice').innerHTML=narrated?audioIcon+'<span>Voice on</span>':muteIcon+'<span>Voice off</span>'
    $('Voice').setAttribute('aria-pressed',narrated)
    $('CC').setAttribute('aria-pressed',cc)
    status()
  }
  function status(){
    view()
    const position=starts[index]+elapsed,label=clock(position)+' / '+clock(total)
    if(lastClock!==label){
      lastClock=label
      $('Clock').textContent=label
      seek.setAttribute('aria-valuetext',current().date+' · '+label)
    }
    if(!resumeAfterSeek)seek.value=position
    seek.style.setProperty('--progress',(position/total*100).toFixed(2)+'%')
    const visible=cc&&(playing||elapsed>0&&!ended())
    caption.hidden=!visible
    $('Hint').hidden=visible||playing||!scene
    if(visible){
      const line=captions[index].findLast(c=>c.start<=elapsed/voice.duration(index))
      if(caption.textContent!==line?.text)caption.textContent=line?.text||''
    }
  }
  function browse(show){
    if(show)pause()
    entry.hidden=show
    list.hidden=!show
    $('Browse').setAttribute('aria-expanded',show)
    $('Browse').innerHTML=show?'Back to event':listIcon+' All events'
    if(show)align(list,list.children[index],true)
  }
  function pause(){
    after(false)
    request++;voice.pause()
    if(playing)scene?.pause(true)
    playing=buffering=resumeAfterSeek=false
    transport()
  }
  async function play(){
    after(false)
    if(ended())return select(0,true)
    if(!list.hidden)browse(false)
    const token=++request
    playing=true;buffering=narrated
    transport()
    scene?.seek(elapsed)
    scene?.pause(buffering)
    stamp=performance.now()
    if(!narrated)return
    const started=await voice.play(index,elapsed)
    if(token!==request)return
    buffering=false;stamp=performance.now();scene?.pause(false);transport()
    if(!started){
      narrated=false;cc=true;transport()
      $('Voice').title='Audio unavailable · Try again'
    }
  }
  function toggle(){if(playing)pause();else play()}
  function select(i,run=playing,offset=0,scrubbing=false){
    if(i<0||i>last||section.hidden)return
    after(false)
    const previous=selected?current():null,changed=!selected||i!==index
    ++request;voice.pause()
    playing=buffering=false
    if(!list.hidden)browse(false)
    index=i;elapsed=offset
    if(changed)updatePage()
    else if(!scrubbing)clearView=false
    if(changed||!scrubbing)scene?.show(current(),changed?previous:null)
    selected=true
    if(scrubbing||offset)scene?.seek(offset)
    scene?.pause(scrubbing)
    if(run)play()
    else transport()
  }
  function frame(now){
    if(section.hidden)return
    if(playing&&!buffering){
      // Let the single voice run forward. A slow frame can cross any
      // number of chapters without replaying or truncating a sentence.
      const absolute=narrated?voice.position():starts[index]+elapsed+Math.max(0,now-stamp)/1000
      const next=Math.min(last,starts.findLastIndex(t=>t<=absolute))
      if(next!==index){
        const prior=current()
        index=next
        updatePage()
        scene?.show(current(),prior)
      }
      elapsed=Math.min(voice.duration(index),Math.max(0,absolute-starts[index]))
      if(ended())pause()
      else status()
    }
    if(playing)scene?.seek(elapsed)
    stamp=now
    scene?.render(now)
    frameId=requestAnimationFrame(frame)
  }
  for(const [i,event] of cityEvents.entries()){
    const node=document.createElement('button'),row=document.createElement('button')
    // The internal year is an ordering key. Do not turn a period into
    // a falsely precise date on the ruler.
    node.textContent=event.date.replace('century','c.').replace(/^(?:\d+ )?(?:January|April|May|December) /,'')
    node.title=event.date+' · '+event.title
    node.setAttribute('aria-label',node.title)
    row.append(document.createElement('span'),document.createElement('span'))
    row.firstChild.textContent=event.date;row.lastChild.textContent=event.title
    row.onclick=()=>{select(i);$('Browse').focus({preventScroll:true})}
    node.onclick=()=>select(i)
    rail.append(node);list.append(row)
  }
  $('Browse').onclick=()=>browse(list.hidden)
  $('Building').onclick=()=>showBuilding(current())
  $('Footnotes').onclick=()=>{
    if(!list.hidden)browse(false)
    pause()
    const details=$('Sources')
    details.open=true
    entry.scrollTop=details.offsetTop
    details.querySelector('summary').focus({preventScroll:true})
  }
  $('Sources').ontoggle=()=>{
    if($('Sources').open&&!section.hidden){
      pause()
      entry.scrollTo({top:$('Sources').offsetTop-8,behavior:motion?'smooth':'instant'})
    }
  }
  $('Play').onclick=toggle
  $('Prev').onclick=()=>select(index-1)
  $('Next').onclick=()=>select(index+1)
  $('Replay').onclick=()=>select(0,true)
  $('Voice').onclick=()=>{
    narrated=!narrated
    $('Voice').title='Narration (V)'
    if(playing){voice.pause();play()}
    else transport()
  }
  $('CC').onclick=()=>{cc=!cc;transport()}
  const wide=$('WideView')
  function expand(value){
    if(!list.hidden)browse(false)
    section.classList.toggle('wideMap',value)
    $('SceneName').hidden=!value
    $('Story').hidden=value
    wide.setAttribute('aria-pressed',value)
    const label=value?'Show event details':'Expand the map'
    wide.setAttribute('aria-label',label)
    wide.title=label+' (F)'
    wide.innerHTML=icon(value?'<path d="M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5"/>':'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>')
    scene?.resize()
    align(rail,rail.children[index])
  }
  wide.onclick=()=>expand(!section.classList.contains('wideMap'))
  $('Sun').onclick=()=>{
    focusMap()
    light=(light+1)%skies.length
    scene?.sky(light)
    $('Sun').querySelector('span').textContent=skies[light][0]
    $('Sun').title=skies[light][0]+' · Change sunlight (L)'
  }
  $('Illustrations').onclick=()=>{
    illustrations=!illustrations;clearView=false
    $('Illustrations').setAttribute('aria-pressed',illustrations)
    view()
  }
  for(const control of ['ZoomIn','ZoomOut','Reset'])$(control).addEventListener('click',focusMap)
  for(const event of ['wheel','pointerdown'])$('Model').addEventListener(event,focusMap,{passive:true})
  $('ZoomIn').onclick=()=>scene?.zoom(1.2)
  $('ZoomOut').onclick=()=>scene?.zoom(1/1.2)
  $('Reset').onclick=()=>scene?.reset()
  compare.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary)return
    compare.setPointerCapture(e.pointerId)
    before()
  }
  compare.onpointerup=()=>after()
  compare.onpointercancel=compare.onlostpointercapture=()=>after(false)
  compare.oncontextmenu=e=>e.preventDefault()
  compare.onblur=()=>after(false)
  const compareKey=e=>e.code==='KeyB'||e.target===compare&&(e.code==='Space'||e.code==='Enter')
  dialog.addEventListener('keyup',e=>{if(compareKey(e))after()})
  window.addEventListener('blur',()=>after(false))
  rail.addEventListener('wheel',e=>{
    if(e.ctrlKey||Math.abs(e.deltaY)<=Math.abs(e.deltaX))return
    e.preventDefault()
    rail.scrollLeft+=e.deltaY*(e.deltaMode===1?22:1)
  },{passive:false})
  seek.oninput=()=>{
    resumeAfterSeek||=playing
    const t=Number(seek.value)
    const i=Math.min(last,starts.findLastIndex(s=>s<=t))
    select(i,false,t-starts[i],true)
  }
  seek.onchange=seek.onpointercancel=()=>{
    if(resumeAfterSeek&&!ended())play()
    resumeAfterSeek=false
  }
  function key(e){
    if(e.altKey||e.metaKey||e.ctrlKey)return
    if(e.target===seek&&['ArrowLeft','ArrowRight','Home','End','Space'].includes(e.code))return
    if(compareKey(e))before()
    else if(e.key==='ArrowLeft'||e.key==='ArrowRight')select(index+(e.key==='ArrowLeft'?-1:1))
    else if(e.code==='Space'&&(!e.target.closest('button,summary,a')||e.target.closest('#museumNav [aria-pressed=true]')))toggle()
    else if(e.key==='?'||e.key==='/')$('Keys').click()
    else if(e.code==='KeyK'&&!e.repeat)toggle()
    else if(e.code==='KeyS'&&!e.repeat)invoke('Footnotes')
    else if(e.key==='='||e.key==='+')$('ZoomIn').click()
    else if(e.key==='-')$('ZoomOut').click()
    else if(e.key==='0')$('Reset').click()
    else if(e.code==='KeyF'&&!e.repeat)wide.click()
    else if(e.code==='KeyL'&&!e.repeat)$('Sun').click()
    else if(e.code==='KeyI'&&!e.repeat)$('Illustrations').click()
    else if(e.code==='KeyG'&&!e.repeat)$('Gallery').click()
    else if(e.code==='KeyM'&&!e.repeat)$('Coins').click()
    else if(e.code==='KeyV')$('Voice').click()
    else if(e.code==='KeyC')$('CC').click()
    else if(e.key==='Home'&&list.hidden)select(0)
    else if(e.key==='End'&&list.hidden)select(last)
    else return
    e.preventDefault()
  }
  const resize=new ResizeObserver(()=>{
    if(section.hidden)return
    scene?.resize()
    if(selected)align(rail,rail.children[index])
  })
  resize.observe($('Scene'))
  async function open(id){
    section.hidden=false
    const requested=cityEvents.findIndex(event=>event.id===id)
    if(requested>=0)select(requested,false)
    else if(!selected)select(0,false)
    else align(rail,rail.children[index])
    cancelAnimationFrame(frameId)
    frameId=requestAnimationFrame(frame)
    if(scene){scene.resize();return}
    try{
      creating??=createCityAnimation($('Model'),id=>select(cityEvents.findIndex(e=>e.id===id)))
      const model=await creating
      if(section.hidden||scene)return
      scene=model
      scene.sky(light)
      comparisonAvailable()
      scene.resize()
      scene.show(current())
      if(elapsed)scene.seek(elapsed)
      scene.pause(buffering||(!playing&&elapsed>0))
      $('Status').hidden=true
    }catch(err){
      console.error(err)
      creating=null
      $('Status').textContent='The city model could not load. You can still play the tour and explore its sources.'
    }
    status()
  }
  function escape(){
    if(section.classList.contains('wideMap')){expand(false);return true}
    if(list.hidden)return false
    browse(false);$('Browse').focus()
    return true
  }
  function exit(){
    if(section.hidden)return
    if(panel.open)panel.close()
    pause();browse(false)
    if(section.classList.contains('wideMap'))expand(false)
    section.hidden=true
    cancelAnimationFrame(frameId)
  }
  return {open,exit,key,pause,escape}
}
