import {makeStage} from './stage.js'
import {Campaign,clamp,names,difficulties,endings,gifts,stories,validSave} from './simulation.js'
import {makePresentation} from './presentation.js'
import {Champion} from './champion.js'
import {KeepSound} from './sound.js'
import {controls} from './inputs.js'
import {makeHud,drawMap} from './hud.js'
import {makeDuelHud} from './duel-hud.js'

const $=id=>document.getElementById(id)
const canvas=$('game')
const audio=new KeepSound()
const store={
 get(k,d=null){try{return JSON.parse(localStorage.getItem('ashen-'+k))??d}catch{return d}},
 set(k,v){try{localStorage.setItem('ashen-'+k,JSON.stringify(v));return true}catch{return false}}
}
let session=store.get('journey')
if(!validSave(session))session=null
let win=store.get('victories',[]),best=store.get('wave',0)
let settings=store.get('settings',{graphics:0,audio:true})
audio.setMuted(!settings.audio)
let stage,game,poses,input,hud,duel,director,layer='load',page,oldLayer,hidden=false,record=false
let practiceRate=1,directed=false,hits=0
let accum=0,last=0,num=0,sample=0,slow=0,fast=0,scale=1,changed=0,ready=false
const coarse=matchMedia('(pointer:coarse)').matches
const show=(id,v)=>$(id).hidden=!v
const textTime=t=>Math.floor(t/60)+'m '+String(Math.floor(t%60)).padStart(2,'0')+'s'
const tag=(id,label,cl='')=>'<button class="'+cl+'" data-act="'+id+'">'+label+'</button>'
const option=(id,label,detail,disabled=false)=>'<button class="option" data-act="'+id+'" '+(disabled?'disabled':'')+'>'+label+'<span>'+detail+'</span></button>'
const stack=content=>'<div class="stack">'+content+'</div>'
const facts=items=>'<div class="facts">'+items.map(v=>'<span>'+v+'</span>').join('')+'</div>'
const wayback=tag('back','Return')
const clock=()=>{last=performance.now();accum=num=sample=0}
function resize(){
 const mode=settings.graphics,w=innerWidth,h=innerHeight
 const budget=[coarse?980000:1850000,3300000,740000][mode]||1600000
 const ratio=Math.min(devicePixelRatio||1,2,Math.sqrt(budget/(w*h)))*(mode===0?scale:1)
 stage.resize(Math.max(2,Math.round(w*ratio)),Math.max(2,Math.round(h*ratio)),mode!==2&&scale>.93)
 changed=2;slow=fast=0
}
function measure(delta){
 if((changed-=delta)>0)return
 num++;sample+=delta
 if(sample<1.02)return
 const fps=num/sample
 if(!$('perf').hidden){
  const r=stage.renderer.info.render
  $('perf').textContent=Math.round(fps)+' fps · '+canvas.width+' × '+canvas.height+' · '+r.calls+' draws · '+Math.round(r.triangles/1000)+'k tris'
 }
 if(settings.graphics===0&&layer==='play'){
  slow=fps<39?slow+1:0;fast=fps>56?fast+1:0
  if(slow>=2&&scale>.59){scale=Math.max(.59,scale-.12);resize()}
  else if(fast>=7&&scale<1){scale=Math.min(1,scale+.06);resize()}
 }
 num=sample=0
}
function sound(){
 $('audio').textContent=audio.muted?'Sound off':'Sound on'
 settings.audio=!audio.muted;store.set('settings',settings)
}
function toggle(){audio.setMuted(!audio.muted);sound()}
function dispatch(type,a,n){
 if(type==='save'){
  if(!director){
   session=structuredClone(a)
   if(!store.set('journey',session))$('status').textContent='Saving in memory'
  }
  return
 }
 if(game.practice&&type==='hit')hits++
 duel.event(type)
 stage.effect(type,a,n)
 audio.sound(type,a,game.p,n??a.id??0,stage.focus.yaw)
 hud.alert(type,a,n)
 if(type==='relic')hud.note(stories[a.id][0],'Keepsake found  ·  M to read')
 if(type==='ignite')hud.note('Fire rekindled','Health and radiance restored',1.83)
 if(type==='zone')hud.note(names[game.zone],'Chapter '+['I','II','III'][game.zone])
 if(type==='victory'&&!director){
  win=Array.from(new Set([...win,n]));store.set('victories',win)
 }
}
function layers(which){
 layer=which
 show('hud',which==='play'&&!hidden)
 show('home',which==='title')
 show('veil',which==='modal')
 if(which!=='play')$('red').style.opacity='0'
 input?.clear()
 $('game').style.cursor=which==='play'?'crosshair':'default'
 if(which!=='modal')document.activeElement?.blur()
 if(audio.ctx)audio.pause(which==='modal'&&page!=='won')
 clock()
}
function home(){
 director=null;hidden=false
 game.restore()
 stage.reset();audio.reset();duel.reset()
 $('continue').hidden=!session
 $('begin').classList.toggle('primary',!session)
 $('begin').textContent=session?'New journey':'Begin journey'
 $('status').textContent=win.length?win.length+' / 3 endings found':session?'Saved · '+names[session.zone]:''
 $('popups').replaceChildren()
 $('hud').classList.remove('preview','practice')
 show('drill',false)
 layers('title')
}
function label(id,caption){
 $(id).title=caption
 $(id).setAttribute('aria-label',caption)
}
function setStyle(on){
 directed=on
 input.weapon.setQuick(!directed)
 duel.reset()
 for(const id of ['quick','directed'])$(id).setAttribute('aria-pressed',String((id==='directed')===on))
 show('directionKeys',directed)
 $('attackWord').textContent=directed?'Draw & release':'Strike'
 $('styleHint').textContent=directed?'Quick':'Directional'
}
function changeStyle(on){
 if(on===directed||director)return
 input.clear()
 game.queued=0
 if(game.buffer){delete game.buffer.line;delete game.buffer.attack}
 if(game.p.action==='prepare')game.buffer={...game.buffer,block:true}
 setStyle(on)
 if(!game.practice&&layer==='play')hud.note(on?'Directional':'Quick',on?'Aim · Hold to draw · Release to strike':'Hold to chain strikes',1.35)
}
function speed(rate){
 practiceRate=rate
 label('slower',rate===1?'Half speed':'Full speed')
 $('slower').textContent=rate===1?'1×':'½×'
 $('slower').setAttribute('aria-pressed',String(rate!==1))
}
function setView(visor){
 const k=stage.focus
 k.visor=visor;k.yaw=game.p.yaw;k.aim=0;k.pitch=.15
 label('drillView',visor?'Side view (X)':'First person (X)')
 $('drillView').setAttribute('aria-pressed',String(visor))
 $('visorbtn').setAttribute('aria-pressed',String(visor))
}
function switchView(){
 if(layer!=='play'||director)return
 setView(!stage.focus.visor)
 if(!game.practice){
  settings.visor=stage.focus.visor
  store.set('settings',settings)
 }
}
function practice(solo=false,rate=1,visor=false){
 director=null;hidden=false
 hud.note('','',0);audio.reset();stage.reset()
 game.startPractice(solo)
 setStyle(directed);setView(visor)
 speed(rate)
 hits=0
 label('partner',solo?'Spar with partner':'Train solo')
 $('partner').setAttribute('aria-pressed',String(solo))
 $('hud').classList.remove('preview')
 $('hud').classList.add('practice')
 show('stop',false);show('drill',true)
 layers('play')
}
function start(kind,difficulty=1,cycle=0){
 hidden=false
 hud.note('','',0)
 audio.reset();stage.reset()
 director=kind==='demo'?new Champion():null
 setStyle(directed)
 if(kind==='siege')game.startSiege(difficulty)
 else if(kind==='continue')game.restore(session)
 else game.newGame(difficulty,cycle)
 setView(!director&&!!settings.visor)
 $('hud').classList.toggle('preview',!!director)
 show('stop',!!director)
 if(!game.siege)hud.note(names[game.zone],director?'Live gameplay · Knight':game.run.cycle?'Return '+game.run.cycle:'Chapter '+['I','II','III'][game.zone])
 $('popups').replaceChildren()
 layers('play')
}
function menu(id,sub,title,body){
 if(layer!=='modal')oldLayer=layer
 page=id
 $('sheet').innerHTML='<div class="label">'+sub+'</div><h2 id="heading">'+title+'</h2><div class="rule"></div>'+body
 layers('modal')
 $('veil').scrollTop=0
 $('sheet').querySelector('button:not([disabled])')?.focus({preventScroll:true})
}
function difficulty(siege=false){
 const story=siege?'Hold Ember Court for as many waves as you can. The king joins every fourth wave.':'The king melted the city bells into a crown to cheat death. Rekindle the braziers, break his guard, and reach the throne.'
 const explain=['Forgiving combat. Enemies deal less damage.','A measured duel. Time your guard to stagger a foe.','Stronger enemies. A missed parry can cost you dearly.']
 menu(siege?'siege':'new',siege?'Best wave · '+best:'A vow in ashes',siege?'Last stand':'Choose your oath',
  '<p>'+story+'</p>'+difficulties.map((d,i)=>option('level'+i,d,explain[i])).join('')+
  (session&&!siege?'<div class="facts">Starting a new journey replaces the saved checkpoint.</div>':'')+wayback)
}
function pause(){
 if(director||game.practice){home();return}
 if(game.mode!=='play'||game.p.hp<=0)return
 if(!game.siege)game.checkpoint()
 menu('pause',names[game.zone],'Paused',facts([difficulties[game.run.difficulty],textTime(game.run.time),game.run.kills.length+' defeated',game.run.parries+' parries'])+
  stack(tag('resume','Resume','primary')+tag('journal','Map &amp; journal')+tag('options','Controls &amp; settings')+
  tag('restart',game.siege?'Restart siege':'Return to checkpoint')+tag('title','Title screen')))
}
let previous='title',journalFrom='play'
function options(){
 const pairs=[['Walk','W A S D'],['Look freely','Drag / Arrows'],[directed?'Draw and release':'Strike · Hold to chain','J / Click'],['Guard · Time to parry','K / Right click'],['Toggle combat style','Z'],['Change view','X'],['Directional · Select line','1 2 3 4'],['Aim while locked','Mouse / Arrows'],['Draw · Feint','Hold J + aim'],['Quickstep','Space'],['Run forward','Shift + W'],['Lock target','Tab / L'],['Change target','R'],['Use','E'],['Flask','F'],['Radiance','Q'],['Map & journal','M'],['Hide interface','H'],['Save photo','C'],['Frame rate','P'],['Pause','Esc']]
 const binds='<div class="keys">'+pairs.map(([k,v])=>'<div>'+k+' <kbd>'+v+'</kbd></div>').join('')+'</div>'
 menu('settings','The Ashen Crown','Controls',binds+
 '<div class="settings">'+tag('quality','Graphics · '+['Auto','High','Performance'][settings.graphics])+tag('sound','Sound · '+(audio.muted?'Off':'On'))+'</div>'+
 '<div class="facts">Red is health. Green is stamina. A full gold bar powers Radiance.</div>'+tag('style','Combat · '+(directed?'Directional':'Quick'))+tag('lesson','Techniques')+tag('back','Return','primary')+
 '<div class="capture-credit">The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.</div>')
}
let lessonFrom=''
function techniques(){
 lessonFrom=layer==='play'?'drill':'settings'
 menu('lesson','Sword practice','Combat techniques',
  '<div class="lessons">'+
  '<div><strong>Quick</strong>Press J or click to strike immediately. Hold to chain two cuts and an overhead blow. Tap K as the sword passes your opponent to guard through the recovery.</div>'+
  '<div><strong>Guard and riposte</strong>Hold K or right click to block. Tap just before impact for a perfect block. Release guard and strike to riposte. Lower your shield to regain stamina.</div>'+
  '<div><strong>Directional · Z</strong>Aim with 1–4 for left, high, right or thrust. While locked on, use the mouse or arrows. On touch, swipe on Strike. Hold to draw, change line to feint and release to attack.</div>'+
  '<div><strong>Read the guard</strong>Gold is your line. Match the red line to save stamina. A green shield signals a parry. To counter, choose the opposite line and strike on the green sword. Pair left with right and high with thrust.</div></div>'+
  tag('back',lessonFrom==='drill'?'Resume practice':'Back to controls','primary'))
}
function journal(){
 const r=game.run
 menu('journal',game.siege?'Wave '+game.wave:'Map &amp; journal',names[game.location],
  '<div class="facts">'+game.objective+'</div><canvas id="mapCanvas" width="640" height="640" aria-label="Current courtyard map"></canvas>'+
  facts(['Ivory · You','Red · Enemy',...(!game.siege?['Gold · Goal','Blue · Relic']:[])])+
  (!game.siege?'<div class="journal">'+stories.map(([name],i)=>r.relics.includes(i)?tag('story'+i,name):'<button disabled>Unfound</button>').join('')+'</div>':'')+
  (r.gifts.length?facts(r.gifts.map(i=>gifts[i][0])):'')+tag('back','Return','primary'))
 drawMap($('mapCanvas'),game)
}
function report(){
 const r=game.run
 return facts([textTime(r.time),r.kills.length+' defeated',r.parries+' parries',game.siege?'Wave '+game.wave:r.downs+' falls',...(!game.siege?[r.relics.length+' / 3 relics']:[])])
}
function checkMode(){
 const m=game.mode
 if(m==='play')return
 if(director){
  if(m==='gifts'){game.choose(game.zone);return}
  if(m==='fate'){game.choose(game.run.relics.length===3?2:0)}
  menu('previewEnd','Live gameplay','The Ashen Crown',report()+stack(tag('begin','Play campaign','primary')+tag('title','Title screen')))
  return
 }
 if(m==='dead'){
  if(game.siege){best=Math.max(game.wave,best);store.set('wave',best)}
  menu('dead',game.siege?'Best wave · '+best:names[game.zone],game.siege?'The court fell':'You have fallen',report()+stack(tag('restart',game.siege?'Fight again':'Rise again','primary')+tag('title','Title screen')))
 }
 if(m==='gifts'){
  menu('gifts','Oath of the gate','Choose a boon','<p>Passage restores your health and flasks. One gift will travel with you.</p>'+
   gifts.map(([title,detail],n)=>option('choose'+n,title,detail)).join('')+wayback)
 }
 if(m==='fate'){
  const whole=game.run.relics.length===3
  menu('fate','The final vow','The Ashen Crown',option('choose0','Shatter it','Free the city from the king’s spell.')+option('choose1','Wear it','Take the throne and the burden of his reign.')+option('choose2','Ring the bells',whole?'Return the keepsakes to their owners.':'Find the three lost keepsakes to restore the bells.',!whole)+tag('back','Keep exploring'))
 }
 if(m==='won'){
  const [title,words]=endings[game.ending]
  menu('won','Ending '+['I','II','III'][game.ending]+'  ·  '+win.length+' of 3 discovered',title,'<p>'+words+'</p>'+report()+stack(tag('plus','New journey +','primary')+tag('title','Title screen')))
 }
}
function back(){
 if(page==='lesson'){if(lessonFrom==='drill')layers('play');else options();return}
 if(page==='settings'){if(previous==='pause')pause();else layers('title');return}
 if(page==='journal'){if(journalFrom==='pause')pause();else layers('play');return}
 if(page==='story'){journal();return}
 if(['gifts','fate'].includes(page)){game.mode='play';layers('play');return}
 if(['new','siege','won','dead','previewEnd'].includes(page)){home();return}
 if(page==='pause')layers('play')
}
function action(id){
 if(!ready)return
 audio.unlock()
 if(id==='continue')start('continue')
 else if(id==='begin')difficulty()
 else if(id==='survival')difficulty(true)
 else if(id==='demo')start('demo')
 else if(id==='practice')practice()
 else if(id==='lesson')techniques()
 else if(id==='style'){changeStyle(!directed);options()}
 else if(id==='quick'||id==='directed')changeStyle(id==='directed')
 else if(id==='drillView'||id==='visorbtn')switchView()
 else if(id==='slower')speed(practiceRate===1?.5:1)
 else if(id==='partner')practice(!game.solo,practiceRate,stage.focus.visor)
 else if(id==='resetDrill')practice(game.solo,practiceRate,stage.focus.visor)
 else if(id==='leaveDrill')home()
 else if(id==='resume')layers('play')
 else if(id==='plus')start('new',game.run.difficulty,game.run.cycle+1)
 else if(id==='restart')start(game.siege?'siege':'continue',game.run.difficulty)
 else if(id==='title'||id==='stop')home()
 else if(id==='back')back()
 else if(id==='pausebtn')pause()
 else if(id==='mapbtn'||id==='journal'){journalFrom=id==='mapbtn'?'play':'pause';journal()}
 else if(id==='options'){previous=layer==='modal'?'pause':'title';options()}
 else if(id==='quality'){settings.graphics=(settings.graphics+1)%3;scale=1;resize();store.set('settings',settings);options()}
 else if(id==='sound'||id==='audio'){toggle();if(id==='sound')options()}
 else if(id.startsWith('level'))start(page==='siege'?'siege':'new',Number(id.at(-1)))
 else if(id.startsWith('choose')){
  game.choose(Number(id.at(-1)))
  if(game.mode==='play')layers('play');else checkMode()
 }else if(id.startsWith('story')){
  const [title,words]=stories[Number(id.at(-1))]
  menu('story','Keepsake',title,'<p>'+words+'</p>'+wayback)
 }
}
function shortcut(code){
 if(!ready)return
 if(code==='Escape'){
  if(layer==='play')pause()
  else if(layer==='modal')back()
  return true
 }
 if(code==='KeyP'){show('perf',$('perf').hidden);return true}
 if(layer==='modal'&&page==='journal'&&code==='KeyM'){back();return true}
 if(layer!=='play')return false
 if(code==='KeyZ'){changeStyle(!directed);return true}
 if(code==='KeyX'){switchView();return true}
 if(code==='KeyC'){record=true;return true}
 if(code==='KeyH'){hidden=!hidden;show('hud',!hidden);return true}
 if(code==='KeyM'&&!director&&!game.practice){journalFrom='play';journal();return true}
 if(code==='KeyV'){toggle();return true}
 return false
}
function savePhoto(){
 canvas.toBlob(b=>{
  if(!b)return
  const a=document.createElement('a')
  a.href=URL.createObjectURL(b);a.download='Ashen-Crown-'+game.zone+'.png';a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),20000)
 })
}
function cycle(stamp){
 const real=(stamp-last)/1000,dt=clamp(real,.001,.09)*(game.practice?practiceRate:1)
 if(!document.hidden&&layer!=='modal'&&(layer!=='title'||real>.032)){
  last=stamp
  if(layer==='play'){
   if(!director&&!game.practice)input.aim(dt,!!game.lock)
   accum+=dt
   const step=1/60
   while(accum>=step){
    poses.beforeStep()
    game.step(step,director?director.input(game,step):input.read(step))
    accum-=step
    if(game.mode!=='play')break
   }
   audio.mix(dt,game)
  }
  const frame=layer==='play'?poses.sample(Math.min(1,accum*60)):game
  stage.draw(frame,dt,layer,director)
  if(layer==='play')audio.footfalls(stage.contacts,frame.p,stage.camera.rotation.y)
  if(record){record=false;savePhoto()}
  if(layer==='play'){
   duel.update(frame,dt,!!director,directed)
   if(game.practice){
    const score=game.solo?'Solo':hits+(hits===1?' hit · ':' hits · ')+game.run.parries+' '+(game.run.parries===1?'parry':'parries')
    if($('drillScore').textContent!==score)$('drillScore').textContent=score
   }else hud.update(frame,dt)
   checkMode()
  }
  measure(real)
 }
 requestAnimationFrame(cycle)
}
async function boot(){
 stage=await makeStage(canvas)
 hud=makeHud(stage)
 duel=makeDuelHud(stage)
 audio.sites=stage.keep.fires
 game=new Campaign(stage.keep.obstacles,null,dispatch)
 poses=makePresentation(game)
 input=controls({view:stage.focus,isPlaying:()=>layer==='play'&&!director,
  dueling:()=>game.practice||!!game.lock,
  closeFight:()=>!!game.nearest(3.3),
  opening:()=>game.riposteTime>0||game.counterLine===input.weapon.line,
  shortcut,unlock:()=>{if(ready)audio.unlock()}})
 document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(b&&!b.disabled)action(b.dataset.act||b.id)
 })
 window.addEventListener('resize',resize)
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&layer==='play'&&!director){
   if(game.practice)input.clear()
   else pause()
  }
  if(audio.ctx)audio.pause(document.hidden||layer==='modal')
  clock()
 })
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(layer==='play')pause()})
 canvas.addEventListener('webglcontextrestored',()=>{resize();clock()})
 resize()
 sound()
 home()
 if(location.hash==='#practice')practice()
 stage.draw(game,1/60,layer)
 ready=true
 $('load').classList.add('loaded')
 setTimeout(()=>show('load',false),800)
 requestAnimationFrame(cycle)
}
boot().catch(e=>{
 $('loadMsg').textContent='Could not start · '+e.message
 console.error(e)
})
