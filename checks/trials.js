import {graphics} from './epicType.js'
import {path} from './epicPath.js'
import {titleHook,callToPlay} from './trialTitles.js'
const range=(start,count)=>Array.from({length:count},(_,i)=>start+i)
export function trials({render,size,ink,button,bar,status}){
 const canvas=ink.canvas,src=document.createElement('canvas'),plate=src.getContext('2d',{alpha:false})
 const variants=range(0,6)
 let abort=false,folder=''
 function init(){
    size(false)
    src.width=canvas.width;src.height=canvas.height
 }
 function frame(n,poster=false){
    render(n,false,poster,true)
    plate.drawImage(canvas,0,0)
 }
 function write(n,id,poster=false){
    ink.drawImage(src,0,0)
    graphics(ink,path(n,poster),poster,{pt:id%2===1,cta:callToPlay})
    if(n<333&&!poster)titleHook(ink,n/60,id)
 }
 const board=[
    ...[0,76,220].flatMap(n=>variants.map(k=>[n,k])),
    [603,0],[603,1],[2455,0],[2455,1],[2540,0],[2540,1],
    [555,0,true],[555,1,true],[326,2],[164,5],[168,3],[175,4]
 ]
 function* plan(task){
    if(task==='Proofs'){
      for(const [i,[n,id,cover]] of board.entries())yield [n,id,9000+i,!!cover]
    }
    if(task==='Hooks'||task==='Finish all')for(const n of range(0,333))for(const id of variants)yield [n,id,id*1000+n]
    if(task==='Localized'||task==='Finish all'){
      for(const n of range(492,243))yield [n,1,6000+n-492]
      for(const n of range(2295,345))for(const id of [0,1])yield [n,id,7000+id*1000+n-2295]
      for(const id of [0,1])yield [555,id,8800+id,true]
    }
 }
 async function capture(task){
   abort=false;let i=0,last='',queue=[]
   const start=performance.now()
   const controls=bar.querySelectorAll('button')
   controls.forEach(b=>b.disabled=b.textContent!=='Stop')
   try{
     init()
     for(const [n,id,key,poster=false] of plan(task)){
        if(abort)break
        const label=n+'-'+poster
        if(label!==last){frame(n,poster);last=label}
        write(n,id,poster)
        const name='reel-'+String(key).padStart(4,'0')
        const blob=await new Promise(ok=>canvas.toBlob(ok,'image/jpeg',.975))
        queue.push(fetch('/__frame',{method:'POST',headers:{'X-Frame':name},body:blob}).then(async response=>{
          if(!response.ok)throw Error('Write failed at '+name)
          folder=await response.text()
        }))
        if(queue.length>=4)await queue.shift()
        i++
        if(i%12===0||i===4)status.value=task+' • '+i+' • '+name+' • '+folder+' • '
     }
     await Promise.all(queue)
     status.value=(abort?'Stopped ':'Saved ')+i+' in '+folder+' • '+Math.round((performance.now()-start)/1000)+'s '
   }catch(err){status.value=err.message;console.error(err)}
   finally{controls.forEach(b=>b.disabled=false)}
 }
 for(const task of ['Proofs','Hooks','Localized','Finish all'])button(task,()=>capture(task))
 button('Stop',()=>abort=true)
 init();frame(0);write(0,0);status.value='Kyrie • EN / PT-BR • '
}

