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
 for(const task of ['Proofs','Hooks','Localized','Finish all'])button(task,()=>capture(task))
 button('Stop',()=>abort=true)
 init();frame(0);write(0,0);status.value='Kyrie • EN / PT-BR • '
}

