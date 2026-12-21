import '@fontsource/cinzel/latin-600.css'
import '@fontsource/cinzel/latin-700.css'
import '@fontsource-variable/manrope/index.css'
import {ease} from './launchPath.js'
const seal=new Image();seal.src='/seal.svg'
export const loadFonts=()=>Promise.all([document.fonts.load('600 108px Cinzel'),document.fonts.load('700 110px Cinzel'),document.fonts.load('800 70px "Manrope Variable"'),document.fonts.load('680 38px "Manrope Variable"'),seal.decode()])
const {sin,cos,PI,min,max,pow}=Math
const W=1080,H=1920,X=540
function slope(y,s){return -255+1590*s.mix+(960-y)*s.tilt}
// A moving split between two complete renders of identical architecture, with
// light catching in the seam. There is no interpolation of the 3D geometry.
export function rift(c,s,reveal){
 const k=c.canvas.width/1080,top=slope(0,s),bt=slope(H,s)
 c.save();c.beginPath();c.moveTo(0,0);c.lineTo(k*top,0);c.lineTo(k*bt,H*k);c.lineTo(0,H*k);c.closePath();c.clip();reveal();c.restore()
 c.save();c.scale(k,k)
 c.globalCompositeOperation='screen'
 for(const [w,a,col] of [[116,.14,'255,166,34'],[45,.33,'255,199,93'],[10,.78,'255,200,78'],[2.4,1,'255,252,205']]){
   c.save();c.transform(1,0,-s.tilt,1,top,0)
   const g=c.createLinearGradient(-w,0,w,0)
   for(const [at,v] of [[0,0],[.4,a*.45],[.5,a],[.6,a*.45],[1,0]])g.addColorStop(at,'rgba('+col+','+v+')')
   c.fillStyle=g;c.fillRect(-w,0,2*w,H);c.restore()
 }
 for(let i=0;i<248;i++){
   const y=(i*31.7751+H-76*s.t)%H,x=slope(y,s)+16*sin(i*9.623+s.t*4)*(1+4.5*sin(i*3.11)**6)
   c.fillStyle='rgba(255,210,118,'+(.54+.42*sin(83.1*i+s.t*7))+')'
   c.fillRect(x,y,1.83+1.3*sin(i),2+1.17*sin(i*124))
 }
 c.restore()
}
export function graphics(c,s,poster=false,story=false){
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
 function key(letter,at,year,alpha=1,y=1260){
    const dt=t-at,press=ease((dt+.09)/.09)*(1-ease((dt-.08)/.19))
    const zoom=1-.058*press
    const caption=year.length>=6
    c.save();c.globalAlpha*=alpha
    const w=caption?460:278
    c.translate(X-w/2-19,y);c.scale(zoom,zoom)
    const rect=(a,b,r,dy,col)=>{c.beginPath();c.roundRect(-a/2,-b/2+dy,a,b,r);c.fillStyle=col;c.fill()}
    c.shadowColor='#150903bb';c.shadowBlur=20*k
    rect(100,100,20,8,'#473524')
    c.shadowBlur=0;c.translate(0,press*7)
    rect(100,97,19,0,'#ffda8a')
    rect(95,92,17,0,dt>=0?'#ffe0a4':'#16151a')
    txt(letter,-3,58,dt>=0?'#241302':'#ffdb90',0,92,'Manrope Variable',800,0)
    c.restore()
    c.save();c.globalAlpha*=alpha;c.shadowColor='#080701';c.shadowBlur=10*k
    txt(year,y-1,caption?54:102,dt>=0?'#fff4d9':'#ffe9b0',caption?3:1,w,caption?'Manrope Variable':'Cinzel',caption?800:700,X+73);c.restore()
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
 const pap='#fff8eb',amber='#ffda8a'
 if(poster){
    if(j===0){
      matte(.98,1220);paint(.11,'#000812')
      title(1094,.835,.58)
      txt('A PLAYABLE TIME MACHINE',1408,33,pap,5.4,788,'Manrope Variable',800)
    }else{
      const g=c.createLinearGradient(0,680,0,H)
      g.addColorStop(0,'#03071000');g.addColorStop(.56,'#040912dd');g.addColorStop(1,'#060910e7')
      paint(1,g);title(1061,.813,.46)
      txt('PLAY IN YOUR BROWSER',1360,35,pap,4,805)
    }
    c.restore();return
 }
 // Captions and keys sit above the Reels caption stack and away from the right controls.
 function words(a,b,small,main,size=86,y=1253){
   if(t<a||t>=b)return
   const dt=t-a,alpha=ease((dt+(a===0?.12:.047))/.105)*ease((b-t+.005)/.07)
   c.save();c.globalAlpha*=alpha
   const pos=y+13*(1-ease((dt+.024)/.18))
   c.shadowColor='#050711';c.shadowBlur=9*k;c.shadowOffsetY=4*k
   txt(small,pos-59,51,pap,1.1,796,'Manrope Variable',800)
   txt(main,pos+38,size,amber,1.1,834,'Manrope Variable',800)
   c.restore()
 }
 const opacity=(a,b)=>ease((t-a)/.13)*ease((b-t)/.18)
 if(story){
    if(j===20){
       matte(.93);words(0,1.5,'Where would','YOU START?',90)
    }else if(j===21){
       matte(.99)
       txt('HAGIA SOPHIA',1160,37,pap,5.7)
       gold(s.year===2026?'TODAY':String(s.year),1300,147,6,(t%1.5)/1.5,698)
    }else if(j===22){
       matte(.80);txt('1453',1284,112,pap,4,650,'Cinzel',600)
    }else{
       const g=c.createLinearGradient(0,364,0,1820)
       g.addColorStop(0,'#03071000');g.addColorStop(.57,'#040912c7');g.addColorStop(1,'#050910f3')
       paint(1,g)
       c.globalAlpha=ease((t-6.45)/.25)
       title(935,.85-.02*ease((t-6.5)/2.5),ease((t-6.5)/2.07))
       txt('PLAY IN YOUR BROWSER',1278,35,pap,3.5)
    }
    for(const at of [1.5,3,4.5,5.5,6.5])if(t>=at&&t<at+.18)paint(.23*(1-(t-at)/.18)**3,'#ffe0a9')
    c.restore();return
 }
 if(t<10.05)matte(.89*ease((10.05-t)/.32))
 words(0,1.34,'I turned','HAGIA SOPHIA',92)
 words(1.34,2.97,'into a','TIME MACHINE',95)
 if(t>=2.97&&t<6.28){
   key(t<4.13?'F':'Z',4.13,t<4.13?'TODAY':'537',opacity(2.96,6.28),1309)
   const a=t<4.12?'One key takes you':t<5.04?'back to the year':''
   if(a)txt(a,1173,57,pap,0,790)
 }
 if(t>=6.28&&t<7.25){
   key('X',6.66,'1453',opacity(6.28,7.25),1306)
   txt('Another…',1173,55,pap)
 }
 if(t>=7.25&&t<8.68){
    c.save();c.shadowColor='#05080e';c.shadowBlur=15*k
    txt('to Constantinople',1215,82,pap,0,830)
    txt('29 MAY 1453',1327,44,amber,7,790)
    c.restore()
 }
 words(8.68,9.99,'on the morning','IT FELL.',95)
 if(t>14.18&&t<18.85)matte(.77*opacity(14.18,18.85),1260)
 words(14.36,16.45,'And just inside','THOSE DOORS…',78)
 words(16.56,18.84,'you can light','ONE LAST CANDLE.',76)
 if(t>=16.67&&t<18.78){
   const al=opacity(16.67,18.78)
   c.save();c.globalAlpha*=al;c.shadowColor='#030505';c.shadowBlur=16*k
   c.beginPath();c.roundRect(508,1051,64,64,12);c.fillStyle=t<17.56?'#141417cc':'#ffe2a0';c.fill();c.strokeStyle=amber;c.lineWidth=2;c.stroke()
   txt('E',1080,41,t<17.56?amber:'#261807');c.restore()
 }
 if(j===13){
    const dt=t-21,al=ease((dt+.1)/.18)*ease((23.78-t)/.34)
    const g=c.createRadialGradient(X,903,0,X,903,1120)
    g.addColorStop(0,'#080c13cb');g.addColorStop(.5,'#070811ce');g.addColorStop(1,'#03050ce0')
    paint(al,g)
    c.save();c.globalAlpha=al
    title(820,1+.082*(1-ease(dt/.37))-.035*s.u,ease((dt-.05)/1.91))
    c.globalAlpha*=ease((dt-.155)/.24)
    txt('PLAY NOW',1269,54,pap,6.8,680)
    txt('IN YOUR BROWSER',1347,35,amber,4.95,752,'Manrope Variable',680)
    c.restore()
    c.save();c.globalCompositeOperation='screen'
    for(let i=0;i<157;i++){
       const x=(i*163.14+1048+15*sin(i*24+s.u*4)+s.u*34)%W,y=(i*714.319+H-s.u*(82+117*(i%7)/6))%H
       const r=.43+1.87*(.5+.5*sin(i*613.27)),a=(.44+.4*sin(i*134+t*2.4))*al
       c.fillStyle='rgba(255,179,76,'+a+')';c.beginPath();c.ellipse(x,y,r*.7,r*1.16,.38,0,2*PI);c.fill()
    }
    c.restore()
 }
 for(const at of [4.13,6.66,9,11,13,17.59,19,21])if(t>=at&&t<at+.164)paint((at===21?.34:.132)*pow(1-(t-at)/.164,3),'#ffe7ad')
 c.restore()
}

