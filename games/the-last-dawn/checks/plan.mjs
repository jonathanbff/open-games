import { writeFileSync, readFileSync } from 'node:fs'
import { Model } from '../src/model.js'
import { basilica } from '../src/basilica.js'
import { dress } from '../src/furnish.js'
import {justinian} from '../src/justinian.js'
import {mosque} from '../src/mosque.js'
import {lateAmbo} from '../src/chronology.js'
const shell=new Model()
basilica(shell)
for(const year of [537,1453,2026]){
const first=year===537,modern=year===2026
const period=first?'CONSTANTINOPLE     ·     537':modern?'ISTANBUL     ·     TODAY':'CONSTANTINOPLE     ·     29 MAY 1453'
const extra=new Model()
if(first)justinian(extra)
else if(modern)mosque(extra)
else{dress(extra);lateAmbo(extra)}
const paper='#f6f2e9',ink='#283039',accent='#93451e',blue='#2c6266'
function path(d,line,width=.2,fill='none',extra=''){
 return '<path d="'+d+'" stroke="'+line+'" stroke-width="'+width+'" fill="'+fill+'" '+extra+'/>'
}
function text(x,y,copy,sz=1.84,color=ink,ff='Arial',anchor='middle'){
 return '<text x="'+x+'" y="'+y+'" fill="'+color+'" font-family="'+ff+'" font-size="'+sz+'" text-anchor="'+anchor+'">'+copy+'</text>'
}
function plan(cx,level){
 let s='<g transform="translate('+cx+' 524) scale(7.22)">'
 s+=path('M-33 38.4V-35H-8A8 8 0 0 1 8 -35H33V44H-33V40.2',ink,.57,'#fffdf8')
 if(level)s+=path('M-16 -16V16Q-23 27 -8 30H8Q23 27 16 16V-16Q23 -27 8 -30H-8Q-23 -27 -16 -16Z','none',0,'#e4dfd4')
 s+='<circle cx="0" cy="0" r="15.935" stroke="#b59565" stroke-width=".19" stroke-dasharray=".8 .45" fill="none"/>'
 for(const m of [shell,extra]){
 if(m===extra)s+='<g class="additional">'
 for(const {x,z,w,d,c,s:sn,y,height} of m.bounds){
   if(y>level||y+height<=level||w<.38&&d<.38)continue
   s+='<rect x="'+(-w)+'" y="'+(-d)+'" width="'+(2*w)+'" height="'+(2*d)+'" fill="'+(w>5&&d>5?'#c6b08b':ink)+'" transform="translate('+x+' '+z+') rotate('+(-Math.atan2(sn,c)*180/Math.PI)+')"/>'
 }
 if(m===extra)s+='</g>'
 }
 s+=path('M-32.8 38.45H-35.5L-35.75 38A4.85 4.85 0 1 0 -39.25 40.5H-32.8',ink,.37)
 s+='<circle cx="-39.25" cy="35.65" r="2.49" fill="'+ink+'"/>'
 const route=level?'M-35.55 36V39.12H28.5V5H20V8.45':'M0 39.24H-39.25A3.65 3.65 0 1 1 -35.6 35.65'
 s+=path(route,blue,.43,'none','stroke-dasharray=".95 .43"')
 if(!level){
   s+=path(modern?'M0 39.24V-22.6':'M0 39.24V2H2.28V-11H0V-20.2',accent,.45,'none','stroke-dasharray="1 .5"')
   s+=text(0,-28.5,modern?'Mihrab':'Sanctuary',1.75)
   if(modern){
     s+=path('M-10 -3l4.25 -7.95m-1.65 .97 1.65 -.97 .25 1.92',blue,.35)
     s+=text(-9,-.25,'Qibla',1.6,blue)
   }
   if(!first){
   s+=path('M5.38 -13.27h5.65v5.65H5.38Z',accent,.23,'#e4d3b4')
   s+='<circle cx="8.2" cy="-10.44" r="1.4" fill="'+accent+'"/>'
   s+=text(8.2,-2.2,'Omphalion',1.42,accent)
   }
   s+=text(7,5,'Nave',2.65,ink,'Georgia')
   s+=text(-23,42.65,'Narthex',1.66)
   s+=text(11,42.65,'Entrance',1.66,accent)
   s+='<circle cy="39.24" r=".75" fill="'+accent+'"/>'
 }else{
   s+=text(0,-1,'Open to the nave',2.43,ink,'Georgia')
   s+=text(0,42.3,'West gallery',1.66,blue)
   s+=path('M28.5 5H27.1V-29.4',blue,.39,'none','stroke-dasharray=".92 .46"')
   if(!first){
   s+=path('M19.41 -34.4H24M26 -34.4H30.59',accent,.63)
   s+=text(25,-31.61,'Imperial donors',1.57,accent)
   s+=path('M16.5 9.6H23.5',accent,.58)
   s+=text(20,-.37,'Deësis',1.85,accent)
   }else s+=text(25,-31.61,'East bay',1.57,accent)
 }
 s+=text(0,modern?-38.65:-37,'Apse',1.73)
 s+=text(-39.25,28.68,'Ramp',1.66,blue)
 for(const side of [-1,1])s+='<g transform="translate('+(29.82*side)+' -11) rotate(-90)">'+text(0,0,(side<0?'North':'South')+(level?' gallery':' aisle'),1.8)+'</g>'
 s+=path('M-33 -37v-2h21m24 0h21v2',ink,.16)
 s+=text(-22,-40.1,'66 m across aisles',1.48)
 s+=text(0,47.8,level?'Upper gallery  /  +12 m':'Pavement  /  ±0 m',2.7,ink,'Georgia')
 return s+'</g>'
}
const out='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1360 980" width="1360" height="980"><rect width="1360" height="980" fill="'+paper+'"/>'+
 text(65,64,'THE LAST DAWN    /    HAGIA SOPHIA',16,accent,'Arial','start')+
 text(65,119,'From the Imperial Door to the galleries',43,ink,'Georgia','start')+
 text(1295,65,period,15,ink,'Arial','end')+
 text(1295,112,'Liturgical east is at the top of each plan.',17,ink,'Georgia','end')+
 path('M65 153H1295 M65 901H1295','#b7aa91',1)+plan(377,0)+plan(1022,12)+
 path('M65 938h43',accent,3)+text(120,944,modern?'Mihrab approach':'Sanctuary approach',16,ink,'Arial','start')+
 path('M330 938h43',blue,3)+text(385,944,'South gallery route',16,ink,'Arial','start')+
 text(1295,944,'Model dimensions   ·   Dome span 31.87 m   ·   Crown '+(first?'c. 49 m':'55.60 m'),16,ink,'Arial','end')+'</svg>'
const suffix=year===1453?'':'-'+year
writeFileSync('notes/plan'+suffix+'.svg',out)
if(!suffix)continue
let section=readFileSync('notes/section.svg','utf8').replace('CONSTANTINOPLE     ·     29 MAY 1453',period)
if(first){
 section=section.replaceAll(' 12.35 0',' 6.11 0').replace('55.60 m','c. 49 m')
   .replace('M649 191H1192','M649 257H1192').replace('1184 191V775M1176 199L1192 183','1184 257V775M1176 265L1192 249')
   .replace('Schematic section','Inferred first dome').replace('40 dome windows','Inferred window ring')
   .replace(/M22\.8 0V\.4H35[^"]+/, 'M22.8 0V.4H35M23 .4V4.1H24V.4M29 .4V6.6H34V.4M28 6.6L31.5 9.2L35 6.6ZM1 0L4 1.6H6L9 0M4 1.6V5H6V1.6M8.9 .7H22.8')
}else section=section.replace('Sanctuary','Mihrab').replace(/M22\.8 0V\.4H35[^"]+/, 'M31.6 0V.55H42M38 .55V7H40V.55M21 0L27 5.4H29V0M27 5.4L28 8.9L29 5.4M0 55.5V6.6M-4.5 6.6H4.5L0 9Z')
writeFileSync('notes/section'+suffix+'.svg',section)
}

