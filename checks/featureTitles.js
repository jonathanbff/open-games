import {ease} from './epicPath.js'
const X=521,W=1080,H=1920
const milk='#fff6df',sun='#ffda91'
export function titles(c,t,pt,cover){
 if(t>=40.25&&!cover)return
 const k=c.canvas.width/W
 const lang=(en,br)=>pt?br:en
 const scale=(start,end)=>ease((t-start)/.26)*ease((end-t)/.25)
 c.save();c.scale(k,k)
 const label=(words,x,y,px,color=milk,limit=828,track=0,classic=false,bold=800)=>{
    c.save();c.textAlign='center';c.textBaseline='middle'
    c.font=(classic?700:bold)+' '+px+'px "'+(classic?'Cinzel':'Manrope Variable')+'"'
    c.letterSpacing=track+'px'
    c.fillStyle=color;c.translate(x+track/2,y)
    c.shadowColor='#03060acc';c.shadowBlur=11*k;c.shadowOffsetY=4*k
    c.scale(Math.min(1,limit/c.measureText(words).width),1);c.fillText(words,0,0);c.restore()
 }
 function shade(y,r,al=.81){
    const g=c.createLinearGradient(0,y-r,0,y+r)
    for(const [p,a] of [[0,0],[.22,.28],[.405,.91],[.53,1],[.67,.85],[.84,.29],[1,0]])g.addColorStop(p,'rgba(3,7,14,'+al*a+')')
    c.fillStyle=g;c.fillRect(0,y-r,W,r*2)
 }
 function ornament(y){
    c.save();c.translate(X,y)
    for(const side of [-1,1]){
      const g=c.createLinearGradient(0,0,side*235,0)
      g.addColorStop(0,sun);g.addColorStop(1,'#efb14400')
      c.fillStyle=g;c.fillRect(side*21,-1,side*223,2.1)
    }
    c.rotate(Math.PI/4);c.fillStyle=sun;c.fillRect(-6,-6,12,12);c.restore()
 }
 function command(key,words,y=354){
    c.save();c.font='760 37px "Manrope Variable"';c.letterSpacing='3px'
    const wid=Math.min(c.measureText(words).width,670)
    const left=X-(wid+89)/2
    c.fillStyle='#091119d8';c.strokeStyle='#f6cd84';c.lineWidth=2.4
    c.beginPath();c.roundRect(left,y-29,61,58,10);c.fill();c.stroke()
    label(key,left+30.5,y+1,39,sun,54)
    label(words,X+45,y,37,milk,wid,3,false,760)
    c.restore()
 }
 function rail(items,which,y){
    const span=items.length===3?608:747
    c.save();c.translate(X-span/2,y)
    const step=span/(items.length-1)
    c.fillStyle='#fde1ab70';c.fillRect(0,-1,span,2)
    c.fillStyle=sun;c.fillRect(0,-1,step*which,2)
    for(const [i,word] of items.entries()){
       const on=i===which,a=on?9:5
       c.save();c.translate(i*step,0);c.rotate(Math.PI/4)
       if(on){c.shadowBlur=16*k;c.shadowColor='#ffb241';c.strokeStyle=sun;c.lineWidth=1.5;c.strokeRect(-15,-15,30,30)}
       c.fillStyle=on?sun:'#ffedc9';c.fillRect(-a,-a,a*2,a*2);c.restore()
       label(word,i*step,62,on?56:42,on?sun:'#f4ebdb',step*.96,1,false,on?800:660)
    }
    c.restore()
 }
 const church=lang('HAGIA SOPHIA','SANTA SOFIA')
 if(cover){
    shade(1248,604,.91)
    label('THE LAST DAWN',X,1077,43,sun,710,8,true);ornament(1140)
    label(church,X,1241,96,milk,850,3,true)
    label(lang('One spot. Three eras.','Mesmo lugar. Três épocas.'),X,1352,66,sun,822,-1)
 }else if(t<8.2){
    const i=t<2.8?0:t<5.55?1:2
    c.globalAlpha=ease((8.2-t)/.32)
    shade(332,257,.61);shade(1337,412,.82)
    label(church,X,328,55,milk,814,7,true);ornament(395)
    rail([lang('Today','Hoje'),'537','1453'],i,1370)
    const action=ease((t-4.88)/.48)
    c.save();c.globalAlpha*=1-action
    label(lang('One spot. Three eras.','Mesmo lugar. Três épocas.'),X,1250-14*action,79,milk,848,-1.7)
    c.restore()
    c.save();c.globalAlpha*=action;command('Q',lang('SWITCH ERAS','MUDAR DE ÉPOCA'),1250+12*(1-action));c.restore()
 }else if(t<16.25){
    const i=t<10.27?0:t<12.175?1:t<14.14?2:3
    const names=pt?['A construção','A primeira cúpula','O desabamento parcial','Cerca de 6 m mais alta']:['From the foundations','The first dome','Partial collapse','About 6 m higher']
    const a=scale(8.2,16.25)
    c.globalAlpha=a
    shade(1430,339,.89);shade(304,209,.85)
    command('T',lang('CONSTRUCTION HISTORY','HISTÓRIA DA CONSTRUÇÃO'),298)
    label(names[i],X,1350,67,milk,840,-1)
    rail(['532','537','558','562'],i,1440)
 }else if(t<21.75){
    const i=t<18.25?0:t<20.25?1:2
    const names=pt?['Fórum de Constantino','Aqueduto de Valente','Muralhas terrestres']:['Forum of Constantine','Aqueduct of Valens','The land walls']
    c.globalAlpha=scale(16.25,21.75)
    shade(353,313,.84);shade(1367,404,.89)
    command('K',lang('NARRATED TIMELINE','LINHA DO TEMPO NARRADA'),339)
    label(lang('27 events','27 eventos'),X,429,48,sun)
    label(['324–330','373','1453'][i],X,1290,61,sun,600,2,true)
    label(names[i],X,1387,66,milk,827,-1)
    for(let j=0;j<27;j++){
       c.fillStyle=j<=[2,4,20][i]?sun:'#faf0d14c'
       c.fillRect(X-364+j*28-9,1470,18,5)
    }
 }else if(t<26.25){
    c.globalAlpha=scale(21.75,26.25)
    if(t<23.24)command('M',lang('MUSEUM COLLECTION','ACERVO DO MUSEU'),326)
    else command('R',lang('FLIP THE COIN','VIRAR A MOEDA'),326)
    label(lang('Justinian I','Justiniano I'),X,1387,65,milk,815,3,true)
    label(lang('Gold solidus  ·  c. 545–565','Sólido de ouro  ·  c. 545–565'),X,1468,42,sun,828,.25)
    label('Cleveland Museum of Art   /   1968.55',X,1537,31,'#f3e4cb',818,.8,false,620)
 }else if(t<32.25){
    c.globalAlpha=scale(26.25,32.25)
    shade(1380,407,.79);shade(322,261,.69)
    label(church+'   ·   1453',X,331,43,sun,827,4,true)
    const on=t>=28.93
    const title=on?lang('Imagined liturgy','Liturgia imaginada'):lang('Documented features','Elementos documentados')
    label(title,X,1316,69,milk,840,-1)
    command('V',lang('COMPARE VIEWS','ALTERNAR MODOS'),1430)
 }else{
    const i=t<35.85?0:t<37.9?1:2
    const names=pt?['Constantinopla','Hipódromo','Corno de Ouro']:['Constantinople','Hippodrome','Golden Horn']
    c.globalAlpha=scale([32.25,35.85,37.9][i],[35.85,37.9,39.98][i])
    shade(1372,416,.81)
    label(names[i],X,1308,73,milk,842,3,true)
    if(i===0)command('K',lang('CITY MAP  ·  1453','MAPA DA CIDADE  ·  1453'),1422)
    else{ornament(1385);label('1453',X,1447,51,sun,440,5,true)}
 }
 c.restore()
}

