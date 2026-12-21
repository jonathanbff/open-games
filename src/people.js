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
export function gather(m){
 const people=[],rnd=rng(610)
 function add(x,z,pose,k,angle,scale=1){
   const index=people.length
   m.shade(x,0,z,.776,pose==='kneel'?.84:.54,1)
   m.shade(x+.19,0,z+.42,.66,1.05,.48)
   m.obstacle(x,z,.56,pose==='kneel'?.73:.49)
   if(pose==='monk'){
     const d=.525*scale
     m.flare(x+sin(angle)*d,1.343*scale,z+cos(angle)*d,.76)
     m.light(x+sin(angle)*d,1.38*scale,z+cos(angle)*d,1.19)
   }
   people.push({x,z,pose,k,angle,scale,index})
 }
 add(-3.56,27.93,'mother',0,2.17,.997)
 add(-4.31,28.12,'kneel',3,2.8,.973)
 add(4.58,25.46,'rest',2,3.47,1.062)
 add(3.59,25.96,'kneel',0,3.49,.99)
 add(5.98,26.73,'monk',1,2.63,1.018)
 add(-7.12,25.85,'monk',1,1.436)
 add(-8.22,25.61,'prayer',0,2.68,.947)
 add(-2.27,15.21,'kneel',2,2.93,1.05)
 add(9.86,15.54,'prayer',0,3.94)
 add(-11.51,1.36,'kneel',1,2.95)
 add(10.38,1.21,'mother',0,.78)
 add(-24.05,8.01,'prayer',1,1.14)
 add(18.71,-1.25,'rest',2,4,.95)
 add(-28.42,38.6,'prayer',3,2.59,.95)
 for(const [x,z,n] of [[-6,16.7,4],[6,13,3],[-9,5,4],[8,-.3,5],[-5,-9,5],[4.95,-14.8,5],[-3,-16,3],[2.8,-18,3],[-12,-13,2],[21,18,3],[-20,-11,2]]){
   for(let i=0;i<n;i++){
     const a=i*2.4,r=.79*Math.sqrt(i)
     add(x+sin(a)*r,z+cos(a)*r,['kneel','rest','prayer','kneel'][i%4],Math.floor(rnd()*4),PI+x*.037+rnd()*.65-.32,.88+rnd()*.187)
   }
 }
 // Fabric bundles tied with cord, set down by arriving families.
 for(const [x,z] of [[-4.69,28.57],[4.12,26.49],[7.61,14.22],[-6.44,17.96],[8.48,.18],[-3.18,-14.77]]){
   m.at(x,0,z,rnd()*4,()=>{
     m.shade(0,0,0,.65,.49)
     m.obstacle(0,0,.43,.34)
     m.sphere(0,.133,0,.31,.155,.19,fabric,0x78604c,14)
     m.sphere(0,.294,0,.089,.059,.068,fabric,0x645143,11)
     for(const s of signs)m.rod([s*.161,.024,.145],[s*.118,.286,0],.012,'wood',0xe4ca86)
   })
 }
 return function populate(scene,light){
   const actors=people.map(({x,z,pose,k,angle,scale,index})=>{
     const group=new T.Group(),neck=new T.Group()
     const p=citizen(index,pose,k,index<16)
     light.add(p.body,group);light.add(p.head,neck);group.add(neck);scene.add(group)
     group.position.set(x,0,z);group.rotation.y=angle;group.scale.setScalar(scale)
     neck.position.set(0,p.y+.029,p.z)
     return {group,neck,p,pose,angle,scale,index}
   })
   return function animate(t,report){
     for(const {group,neck,p,pose,angle,scale,index} of actors){
       const time=t*(.86+.17*sin(index))+index*3.24
       const delay=report-.21-.65*Math.abs(cos(index*23.))
       const response=delay>0&&delay<9&&pose!=='monk'&&index%3!==1?
         T.MathUtils.smoothstep(delay,0,1.48)*(1-T.MathUtils.smoothstep(delay,4.5,8.8)):0
       const turn=angle>PI?1:-1
       group.rotation.y=angle+turn*response*.89
       group.scale.y=scale*(1+.0028*sin(time*1.83))
       neck.rotation.y=.083*sin(time*.66)+turn*response*1.19
       if(pose==='mother')neck.rotation.y+=.31
       neck.rotation.x=(pose==='monk'||pose==='mother'?.39:pose==='kneel'?.42:.18)+.048*sin(time*.81)-response*.31
       neck.rotation.z=.044*cos(time*.54)
       neck.position.y=p.y+.029+.005*sin(time*1.67)
     }
   }
 }
}
