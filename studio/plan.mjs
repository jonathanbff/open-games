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


