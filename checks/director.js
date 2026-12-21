import '@fontsource/cinzel/latin-500.css'
import '@fontsource-variable/manrope/index.css'
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
const frames=720, shots=[0,30,60,90,120,150,180,240,360,480,525,570,615,675,720]
const times=[0,33,74,102,127,157,192,227,244,297,328,356,372,415,469,489,539,580,631,703]
export function editor({film,model,canvas,status,button,point,setup,draw,light}){
 const ink=film.getContext('2d',{alpha:false})
 let tall,W,H,room,sun,spool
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
     line(s,y+i*(tall?84:69),style==='finish'?(tall?70:65):literary?(tall?107:91):(tall?62:56),W*(tall?.826:.86),literary,literary?3:-1.3)
   })
   ink.restore()
 }
 function frame(n){
  const j=shots.findLastIndex(s=>s<=n)
  const count=shots[j+1]-shots[j],u=(n-shots[j])/count,v=smooth(u),t=n/30,d=count/30
  const shot=(year,path,lens=70,vertical=92,hour=58)=>{
    if(year!==room||sun!==hour){setup(year,hour);room=year;sun=hour}
    point(path,tall?vertical:lens)
    draw(t+4)
    ink.drawImage(canvas,0,0,W,H)
  }
  const card=(tag,b,from=shots[j],until=shots[j+1],kind='body')=>caption(tag,tall?b:[b.join(' ')],(n-from)/(until-from),(until-from)/30,kind)
  const date=year=>{
    ink.save();ink.textAlign='center';ink.textBaseline='middle'
    const y=tall?H*.169:H*.117
    const band=ink.createLinearGradient(0,0,0,y*1.84)
    band.addColorStop(0,'#100e0bcd');band.addColorStop(.6,'#16151378');band.addColorStop(1,'#160e0700')
    ink.fillStyle=band;ink.fillRect(0,0,W,y*1.84)
    ink.shadowColor='#120800fb';ink.shadowBlur=12;ink.shadowOffsetY=3
    line(year===2026?'ISTANBUL   /   TODAY':'CONSTANTINOPLE   /   '+year,y,tall?41:34,W*.82,false,4)
    ink.restore()
  }
  if(j<3||j===13){
    const b=(n<90?n:n-720)/90,year=[2026,1453,537][j]||2026
    const az=-.94+.234*b,r=157-18*b
    shot(year,[r*Math.sin(az),38+9*b,r*Math.cos(az),-.034-.057*b,az],44,68,101)
    if(j<3){
      date(year)
      card('POV   /   HISTORY NERD',['I gave Hagia Sophia','a rewind button.'],0,90,'hook')
    }else card('THE LAST DAWN',['Which year would','you choose?'],615,720,'finish')
  }else if(j<6){
    const b=(n-90)/90,year=[537,1453,2026][j-3]
    shot(year,[41-b*13,1.67+.018*Math.sin(t*16),148+.65*b,.102,1.76-.18*b],67,92,92)
    date(year)
    card('SAME STREET',['I built the city','around it, too.'],90,180)
  }else if(j===6){
    const a=1.27+.773*u
    shot(1453,[92+Math.sin(a)*24,38+6*v,41+Math.cos(a)*24,.244-.177*v,a],41,56,137)
    card('CONSTANTINOPLE   /   1453',['Justinian still','watched over it.'],180,240,'hook')
  }else if(j===7){
    const z=68-33.7*(1.44*u-.44*u*u)
    shot(1453,[0,1.66+.014*Math.sin(19*t),z,.152-.112*Math.sin(Math.PI*u)+.093*v,0],68,90)
    if(n<318)card('29 MAY 1453',['Then I walked in.'],240,318)
  }else if(j===8){
    const b=1.15*u-.15*u*u
    shot(1453,[0,1.66+.014*Math.sin(19*t),34.3-14.1*b,.245+.245*v,0],68+4*v,90+4*v)
    if(n>=370&&n<461)card('AN IMAGINED SERVICE',['The last morning','of Byzantium.'],370,461)
  }else if(j<12){
    const year=[537,1453,2026][j-9],b=(n-480)/135
    shot(year,[0,1.65,18,.472,0],74-9*b,96-9*b,92)
    card('SAME SPOT   /   THREE ERAS',[year===2026?'Today':String(year)],shots[j],shots[j+1],'jump')
  }else{
    shot(2026,[121+u*.65,1.88+.21*v,33+5.3*u,.266,1.628-.041*u],61,81,84)
    card('THE LAST DAWN',['Which year would','you choose?'],615,720,'finish')
  }
 }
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
       frame(n)
       const data=await new Promise(ok=>film.toBlob(ok,'image/jpeg',.961))
       const name=label+'-'+String(n+(test?9000:0)).padStart(4,'0')
       const response=await fetch('/__frame',{method:'POST',headers:{'X-Frame':name},body:data})
       if(!response.ok)throw Error('Capture failed at '+name)
       spool=await response.text()
       if(n%15===0||test)status.value=name+' · '+spool
     }
   }
   status.value='Saved '+(test?times.length:frames)*2+' frames in '+spool
  }catch(e){status.value=String(e);console.error(e)}
  finally{controls.forEach(b=>b.disabled=false);light.resize('auto',1,1984,1116)}
 }
 button('Proof',()=>exportCut(true))
 button('Render movie',()=>exportCut(false))
 document.getElementById('bar').addEventListener('click',()=>{film.hidden=true},true)
}
