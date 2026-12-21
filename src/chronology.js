import {PI,TAU,cos,sin} from './model.js'
export const years=[537,1453,2026]
export const eraName=year=>year===537?'537 · Justinian’s church':year===1453?'1453 · Constantinople':'Today · Ayasofya'
export const yearLabel=year=>year===2026?'Today':String(year)
export function visibleIn(name,year){
 const slot=name.split('/').at(-1)
 if(slot==='first')return year===537
 if(slot==='later')return year!==537
 if(slot==='middle')return year===1453
 if(slot==='today')return year===2026
 return true
}

