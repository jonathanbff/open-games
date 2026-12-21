import assert from 'node:assert/strict'
import {team} from '../studio/roster.mjs'
import {selectTeam,batches,brief,agentConfig,relevant} from '../studio/plan.mjs'
import {runJob} from '../studio/factory.mjs'
const ids=(text,list)=>selectTeam(text,list).map(a=>a.id)
assert.deepEqual(ids(''),['director','qa'])
assert.deepEqual(ids('Melhorar a iluminação das velas, a voz e a oração.'),['director','light','ritual','sound','qa'])
assert.deepEqual(ids('Improve the sound at the harbour'),['director','city','sound','qa'])
assert.deepEqual(ids('harbour lighting',['curator','curator']),['director','curator','qa'])
assert.throws(()=>ids('',['mystery']))
assert.throws(()=>brief('',team))
assert.equal(relevant('Review the Deësis today')[0].year,2026)
assert.equal(relevant('Iluminação do porto')[0].name,'Harbour of Theodosius')
assert.ok(brief('hippodrome',team).includes('https://'))
assert.ok(agentConfig(team[0],'sample','cúpula').toml.includes('537-firstdome'))
const groups=batches(team)
assert.ok(groups.every(g=>g.length>0&&g.length<=3))
assert.deepEqual(groups[0].map(a=>a.id),['historian'])
assert.equal(new Set(groups.flat()).size,team.length-2)
for(const a of team) {
  const {title,toml}=agentConfig(a,'sample','Test "quotes"\nMore content')
  const values=Object.fromEntries(toml.trimEnd().split('\n').map(row=>{
    const i=row.indexOf(' = ')
    return [row.slice(0,i),JSON.parse(row.slice(i+3))]
  }))
  assert.equal(values.name,title)
  assert.ok(values.developer_instructions.includes(a.verify))
  assert.ok(values.developer_instructions.includes('> Test "quotes"\n> More content'))
  if(a.id==='qa')assert.equal(values.sandbox_mode,'read-only')
}
assert.throws(()=>agentConfig(team[0],'../override','abc'))
const task='Fix the sound $(echo test)\n--help'
const plan=brief(task,selectTeam(task))
assert.ok(plan.includes('> Fix the sound $(echo test)\n> --help'))
assert.ok(plan.includes('dawn_sound'))
assert.ok(!plan.includes('dawn_light'))
let calls=0
runJob(plan,(executable,argv,options)=>{
  calls++
  assert.equal(executable,'codex')
  assert.deepEqual(argv,['exec','-C',options.cwd,'--sandbox','workspace-write','-'])
  assert.equal(options.shell,false)
  assert.equal(options.input,plan)
  return {status:0}
})
assert.equal(calls,1)
assert.throws(()=>runJob(plan,()=>({status:1})))
console.log('Agent routing, role creation, safe coordinator arguments and error propagation passed.')

