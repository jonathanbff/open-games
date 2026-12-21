import '@fontsource/cinzel/latin-500.css'
import '@fontsource/cinzel/latin-600.css'
import '@fontsource-variable/manrope/index.css'
import {ease,end} from './firstLightPath.js'
const seal=new Image();seal.src='/seal.svg'
export const fonts=()=>Promise.all([document.fonts.load('500 108px Cinzel'),document.fonts.load('600 110px Cinzel'),document.fonts.load('640 36px "Manrope Variable"'),seal.decode()])
const {sin,cos,PI,min,max}=Math
export function letters(c,n,s,cover=false){
 const X=540,W=1080,H=1920,k=c.canvas.width/W
 c.save()
 c.scale(k,k)
 function shade(strength,color){
   c.save();c.globalAlpha*=Math.min(1,strength);c.fillStyle=color;c.fillRect(0,0,W,H);c.restore()
 }
 function line(str,y,sz,tracking,col,bold=500,face="Cinzel",fit=892){
   c.save()
   c.fillStyle=col;c.font=bold+' '+sz+'px '+face
   c.textAlign='center';c.textBaseline='middle';c.letterSpacing=tracking+'px'
   const wd=c.measureText(str).width
   c.translate(X+tracking/2,y)
   c.scale(min(1,fit/wd),1)
   c.fillText(str,0,0)
   c.restore()
 }
 function gold(str,y,size,track,at,fit=882){
   const g=c.createLinearGradient(0,-size*.42,0,size*.41)
   for(const [pos,col] of [[0,'#b68348'],[.23,'#f3cf94'],[.46,'#fff5d5'],[.54,'#eec582'],[.89,'#bf8040'],[1,'#efc77e']])g.addColorStop(pos,col)
   c.save()
   c.shadowColor='#b2753261';c.shadowBlur=k*16
   line(str,y+1,size,track,g,600,'Cinzel',fit)
   const mid=at*1760-880
   const sh=c.createLinearGradient(mid-215,-size*.45,mid+215,size*.45)
   sh.addColorStop(0,'#fdf3d300');sh.addColorStop(.5,'#fff9dae3');sh.addColorStop(1,'#fff0b500')
   c.shadowBlur=0;line(str,y-.42,size,track,sh,600,'Cinzel',fit);c.restore()
 }
 function rules(y,r,t){
    for(const dir of [-1,1]){
       const x=X+dir*r
       const g=c.createLinearGradient(x,y,x+dir*181,y)
       g.addColorStop(0,'#f8d696');g.addColorStop(1,'#fbc17600')
       c.fillStyle=g;c.fillRect(x+dir*12,y,dir*168*ease(t),1.9)
       c.save();c.translate(x,y);c.rotate(.7854);c.fillRect(-4,-4,8,8);c.restore()
    }
 }
 if(n<91||cover){
   const t=cover?1:ease((n+4)/13)*ease((91-n)/13)
   const g=c.createLinearGradient(0,708,0,1854)
   g.addColorStop(0,'#090e1900');g.addColorStop(.31,'#100e1392');g.addColorStop(.56,'#0c0e15d5');g.addColorStop(1,'#070a16b2')
   c.save();c.globalAlpha=t;shade(1,g)
   const h=cover?1304:1285+15*(1-ease(n/20))
   c.shadowColor='#080816e8';c.shadowBlur=16*k;c.shadowOffsetY=3*k
   line("CONSTANTINOPLE",h,86,4.1+s.m*3.9,'#fff1d7',500,'Cinzel',906)
   c.globalAlpha*=cover?1:ease((n-4)/14)
   line("29 MAY 1453",h+99,38,9+s.m*3,'#ffda98',640,'"Manrope Variable"')
   rules(h+98,212,cover?1:n/30)
   if(cover){c.globalAlpha*=.87;line("THE LAST DAWN",h-99,27,9,'#ffe0a7',640,'"Manrope Variable"')}
   c.restore()
 }else if(s.j===15){
   const t=n-s.start
   shade(.73+.113*s.m,'#030712')
   const radial=c.createRadialGradient(X,940,0,X,940,940)
   radial.addColorStop(0,'#b75b111c');radial.addColorStop(1,'#000207c6')
   shade(1,radial)
   c.save();c.globalAlpha=ease((t+3)/9)
   const factor=1+.09*(1-ease(t/22))-.047*s.m
   c.translate(X,921);c.scale(factor,factor);c.translate(-X,-921)
   c.drawImage(seal,X-68,413,136,150)
   line('THE',646,57,19,'#ffdea5');rules(644,119,.26+t/19)
   const sheen=ease((t-5)/58)
   gold('LAST',858,220,15,sheen)
   gold('DAWN',1090,220,13,sheen-.06)
   c.globalAlpha*=ease((t-6)/17)
   line('HAGIA SOPHIA',1328,36,10+3*s.m,'#ffe3b5',640,'"Manrope Variable"')
   c.restore()
   c.save();c.globalCompositeOperation='screen'
   for(let i=0;i<138;i++){
     const x=(i*5373.56+1068+12*sin(i*24+s.u*3)+s.u*34)%W,y=(i*373.39+H-s.u*(85+100*(i%7)/6))%H
     const r=.57+1.8*(.5+.5*sin(i*691.27)),a=(.44+.39*sin(i*134+t*.059))*ease((t+2)/17)
     c.fillStyle='rgba(255,169,66,'+a+')';c.beginPath();c.ellipse(x,y,r*.67,r*1.15,.38,0,2*PI);c.fill()
   }
   c.restore()
   shade(ease((n-end+17)/15),'#020409')
 }
 if(!cover&&[241,481,541,661,721].includes(s.start)&&n-s.start<6)shade((s.j===15?.15:.091)*(1-(n-s.start)/6)**3,'#ffd99c')
 c.restore()
}

