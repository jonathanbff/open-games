import './witness.css'
import {witnessMark} from './witnessMark.js'
import './witnessWalk.css'
import {chapters,manuscript,readingCopy,stageName} from './witnessRecord.js'
import {createInk} from './witnessInk.js'
import {nearStop} from './journalData.js'
import {plates,photo} from './exhibits.js'
import {Vector3} from 'three'

const $=id=>document.getElementById(id)
const make=(tag,text,cls)=>{
  const el=document.createElement(tag)
  if(text)el.textContent=text
  if(cls)el.className=cls
  return el
}
function button(text,action,primary=false){
  const el=make('button',text,primary?'ws-primary':'')
  el.onclick=action
  return el
}
function actions(...items){
  const row=make('div',null,'ws-actions')
  row.append(...items)
  return row
}
const label=s=>make('small',s,'ws-label'),title=s=>make('h2',s),sub=s=>make('h3',s)
const note=s=>make('p',s,'ws-note'),story=s=>make('p',s,'ws-story'),para=s=>make('p',s)
function figure(url,caption){
  const el=make('figure'),img=new Image()
  img.alt=caption;img.src=url
  el.append(img,make('figcaption',caption))
  return el
}
function art(id){
  const item=plates.find(p=>p.id===id)
  return figure(photo(item.image),'AI illustration · '+item.title)
}
function download(book){
  const url=URL.createObjectURL(new Blob([readingCopy(book)],{type:'text/html;charset=UTF-8'}))
  const a=make('a')
  a.href=url;a.download='The Last Witness — '+book.drawn+(book.drawn===1?' sketch.html':' sketches.html')
  document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),45000)
}
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const turn=a=>Math.atan2(Math.sin(a),Math.cos(a))
const size=chapters.length
const locations=chapters.map(c=>c.stop)
const platesByStop=['portable','detail-arrival','inlay','icons','works','surviving-deesis','surviving-zoe','surviving-portal',
 'detail-rider','detail-stalls','races','capital','harbour','queen','aqueduct','walls']
const sealAngles=[-.46,.54,-.51,.57,-.38,.44,-.53,.41,-.57,.47,-.36,.51,-.58,.36,-.44,.56]
export function witness(api){
 const book=manuscript(),dialog=$('witness'),hud=$('witnessWalk'),cue=$('wsCue')
 const badge=$('wsBadge'),seal=$('wsSeal'),instruction=$('wsInstruction')
 const spread=dialog.querySelector('.ws-spread'),[left,right]=spread.children
 const point=new Vector3()
 let active=false,opening=false,startedAt=null,impactAt=null,ink=null,historyPage=null
 let nearby=-1,action='',marker=false,lastCue='',newIntro=false,bearing=0,elevation=0
 
 const setLabel=()=>{
   $('witnessTitle').textContent=active?'Open diary':book.started?(book.bound?'Read diary':'Continue story'):'Story mode'
   $('witnessSubtitle').textContent=book.started?book.count+' of '+size+' documents':'The Last Witness'
   $('menuWitness').firstChild.textContent=active?'My diary ':book.started?'Continue story ':'Story mode '
   $('menuWitness').querySelector('kbd').hidden=!active
   badge.textContent='Diary · '+book.count+'/'+size
 }
 function status(){
   $('wsCount').textContent=book.saved?book.drawn+(book.drawn===1?' sketch · ':' sketches · ')+book.count+(book.count===1?' document':' documents'):'Session only · Save a copy'
   $('wsDownload').disabled=!book.drawn
   setLabel()
 }
 function sound(effect){api.sound(effect)}
 function close(){
   ink?.destroy();ink=null
   if(dialog.open)dialog.close()
   document.body.classList.remove('reading')
 }
 function hide(){
   hud.hidden=true
   document.body.classList.remove('witness-walk')
   seal.hidden=true;marker=false;action=''
 }
 function free(){
   hide();active=opening=false;newIntro=false
   close();setLabel();api.resume()
 }
 function show(page){
   ink?.destroy();ink=null
   if(!dialog.open){
     api.hold()
     document.body.classList.add('reading')
   }
   hide()
   left.replaceChildren();right.replaceChildren()
   dialog.dataset.page=page
   $('wsContents').disabled=page==='index'
   $('wsContents').textContent=page==='index'?'My diary':'Contents'
   status()
   if(!dialog.open)dialog.showModal()
   spread.scrollTop=0
   spread.focus({preventScroll:true})
 }
 function resume(){
   close();api.resume()
 }
 const here=i=>{
   const {p,year,style}=api.pose()
   return !!p&&year===1453&&style&&nearStop(year,p,false,true)===locations[i]
 }
 function travel(i,move=true){
   book.select(i);status()
   close()
   if(move)api.go(locations[i].place)
   else api.resume()
 }
 const goNearby=i=>travel(i,!here(i))
 function tour(i,kind,value){
   historyPage=i
   close()
   api.history(kind,value)
 }
 function afterPause(){
   hide()
   if(opening&&impactAt===null)newIntro=true
 }
 function prompt(text,verb){
    action=verb;cue.dataset.action=verb
    if(lastCue===text)return
    lastCue=text;instruction.textContent=text;cue.hidden=!text
 }
 function collect(i){
   if(!here(i)||!book.collect(i))return
   sound('seal');leaf(i)
 }
 badge.onclick=menu
 seal.onclick=()=>{if(nearby>=0&&!seal.hidden)collect(nearby)}
 cue.onclick=()=>interact(api.time())
 $('wsContents').onclick=index;$('wsClose').onclick=resume
 $('wsFree').onclick=free;$('wsDownload').onclick=()=>download(book)
 dialog.addEventListener('cancel',e=>{e.preventDefault();resume()})
 dialog.addEventListener('keydown',e=>e.stopPropagation())
 setLabel()
 return {start,frame,launch,afterPause,key,interact,
   get active(){return active},get opening(){return opening},
   get clickable(){return active&&['skip','open','draw','align','collect','end'].includes(action)},
   returnFromHistory(){if(historyPage===null)return false;const i=historyPage;historyPage=null;leaf(i);return true},
   leaveHistory(){historyPage=null}
 }
}
