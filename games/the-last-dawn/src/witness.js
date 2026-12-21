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
 function intro(){
   startedAt=impactAt=null;opening=newIntro=false
   if(!book.started)book.select(0)
   show('prologue')
   left.append(label('Constantinople · 29 May 1453'),title('The Last Witness'),
     story('A voice at the door. “The Ottomans are inside the walls.” The singing stops. I can hear a child counting the lamps.'),
     para('I have copied other men’s words all my life. This morning I must find my own. If the church falls silent, who will remember how it sounded?'),
     make('hr'),note('An imagined witness. The visit begins in Hagia Sophia and continues through memories of the city.'))
   left.insertAdjacentHTML('beforeend',witnessMark)
   right.append(label('My book of Hagia Sophia'),title('What I can keep'),
     para('I have a few leaves of paper and a little ink. I shall draw the church, then the streets I know by heart.'),
     sub('Your first page'),para('Sketch the icon before you. Then look around for a red seal. Each seal adds a document and opens part of the illustrated history.'),
     actions(button('Take up the pen',()=>{if(here(0))draw(0);else travel(0)},true),button('Explore first',resume)),
     note('Open your diary with Tab or the Diary button. The archive is a modern guide to the evidence.'))
   sound('page')
 }
 function index(){
   show('index')
   for(const [part,panel] of [left,right].entries()){
     panel.append(label(part?'Memories of the city':'The morning of the siege'),title(part?'Constantinople':'Hagia Sophia'))
     const list=make('ol',null,'ws-list')
     chapters.forEach((c,i)=>{
       if(c.stop.city!==!!part)return
       const p=book.pages[i],li=make('li'),b=button('',()=>leaf(i))
       b.className='ws-item';b.dataset.status=p.filed?'filed':p.ink?'drawn':'blank'
       b.dataset.leaf=c.id
       b.setAttribute('aria-current',String(i===book.current))
       b.append(make('span',c.title),make('small',p.filed?'Collected':p.ink?'Find seal':'Sketch'))
       li.append(b);list.append(li)
     })
     panel.append(list)
   }
   left.append(actions(button('Replay opening',()=>start(true))))
   right.append(actions(book.count===size?button(book.bound?'Read ending':'Bind my book',ending,true):
     button('Continue diary',()=>leaf(book.pages[book.current].filed?book.next():book.current),true)))
 }
 function draw(i){
   if(!here(i)){travel(i);return}
   const {p}=api.pose()
   if(nearStop(1453,p,true,true)!==locations[i]){travel(i);return}
   book.select(i)
   const c=chapters[i],source=api.capture()
   show('draw')
   const canvas=make('canvas'),figure=make('figure'),meter=make('progress')
   meter.value=0;meter.max=1;meter.setAttribute('aria-label','Sketch progress')
   canvas.setAttribute('aria-label','Draw '+c.title+' by moving your finger or pen over the sheet')
   figure.append(canvas,make('figcaption','Sweep your finger or mouse over the drawing.'))
   const auto=button('Draw automatically',()=>{
     auto.disabled=true;ink.auto()
   },true)
   left.append(label(c.stop.city?'City remembered':'From life · Hagia Sophia'),title(c.title),
     figure,meter,actions(auto,button('Finish sketch',()=>ink.finish())))
   right.append(label('At the writing desk'),title('Before the ink dries'),story(c.clue),
     para('Work over the faint lines to bring out the shadows. Each drawing keeps the view you chose.'),
     note('Walk back into the scene to change the angle. A finished sketch is kept automatically.'),
     actions(button('Reframe view',resume)))
   ink=createInk(source,canvas,{
      reduced:reduce(),
      onProgress:v=>{meter.value=v;sound('scratch')},
      onDone:data=>{
        if(!book.sketch(i,data))return
        leaf(i,true);sound('page')
      }
   })
 }
 function leaf(i,fresh=false){
   const c=chapters[i],p=book.pages[i],city=c.stop.city
   show('leaf')
   left.append(label((city?'City remembered':'Hagia Sophia')+' · '+(i+1)+' / '+size),title(c.title))
   if(p.ink){
     const extra=make('textarea')
     extra.rows=2;extra.maxLength=180;extra.placeholder='Add your own memory…'
     extra.setAttribute('aria-label','My note on '+c.title)
     extra.value=p.note
     extra.oninput=()=>{book.annotate(i,extra.value);status()}
     left.append(figure(p.ink,'My sketch · '+c.stop.place[0]),story(c.entry),extra)
   }else{
     left.append(story(c.clue),make('hr'),sub('Where to look'),para(c.stop.place[0]+' · '+(city?'Constantinople':c.stop.place[2]?'Upper gallery':'Ground floor')),
       actions(button('Travel to viewpoint',()=>travel(i),true),button('Find on foot',()=>travel(i,false))))
   }
   if(!p.filed){
     right.append(label(p.ink?'Ink on paper':'A blank leaf'),title(p.ink?'Find the seal':'A view to preserve'))
     if(!p.ink){
       right.append(para(city?'Walk through the city as the scribe remembers it, before the assault.':'Stand where the scribe stood and frame the view in front of you.'),
         para('At the viewpoint, choose Sketch. Once the ink is dry, look for a folded document marked with a wax seal.'),
         note('You can work in any order. Travel brings you to the scene. Sketching and collecting take place there.'))
       if(here(i))right.append(actions(button('Sketch this view',()=>draw(i),true)))
     }else{
       right.append(para('Return to this spot and turn '+(sealAngles[i]>0?'left':'right')+'. Centre the red seal to open the document and discover the story behind your drawing.'),
         actions(button('Find document',()=>goNearby(i),true),button('Redraw',()=>draw(i))),
         note('The seals mark historical evidence gathered for this edition. They are clues in the reconstruction.'))
       if(fresh)right.append(note('Sketch saved. You may add a personal note beside it.'))
     }
     return
   }
   right.append(label('Collected document · Modern archive'),title(c.document))
   const artID=platesByStop[i]
   const plate=plates.find(p=>p.id===artID)
   const painted={portable:'Painted icon',inlay:'Stone roundel',icons:'Virgin and Child in the apse'}
   const ref=plate?art(artID):figure(photo('art/'+artID+'.jpg'),
     artID.startsWith('surviving')?'Surviving mosaic · Myrabella, CC0':artID==='detail-arrival'?'Reconstruction · Western doors':'Reconstruction · '+(painted[artID]??c.stop.place[0]))
   ref.dataset.plate=artID
   const zoom=button('',()=>zoom.setAttribute('aria-expanded',String(ref.classList.toggle('ws-full'))))
   zoom.setAttribute('aria-expanded','false')
   zoom.setAttribute('aria-label','Inspect illustration')
   if(['portable','icons','inlay'].includes(artID)){
     const detail=make('span',null,'ws-detail')
     detail.append(ref.firstElementChild);zoom.append(detail)
   }else zoom.append(ref.firstElementChild)
   ref.prepend(zoom);right.append(ref)
   right.append(para(c.extract))
   const link=make('a',c.source)
   link.href=c.url;link.rel='noopener noreferrer';link.target='_blank'
   const source=note('');source.append(link);right.append(source)
   const links=[]
   if(c.stage!=null)links.push(button('Construction · '+stageName(c.stage),()=>tour(i,'building',c.stage)))
   if(c.event)links.push(button('City history',()=>tour(i,'city',c.event)))
   const next=book.next(i)
   const advance=next>=0?button('Next place',()=>leaf(next),true):
     !book.bound?button('Bind my book',ending,true):
     i<size-1?button('Next page',()=>leaf(i+1),true):button('Read ending',ending,true)
   const nav=[advance,button('Revisit',()=>travel(i))]
   if(book.bound&&i>0)nav.push(button('Previous page',()=>leaf(i-1)))
   right.append(actions(...links),actions(...nav))
 }
 function ending(){
   if(!book.bind())return
   show('ending');sound('seal')
   left.append(label('Constantinople · 1453'),title('For the next reader'),
     story('The child has fallen asleep. I have put the last stitch through the fold. The city is too large for these pages. I leave you the glint of one lamp, a jar in a woman’s hands, and the way home.'),
     make('hr'),para('Whoever opens this book, remember the people who stood here with me.'))
   left.insertAdjacentHTML('beforeend',witnessMark)
   right.append(label('The Last Witness'),title('Your book is bound'),
     figure(book.pages[0].ink,'The first leaf · '+chapters[0].title),
     para('All sixteen drawings, your notes and the archive are gathered here. Keep a copy to read or print outside the game.'),
     actions(button('Download book',()=>download(book),true),button('Read again',()=>leaf(0))))
 }
 function start(replay=false){
   if(active&&!replay){menu();return}
   if(dialog.open)close()
   active=true;opening=replay||!book.started;newIntro=opening
   startedAt=impactAt=null;setLabel()
   if(opening)api.go(locations[0].place,true)
   else{
     const next=book.next()
     if(next===-1){if(book.bound)ending();else index()}
     else leaf(book.pages[book.current].filed?next:book.current)
   }
 }
 function launch(t){
   if(!active)return
   hud.hidden=false;document.body.classList.add('witness-walk')
   if(opening&&newIntro){
     startedAt=t;newIntro=false;api.pray()
   }
 }
 function afterPause(){
   hide()
   if(opening&&impactAt===null)newIntro=true
 }
 function attack(t){
   if(impactAt!==null)return
   api.impact()
   impactAt=t
   if(!reduce())hud.animate([{background:'#ffa14925'},{background:'transparent'}],{duration:510})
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
 function frame(t,player,year,style,camera){
   if(!active)return
   const p=player.p
   if(opening){
     if(year!==1453||!style){active=opening=false;setLabel();hide();return}
     badge.hidden=true
     if(impactAt===null){
        if(t-startedAt>=7.7||!api.praying())attack(t)
        else{prompt('Skip prayer','skip');return}
     }
     if(t-impactAt<3.3){prompt('“The Ottomans are inside the walls!”','open');return}
     intro();return
   }
   badge.hidden=false
   const spot=nearStop(year,p,false,style)
   nearby=locations.indexOf(spot)
   marker=false;seal.hidden=true
   if(year!==1453||!style){prompt('Return to the 1453 story','return');return}
   if(api.praying()){prompt('','');return}
   if(nearby>=0&&!book.pages[nearby].filed){
      const c=chapters[nearby],s=book.pages[nearby]
      const [,,,,tilt,yaw]=spot.place
      bearing=yaw;elevation=tilt
      if(s.ink){
        // The seal is an editorial location marker. Its bearing belongs to
        // this viewpoint, independent of screen size and the visitor's gaze.
        bearing+=sealAngles[nearby];elevation=tilt*.44-.053
        const dx=turn(bearing-p.yaw),dy=elevation-p.pitch
        camera.updateMatrixWorld()
        const depth=6,span=depth*Math.cos(elevation)
        point.set(-Math.sin(bearing)*span,depth*Math.sin(elevation),-Math.cos(bearing)*span)
          .add(camera.position).project(camera)
        const visible=point.z<1&&point.z>0&&Math.abs(point.x)<.89&&Math.abs(point.y)<.82
        seal.hidden=!visible
        if(visible){
           seal.style.left=(50+50*point.x)+'%'
           seal.style.top=(50-50*point.y)+'%'
        }
        const inFront=point.z>0&&point.z<1
        marker=visible&&Math.abs(dx)<.20&&Math.abs(dy)<.21&&Math.abs(point.x)<.31&&Math.abs(point.y)<.34
        const horizontal=!inFront||Math.abs(point.x)>=.31||Math.abs(dx)>=.20
        const direction=horizontal?(dx>0?'left':'right'):(point.y>0?'up':'down')
        prompt(marker?'Collect document':('Look '+direction+' · Centre seal'),marker?'collect':'align')
      }else if(nearStop(year,p,true,style)===spot){
        prompt('Sketch · '+c.title,'draw')
      }else prompt('Face '+spot.place[0],'align')
      return
   }
   const i=book.pages[book.current].filed?book.next():book.current
   if(i===-1){prompt(book.bound?'Read the finished book':'Bind my book','end');return}
   const c=chapters[i],[,x,y,z]=c.stop.place
   const d=Math.round(Math.hypot(x-p.x,z-p.z))
   const angle=turn(Math.atan2(p.x-x,p.z-z)-p.yaw)
   const dir=Math.abs(angle)>2.46?'behind':angle>.53?'left':angle<-.53?'right':'ahead'
   const level=p.y!==y?(y===12?' · upstairs':' · downstairs'):''
   prompt(c.stop.place[0]+' · '+d+' m '+dir+level,'clue')
 }
 function interact(t){
   if(!active||!action)return false
   if(action==='skip'){attack(t);prompt('“The Ottomans are inside the walls!”','open')}
   else if(action==='open')intro()
   else if(action==='return')travel(book.current)
   else if(action==='end')ending()
   else if(action==='align')api.turn(bearing,elevation)
   else if(action==='draw')draw(nearby)
   else if(action==='collect')collect(nearby)
   else if(action==='clue')leaf(book.pages[book.current].filed?book.next():book.current)
   return true
 }
 function menu(){
   if(!opening){index();return}
   if(impactAt!==null){intro();return}
   api.resume()
   attack(api.time())
   prompt('“The Ottomans are inside the walls!”','open')
 }
 function key(e,t){
   if(!active||e.altKey||e.ctrlKey||e.metaKey)return false
   if(e.code!=='Tab'&&e.code!=='Enter')return false
   e.preventDefault();if(!e.repeat){if(e.code==='Tab')menu();else interact(t)}return true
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
