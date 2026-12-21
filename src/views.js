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
export function openViews({current,frame,restore,close}){
  const box=document.createElement('dialog')
  box.id='views';box.setAttribute('aria-labelledby','viewsTitle')
  box.innerHTML=`<div class="vHeader"><div><small>The Last Dawn &nbsp; / &nbsp; Personal collection</small>
    <h2 id="viewsTitle">Saved views</h2></div><button id="exitViews" aria-label="Close saved views">×</button></div>
    <div id="vNow"><div id="vPhoto"></div><div><small id="vCaption"></small>
    <h3 id="vPlace"></h3><div id="vActions"></div></div></div>
    <div id="vStatus" role="status"></div><div id="vCards"></div>`
  const el=id=>box.querySelector('#'+id)
  function leave(v){box.close();box.remove();if(v)restore(v);else close()}
  const status=el('vStatus'),list=el('vCards')
  let removed,saved=false
  function render(){
    status.textContent=removed?'View removed.':temporary?'In memory only. Storage is unavailable.':
      views.length?views.length+' of '+cap+' views · Saved in this browser':'Keep a place, its light and the direction you’re looking.'
    if(removed)status.append(button('Undo',()=>{
      views.splice(removed.i,0,removed.v);saved=views.includes(current)
      removed=null;persist();render()
    }))
    if(current)el('saveView').disabled=saved||views.length>=cap
    if(views.length===cap)status.textContent='All eight places are filled. Remove a view to save another.'
    list.replaceChildren()
    views.forEach((v,i)=>{
      const card=document.createElement('article'),img=new Image()
      img.src=v.thumb;img.alt=''
      const main=button('',()=>leave(v)),meta=document.createElement('small')
      meta.textContent=yearLabel(v.year)+'  ·  +'+v.minutes+' min'
      main.append(img,meta,v.label)
      main.setAttribute('aria-label','Return to '+v.label+' in '+yearLabel(v.year))
      const remove=button('×',()=>{removed={i,v};views.splice(i,1);saved=views.includes(current);persist();render();status.querySelector('button').focus()})
      remove.setAttribute('aria-label','Remove '+v.label)
      card.append(main,remove);list.append(card)
    })
  }
  if(current){
    const preview=new Image()
    preview.src=current.thumb=thumb(frame);preview.alt=''
    el('vPhoto').append(preview)
    el('vPlace').textContent=current.label
    el('vCaption').textContent=yearLabel(current.year)+'  ·  '+current.minutes+' min after sunrise   /   '+current.ev+' EV'
    const save=button('Save this view',()=>{
      removed=null;saved=true;views.unshift(current);persist();render()
      if(!temporary)status.textContent='View saved in this browser. Select it below to return.'
      save.disabled=true
    })
    save.id='saveView'
    const photo=button('Download PNG',()=>{
      frame.toBlob(blob=>{
        if(!blob){status.textContent='Unable to create this image.';return}
        const a=document.createElement('a')
        a.href=URL.createObjectURL(blob);a.download='The Last Dawn — '+yearLabel(current.year)+' — '+current.label+'.png'
        a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
      })
    })
    photo.id='viewPhoto';el('vActions').append(save,photo)
  }else{
    el('vCaption').textContent='Photography  /  Shift + B'
    el('vPlace').textContent='Find a view on your walk'
    el('vActions').append(button('Start in the nave',()=>leave({start:true})))
  }
  render()
  el('exitViews').onclick=()=>leave()
  box.oncancel=e=>{e.preventDefault();leave()}
  box.onkeydown=e=>{
    e.stopPropagation()
    if(!e.repeat&&e.code==='KeyB'&&e.shiftKey){e.preventDefault();leave()}
  }
  document.body.append(box);box.showModal()
}


