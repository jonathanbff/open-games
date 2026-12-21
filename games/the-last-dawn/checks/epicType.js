import '@fontsource/cinzel/latin-600.css'
import '@fontsource/cinzel/latin-700.css'
import '@fontsource-variable/manrope/index.css'
import {ease} from './epicPath.js'
const seal=new Image();seal.src='/seal.svg'
export const loadFonts=()=>Promise.all([document.fonts.load('600 108px Cinzel'),document.fonts.load('700 110px Cinzel'),document.fonts.load('800 70px "Manrope Variable"'),document.fonts.load('680 38px "Manrope Variable"'),seal.decode()])
const {sin,cos,PI,min,max,pow}=Math
const W=1080,H=1920,X=540

// Feathered travelling exposure. Keep both full renders of the same lens
// in register while skylight washes down the masonry.
const plate=document.createElement('canvas'),overlay=document.createElement('canvas')
export function dissolve(c,s,reveal){
 const {width:w,height:h}=c.canvas
 for(const layer of [plate,overlay])if(layer.width!==w||layer.height!==h){layer.width=w;layer.height=h}
 const a=plate.getContext('2d'),b=overlay.getContext('2d')
 a.drawImage(c.canvas,0,0)
 reveal()
 b.drawImage(c.canvas,0,0)
 const y=h*(s.mix*1.86-.43)
 b.save();b.globalCompositeOperation='destination-in'
 const g=b.createLinearGradient(.2*w,y-.25*h,.48*w,y+.25*h)
 g.addColorStop(0,'#000');g.addColorStop(.5,'#000a');g.addColorStop(1,'#0000')
 b.fillStyle=g;b.fillRect(0,0,w,h);b.restore()
 c.drawImage(plate,0,0);c.drawImage(overlay,0,0)
 c.save();c.globalCompositeOperation='screen'
 const f=c.createLinearGradient(.2*w,y-.31*h,.48*w,y+.31*h)
 for(const [p,rgba] of [[0,'#fde99100'],[.38,'#f8b96229'],[.49,'#ffeaca8c'],[.56,'#f7eab75f'],[1,'#ffd17f00']])f.addColorStop(p,rgba)
 c.fillStyle=f;c.fillRect(0,0,w,h);c.restore()
}
// Optical shutter extensions at the fastest changes in screen direction.
// Frames come from actual camera samples. Only the light trails use this plate.
function shutter(c,t){
 const w=c.canvas.width,h=c.canvas.height
 const arcs=[[12.25,.195,-1,.05,.005],[14.25,.18,1,-.08,.03],
 [18.25,.208,1,-.15,.07],[19.25,.124,0,-.44,.16],
 [20.25,.116,.4,.5,.18],[21.25,.147,0,-.04,.38],[21.75,.125,-1,0,.06],
 [22.75,.174,0,0,.45],[24.25,.148,0,.08,.19],[34.25,.152,-.8,0,-.14],[36.25,.17,0,.4,.095]]
 for(const [at,d,dx,dy,zoom] of arcs){
   if(Math.abs(t-at)>d)continue
   const a=(1-Math.abs(t-at)/d)**2.7
   if(plate.width!==w||plate.height!==h){plate.width=w;plate.height=h}
   const temp=plate.getContext('2d');temp.drawImage(c.canvas,0,0)
   c.save()
   c.translate(w*.5,h*.49)
   for(let i=1;i<=14;i++){
     const p=i/14*a*(t>=at?1:-1),scale=1+.046*a+p*zoom
     c.globalAlpha=.21*(1-i/17)
     c.drawImage(plate,-scale*w*.5+p*dx*w*.14,-scale*h*.49+p*dy*h*.1,scale*w,scale*h)
   }
   c.restore()
 }
}
export function graphics(c,s,poster=false,options={}){
 const {pt=false,cta}=options
 if(!poster)shutter(c,s.t)
 const {t,j}=s,k=c.canvas.width/W
 c.save();c.scale(k,k)
 const paint=(alpha,g)=>{c.save();c.globalAlpha*=min(1,max(0,alpha));c.fillStyle=g;c.fillRect(0,0,W,H);c.restore()}
 function matte(alpha,y=1245){
    const g=c.createLinearGradient(0,y-455,0,y+520)
    for(const [p,a] of [[0,0],[.19,.13],[.37,.65],[.5,.85],[.66,.77],[1,0]])g.addColorStop(p,'rgba(4,7,14,'+a+')')
    paint(alpha,g)
 }
 function txt(str,y,px,style,tracking=0,fit=846,face='Manrope Variable',bold=800,x=X){
   c.save();c.fillStyle=style;c.font=bold+' '+px+'px "'+face+'"'
   c.textAlign='center';c.textBaseline='middle';c.letterSpacing=tracking+'px'
   const wd=c.measureText(str).width
   c.translate(x+tracking*.5,y);c.scale(min(1,fit/wd),1);c.fillText(str,0,0);c.restore()
 }
 function gold(str,y,size,track,progress,fit=866){
   c.save()
   c.translate(0,y)
   const g=c.createLinearGradient(0,-size*.4,0,size*.42)
   for(const [at,col] of [[0,'#d98f3b'],[.17,'#ffc66e'],[.36,'#fff2ba'],[.53,'#ffdfa1'],[.59,'#e2b168'],[.93,'#c27a31'],[1,'#ffe79e']])g.addColorStop(at,col)
   c.shadowColor='#090505cc';c.shadowBlur=12*k;c.shadowOffsetY=6*k
   txt(str,0,size,g,track,fit,'Cinzel',700)
   const shift=progress*1600-800,sh=c.createLinearGradient(X+shift-223,-size*.54,X+shift+223,size*.43)
   sh.addColorStop(0,'#fff9d000');sh.addColorStop(.5,'#fffbe7f1');sh.addColorStop(1,'#fff0b000')
   c.shadowColor='#ffba4180';c.shadowBlur=23*k;c.shadowOffsetY=0;txt(str,-1.5,size,sh,track,fit,'Cinzel',700);c.restore()
 }
 function title(y,f,p){
   c.save();c.translate(X,y);c.scale(f,f);c.translate(-X,0)
   c.drawImage(seal,489,-340,102,112)
   txt('THE',-167,52,'#ffe6b4',18,370,'Cinzel',600)
   for(const d of [-1,1]){
     const g=c.createLinearGradient(X+108*d,0,X+321*d,0);g.addColorStop(0,'#e7bf78');g.addColorStop(1,'#d9915100')
     c.fillStyle=g;c.fillRect(X+110*d,-167,d*221,2);c.save();c.translate(X+110*d,-166);c.rotate(PI/4);c.fillRect(-4,-4,8,8);c.restore()
   }
   gold('LAST',0,221,17,p);gold('DAWN',205,221,13,p-.065)
   c.restore()
 }

 function motes(alpha,dt){
   c.save();c.globalCompositeOperation='screen'
   for(let i=0;i<165;i++){
      const x=(i*163.14+1048+17*sin(i*24+dt*.81)+dt*12)%W,y=(i*714.319+H*3-dt*(43+145*(i%7)/6))%H
      const r=.36+2.61*(.5+.5*sin(i*613.27)),a=(.41+.36*sin(i*134+t*2.4))*alpha
      c.fillStyle='rgba(255,183,85,'+a+')';c.beginPath();c.ellipse(x,y,r*.67,r*1.36,.38,0,2*PI);c.fill()
   }
   c.restore()
 }
 if(poster){
    const g=c.createLinearGradient(0,534,0,H)
    g.addColorStop(0,'#03071000');g.addColorStop(.56,'#040912d6');g.addColorStop(1,'#060910ec')
    paint(1,g);title(1100,.908,.4)
    txt(pt?'C O N S T A N T I N O P L A   ·   1 4 5 3':'C O N S T A N T I N O P L E   ·   1 4 5 3',1462,31,'#ffe2ac',1,821,'Cinzel',600)
    motes(1,1)
    c.restore();return
 }
 function glow(dt,dx,dy,w,strength){
    if(Math.abs(dt)>1.1)return
    c.save();c.globalCompositeOperation='screen'
    const a=pow(1-Math.abs(dt)/1.1,2)*strength
    c.translate(dx+dt*270,dy-dt*139);c.rotate(-.116)
    for(const [ry,mul] of [[1,1],[.156,.51],[.011,.58]]){
      c.save();c.scale(1,ry)
      const g=c.createRadialGradient(0,0,0,0,0,w)
      for(const [p,col] of [[0,'#fffbe4'],[.09,'#ffedb6d1'],[.27,'#ffa75688'],[.68,'#ff633326'],[1,'#fc5d3700']])g.addColorStop(p,col)
      c.globalAlpha=a*mul;c.fillStyle=g;c.fillRect(-w,-w,w*2,w*2);c.restore()
    }
    c.restore()
 }
 glow((t-8.2)/.58,820,493,1640,.52)
 glow((t-16.25)/.46,149,731,1360,.63)
 glow((t-20.25)/.24,900,676,1522,.52)
 glow((t-28.84)/.38,274,790,690,.32)
 glow((t-32.25)/.34,123,1293,1004,.51)
 glow((t-36.25)/.37,1005,737,1051,.64)
 if(t>23.98&&t<24.74)paint(.51*(1-ease(Math.abs(t-24.25)/(t>24.25?.49:.27))),'#03060c')
 if(j===1){
    const al=ease((t-8.45)/.67)*ease((12.1-t)/.59)
    matte(al*.65,1292);c.save();c.globalAlpha=al
    c.shadowColor='#0a0a0d';c.shadowBlur=10*k
    txt(pt?'CONSTANTINOPLA':'CONSTANTINOPLE',1245,64,'#fff6de',6+3*s.u,845,'Cinzel',600)
    txt(pt?'29 DE MAIO DE 1453':'29 MAY 1453',1334,42,'#ffdd99',pt?5.6:8,631,'Cinzel',700)
    c.restore()
 }
 if(t>39.71){
    const dt=t-40.25,al=ease((dt+.54)/.59)
    const g=c.createRadialGradient(X,940,0,X,940,1430)
    g.addColorStop(0,'#090913ef');g.addColorStop(.54,'#060814ce');g.addColorStop(1,'#03050bb9')
    paint(al,g)
    c.save();c.globalAlpha=ease((dt+.116)/.43)
    title(cta?773:924,(cta?.91:1)*(1.04-.063*ease((dt+.12)/.81)-.016*dt),ease((dt-.09)/2.08))
    c.restore()
    motes(al,max(0,dt+.54))
    glow(dt/.5,260,955,1094,.55)
    if(cta)cta(c,dt,pt)
    paint(ease((t-(cta?43.58:43.31))/(cta?.41:.68)),'#000')
 }
 c.restore()
}

