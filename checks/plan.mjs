import { writeFileSync } from 'node:fs'
import { Model } from '../src/model.js'
import { basilica } from '../src/basilica.js'
import { dress } from '../src/furnish.js'
const m=new Model()
basilica(m);dress(m)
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
 for(const {x,z,w,d,c,s:sn,y,height} of m.bounds){
   if(y>level||y+height<=level||w<.38&&d<.38)continue
   s+='<rect x="'+(-w)+'" y="'+(-d)+'" width="'+(2*w)+'" height="'+(2*d)+'" fill="'+(w>5&&d>5?'#c6b08b':ink)+'" transform="translate('+x+' '+z+') rotate('+(-Math.atan2(sn,c)*180/Math.PI)+')"/>'
 }
 s+=path('M-32.8 38.45H-35.5L-35.75 38A4.85 4.85 0 1 0 -39.25 40.5H-32.8',ink,.37)
 s+='<circle cx="-39.25" cy="35.65" r="2.49" fill="'+ink+'"/>'
 const route=level?'M-35.55 36V39.12H28.5V5H20V8.45':'M0 39.24H-39.25A3.65 3.65 0 1 1 -35.6 35.65'
 s+=path(route,blue,.43,'none','stroke-dasharray=".95 .43"')
 if(!level){
   s+=path('M0 39.24V-20.2',accent,.45,'none','stroke-dasharray="1 .5"')
   s+=text(0,-28.5,'Sanctuary',1.75)
   s+=path('M5.38 -13.27h5.65v5.65H5.38Z',accent,.23,'#e4d3b4')
   s+='<circle cx="8.2" cy="-10.44" r="1.4" fill="'+accent+'"/>'
   s+=text(8.2,-5.67,'Omphalion',1.42,accent)
   s+=text(7,5,'Nave',2.65,ink,'Georgia')
   s+=text(-23,42.65,'Narthex',1.66)
   s+=text(11,42.65,'Entrance',1.66,accent)
   s+='<circle cy="39.24" r=".75" fill="'+accent+'"/>'
 }else{
   s+=text(0,-1,'Open to the nave',2.43,ink,'Georgia')
   s+=text(0,42.3,'West gallery',1.66,blue)
   s+=path('M28.5 5H27.1V-29.4',blue,.39,'none','stroke-dasharray=".92 .46"')
   s+=path('M19.41 -34.4H24M26 -34.4H30.59',accent,.63)
   s+=text(25,-31.61,'Imperial donors',1.57,accent)
   s+=path('M16.5 9.6H23.5',accent,.58)
   s+=text(20,3.51,'Deësis',1.85,accent)
 }
 s+=text(0,-37,'Apse',1.73)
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
 text(1295,65,'CONSTANTINOPLE     ·     29 MAY 1453',15,ink,'Arial','end')+
 text(1295,112,'Liturgical east is at the top of each plan.',17,ink,'Georgia','end')+
 path('M65 153H1295 M65 901H1295','#b7aa91',1)+plan(377,0)+plan(1022,12)+
 path('M65 938h43',accent,3)+text(120,944,'Sanctuary approach',16,ink,'Arial','start')+
 path('M330 938h43',blue,3)+text(385,944,'South gallery route',16,ink,'Arial','start')+
 text(1295,944,'Model dimensions   ·   Dome span 31.87 m   ·   Crown 55.60 m',16,ink,'Arial','end')+'</svg>'
writeFileSync('notes/plan.svg',out)

