const $=id=>document.getElementById(id)
let focusRole=team.find(a=>a.id==='light'),tab='role',custom=null,chosen=[],documentText='',filename
const task=$('task'),dialog=$('sheet')
function create(target,tag,str,cls){
  const node=document.createElement(tag)
  if(str!=null)node.textContent=str
  if(cls)node.className=cls
  target.append(node)
  return node
}
function row(label,value){
  const li=create($('route'),'li')
  create(li,'strong',label);create(li,'span',value)
}
function choose(a){
  if(fixed(a.id))return
  custom=chosen.map(r=>r.id)
  if(custom.includes(a.id))custom=custom.filter(id=>id!==a.id)
  else custom.push(a.id)
  update()
}
const controls=team.map(a=>{
  const line=create($('roster'),'div',null,'person')
  const select=create(line,'button')
  const thumbnail=create(select,'img')
  thumbnail.src=plates[a.image];thumbnail.alt=''
  create(select,'span',a.name)
  const tick=create(line,'button')
  tick.disabled=fixed(a.id)
  tick.setAttribute('aria-label','Assign '+a.name)
  tick.onclick=()=>choose(a)
  select.onclick=()=>{
    focusRole=a;update()
    if(matchMedia('(max-width:760px)').matches)$('profile').scrollIntoView({block:'nearest'})
  }
  return {line,select,tick,a}
})
function show(){
  const a=focusRole,inTeam=chosen.includes(a),panel=$('panel')
  $('folio').textContent=String(team.indexOf(a)+1).padStart(2,'0')+'  /  '+team.length
  $('discipline').textContent=a.group+'   ·   dawn_'+a.id
  $('title').textContent=a.name
  $('mission').textContent=a.brief
  if($('scene').getAttribute('src')!==plates[a.image])$('scene').src=plates[a.image]
  $('assign').textContent=fixed(a.id)?'Required':inTeam?'− Remove':'+ Assign'
  $('assign').disabled=fixed(a.id)
  $('assign').onclick=()=>choose(a)
  document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===tab)))
  panel.replaceChildren()
  if(tab==='role'){
    create(panel,'p',a.skill,'intro')
    const steps=create(panel,'ol')
    for(const step of a.steps)create(steps,'li',step)
  }else if(tab==='files'){
    for(const [title,paths] of [['Read first',a.context],['Edit scope',a.own]]){
      create(panel,'h3',title)
      if(!paths.length)create(panel,'p','Read-only reviewer')
      for(const f of paths)create(panel,'code',f)
    }
  }else{
    create(panel,'h3','Acceptance check')
    create(panel,'p',a.verify,'intro')
    create(panel,'h3','Return to the director')
    create(panel,'p','Changed files, exact checks and results, screenshots for visual changes, limitations and outstanding questions.')
  }
  const hits=matched(a,task.value)
  $('why').textContent=fixed(a.id)?a.name+' is included in every brief.':hits.length?a.name+' matched “'+hits.slice(0,3).join('”, “')+'”.':inTeam?a.name+' was assigned manually.':'Select the box beside a specialist to include them.'
}
function update(){
  chosen=selectTeam(task.value,custom)
  const fitted=relevant(task.value)
  $('locations').textContent=fitted.length?'View project context · '+fitted.length+' matched '+(fitted.length===1?'stop':'stops'):'View project context'
  $('count').textContent=chosen.length+' / '+team.length
  $('auto').textContent=custom?'Reset to auto':'Auto'
  $('auto').disabled=!custom
  $('preview').disabled=$('createAgent').disabled=!task.value.trim()
  for(const {line,select,tick,a} of controls){
    select.setAttribute('aria-current',String(focusRole===a))
    line.classList.toggle('active',focusRole===a)
    tick.setAttribute('aria-pressed',String(chosen.includes(a)))
    tick.textContent=chosen.includes(a)?'✓':''
    tick.title=fixed(a.id)?'Included in every brief':chosen.includes(a)?'Remove from team':'Add to team'
  }
  $('route').replaceChildren()
  row('Scope','Game director')
  for(const g of batches(chosen))row(g[0].id==='historian'?'Evidence':g.length>1?'Parallel':'Build',g.map(a=>a.name).join(' · '))
  row('Integrate','Game director')
  row('Review','Release reviewer')
  row('Package','Game director')
  show()
}
function sheet(title,exportable=false){
  const body=$('paper')
  body.replaceChildren()
  filename='The-Last-Dawn-Brief.md'
  $('download').textContent='Save .md';$('copy').textContent='Copy brief'
  $('download').disabled=$('copy').disabled=false
  $('status').textContent=''
  $('sheetTitle').textContent=title
  $('export').hidden=!exportable
  dialog.showModal();body.scrollTop=0
  return body
}
$('context').onclick=()=>{
  const body=sheet('Project context')
  const numbers=create(body,'div',null,'stats')
  for(const [k,label] of [['walks','Walks'],['stops','Stops'],['events','City events'],['entries','Notes'],['sources','Sources']]){
    const stat=create(numbers,'div');create(stat,'strong',stats[k]);create(stat,'small',label)
  }
  const fitted=relevant(task.value)
  if(fitted.length){
    create(body,'h3','Views matched to this assignment')
    for(const l of fitted){
      const p=create(body,'p')
      create(p,'strong',l.id+' · '+l.title+' · '+l.name)
      create(p,'span',l.evidence,'evidence')
      const link=create(p,'a',l.source+' ↗')
      link.href=l.url;link.target='_blank';link.rel='noopener noreferrer'
    }
  }
  create(body,'h3','Shared by the team')
  for(const p of principles)create(body,'p',p)
  create(body,'h3','Working with Codex')
  create(body,'p','Choose a starting brief or type a request. Matching uses English and Portuguese keywords. Review the selection and adjust the checked roles. Up to three specialists share a work phase.')
  create(body,'p','Copy the brief into Codex with sophia open. To work in the terminal, run the following commands in that directory. The last command starts a live Codex session and can change files.')
  create(body,'pre','npm run team -- list\nnpm run team -- plan "Compare the gallery mosaics"\nnpm run team -- run "Compare the gallery mosaics"')
  create(body,'p','Role definitions live in studio/roster.mjs. Run npm run team -- sync after changing a profile. Run npm test before release.')
}
$('preview').onclick=()=>{
  documentText=brief(task.value,chosen)
  const paper=sheet('Production brief',true)
  create(paper,'p','Copy this brief into Codex with the sophia project open, or save it to share with your team.','intro')
  create(paper,'pre',documentText)
}
$('close').onclick=()=>dialog.close()
$('download').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([documentText],{type:'text/markdown;charset=utf-8'}))
  a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
$('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(documentText);$('status').textContent='Copied'}
  catch{
    const selection=getSelection();selection.selectAllChildren($('paper').querySelector('pre'))
    $('status').textContent=document.execCommand('copy')?'Copied':'Use ⌘C or Ctrl+C'
  }
}
for(const [name,text] of examples){
  const b=create($('examples'),'button',name)
  b.onclick=()=>{task.value=text;custom=null;focusRole=team.find(a=>a.id===['city','light','ritual','chronicle'][examples.findIndex(entry=>entry[0]===name)]);update()}
}
for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>{tab=b.dataset.tab;show()}
task.oninput=()=>{
  const assigned=selectTeam(task.value,custom)
  if(!custom&&!fixed(focusRole.id)&&!assigned.includes(focusRole)){
    const matchedRole=assigned.find(a=>!fixed(a.id)&&a.id!=='historian')
    if(matchedRole)focusRole=matchedRole
  }
  update()
}
$('auto').onclick=()=>{custom=null;update()}
task.value=examples[1][1]
update()

$('createAgent').onclick=()=>{
  const a=focusRole,body=sheet('Create agent',true)
  create(body,'p','This profile inherits the '+a.name+' role, its project context, edit boundaries and checks. Tailor the assignment below.','intro')
  create(body,'label','Short name').htmlFor='slug'
  const slug=create(body,'input');slug.id='slug';slug.value='study'
  const output=create(body,'p',null,'filename')
  create(body,'label','Assignment for this specialist').htmlFor='goal'
  const goal=create(body,'textarea');goal.id='goal';goal.rows=3;goal.value=task.value
  create(body,'p','Save the TOML file in the project’s .codex/agents folder. You can then request this agent by name in Codex. The file contains the full assignment, so omit private details.')
  const preview=create(body,'pre')
  $('download').textContent='Save .toml';$('copy').textContent='Copy TOML'
  function refresh(){
    try{
      if(!slug.value)throw Error('Enter a short name.')
      const {title,toml}=agentConfig(a,slug.value,goal.value)
      filename=title+'.toml';documentText=toml
      output.textContent='.codex/agents/'+filename
      preview.textContent=toml
      $('download').disabled=$('copy').disabled=false
    }catch(e){
      output.textContent=e.message;preview.textContent=''
      $('download').disabled=$('copy').disabled=true
    }
    $('status').textContent=''
  }
  slug.oninput=goal.oninput=refresh
  refresh();slug.focus();slug.select()
}

$('locations').onclick=()=>$('context').click()

