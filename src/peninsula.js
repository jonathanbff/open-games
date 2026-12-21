// Walking coordinates in metres. Local +X follows architectural south,
// +Z the west doors. W and S below follow the geographic axes of the map.
const {cos,sin,PI,hypot,abs,min,max,atan2}=Math
const a=33.5*PI/180
export const c=cos(a),s=sin(a),portAngle=PI/2+a,westEdge=4570
export const ws=(x,z)=>[s*x+c*z,c*x-s*z]
export const world=(west,south)=>[s*west+c*south,c*west-s*south]
export const portW=2180,portS=1050,portCenter=world(portW,portS)
export const hipCenter=[447,205],forumCenter=[493,576]
export const aquaCenter=world(2240,-610)
export function fromPort(x,z){return world(portW-x,portS+z)}
export const coast=[
 [-465,-544,-544],[-438,-677,-244],[-382,-798,98],[-327,-879,322],
 [-229,-854,526],[-117,-807,640],[54,-825,718],[234,-749,736],
 [392,-781,793],[511,-793,823],[634,-741,851],[763,-895,823],
 [900,-982,749],[1084,-1020,734],[1278,-1088,797],[1500,-1104,969],
 [1690,-1168,993],[1880,-1184,1050],[1910,-1198,1050],[2450,-1380,1050],
 [2480,-1394,1050],[2580,-1470,970],[2750,-1655,1061],[3010,-1910,1248],
 [3210,-2172,1385],[3430,-2373,1561],[3670,-2588,1634],[3880,-2734,1747],
 [4070,-2840,1888],[4250,-2844,1961],[4400,-2815,1986],[westEdge,-2770,2018]
]
// A transverse section gives the two banks of the peninsula. The harbour
// frontage changes independently as the basin fills.
export function banks(w){
  if(w<coast[0][0]||w>westEdge)return [1e5,-1e5]
  let i=1
  while(i<coast.length-1&&w>coast[i][0])i++
  const [u,y,z]=coast[i-1],[v,Y,Z]=coast[i],t=(w-u)/(v-u)
  return [y+(Y-y)*t,z+(Z-z)*t]
}
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
export function level(w,h){
  // Preserve the three study platforms and flatten the shore to a quay.
  // Between them a gentle descent runs down to the valley and sea.
  if(w<840&&h>-360&&h<580&&w>-275)return 0
  const [north,south]=banks(w)
  const edge=min(h-north,south-h)
  const ridge=9*sin(.0038*w+.002*h)+6*cos(.004*h-.001*w)+4*sin(.008*w-.001*h)
  const heights=11+ridge+7*cos(w*.003+h*.005)
  const valley=18*Math.exp(-(((w-2400+h*.37)/485)**2))
  const center=ease(max(w-840,-360-h,h-580,-w-275)/690)
  const shore=1-ease((edge-15)/249)
  const pier=ease((397-abs(w-portW))/108)*(1-ease((portS-h-155)/182))
  const l=max(shore*ease(max(w-840,-360-h,h-580,-w-275)/100),pier)
  return (heights-valley)*center*(1-l)-26*l
}
export const ground=(x,z)=>level(s*x+c*z,c*x-s*z)
export const harborView=fromPort(0,-9)
export const harborTurn=fromPort(0,-164)
export const northGate=world(4050,-2110)
export const gate=world(4510,1330)
export const horn=world(682,banks(682)[0]+13)
export const roadEast=[145,228],roadWest=[1130,1213],beyazit=[887,970]
export const quayside=[roadWest,[1385,1190],[1656,1264],harborTurn,fromPort(0,-9)]
export const approach=[[0,112],[0,148],[82,148],[82,219],[145,228],[210,219],[210,205],[226,205],[256,205],[274,221],[352,221]]
export const across=[[352,221],[447,221],[447,288],[447,351],[361,444],[411,494],[458.3518,549.837]]
export const fromForum=[[458.3518,549.837],[473,568],[483,581],[496,590],[519,602],beyazit,...quayside]
export const itinerary=[...approach,...across.slice(1),...fromForum.slice(1)]
export const roads=[
 [roadEast,roadWest],quayside,[...approach.slice(4,8)],[...across.slice(1,5)],
 [roadWest,world(2190,390),world(3210,766),world(4030,1120),world(westEdge,1330)],
 [roadWest,world(2020,-266),world(2520,-445),world(3230,-1120),world(4100,-1590),world(westEdge,-1740)],
 [world(2180,890),world(2180,312),world(2010,-77),world(1840,-736),world(1800,-1095)],
 [[693,217],[810,328],[827,601],beyazit,world(1320,-367),world(1510,-792),world(1500,-1090)],
 [[-169,148],[-231,146],[-318,238],world(634,-700),horn],
 [[-171,-78],[-308,-197],world(77,-700)],
 [[-317,238],world(810,-474),world(1277,-619),world(1684,-876),world(1928,-1020)],
 [world(2250,-444),world(3014,-618),world(3882,-864),world(4515,-900)],
 [[248,-92],[475,-186],world(701,667),world(1135,625),world(1562,788),fromPort(250,-111)],
 [world(2224,329),world(2735,-220),world(3374,-666),world(4040,-1082),northGate],
 [world(3840,1022),world(3650,472),world(3650,-430),world(3687,-1292),world(3735,-2290)]
]
export function segment([x,z],[X,Z]){
  const dx=X-x,dz=Z-z,len=hypot(dx,dz),u=dx/len,v=dz/len
  return {x,z,len,u,v,a:-atan2(v,u),
   pos:(t,d=0)=>[x+u*t-v*d,z+v*t+u*d],
   dist:(px,pz)=>{
     const i=px-x,j=pz-z,b=i*u+j*v,k=i*v-j*u
     return k*k+max(0,-b,b-len)**2
   }}
}
export const segments=roads.flatMap((line,i)=>line.slice(1).map((q,j)=>({...segment(line[j],q),i,j})))
export const routeLines=[approach,across,fromForum]
export const monuments=[
 ['Hippodrome',352,0,221,.16,-1.8,'stadium track obelisk racecourse Atmeydani'],
 ['Forum of Constantine',458.3518,0,549.837,.35,-2.218,'forum column porphyry Mese Çemberlitaş'],
 ['Harbour of Theodosius',harborView[0],0,harborView[1],.163,portAngle-PI,'harbor port sea ships quay Marmara Yenikapi Theodosius'],
 ['Golden Horn',horn[0],0,horn[1],.047,portAngle,'waterfront northern shore Galata'],
 ['Land walls',gate[0],0,gate[1],.092,-PI+a,'Theodosian rampart gates Golden gate'],
 ['Aqueduct of Valens',...(()=>{const [x,z]=world(2240,-572);return [x,0,z]})(),.223,portAngle,'water valley Bozdogan']
]
export function cityName(x,z,year){
 const [w,h]=ws(x,z)
 if(hypot(x-493,z-576)<120)return year===2026?'Çemberlitaş':'Forum of Constantine'
 if(abs(x-447)<231&&abs(z-205)<76)return year===2026?'Sultanahmet Square':'Hippodrome'
 if(abs(w-2180)<282&&h>882)return year===2026?'Yenikapı':'Harbour of Theodosius'
 if(w>4400)return 'Land walls'
 if(abs(h+610)<110&&abs(w-2240)<428)return 'Aqueduct of Valens'
 if(h-banks(w)[0]<92)return 'Golden Horn'
 if(banks(w)[1]-h<92)return 'Sea of Marmara'
 if(hypot(x,z)<140)return 'Hagia Sophia'
 if(segments[0].dist(x,z)<900)return year===2026?'Divan Yolu':'Mese'
 return ''
}

