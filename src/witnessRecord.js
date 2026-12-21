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
