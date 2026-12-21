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

