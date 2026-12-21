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
 function caption(tag,lines,u,duration,style='body'){
   const on=style==='jump'||style==='hook'?1:smooth(u*duration/.26)
   const off=style==='jump'||style==='finish'?1:smooth((1-u)*duration/.21)
   const top=style==='upper'
   const base=(top?(tall?.244:.216):(tall?.693:.787))*H+15*(1-on)
   ink.save()
   const grad=ink.createLinearGradient(0,base+(top?1:-1)*H*(tall?.158:.225),0,top?0:H)
   grad.addColorStop(0,'#04050700');grad.addColorStop(.39,'#040507a3')
   grad.addColorStop(.7,'#040507c4');grad.addColorStop(1,'#0405076a')
   ink.fillStyle=grad;ink.fillRect(0,0,W,H)
   ink.textAlign='center';ink.textBaseline='middle';ink.globalAlpha=on*off
   ink.shadowColor='#050302ee';ink.shadowBlur=13;ink.shadowOffsetY=3
   const gold='#ffda9d'
   const y=base-(lines.length-1)*(tall?40:32)
   line(tag,y-(tall?100:79),tall?34:25,W*.84,false,tall?6:5,gold)
   const span=tall?92:76,bar=y-(tall?54:44)
   ink.fillStyle=gold
   for(const sign of [-1,1])ink.fillRect(W/2+sign*16,bar,sign*span,1.6)
   ink.save();ink.translate(W/2,bar);ink.rotate(.7854);ink.fillRect(-5,-5,10,10);ink.restore()
   lines.forEach((s,i)=>{
     let literary=['jump','finish'].includes(style)
     line(s,y+i*(tall?84:69),literary?(tall?107:91):(tall?62:56),W*(tall?.826:.86),literary,literary?3:-1.3)
   })
   ink.restore()
 }
 function labelsForFilm(era){return era===2026?'Today':String(era)}
 button('Proof',()=>exportCut(true))
 button('Render movie',()=>exportCut(false))
 document.getElementById('bar').addEventListener('click',()=>{film.hidden=true},true)
}
