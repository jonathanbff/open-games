// A small-scale sculptural reading of the pyramidion and offering panel.
// The figures are period subjects, not a facsimile of an Egyptian text.
import {PI,sin,cos} from './model.js'
const dark=0x603d34,edge=0xd59676
export function summit(m){
  function plane(top){
    const local=(x,y,d)=>[x,y,(top?.844-.844*(y-24.06)/1.49:1.24-.396*(y-5.9)/18.16)+d]
    const rule=(path,w=.018)=>{
      for(let i=1;i<path.length;i++){
        const [x,y]=path[i-1],[X,Y]=path[i],q=w/(Math.hypot(x-X,y-Y)||1)
        for(const s of [-1,1]){
          m.surface(1,1,(u,v)=>local(x+(X-x)*u+s*v*q*(y-Y),y+(Y-y)*u+s*v*q*(X-x),.007+.012*v),'plain',s===1?dark:edge)
        }
      }
    }
    const oval=(x,y,w,h,b=.012)=>rule(Array.from({length:19},(_,j)=>[x+w*cos(j*PI/9),y+h*sin(j*PI/9)]),b)
    return {rule,oval,person}
  }
  const cap=plane(true)
  cap.rule([[-.731,24.123],[.731,24.123]],.013)
  cap.person(-.238,24.143,1,.679,true,true)
  cap.person(.234,24.143,-1,.681,false,true)
  const front=plane(false)
  for(const [y,w] of [[23.982,.782],[22.064,.836],[22.012,.835]])front.rule([[-w,y],[w,y]])
  for(const s of [-1,1])front.rule([[s*.835,22.012],[s*.779,23.984]])
  front.person(-.467,22.147,1,1.258,true,false)
  front.person(.429,22.147,-1,1.214,false,false)
  front.oval(.367,23.693,.187,.191)
  front.rule([[-.141,22.211],[.086,22.211],[.032,22.62],[.113,22.68],[-.113,22.68],[-.046,22.619],[-.141,22.211]])
  front.oval(0,22.752,.087,.064)
  // The cartouche and signs are schematic. Leave the flanking fields bare.
  front.oval(0,21.189,.31,.759,.021)
  front.rule([[-.258,20.406],[.258,20.406]],.033)
  front.oval(0,21.619,.115,.117)
  front.oval(0,21.619,.016,.014)
  front.rule([[-.202,21.295],[.205,21.295]])
  front.rule([[-.139,20.883],[-.104,21.101],[.113,21.101],[.151,20.883],[-.139,20.883]])
  front.rule([[-.086,20.711],[.09,20.711]])
}
export function steppedPlinth(m,size,y,seed){
  const number=Math.ceil(size/1.18),w=(size-.331)/number
  for(let j=0;j<4;j++)m.at(0,y,0,j*PI/2,()=>{
    for(let i=0;i<number;i++){
      const x=size*.5-w*(i+.5)-.331
      const color=[0xbca38b,0xd7c5aa,0xd3bda1,0xbfb29d,0xe2cfb3][(j*2+seed+i)%5]
      const deep=(i+j+seed)%5===2
      m.box(x,.174,size*.5-.159,w-.014,.354,.365,'stone',color)
      m.box(x,.339,size*.5-.164,w-.012,.044,deep?.354:.428,'stone',color,[0,.003*sin(i),0])
      if(!deep)m.box(x,.301,size*.5+.015,w-.024,.025,.039,'ashlar',0x92795f)
    }
  })
}
