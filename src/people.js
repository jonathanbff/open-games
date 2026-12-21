import * as T from 'three'
import {Model,PI,TAU,sin,cos,rng,v} from './model.js'
const fabric='cloth',flesh='skin',skin=0xc28c69
const dye=[0x603634,0x59504a,0x413833,0x533331,0x2a363e,0x312624,0x423b35,0x5b5950,0x44302e,0x384642]
const mantle=[0x997457,0x3f3935,0x723730,0x584e47,0x323236,0xb5a18a,0x3d302b,0x4c5457,0x574237]
const signs=[-1,1]
// Cross sections of the robes. Pleat amplitude increases towards the hem.
function drape(m,rings,color,phase,steps=32,opening=0){
 m.surface(steps,rings.length-1,(u,t,i,j)=>{
   const [y,rx,rz,z,a,lean=0]=rings[j]
   const theta=opening+u*(TAU-2*opening)
   const f=theta+.11*sin(t*3.+phase)
   const fold=(.65*sin(f*9+phase)+.34*cos(f*15+phase)+.15*sin(f*6+2*t))*a
   return [lean+sin(theta)*(rx+fold),y+.011*cos(theta*3+phase)*a/.04,z+cos(theta)*(rz+fold),u,t]
 },fabric,color)
}
function headMesh(h,k,scarf,seed,shortHair){
 const beard=k===1
 // Facial relief and orthographic texture registered around the brow, nose and lips.
 h.surface(26,23,(u,t)=>{
   const theta=(u-.5)*2.95
   const taper=.69+.31*Math.sin(.18+2.8*t)
   const x=.091*taper*sin(theta),y=(t-.41)*.212
   const shape=(cx,cy,w,d)=>Math.exp(-(((x-cx)/w)**2+((t-cy)/d)**2))
   const nose=.031*shape(0,.409,.014,.148)+.011*shape(0,.362,.023,.039)
   const brow=.009*shape(0,.7,.076,.072)-.009*shape(.034,.61,.026,.054)-.009*shape(-.034,.61,.026,.054)
   const z=.079*taper*cos(theta)+.017+nose+brow+.012*shape(0,.19,.031,.082)+.01*shape(0,.1,.046,.11)
   return [x,y,z,k+.003+.994*u,.008+.98*t]
 },'face')
 const hair=beard?0x302b26:0x231b18
 h.sphere(0,.038,-.047,.097,.128,.096,fabric,hair,16)
 h.sphere(0,.112,-.012,.091,.051,.099,fabric,hair,16)
 if(beard||k===2){
   drape(h,[[-(beard?.176:.104),.018,.019,.044,.007],[-.075,.063,.054,.03,.008],[-.05,.074,.046,.031,.006],[-.021,.081,.02,.028,.004]],hair,seed)
 }
 if(!shortHair){
   // The hood is open at the face and layered over the shoulder cloth.
   h.surface(30,15,(u,t)=>{
     const a=(u-.5)*4.27,scale=1-t*.32
     return [sin(a)*(.126+.004*cos(9*a))*scale,cos(a)*.154*scale+.014-t*.027,.115-.245*t+.019*cos(a)]
   },fabric,scarf)
   drape(h,[[-.305,.237,.178,-.023,.027],[-.231,.213,.148,-.039,.019],[-.144,.158,.128,-.032,.013],[-.044,.126,.134,-.03,.014],[.065,.123,.132,-.03,.006],[.124,.108,.106,-.023,.006],[.161,.076,.073,-.018,.003],[.171,0,0,0,0]],scarf,seed,32,.85)
   h.sphere(0,.075,-.065,.104,.103,.086,fabric,scarf,18)
   h.surface(42,3,(u,t)=>{
     const a=(u-.5)*4.27,r=.132+.004*cos(9*a)
     return [sin(a)*r,cos(a)*.159+.013,.116-.023*t+.019*cos(a),u,t]
   },'brocade',k===1?0x5e5548:0xd7bf9a)
 }else{
   for(let i=0;i<11;i++){
     const f=i*2.4
     h.sphere(sin(f)*.061,.133+.01*cos(i),cos(f)*.062-.022,.036,.035,.031,fabric,hair,9)
   }
 }
}
function arm(m,side,color,y,z,end,elbow){
 const a=[side*.163,y-.183,z],b=elbow||[side*.239,y-.463,z+.036]
 m.rod(a,b,.094,fabric,color,13,.086)
 m.sphere(...a,.096,.105,.093,fabric,color,12)
 m.sphere(...b,.098,.104,.1,fabric,color,11)
 const e=v(...end),dir=e.clone().sub(v(...b)).normalize(),wrist=e.clone().addScaledVector(dir,-.086).toArray()
 m.rod(b,wrist,.098,fabric,color,12,.068)
 const cuff=v(...wrist).addScaledVector(dir,-.037).toArray()
 m.rod(cuff,wrist,.075,'brocade',0xc49373,14,.069)
 m.rod(wrist,end,.039,flesh,skin,10,.035)
 m.sphere(...end,.034,.033,.042,flesh,skin,9)
 m.sphere(end[0]-side*.024,end[1]+.019,end[2]+.016,.018,.015,.032,flesh,skin,9)
 for(let i=0;i<4;i++){
   const tip=e.clone().addScaledVector(dir,.077-.008*Math.abs(i-1.5))
   tip.y+=.015*(i-1.5);tip.x-=side*.016
   m.rod([end[0],end[1]+.015*(i-1.5),end[2]],tip.toArray(),.009,flesh,skin,6,.006)
 }
}
