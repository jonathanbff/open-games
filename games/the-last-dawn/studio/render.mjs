import {landmarks} from './library.mjs'
import {readFileSync} from 'node:fs'
import {team} from './roster.mjs'
import {walks,stops} from '../src/journalData.js'
import {cityEvents} from '../src/cityHistory.js'
import {entries,sources} from '../src/history.js'
const read=file=>readFileSync(file,'utf8')
const uri=(path,type)=>'data:'+type+';base64,'+readFileSync(path).toString('base64')
export function renderStudio(){
  const plates=Object.fromEntries(team.map(a=>[a.image,uri('studio/plates/'+a.image+'.jpg','image/jpeg')]))
  const stats={walks:walks.length,stops:stops.length,events:cityEvents.length,entries:entries.length,sources:Object.keys(sources).length}
  const bundle=['studio/roster.mjs','studio/plan.mjs','studio/ui.js'].map(f=>read(f).replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n')
  const assets={
    serif:uri('node_modules/@fontsource/cinzel/files/cinzel-latin-500-normal.woff2','font/woff2'),
    sans:uri('node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2','font/woff2'),
    seal:uri('public/seal.svg','image/svg+xml'),
    css:read('studio/studio.css'),
    script:('const stats='+JSON.stringify(stats)+',landmarks='+JSON.stringify(landmarks)+',plates='+JSON.stringify(plates)+'\n'+bundle).replaceAll('</script','<\\/script'),
    licenses:['@fontsource/cinzel','@fontsource-variable/manrope'].map(p=>read('node_modules/'+p+'/LICENSE')).join('\n')
  }
  return read('studio/template.html').replace(/@@(\w+)@@/g,(_,key)=>assets[key])
}

