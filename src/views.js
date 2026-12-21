import './views.css'
import {yearLabel,years} from './chronology.js'
import {details} from './details.js'
import {outsideHall,cityOpen} from './access.js'

const key='last-dawn.views.1', cap=8
const between=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b
let views=[],temporary=false
try{
  const rows=JSON.parse(localStorage.getItem(key)||'[]')
  if(Array.isArray(rows))views=rows.filter(valid).slice(0,cap)
}catch{temporary=true}
function persist(){
  try{localStorage.setItem(key,JSON.stringify(views));temporary=false}catch{temporary=true}
}
function button(label,action){
  const b=document.createElement('button')
  b.type='button';b.textContent=label;b.onclick=action
  return b
}


