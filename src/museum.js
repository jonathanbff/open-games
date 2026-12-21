import {tour,moments} from './tour.js'
import lettering from './art-credits.json'
import {evolution} from './evolution.js'
import {entries,eras,sources} from './history.js'
import {cityPlaces} from './district.js'
import {chronicle} from './chronicle.js'
const $=id=>document.getElementById(id)
const el=(tag,copy,cls)=>{
  const n=document.createElement(tag)
  if(copy)n.textContent=copy
  if(cls)n.className=cls
  return n
}
const button=(name,fn,cls)=>{
  const b=el('button',name,cls);b.onclick=fn;return b
}
const sourceList=(item,compact)=>{
  const box=el(compact?'details':'section',null,'references')
  box.append(el(compact?'summary':'h3','Sources · '+item.sources.length))
  for(const key of item.sources){
    const {title,url}=sources[key]
    const a=el('a',title);a.href=url;a.target='_blank';a.rel='noopener noreferrer'
    box.appendChild(a)
  }
  if(item.id==='roundels'){
    const details=el('details',null,'references')
    details.append(el('summary','Lettering · photographic references'))
    details.append(el('p','The gilt strokes are simplified vector studies with perspective correction. The photographs below guided their outlines.'))
    for(const {url,title,license} of lettering){
      const credit=el('a',title),rights=el('a','CC '+license.toUpperCase().replace('/',' '))
      credit.href=url;rights.href='https://creativecommons.org/licenses/'+license+'/'
      for(const link of [credit,rights]){
        link.target='_blank';link.rel='noopener noreferrer';details.append(link)
      }
    }
    const release=el('a','Vector studies · CC BY-SA 4.0')
    release.href='https://creativecommons.org/licenses/by-sa/4.0/'
    release.target='_blank';release.rel='noopener noreferrer';details.append(release)
    box.append(details)
  }
  return box
}
const stages=['Footprint','Piers','Vaults','537','562','1453','c. 1600','Today']
export function museum(onExit,onVisit){
  const dialog=$('museum'),canvas=$('exterior')
  let mode,index=0,chapter=0,model
  const guide=tour(renderStage,()=>model)
  const city=chronicle(dialog,{
    showBuilding:item=>show('building',item),
    walk:(year,stop=0)=>enter(year===1453?cityPlaces[stop]:1,true,'',year)
  })
  const nav=el('nav')
  nav.id='museumNav'
  nav.setAttribute('aria-label','History views')
  const tabs={
    city:button('City timeline',()=>show('city')),
    building:button('Hagia Sophia',()=>show('building')),
    notes:$('museumSwap')
  }
  tabs.notes.textContent='Historical notes'
  tabs.notes.onclick=()=>show('notes')
  $('museumSwap').before(nav)
  nav.append(...Object.values(tabs))
  function stop(){
    if(mode==='building')guide.exit()
    if(mode==='city')city.exit()
    mode=null
  }
  const stage=i=>guide.jump(i)
  function enter(place,service,id,year){
    stop();dialog.close();onVisit(place,service,id,year)
  }
  function renderStage(i){
    index=(i+eras.length)%eras.length
    const data=eras[index],panel=$('era')
    const nav=el('div',null,'paging')
    const prev=button('Prev',()=>stage(index-1)),next=button('Next',()=>stage(index+1))
    prev.ariaLabel='Previous stage';next.ariaLabel='Next stage'
    nav.append(prev,el('small','0'+(index+1)+'  /  08'),next)
    panel.replaceChildren(nav,el('h3',data.year+'   ·   Model study'),el('h2',data.title),el('p',data.body))
    const events=el('div');events.id='milestones'
    events.setAttribute('aria-label','Explore this chapter')
    for(const [time,name,desc,offset] of moments[index]){
      const b=button(name,()=>guide.locate(time,offset))
      b.title=desc;events.append(b)
    }
    panel.insertBefore(events,panel.querySelector('p'))
    const year=index<=3?537:index<=5?1453:2026
    panel.append(button('Walk inside · '+(year===2026?'Today':year),()=>enter(1,true,'',year),'visit'),sourceList(data,true))
    panel.scrollTop=0
    for(const [j,b] of [...$('stages').children].entries())b.setAttribute('aria-pressed',index===j)
    $('stages').children[index].scrollIntoView({block:'nearest',inline:'nearest'})
  }
  function note(i){
    chapter=(i+entries.length)%entries.length
    const data=entries[chapter],page=$('page')
    const n=el('div',null,'paging')
    const prev=button('Prev',()=>note(chapter-1)),next=button('Next',()=>note(chapter+1))
    prev.ariaLabel='Previous note';next.ariaLabel='Next note'
    n.append(prev,el('small',String(chapter+1).padStart(2,'0')+' / '+entries.length),next)
    page.replaceChildren(n,el('h3',data.year),el('h2',data.title))
    for(const p of data.body.split('\n\n'))page.appendChild(el('p',p))
    const scene=['service','chant','sanctuary','icons','ambo','clavijo'].includes(data.id)
    page.append(button('Visit '+(Array.isArray(data.place)?data.place[0]+' · '+(data.era===2026?'Today':data.era):data.era===2026?'today’s mosque':data.era+(scene?' · reconstruction':' · architectural study')),()=>enter(data.place,scene,data.id,data.era),'visit'),sourceList(data,false))
    page.scrollTop=0
    for(const [j,b] of [...$('library').children].entries())b.setAttribute('aria-pressed',chapter===j)
    $('library').children[chapter].scrollIntoView({block:'nearest',inline:'nearest'})
  }
  function show(view,item){
    if(view===mode)return
    stop()
    mode=view
    for(const [name,b] of Object.entries(tabs))b.setAttribute('aria-pressed',name===mode)
    $('museumTitle').textContent=mode==='notes'?'Historical notes':'Construction history'
    $('modelView').hidden=mode!=='building';$('notesView').hidden=mode!=='notes'
    if(!dialog.open)dialog.showModal()
    if(mode==='city')city.open(item)
    else if(mode==='building'){
      model??=evolution(canvas)
      model.resize()
      if(item?.cue!=null){
        model.reset()
        const cue=moments.flat().find(([t])=>t===item.cue)
        guide.locate(item.cue,cue?.[3])
      }else stage(item?Math.max(0,item.stage):index)
    }else{
      note(item?Math.max(0,entries.findIndex(x=>x.id===item)):chapter)
    }
    tabs[mode].focus({preventScroll:true})
  }
  const open=(construction,topic)=>show(construction==='building'?'building':construction?'city':'notes',topic)
  function close(){stop();dialog.close();onExit()}
  for(const [j,title] of stages.entries())$('stages').appendChild(button(title,()=>stage(j)))
  for(const [j,{title}] of entries.entries()){
    const b=button(title,()=>note(j))
    b.prepend(el('small',String(j+1).padStart(2,'0')))
    $('library').appendChild(b)
  }
  $('exitMuseum').onclick=close
  $('zoomIn').onclick=()=>model.zoom(1.22)
  $('zoomOut').onclick=()=>model.zoom(1/1.22)
  $('homeOrbit').onclick=()=>model.reset()
  dialog.addEventListener('cancel',e=>{
    e.preventDefault()
    if(mode!=='city'||!city.escape())close()
  })
  dialog.addEventListener('keydown',e=>{
    e.stopPropagation()
    if(e.metaKey||e.altKey||e.ctrlKey)return
    if(e.code==='KeyT'||e.code==='KeyN'){
      if(e.repeat)return
      const target=e.code==='KeyT'?'city':'notes'
      if(target===mode)close()
      else show(target)
      return
    }
    if(mode==='city'){city.key(e);return}
    if(e.target.tagName==='INPUT')return
    if(mode==='building'&&e.code==='Space'&&!e.target.closest('button,summary,a')){e.preventDefault();guide.play();return}
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      const d=e.key==='ArrowRight'?1:-1;e.preventDefault()
      if(mode==='building')stage(index+d)
      else note(chapter+d)
    }
    if(import.meta.env.DEV&&mode==='building'&&e.code==='KeyK'&&location.search.includes('survey')){
      model.capture(blob=>fetch('/__capture',{method:'POST',headers:{'X-View':'stage'+index},body:blob}))
    }
  })
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      if(mode==='city')city.pause()
      if(mode==='building')guide.pause()
    }
  })
  return open
}
