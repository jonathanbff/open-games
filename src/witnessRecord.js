import {witnessMark} from './witnessMark.js'
import {stops} from './journalData.js'
import {leaves} from './witnessData.js'
export const chapters=leaves.map(leaf=>({...leaf,stop:stops.find(item=>item.id===leaf.id)}))
const key='the-last-dawn.witness.1'
const isInk=s=>typeof s==='string'&&s.length<200000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(s)
const titles=['Footprint','Piers','Vaults','The church of 537','The rebuilt dome','The church of 1453']
export const stageName=i=>titles[i]
export function manuscript(getStore=()=>window.localStorage){
  let saved=true,started=false,bound=false,current=0
  const pages=chapters.map(()=>({ink:'',note:'',filed:false}))
  try{
    const data=JSON.parse(getStore().getItem(key)||'null')
    if(data?.started===true){
      started=true
      for(const [i,{id}] of chapters.entries()){
        const page=data.pages?.[id]
        if(isInk(page?.ink)){
          pages[i].ink=page.ink
          pages[i].note=typeof page.note==='string'?page.note.slice(0,180):''
          pages[i].filed=page.filed===true
        }
        if(id===data.current)current=i
      }
      bound=data.bound===true&&pages.every(p=>p.filed)
    }
  }catch{saved=false}
  function save(){
    const data={started,bound,current:chapters[current].id,pages:Object.fromEntries(chapters.map(({id},i)=>[id,pages[i]]))}
    try{getStore().setItem(key,JSON.stringify(data));saved=true}catch{saved=false}
  }
  return {pages,get saved(){return saved},get started(){return started},get bound(){return bound},
    get current(){return current},
    get count(){return pages.filter(p=>p.filed).length},
    get drawn(){return pages.filter(p=>p.ink).length},
    next(from=current){
      for(let i=1;i<=pages.length;i++){
        const n=(from+i)%pages.length
        if(!pages[n].filed)return n
      }
      return -1
    },
    select(i){if(!pages[i])return;current=i;started=true;save()},
    sketch(i,ink){if(!pages[i]||!isInk(ink))return false;pages[i].ink=ink;current=i;save();return true},
    annotate(i,note){if(!pages[i]?.ink)return;pages[i].note=note.slice(0,180);save()},
    collect(i){if(!pages[i]?.ink)return false;pages[i].filed=true;current=i;save();return true},
    bind(){if(pages.every(p=>p.filed)){bound=true;save()}return bound}
  }
}

// A self-contained, script-free reading copy. Personal notes stay in the browser.
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export function readingCopy(book){
 const pre='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>The Last Witness · Hagia Sophia</title><style>'+
 'body{background:#f7edda;color:#34251b;max-width:43rem;padding:4vw;margin:auto;font:19px/1.53 Georgia,serif}.ws-mark{display:block;margin:1.5em auto;width:55%}img{width:100%;mix-blend-mode:multiply}header,article{text-align:center;padding:2em 0;border-bottom:1px solid #a57f46}h1,h2{font-weight:400;line-height:1.04;margin:.48em 0}h1{font-size:2.7em}small,a,h3{color:#803526}small{letter-spacing:.12em;text-transform:uppercase;font-size:13px}p,aside{text-align:left}aside{font-size:.86em;border-left:2px solid #ab8054;padding-left:1em}blockquote{text-align:left;font-style:italic;white-space:pre-wrap;overflow-wrap:anywhere}article{break-inside:avoid} @media print{body{padding:0;background:white;font-size:14pt}header,article{break-after:page;padding:0}img{width:auto;max-width:100%;max-height:39vh}a{font-size:.9em}}</style><body><header><small>Constantinople · 29 May 1453</small><h1>The Last Witness</h1><em>A book of Hagia Sophia</em>'+witnessMark+
 '<p>I began with a hand above the candle. Then I tried to remember the whole city.</p><p>A fictional diary made in The Last Dawn. The drawings come from a 3D reconstruction. Each archive note is a modern account based on the linked evidence.</p><small>'+book.drawn+(book.drawn===1?' sketch · ':' sketches · ')+book.count+(book.count===1?' document':' documents')+'</small></header>'
 return pre+chapters.map((c,i)=>{
   const p=book.pages[i]
   if(!p.ink)return ''
   return '<article><small>'+(c.stop.city?'City remembered':'Hagia Sophia')+' · '+(i+1)+'</small><h2>'+escape(c.title)+'</h2><img alt="My ink sketch" src="'+p.ink+'"><p>'+escape(c.entry)+'</p>'+
   (p.note?'<blockquote>'+escape(p.note)+'</blockquote>':'')+
   (p.filed?'<aside><small>Archive · '+escape(c.document)+'</small><p>'+escape(c.extract)+'</p><a href="'+escape(c.url)+'">'+escape(c.source)+'</a></aside>':'')+'</article>'
 }).join('')+(book.bound?'<header><small>Sealed in memory</small><p>Whoever opens this book, remember the people who stood here with me.</p></header>':'')+'</body></html>'
}
