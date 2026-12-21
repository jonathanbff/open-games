import {PI,TAU,sin,cos,rng} from './model.js'
import {carve,lettering,latin,greek} from './stoneCarving.js'

const edge=0xd2baa0,stone=0xeddfc6,worn=0xbdaa91,pale=0xffedd0
const sides=[-1,1]

// Four scenes on the upper and lower plinths, from the factions' side
// clockwise through the sphendone, royal lodge, and starting stalls.
export function theodosianRelief(m,side){
 const b=m.box.bind(m),r=m.rod.bind(m),skin=m.skin.bind(m)
 const detail=rng(341+side)
 function ridge(a,c,w=.014,tint=stone){r(a,c,w,'stone',tint,4)}
 // Weathered recesses behind the court and the lower gallery.
 b(0,4.037,1.578,2.97,1.817,.024,'stone',0x99836c)
 b(0,4.001,1.623,3.25,.148,.106,'stone',stone)
 for(const s of sides){
   b(1.514*s,4.075,1.616,.122,2.003,.145,'stone',edge)
   b(.509*s,4.472,1.639,.085,.86,.094,'stone',stone)
   b(.509*s,4.842,1.655,.152,.102,.128,'stone',pale)
   ridge([.588*s,4.873,1.705],[0,5.061,1.705],.052,pale)
 }
 // Three-dimensional diagonal lattice, interrupted by the central arch.
 for(let i=0;i<18;i++){
   const x=-1.467+i*.163
   for(const s of sides)ridge([x,4.001-.061*s,1.682],[x+.16,4.001+.061*s,1.682],.009,worn)
 }
 for(const y of [3.921,4.082])b(0,y,1.66,3,.026,.108,'stone',pale)
 // The emperor holds up the wreath on the face towards the palace.
 for(const s of sides){
   for(let i=0;i<3;i++)carve(m,s*(.716+.285*i),4.172,1.588,.252,.635+.061*detail(),-s*.22,'bust')
   for(let i=0;i<3;i++)carve(m,s*(.699+.293*i),4.008,1.662,.25,.536+.034*detail(),-s*.25,'bust')
   if(side!==0)carve(m,.302*s,4.062,1.59,.212,.595,-.08*s,'robe')
 }
 if(side===0){
   for(const x of [-.314,-.105,.105,.314])carve(m,x,4.064,1.591,.196,Math.abs(x)>.21?.654:.749,0,'robe',true)
 }else carve(m,0,4.064,1.596,.328,.767,.028,side===2?'raised':'robe',true)
 if(side%2===1){
   m.surface(15,1,(u,v)=>[(.21+.083*v)*cos(PI*u),3.611+(.21+.083*v)*sin(PI*u),1.653],'stone',pale)
   for(const s of sides){
     b(s*.251,3.374,1.635,.088,.492,.077,'stone',stone)
     for(let j=0;j<4;j++)carve(m,s*(.456+j*.277),3.121,1.592,.233,.713+detail()*.044,-s*.15,'robe')
   }
 }else{
   for(const s of sides)for(let j=0;j<5;j++){
     const x=s*(.153+j*.286),h=.648+detail()*.11
     if(side===0)carve(m,x,3.12,1.588,.253,h*.853,-s*.355,'robe')
     else{
       carve(m,x,3.201,1.592,.245,h*.966,-s*.19,'bust')
       carve(m,x,3.128,1.646,.237,h*.614,-s*.13,'robe')
     }
   }
 }
 // Deep bevel / tabula ansata, then Greek to the northwest, Latin to
 // the southeast. The small-scale reliefs illustrate raising and racing.
 const width=side%2===0?3.56:3.884
 b(0,1.997,2.078,width,.929,.044,'stone',side%2?0xb49c83:0xe3d2b4)
 for(const s of sides){
   b(s*width*.5,2.002,2.112,.059,.928,.066,'stone',stone)
   b(0,2+.46*s,2.117,width+.065,.054,.085,'stone',stone)
   if(side%2===0){
     for(const t of sides)ridge([s*1.804,2,2.122],[s*2.014,2+t*.302,2.122],.03,stone)
     b(s*2.014,2,2.105,.046,.633,.074,'stone',stone)
   }
 }
 if(side%2===0){
   lettering(m,side===0?greek:latin,3.38,.812,2,2.1)
   return
 }
 if(side===3){
   for(let i=-7;i<=7;i++){
     b(i*.246,2.291,2.106,.044,.204,.042,'stone',worn)
     b(i*.246,2.395,2.128,.067,.038,.071,'stone',stone)
   }
   b(0,2.423,2.114,3.614,.042,.043,'stone',edge)
   b(-.73,2.113,2.139,2.112,.188,.064,'stone',pale,[0,0,.028])
   // Multiple gangs at windlasses on the lower register.
   for(const s of sides){
     ridge([-.905,2.11+s*.021,2.188],[1.51,1.78+s*.043,2.188],.015)
     for(let i=0;i<4;i++){
       const x=s*(.45+i*.361)
       carve(m,x,1.583,2.108,.174,.354,-s*.395,'robe')
       ridge([x,1.819,2.184],[x+s*.209,1.976,2.177],.016)
     }
   }
   carve(m,1.52,2.074,2.142,.23,.367,-.269,'robe')
 }else{
   b(0,1.972,2.116,3.73,.053,.061,'stone',stone)
   for(const s of sides){
     b(.461*s,2.134,2.156,.056,.317,.064,'stone',pale)
     for(const x of [1.53,1.63,1.73])skin(s*x,2,2.134,[[.043,0],[.017,.216]],'stone',stone,5)
   }
   const chariot=(x,y,cart)=>{
     if(cart){
       m.ring(x-.311,y+.115,2.184,.098,.018,'stone',pale,10,true)
       ridge([x-.407,y+.21,2.184],[x-.069,y+.199,2.184],.028)
     }
     carve(m,x-(cart?.307:0),y+.117,2.1,.112,.204,.19,'robe')
     const n=cart?2:1
     for(let i=0;i<n;i++){
       const X=x+i*.093,z=2.131+(1-i)*.024
       m.sphere(X,y+.166,z,.143,.057,.028,'stone',stone,6)
       ridge([X+.094,y+.183,z],[X+.152,y+.281,z],.037,pale)
       ridge([X+.13,y+.285,z],[X+.21,y+.247,z],.031,pale)
       for(const s of sides){
         ridge([X+.093*s,y+.164,z],[X+.148*s,y+.076,z],.017,pale)
         ridge([X+.148*s,y+.076,z],[X+.201*s,y+.037,z],.014,pale)
       }
     }
   }
   for(const x of [-1.234,-.372,.491,1.353])chariot(x,1.575,true)
   for(const s of sides)chariot(.924*s,2.035,false)
 }
}

