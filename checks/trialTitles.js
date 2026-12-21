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

