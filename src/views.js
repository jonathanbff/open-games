import './views.css'
import {yearLabel,years} from './chronology.js'
import {details} from './details.js'
import {outsideHall,cityOpen} from './access.js'

const key='last-dawn.views.1', cap=8
const between=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b
function valid(v){
  const p=v?.p
  return !!p&&years.includes(v.year)&&between(p.x,-6000,6000)&&between(p.z,-6000,6000)&&
    between(p.y,0,12)&&(p.angle===null||between(p.angle,0,32)&&p.x< -32&&p.x> -46&&p.z>28&&p.z<42)&&
    between(p.pitch,-1.58,1.58)&&Number.isFinite(p.yaw)&&(cityOpen(v.year)||!outsideHall(p))&&
    [0,1,2].includes(v.lighting)&&between(v.ev,-1.5,1.5)&&between(v.minutes,5,285)&&
    Number.isInteger(v.detail)&&between(v.detail,-1,details.length-1)&&typeof v.people==='boolean'&&typeof v.style==='boolean'&&
    typeof v.label==='string'&&typeof v.thumb==='string'&&v.thumb.startsWith('data:image/jpeg;base64,')
}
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
function thumb(frame){
  const canvas=document.createElement('canvas')
  const f=Math.min(1,420/frame.width,330/frame.height)
  canvas.width=Math.round(frame.width*f);canvas.height=Math.round(frame.height*f)
  canvas.getContext('2d').drawImage(frame,0,0,canvas.width,canvas.height)
  return canvas.toDataURL('image/jpeg',.87)
}


