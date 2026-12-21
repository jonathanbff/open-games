import '@fontsource/cinzel/latin-500.css'
import '@fontsource-variable/manrope/index.css'
import {evolution} from '../src/evolution'
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
const frames=900, shots=[0,105,240,345,405,465,570,675,720,765,810,900]
const times=[0,42,92,112,147,182,226,260,332,375,438,490,552,625,690,739,785,854]
export function editor({film,model,canvas,status,button,point,setup,draw,light}){
 const ink=film.getContext('2d',{alpha:false})
 let tall,W,H,room,building,spool
 const font=(size,fine)=>fine?'500 '+size+'px Cinzel':'675 '+size+'px "Manrope Variable"'
 function line(copy,y,size,max,fine=false,spacing=0,col='#fff9ed'){
   ink.font=font(size,fine)
   ink.letterSpacing=spacing+'px'
   const w=ink.measureText(copy).width
   if(w>max)ink.font=font(size*max/w,fine)
   ink.fillStyle=col;ink.fillText(copy,W*.5,y)
 }
 function labelsForFilm(era){return era===2026?'Today':String(era)}
 button('Proof',()=>exportCut(true))
 button('Render movie',()=>exportCut(false))
 document.getElementById('bar').addEventListener('click',()=>{film.hidden=true},true)
}
