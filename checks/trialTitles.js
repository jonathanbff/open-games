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

