import {ease} from './epicPath.js'

// Main lines use the same three colors, spacing and shutter cues in both languages.
// The center of the gold roundel in the opening is kept clear of the titles.
const cards=[
 [
  ['POV',['You’re a Christian',85],['history nerd who',85],['learned to code.',92,true]],
  [null,['So you rebuilt',85],['Constantinople.',95,true]]
 ],[
  ['POV',['Você é um',78],['nerd cristão que',87],['aprendeu a programar.',80,true]],
  [null,['Aí você recriou',85],['Constantinopla.',95,true]]
 ],[
  [null,['“How often do you',81],['think about the',81],['Roman Empire?”',96,true]],
  [null,['I rebuilt Constantinople',74,true],['just to go for a walk.',76]]
 ],[
  [null,['“Quantas vezes por',77],['semana você pensa no',73],['Império Romano?”',89,true]],
  [null,['Recriei Constantinopla',74,true],['só pra dar uma volta.',76]]
 ],[
  ['POV',['You wake up in',84],['Constantinople.',95,true]],
  ['MAY 29, 1453',['The city falls today.',85,true]]
 ],[
  ['POV',['Você acorda em',84],['Constantinopla.',95,true]],
  ['29 DE MAIO DE 1453',['A cidade vai cair hoje.',83,true]]
 ]
]
const X=522,W=1080,H=1920
function font(c,px,w=800,space=-1.45,face='Manrope Variable'){
 c.font=w+' '+px+'px "'+face+'"'
 c.letterSpacing=space+'px';c.textAlign='center';c.textBaseline='alphabetic'
}
function type(c,words,px,gilded,limit=855){
 font(c,px)
 const m=c.measureText(words)
 const y=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*.5
 const scale=Math.min(1,limit/m.width)
 c.save();c.scale(scale,1)
 const color=c.createLinearGradient(0,-px*.43,0,px*.47)
 for(const [v,col] of [[0,'#fff0bd'],[.37,'#ffdf95'],[.86,'#ffc66b'],[1,'#ffce80']])color.addColorStop(v,col)
 c.shadowColor='#04030ad9';c.shadowBlur=12*c.canvas.width/W;c.shadowOffsetY=5*c.canvas.width/W
 c.lineWidth=px*.052;c.lineJoin='round';c.strokeStyle='#0507116e';c.strokeText(words,0,y)
 c.shadowBlur=3*c.canvas.width/W;c.shadowOffsetY=0
 c.fillStyle=gilded?color:'#fffaf0';c.fillText(words,0,y)
 c.restore()
}
function rule(c,length,gap){
 for(const sign of [-1,1]){
  c.save();c.scale(sign,1)
  const col=c.createLinearGradient(gap,0,gap+length,0)
  col.addColorStop(0,'#ffe3a4');col.addColorStop(1,'#ffbf4f00')
  c.fillStyle=col;c.fillRect(gap,-1.23,length,2.46)
  c.fillStyle='#ffdf94';c.translate(gap,0);c.rotate(Math.PI/4)
  c.fillRect(-4,-4,8,8);c.restore()
 }
}
function label(c,str){
 const long=str.length>5
 font(c,long?48:53,700,long?4:8,'Cinzel')
 const m=c.measureText(str)
 c.shadowColor='#03060c';c.shadowBlur=11*c.canvas.width/W
 c.fillStyle='#ffdf9c';c.fillText(str,long?2:4,m.actualBoundingBoxAscent*.5)
 rule(c,long?104:158,m.width*.5+24)
}
export function titleHook(c,t,id){
 const second=t>=2.81
 const [tag,...lines]=cards[id][Number(second)]
 const base=second?2.81:0,dt=t-base
 const end=second?5.39:2.81
 const y=second?1218:555
 const alpha=ease((end-t)/(second?.29:.123))
 const back=c.createLinearGradient(0,y-467,0,y+513)
 for(const [a,b] of [[0,0],[.19,.08],[.32,.5],[.44,.79],[.58,.83],[.7,.73],[.865,.23],[1,0]])back.addColorStop(a,'rgba(4,7,16,'+b+')')
 c.save()
 const k=c.canvas.width/W;c.scale(k,k)
 c.globalAlpha=(second?.94*ease((5.55-t)/.43)*ease(dt/.12):.96*ease((end-t)/.16))
 c.fillStyle=back;c.fillRect(0,0,W,H)
 c.restore()
 if(!alpha)return
 c.save();c.scale(k,k);c.globalAlpha=alpha
 c.translate(second?X:540,y+(tag?33:0))
 const spacing=99
 const dyn=second?ease(dt/.235):ease(dt/.39)
 c.scale(1+.014*(1-dyn),1+.014*(1-dyn))
 if(tag){
   c.save();c.translate(0,-(lines.length-1)*spacing/2-91+7*(1-dyn))
   if(second)c.globalAlpha*=ease(dt/.115)
   label(c,tag);c.restore()
 }
 for(const [i,[words,px,accent]] of lines.entries()){
   const s=ease((dt-.032*i+(second?0:.089))/.16)
   c.save()
   c.globalAlpha*=second?s:.97+.03*s
   c.translate(0,spacing*(i-(lines.length-1)*.5)+(second?19:9)*(1-s)-9*(1-alpha))
   type(c,words,px,accent)
   c.restore()
 }
 c.restore()
}
export function callToPlay(c,dt,pt){
 const x=528,entry=ease((dt-.14)/.31),a=ease((dt-.23)/.23)
 if(entry<=0)return
 c.save();c.globalAlpha=entry
 c.translate(x,1114)
 c.save();c.scale(.32+.68*entry,1);rule(c,266,13)
 c.fillStyle='#ffda88';c.rotate(Math.PI/4);c.fillRect(-5,-5,10,10);c.restore()
 c.translate(0,96+14*(1-entry))
 const left=pt?'Comenta':'Comment',right=pt?'pra jogar':'to play'
 const px=pt?66:68
 font(c,px)
 const lw=c.measureText(left).width,rw=c.measureText(right).width
 const num=98
 font(c,num,800,0);const mw=c.measureText('1453').width,gap=19
 const total=lw+gap+mw+gap+rw
 const k=Math.min(1,847/total)
 c.scale(k,k)
 c.save();c.translate(-total/2+lw/2,0);type(c,left,px,false);c.restore()
 c.save();c.translate(total/2-rw/2,0);type(c,right,px,false);c.restore()
 const z=(lw-rw)/2
 c.save();c.translate(z,1)
 const f=1+.087*(1-ease((dt-.18)/.34));c.scale(f,f)
 const halo=c.createRadialGradient(0,0,0,0,0,166)
 halo.addColorStop(0,'#e7972640');halo.addColorStop(1,'#f1a32b00')
 c.fillStyle=halo;c.fillRect(-173,-173,346,346)
 type(c,'1453',num,true)
 c.restore();c.restore()
 c.save()
 c.globalAlpha=a*ease((dt-.31)/.27)
 c.translate(x,1326+7*(1-a))
 font(c,44,680,.26)
 c.fillStyle='#f5dfb8';c.fillText(pt?'Te mando o link no direct.':'I’ll DM you the link.',0,0)
 c.restore()
}

