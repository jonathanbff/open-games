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
 function frame(n){
  const j=shots.findLastIndex(s=>s<=n)
  const count=shots[j+1]-shots[j],u=(n-shots[j])/count,v=smooth(u),t=n/30,d=count/30
  const shot=(year,path,lens=70,vertical=92,hour=58)=>{
    if(year!==room){setup(year,hour);room=year}
    point(path,tall?vertical:lens)
    draw(t+4)
    ink.drawImage(canvas,0,0,W,H)
  }
  const card=(a,b,kind)=>caption(a,tall?b:[b.join(' ')],u,d,kind)
  if(j===0){
    shot(1453,[0,1.652+.012*Math.cos(t*18),39.32-u*6.73,.094+ .242*v,0],71,88)
    card('P O V',['You’re a history nerd','rebuilding Hagia Sophia.'],'hook')
  }else if(j===1){
    building??=evolution(model,true)
    building.shot(u<.144?0:u<.395?1:u<.642?2:3,.41+.735*v,1.045-.61*v,(tall?1.07:1.01)+v*(tall?.34:.09),W,H)
    ink.drawImage(model,0,0)
    card('532 – 537',['I started with','the floor plan.'])
  }else if(j===2){
    shot(537,[3.68-1.08*u,1.65-.014*Math.cos(17.9*t),6.1-5.6*u,.23+.19*v,.375+.145*u],76,96)
    card('537  ·  CONSTANTINOPLE',['Then I built','Justinian’s church.'])
  }else if(j===3||j===4){
    const a=(n-345)/120
    shot(j===3?537:1453,[0,1.65,0,1.56,.42-.84*a],66,80)
    if(j===3)card('537  ·  FIRST DOME',['In 558, the dome','collapsed.'])
    else card('1453  ·  LATER DOME',['They rebuilt it','higher in 562.'])
  }else if(j===5){
    shot(1453,[-2.84+1.16*u,1.65+.013*Math.sin(t*17.4),-12.4-4.41*u, .14-.094*v,-.31+.117*v],68,85)
    card('29 MAY 1453  ·  IMAGINED',['I pictured the last','morning of Byzantium.'],'upper')
  }else if(j===6){
    shot(2026,[-5.62+2.75*u,1.65+.012*Math.sin(t*18),4-2.85*u, .43-.29*v,-.81+.545*v],74,91)
    card('TODAY  ·  ISTANBUL',['Then I walked into','the mosque.'])
  }else if(j<10){
    const era=[537,1453,2026][j-7]
    shot(era,[0,1.65,26,tall?.395:.35,0],76,92)
    card('SAME SPOT  ·  THREE ERAS',[labelsForFilm(era)],'jump')
  }else{
    shot(1453,[0,13.65,33.9-.67*u,.237+.341*v,0],71,88)
    card('THE LAST DAWN',['Which era would','you visit?'])
  }
  if(n>878){ink.fillStyle='rgba(0,0,0,'+smooth((n-878)/21)+')';ink.fillRect(0,0,W,H)}
 }
 function labelsForFilm(era){return era===2026?'Today':String(era)}
 async function exportCut(test){
  const controls=[...document.querySelectorAll('#bar button')]
  controls.forEach(b=>b.disabled=true)
  film.hidden=false
  try{
   await Promise.all([true,false].map(fine=>document.fonts.load(font(80,fine))))
   for(const label of ['reel','wide']){
     tall=label==='reel';W=film.width=tall?1080:1920;H=film.height=tall?1920:1080
     light.resize('high',1,W,H);room=null
     for(const n of test?times:Array.from({length:frames},(_,i)=>i)){
       if(test&&n>105&&n<240)for(let k=times[times.indexOf(n)-1]+1;k<n;k++)if(k>=105)frame(k)
       frame(n)
       const data=await new Promise(ok=>film.toBlob(ok,'image/jpeg',.961))
       const name=label+'-'+String(n+(test?9000:0)).padStart(4,'0')
       const response=await fetch('/__frame',{method:'POST',headers:{'X-Frame':name},body:data})
       if(!response.ok)throw Error('Capture failed at '+name)
       spool=await response.text()
       if(n%15===0||test)status.value=name+' · '+spool
     }
     building?.dispose();building=null
   }
   status.value='Saved '+(test?times.length:frames)*2+' frames in '+spool
  }catch(e){status.value=String(e);console.error(e)}
  finally{controls.forEach(b=>b.disabled=false);light.resize('auto',1,1984,1116)}
 }
 button('Proof',()=>exportCut(true))
 button('Render movie',()=>exportCut(false))
 document.getElementById('bar').addEventListener('click',()=>{film.hidden=true},true)
}
