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
function citizen(seed,pose,k,quality){
 const rnd=rng(823+seed),body=new Model(),head=new Model()
 const monk=pose==='monk',kneel=pose==='kneel',mother=pose==='mother',male=k===1||k===2
 const robe=monk?0x241d1a:dye[Math.floor(rnd()*dye.length)],scarf=monk?0x312724:mother?0xae8662:mantle[Math.floor(rnd()*mantle.length)]
 const y=kneel?1:1.55,z=kneel?.148:monk?.11:.021
 const phase=rnd()*7
 for(const s of signs)body.sphere(.104*s,.059,kneel?-.257:.042,.075,.059,.149,'wood',0xb79578,9)
 drape(body,[
    [.028,kneel?.371:.291,kneel?.395:.199,kneel?-.029:.012,.042],
    [.061,kneel?.365:.278,kneel?.394:.202,0,.052],
    [.17,kneel?.336:.257,kneel?.384:.186,0,.042],
    [y*.38,.259,kneel?.262:.173,-.025,.039],
    [y*.54,.215,.17,-.033,.028],[y*.62,.199,.148,-.02,.025],
    [y*.69,.202,.142,.011,.027],[y*.756,.239,.152,.017,.02],
    [y-.176,.228,.128,z*.73,.012],[y-.118,.193,.105,z*.84,.012],
    [y-.084,.112,.097,z*.96,.008],[y-.07,.075,.063,z,.007]
 ],robe,phase,quality?40:24)
 body.cyl(0,y*.66,.002,.218,.057,monk?'wood':'brocade',0xcaa378,.221,32,true)
 body.cyl(0,y-.065,z,.08,.19,flesh,skin)
 body.sphere(0,y-.156,z*.65,.203,.073,.13,fabric,robe,16)
 if(!male||monk||seed%3===1){
   drape(body,[
     [y-(kneel?.57:.75),.299,.286,-.043,.029],
     [y-.469,.336,.257,-.035,.024],[y-.343,.342,.223,-.02,.018],
     [y-.206,.313,.204,z*.08,.019],[y-.137,.287,.189,z*.45,.013],
     [y-.088,.206,.135,z*.56,.008],[y-.069,.133,.115,z*.79,.009]
   ],scarf,phase+1.42,quality?40:22,.62)
 }
 if(mother){
   body.sphere(.016,y-.24,z+.228,.116,.227,.11,fabric,0xceb595,16,[0,0,-.67])
   body.sphere(.123,y-.094,z+.246,.083,.095,.088,fabric,0xa9916b,16)
   // Fit the sleeping face to the curve of the swaddled head.
   body.at(.113,y-.103,z+.291,-.2,()=>{
     body.surface(32,24,(u,t)=>{
       const a=(u-.5)*2.79,b=(t-.5)*2.88
       const nose=.012*Math.exp(-((u-.5)**2/.006+(t-.485)**2/.017))
       return [.062*sin(a)*cos(b),.068*sin(b),.064*cos(a)*cos(b)+nose]
     },'infant')
     body.surface(42,6,(u,t)=>{
       const a=u*TAU,r=.056+.025*t
       return [sin(a)*r,cos(a)*r*1.12,.023-.054*t*t+.007*sin(4*a)]
     },fabric,0xe0d3bc)
   })
   for(let i=0;i<3;i++)body.sphere(-.081+i*.047,y-.337+i*.044,z+.243,.114,.057,.11,fabric,i===0?0xb29676:0xcab296,15,[0,0,-.67])
 }
 for(const s of signs){
   let hand=[s*.044,y-.227+(.033*s),z+.31]
   if(mother)hand=[s*.016,y-(s>0?.184:.357),z+.329]
   if(monk)hand=[s*.125,y-.269+s*.033,z+.386]
   if(pose==='rest')hand=[s*.108,y-.53,z+.182]
   arm(body,s,robe,y,z,hand)
 }
 if(monk){
   body.skin(0,y-.298,z+.415,[[.015,0],[.071,.035],[.085,.065],[.081,.077]],'brass')
   body.cyl(0,y-.224,z+.415,.056,.008,'fire')
 }
 headMesh(head,k,scarf,phase,male&&!monk&&seed%4!==0)
 return {body,head,y,z}
}
