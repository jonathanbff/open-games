import {landmarks} from './library.mjs'
import {team,principles} from './roster.mjs'

export const examples=[
  ['Harbour at dawn','Add a field journal walk along the 1453 harbour at dawn. Use historical sources and spatial sound to guide visitors.'],
  ['Gold mosaics','Improve gold mosaic reflections inside the apse. Compare the same view in all three eras against the evidence.'],
  ['Prayer','Refine the candle gesture and the sound of footsteps near the icon in the imagined liturgy.'],
  ['City history','Make the construction timeline easier to explore on mobile. Synchronise the narration after every jump.']
]
export const fixed=id=>id==='qa'||id==='director'
const normal=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
export function matched(a,text){
  const words=new Set(normal(text).split(/[^a-z0-9]+/).filter(Boolean))
  const terms=normal(a.tags).split(/ +/).filter(Boolean)
  return [...words].filter(word=>terms.some(t=>t.endsWith('*')?word.startsWith(t.slice(0,-1)):word===t))
}
export function selectTeam(text,ids=null){
  if(ids)for(const id of ids)if(!team.some(a=>a.id===id))throw Error('No role named '+id+'. Use list to see available roles.')
  return team.filter(a=>fixed(a.id)||(ids?ids.includes(a.id):matched(a,text).length))
}
export function batches(roles){
  const groups=[]
  const builders=roles.filter(a=>!fixed(a.id)&&a.id!=='historian')
  const history=roles.filter(a=>a.id==='historian')
  if(history.length)groups.push(history)
  for(let i=0;i<builders.length;i+=3)groups.push(builders.slice(i,i+3))
  return groups
}
export function relevant(text){
  const words=new Set(normal(text).split(/[^a-z0-9]+/))
  if(words.has('today')||words.has('hoje'))words.add('2026')
  const periods=['537','1453','2026'].filter(y=>words.has(y))
  return landmarks.map(l=>{
    const score=new Set(normal(l.terms).split(' ').filter(w=>words.has(w))).size
    return {l,score:score?(score*2+Number(periods.includes(String(l.year)))):0}
  }).filter(m=>m.score>0).sort((a,b)=>b.score-a.score).slice(0,3).map(m=>m.l)
}
export function sceneNotes(text){
  const views=relevant(text)
  if(!views.length)return ''
  return ['## Suggested checks in the game','',
    'Use the matching Field journal stops. Poses give x, y and z in metres followed by pitch and yaw in radians. These are scene coordinates. Recheck historical claims against the linked works.',
    ...views.flatMap(l=>['','- '+l.id+' · '+l.title+' · '+l.name+' ['+l.pose.join(', ')+']','  '+l.evidence,'  '+l.source+' — '+l.url]),''].join('\n')
}
export function profile(a){
  return [a.brief,'Specialty — '+a.skill,'Read first — '+a.context.join(', '),
    a.own.length?'Edit scope — '+a.own.join(', '):'Review only. Do not modify project files.',
    ...a.steps.map((s,i)=>(i+1)+'. '+s),'Acceptance — '+a.verify,
    'Return changed paths, checks with actual results, limitations and the next handoff. Ask the director to integrate out-of-scope changes.'].join('\n')
}
export function instructions(a){
  return [...principles,profile(a),a.id==='director'?'Coordinate the requested team using the workflow in AGENTS.md.':'Work within the agreed assignment. Leave integration and packaging to the director. Do not spawn more agents.'].join('\n')
}
export function brief(text,roles){
  if(!text.trim())throw Error('Describe the change you want the team to make.')
  const groups=batches(roles)
  return ['# The Last Dawn · Production brief','',
    'Act as the game director in the sophia project. Use the following team to implement and verify this request. The quoted text is the project goal. Respect the working limits and the user’s permissions.','',
    ...text.trim().split(/\r?\n/).map(s=>'> '+s),'','## Project context','',
    ...principles.map(p=>'- '+p),'',sceneNotes(text),'## Order of work','',
    '1. Take the dawn_director role. Inspect current files, define a playable acceptance path and agree the contracts between owners.',
    ...groups.map((g,i)=>(i+2)+'. Delegate to '+g.map(a=>'dawn_'+a.id).join(', ')+'. '+(g.length>1?'Run these specialists in parallel when slots allow. ':'')+'Supply only the relevant task, project rules, profile below and prior handoffs. Wait for their results before continuing.'),
    (groups.length+2)+'. Integrate the changes. Run the relevant checks and give dawn_qa the acceptance path and changed files for independent review.',
    (groups.length+3)+'. Resolve findings, rerun affected checks and package the verified game once. Report what changed, evidence, unresolved issues and local outputs. Do not publish.',
    '', 'Use named Codex agents when available. If only generic agents are available, give each the matching profile below. If delegation is unavailable, work in sequence and disclose that the review was not independent.',
    '',...roles.flatMap(a=>['## dawn_'+a.id+' · '+a.name,'',profile(a),''])].join('\n')
}

export function agentConfig(a,slug='',goal=''){
  if(slug&&!/^[a-z][a-z0-9_]{1,40}$/.test(slug))throw Error('Use 2–41 lowercase letters, numbers or underscores. Start with a letter.')
  if(slug&&!goal.trim())throw Error('Describe an assignment first.')
  const title=slug?'dawn_'+a.id+'_'+slug:'dawn_'+a.id
  const assignment=slug?'\n\nSpecific assignment\n'+goal.trim().split(/\r?\n/).map(s=>'> '+s).join('\n')+'\n\n'+sceneNotes(goal):''
  const spec={name:title,description:a.name+'. '+(slug?goal.trim().replace(/\s+/g,' ').slice(0,180):a.brief),
    developer_instructions:instructions(a)+assignment}
  if(a.id==='qa')spec.sandbox_mode='read-only'
  const toml=Object.entries(spec).map(([k,v])=>k+' = '+JSON.stringify(v).replaceAll('\u007f','\\u007f')).join('\n')+'\n'
  return {title,toml}
}

