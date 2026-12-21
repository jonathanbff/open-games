import '@fontsource/cinzel/latin-500.css'
import '@fontsource/cinzel/latin-600.css'
import '@fontsource-variable/manrope/index.css'
import {ease,end} from './trailerShots.js'
const {sin,cos,PI,max,min,pow}=Math
const seal=new Image();seal.src='/seal.svg'
export const fonts=()=>Promise.all([document.fonts.load('500 110px Cinzel'),document.fonts.load('600 110px Cinzel'),document.fonts.load('650 32px "Manrope Variable"'),seal.decode()])
export function overlay(c,n,s,tall,cover=false){
 const {width:w,height:h}=c.canvas
 const {j,u,m,len,year}=s
 c.save()
 c.scale(w/(tall?1080:1920),h/(tall?1920:1080))
 const W=tall?1080:1920,H=tall?1920:1080,X=W/2
 const center=(txt,y,px,tracking,color,weight=500,face='Cinzel',limit=W*.91)=>{
    c.save()
    c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
    c.font=weight+' '+px+'px '+face
    c.letterSpacing=tracking+'px'
    const L=c.measureText(txt).width
    c.translate(X+tracking*.5,y)
    c.scale(min(1,limit/L),1)
    c.fillText(txt,0,0)
    c.restore()
 }
 const shade=(amount,col='#05090e')=>{c.save();c.globalAlpha*=amount;c.fillStyle=col;c.fillRect(0,0,W,H);c.restore()}
 function flourish(y,inner,outer,a){
    for(const dir of [-1,1]){
      const fade=c.createLinearGradient(X+dir*inner,0,X+dir*outer,0)
      fade.addColorStop(0,'#ffe9ae');fade.addColorStop(1,'#d0934300')
      c.fillStyle=fade
      c.fillRect(X+dir*inner,y,(outer-inner)*dir*ease(a),1.65)
      c.save();c.translate(X+dir*(inner-8),y+1);c.rotate(.7854);c.fillStyle='#edbf7f';c.fillRect(-2.8,-2.8,5.6,5.6);c.restore()
    }
 }
 if(!cover&&(j===1||j===3||j===5)){
    const current=n-s.start,fade=ease((current+1)/8)*ease((len-current)/9)
    const g=c.createLinearGradient(0,.39*H,0,H)
    g.addColorStop(0,'#050a1200');g.addColorStop(.51,'#05071492');g.addColorStop(.8,'#050913d5');g.addColorStop(1,'#03070cb3')
    c.save();c.globalAlpha=fade;shade(1,g)
    const baseline=tall?H*.693:H*.771
    c.shadowColor='#050100cc';c.shadowBlur=19;c.shadowOffsetY=4
    const location=year===2026?'ISTANBUL':'CONSTANTINOPLE'
    const t=year===2026?'TODAY':String(year)
    center(location,baseline-(tall?128:91),tall?35:28,8+3*m,'#ffe4b0',650,'"Manrope Variable"',.83*W)
    center(t,baseline+5-5*m,(tall?151:108)*(year===2026?.78:1),13+11*m,'#fff3dc')
    const r=year===2026?(tall?283:224):(tall?220:177)
    flourish(baseline-4,r,r+179,m*2+.45)
    c.restore()
 }
 if(j===19||cover){
   const t=cover?44:n-s.start
   if(cover){
     const g=c.createLinearGradient(0,H*.265,0,H)
     g.addColorStop(0,'#08091200');g.addColorStop(.33,'#060a1527')
     g.addColorStop(.61,'#070c19bd');g.addColorStop(.88,'#070b14f4');g.addColorStop(1,'#030508')
     shade(1,g)
   }else shade(.71+.12*m)
   const ink=c.createRadialGradient(X,H*.42,1,X,H*.5,W*.62)
   ink.addColorStop(0,'#471e0410');ink.addColorStop(.45,'#060b1429');ink.addColorStop(1,'#000409cc');shade(.99,ink)
   c.save()
   c.globalAlpha=ease((t+3)/10)
   const factor=cover?(tall?.839:.692):1+.074*(1-ease(t/26))-.036*m
   c.translate(X,H*(cover?(tall?.694:.754):.5));c.scale(factor,factor);c.translate(-X,-H*.5)
   const glint=ease((t-4)/73)
   function gold(str,y,size,tracking){
      c.save()
      const g=c.createLinearGradient(0,-.51*size,0,.45*size)
      for(const [pos,col] of [[0,'#ac6b31'],[.23,'#ffdda1'],[.465,'#ffefc8'],[.528,'#e3ae65'],[.908,'#ae6d32'],[1,'#ffce81']])g.addColorStop(pos,col)
      c.shadowColor='#d27625a7';c.shadowBlur=22
      const w=tall?W*.812:W*.821
      center(str,y+.9,size,tracking,g,600,'Cinzel',w)
      c.shadowBlur=0
      const sh=c.createLinearGradient(-.76*W+1.52*W*glint-.19*W,-.22*size,-.76*W+1.52*W*glint+.19*W,.26*size)
      sh.addColorStop(0,'#fffcd500');sh.addColorStop(.53,'#fffcd5e3');sh.addColorStop(1,'#fffcd500')
      center(str,y-.55,size,tracking,sh,600,'Cinzel',w)
      c.restore()
   }
   const crest=tall?133:105,sy=H*(tall?.219:.198)
   if(!cover)c.drawImage(seal,X-crest*.5,sy-crest*.55,crest,crest*1.1)
   const small=H*(tall?.313:.36)
   center('THE',small,tall?58:46,19,'#ffda99',500)
   flourish(small-1,tall?122:116,tall?320:355,t/24+.2)
   if(tall){
     gold('LAST',H*.428,216,18)
     gold('DAWN',H*.544,216,15)
   }else gold('LAST DAWN',H*.535,193,21)
   c.globalAlpha*=ease((t-9)/16)
   center('WALK THROUGH TIME',H*(tall?.673:.728),tall?33:29,8.4+2*m,'#ffdda6',650,'"Manrope Variable"',W*.77)
   c.restore()
   c.save()
   c.globalCompositeOperation='screen'
   for(let i=0;i<144;i++){
     const x=(i*6719.832+12*sin(i*24+u*3)+u*34)%W,y=(i*1251.39+H-u*(58+116*(i%7)/6))%H
     const r=.49+1.6*(.5+.5*sin(i*671.27)),a=(.44+.41*sin(i*134+t*.059))*ease((t+2)/16)
     c.fillStyle='rgba(255,169,66,'+a+')';c.beginPath();c.ellipse(x,y,r*.7,r*1.13,.38,0,2*PI);c.fill()
   }
   c.restore()
   shade(ease((n-end+19)/18),'#000205')
 }
 if(j===0)shade(.4*(1-u))
 if([15,135,255,375,495,615,727,808].includes(s.start)&&n-s.start<7)shade((j===19?.185:.092)*pow(1-(n-s.start)/7,3),'#ffce91')
 c.restore()
}

