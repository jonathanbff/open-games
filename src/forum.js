import {PI,TAU,sin,cos,rng} from './model.js'
import {workshop} from './workshops.js'
import {carve,lettering} from './stoneCarving.js'

// The x axis follows the Mese towards the west. Keep the visitor on the
// same horizontal datum across changing historical pavement levels.
export function forum(m,year){
 const now=year===2026,early=year===537,late=!early&&!now
 const rng1=rng(785+year),pick=arr=>arr[Math.floor(arr.length*rng1())]
 const sides=[-1,1],cream=0xffedd2,chalk=0xf4e8d6,limestone=0xd5baa0,base=0x967962
 const pale=0xfff9ec,brick=0xb16846,clay=0xb75335,lead=0x606870,metal=0x433635,dark=0x291f1a
 const iron=0x393c39,wood=0x946442,oak=0x71462f,gilt=0xdeaa55
 const at=m.at.bind(m),b=m.box.bind(m),c=m.cyl.bind(m),rod=m.rod.bind(m)
 const p=m.panel.bind(m),bounds=m.obstacle.bind(m),ring=m.ring.bind(m)
 const skin=m.skin.bind(m),f=m.surface.bind(m),ball=m.sphere.bind(m)
 const foot=(x,z,w,d)=>{
   bounds(x,z,w,d)
   m.shade(x,.029,z,w*.61,d*.61,.82)
 }
 const terrace=(x,z,w,d,h,color,k='flags')=>b(x,h-.09,z,w,.18,d,k,color)
 const disk=(r,y,k,col)=>c(0,y-.073,0,r,.146,k,col,r,106)
 const circuit=(n,r,fn,stagger=0)=>{
   for(let i=0;i<n;i++){
     const a=(i+stagger)*TAU/n
     at(r*sin(a),0,r*cos(a),a,()=>fn(i,a))
   }
 }
 // Elliptical archivolt. The spandrel rises to the roofline, the soffit
 // returns through the wall, and a raised narrow moulding follows its edge.
 function arch(x,y,z,w,h,d,top,k,color,n=12){
   const r=w/2
   for(const s of sides){
     f(n,1,(u,v)=>[x-r*cos(PI*u),y+h*sin(PI*u)*(1-v)+top*v,z+s*d*.5],k,color)
     f(n,1,(u,v)=>[x-(r+.17*v)*cos(PI*u),y+(h+.17*v)*sin(PI*u),z+s*(d*.5+.048)],'stone',cream)
   }
   f(n,1,(u,v)=>[x-r*cos(PI*u),y+h*sin(PI*u),z+d*(v-.5)],'masonry',limestone)
 }
 function dome(x,y,z,r,h,n=18){
   c(x,y,z,r+.17,.32,'ashlar',cream,r+.17,n)
   f(n,7,(u,v)=>[x+r*cos(u*TAU)*cos(v*1.539),y+h*sin(v*1.539),z+r*sin(u*TAU)*cos(v*1.539)],'lead',lead)
   c(x,y+h,z,.22,.51,'brass',gilt,.054,9)
 }
 function evergreen(x,z,h,broad=false){
   c(x,.25*h,z,h*.017,.5*h,'timber',oak,h*.013,7)
   const w=broad?h*.74:h*.78
   const [u0,v0,uw,vh]=broad?[.392,.574,.606,.39]:[.139,.496,.208,.499]
   for(let j=0;j<5;j++)at(x,broad?.23*h:.072*h,z,PI*j/5,()=>{
      f(1,1,(u,v)=>[(u-.5)*w,(broad?.68:1)*h*v,0,u0+u*uw,v0+v*vh],'canopyLeaf',j%2?0xd3d8ac:pale)
   })
   foot(x,z,.042*h,.042*h)
 }
 // The Lorck attribution is disputed. Here a single relief on the
 // eastern approach tests the proposed reading. See notes/forum.md.
 function victoryPanel(y){
   const paleStone=0xe6cdab
   b(0,y+.075,.062,2.947,3.227,.104,'stone',0x92806d)
   for(const s of sides){
     b(0,y+.085+1.629*s,.097,3.053,.086,.127,'stone',cream)
     b(s*1.448,y+.075,.106,.083,3.209,.121,'stone',paleStone)
     // Each Victory has six separately modelled primary feathers.
     for(let i=0;i<6;i++){
       f(5,2,(u,v)=>{
         const angle=.94-.127*i,h=1.093-.06*i
         const a=(v-.5)*sin(PI*u)*.126
         return [s*(.569+h*u*cos(angle)+.092*sin(PI*u)-a*sin(angle)),y+.358+h*u*sin(angle)+a*cos(angle),.142+.112*(1-u)+.056*sin(v*PI)]
       },'stone',i%2?chalk:paleStone)
     }
     carve(m,.652*s,y-1.476,.135,.648,2.459,-.26*s,'robe',true)
     carve(m,1.212*s,y-1.458,.143,.404,1.784,-.21*s,'robe',true)
     carve(m,.966*s,y-1.474,.245,.372,1.052,-.455*s,'robe',true)
     rod([1.25*s,y-1.184,.281],[1.127*s,y+.846,.21],.034,'stone',cream,6,.028)
     b(1.13*s,y+.741,.212,.36,.069,.087,'stone',cream,[0,0,-.162*s])
     carvedLeaf(1.13*s,y+.846,.222,.084,.263,.136*s,'stone',pale)
   }
   carve(m,0,y-1.452,.122,.603,1.621,.006,'robe',true)
   // Clipped bust against the stone roundel and its beaded edge.
   ball(0,y+.956,.146,.561,.561,.105,'stone',base,15)
   ring(0,y+.965,.19,.542,.064,'stone',paleStone,26,true)
   for(let i=0;i<24;i++){
     const a=TAU*i/24
     carvedLeaf(.533*sin(a),y+.965+.533*cos(a),.257,.05,.124,a+1.278,'stone',pale)
   }
   carve(m,0,y-.385,.248,.711,1.732,.083,'bust',true)
   for(let i=-3;i<=3;i++){
     const X=i*.049
     ball(X,y+1.18,.451-.04*(i/3)**2,.027,.023,.025,'stone',cream,5)
   }
   for(let i=-4;i<=4;i++){
     const x=i*.307
     for(let j=0;j<6;j++){
       const a=TAU*j/6
       carvedLeaf(x+.069*sin(a),y-1.893+.069*cos(a),.079,.036,.069,a,'stone',limestone)
     }
     ball(x,y-1.893,.104,.039,.039,.034,'stone',chalk,5)
   }
 }
 function carvedLeaf(x,y,z,w,h,a,k,col){
   f(2,3,(u,v)=>{
     const width=(u-.5)*2*w*(.034+sin(PI*v)),length=(v-.5)*2*h
     return [x+width*cos(a)+length*sin(a),y+length*cos(a)-width*sin(a),z+.044*sin(PI*u)*sin(PI*v)]
   },k,col)
 }
 function column(){
   const low=now?0:late?1.28:2.2
   const start=7.7+low
   if(!now){
     const n=late?4:7
     for(let j=0;j<n;j++){
       const a=8.35-j*(3.96/(n-1))
       b(0,.112+j*.214,0,a,.239,a,'ashlar',j%2?limestone:cream)
       b(0,.207+j*.214,0,a+.047,.064,a+.047,'stone',chalk)
     }
     foot(0,0,8.35,8.35)
     b(0,(1.47+start)*.5,0,3.8,start-1.47,3.8,'stone',limestone)
     for(const [level,w,h,col] of [[1.66,4.35,.31,chalk],[1.96,4.18,.29,cream],[2.18,3.99,.16,base],[start-1.66,4.02,.24,base],[start-1.48,4.25,.13,pale],[start-1.23,4.54,.36,chalk],[start-1,4.71,.13,limestone]]){
       b(0,level-(late&&level<3?.64:0),0,w,h,w,'stone',col)
     }
     circuit(4,1.917,index=>{
       const y=late?4.31:4.82
       p(0,y,.002,3.17,4.89,'stone',chalk)
       for(const s of sides){
         b(s*1.53,y,.044,.105,4.98,.082,'stone',cream)
         b(0,y+s*2.412,.051,3.11,.121,.086,'stone',cream)
       }
       if(index===3)victoryPanel(y)
       else{
         ring(0,y+.69,.088,.865,.072,'brass',gilt,28,true)
         for(let i=0;i<28;i++){
           const a=i*TAU/28
           carvedLeaf(.847*sin(a),y+.69+.847*cos(a),.162,.093,.161,a+.953,'stone',i%2?cream:limestone)
         }
         b(0,y+.68,.106,.131,1.24,.098,'brass',gilt)
         b(0,y+.83,.106,1.01,.129,.099,'brass',gilt)
         for(const s of sides){
           b(0,y+.68+.605*s,.117,.24,.093,.114,'brass',gilt)
           b(s*.482,y+.83,.117,.081,.217,.114,'brass',gilt)
         }
       }
     })
     skin(0,start-1,0,[[2.04,0],[2.04,.19],[1.88,.28],[1.6,.33],[1.8,.5],[1.8,.61],[1.54,.75],[1.5,1.08]],'purple',pale,32)
   }else{
     // Ottoman encasement, protectively railed off above the pavement.
     foot(0,0,9.34,9.34)
     b(0,.178,0,9.3,.32,9.3,'ashlar',limestone)
     b(0,3.22,0,6.67,6.41,6.67,'masonry',0xae9178)
     for(let j=0;j<5;j++){
       const w=6.84-j*.356
       b(0,6.45+j*.205,0,w,.22,w,'ashlar',j%2?limestone:base)
     }
     c(0,8.2,0,2.42,1.69,'ashlar',base,1.64,28)
     circuit(4,4.55,()=>{
       for(let j=-20;j<=20;j++)b(j*.22,.822,0,.027,.985,.03,'iron',iron)
       for(const y of [.48,1.19,1.32])b(0,y,0,9.15,.038,.041,'iron',iron)
       for(let j=-2;j<=2;j++)c(j*2.24,.88,0,.062,1.14,'iron',iron,.051,7)
       for(const y of [.56,1.22,6.39])b(0,y,-1.18,6.81,.183,.178,'ashlar',limestone)
     })
   }
   // Seven separately jointed porphyry drums. The bulging fillets mark
   // wreaths carved around the rim, darker hoops indicate iron repairs.
   for(let j=0;j<7;j++){
     const y=start+j*3.2
     const paint=now?0x96796c:late?0xc99d93:0xf9ded4
     c(0,y+1.6,0,1.45,3.21,'purple',paint,1.45,32)
     const seam=y+3.2
     skin(0,seam,0,[[1.46,-.33],[1.52,-.31],[1.53,-.28],[1.61,-.20],[1.63,-.085],[1.54,-.043],[1.52,.027],[1.45,.043]],'purple',paint,32)
     for(const side of sides)c(0,y+2.988+.152*side,0,1.558,.063,'iron',now?iron:metal,1.558,32)
     if(!early||j===1)for(let i=0;i<(now?3:1);i++)
       c(0,y+.503+i*.936,0,1.476,.118,'iron',iron,1.476,32)
     if(!now){
       // Laurel leaves at the drum joins, with a circular boss to the south.
       circuit(38,1.643,i=>{
         for(const s of sides)carvedLeaf(0,seam-.164+s*.058,0,.061,.152,s*.995,'purple',i%3?0xf0ccbd:0xd69e84)
       })
       at(0,seam-.16,0,PI*.5,()=>{
         ball(0,0,1.68,.275,.275,.099,'purple',pale,10)
         ring(0,0,1.721,.244,.037,'purple',cream,16,true)
         for(let i=0;i<6;i++){
           const a=TAU*i/6
           carvedLeaf(.119*sin(a),.119*cos(a),1.753,.062,.106,a,'purple',pale)
         }
       })
       if(late)circuit(5,1.497,i=>{
         b(0,y+.501,-.006,.231,.163,.041,'iron',metal)
         for(const s of sides)ball(.07*s,y+.502,.018,.023,.023,.027,'metal',0x948268,5)
       },j*.247)
     }
   }
   const neck=start+22.4
   if(early){
     skin(0,neck,0,[[1.42,0],[1.52,.31],[1.65,1.42],[2,2.3],[2.16,2.53]],'stone',limestone,20)
     circuit(16,1.51,()=>{
       rod([0,neck+.1,0],[0,neck+1.43,.41],.152,'stone',cream,5,.245)
       rod([0,neck+1.46,.41],[0,neck+2.19,.66],.122,'stone',pale,5,.205)
     })
     for(const [offset,w] of [[2.4,4.5],[2.77,4.76],[3.18,3.25]])b(0,neck+offset,0,w,.4,w,'stone',cream)
     // A small, static gilt silhouette evokes the lost radiate image.
     const bronze=0x956a35
     at(0,neck+3.38,0,-PI/2,()=>{
       for(const s of sides){
         rod([.47*s,.2,-s*.24],[s*.41,3,0],.21,'brass',bronze,8,.39)
         ball(.47*s,.14,-s*.24+.19,.25,.17,.52,'brass',bronze,7)
       }
       skin(0,0,0,[[.91,2.32],[.73,3.2],[.7,3.8],[.98,4.52],[.76,4.79],[.3,5]],'brass',bronze,10)
       ball(0,5.32,0,.42,.55,.47,'brass',bronze,8)
       for(let k=-3;k<=3;k++){
         const a=k*PI/7
         rod([0,5.46,0],[1.06*sin(a),5.46+1.06*cos(a),0],.085,'brass',gilt,4,.016)
       }
       for(const s of sides){
         rod([s*.77,4.57,0],[s*1.21,3.65,.41],.27,'brass',bronze,7,.19)
         rod([s*1.21,3.65,.41],[s*1.29,4.03,1.27],.19,'brass',bronze,7,.13)
       }
       ball(1.29,4.48,1.27,.48,.48,.48,'brass',gilt,9)
     })
   }else{
     if(late){
       // Manuel's masonry capital. Stagger the radial joints. The lead
       // strokes turn continuously around the third course of marble.
       const marble=[0xe8dac1,0xdfcdb8,0xebd7b9,0xf4e4d3,0xd1bfab]
       const heights=[0,.34,.712,1.214,1.63,2.05,2.473,2.98,3.469,3.962,4.47]
       const radii=[1.603,1.65,1.717,1.724,1.746,1.798,1.827,1.9,1.99,2.116,2.191]
       for(let j=0;j<10;j++){
         const height=heights[j+1]-heights[j]
         const y=neck+heights[j]
         const r0=radii[j],r1=radii[j+1]
         c(0,y+height/2,0,r0-.024,height,'stone',0x67544a,r1-.024,44)
         for(let k=0;k<6;k++){
           const a=(k+j*.48)*TAU/6
           f(15,1,(u,v)=>{
             const angle=a+.003+u*(TAU/6-.006),r=r0+(r1-r0)*v
             return [r*sin(angle),y+.008+v*(height-.016),r*cos(angle)]
           },'stone',marble[(j*2+k)%5])
         }
       }
       for(const [h,r] of [[.15,1.653],[.692,1.724],[1.238,1.733],[3.975,2.138],[4.424,2.208]])
         ring(0,neck+h,0,r,.033,'stone',0xe1d3bd,70)
       at(0,0,0,.93,()=>lettering(m,['ΤΟ ΘΕΙΟΝ ΕΡΓΟΝ ΕΝΘΑΔΕ ΦΘΑΡΕΝ ΧΡΟΝΩ ΚΑΙΝΕΙ ΜΑΝΟΥΗΛ ΕΥΣΕΒΗΣ ΑΥΤΟΚΡΑΤΩΡ'],TAU*1.716,.373,neck+.956,1.728,0x55483e,true))
       skin(0,neck+4.45,0,[[2.174,0],[2.298,.101],[2.3,.182],[2.14,.25]],'stone',cream,65)
     }else{
     skin(0,neck,0,[[1.46,0],[1.64,.28],[1.82,.38],[1.77,.56],[1.67,.66],[1.7,1.9],[1.84,2.2],[1.88,2.49],[1.82,2.58],[1.88,3.49],[2.03,3.77],[2.17,3.92],[2.16,4.47]],'ashlar',chalk,30)
     for(const y of [.96,1.85,2.67,3.54])c(0,neck+y,0,1.93,.122,'ashlar',base,1.93,29)
     }
     b(0,neck+5.06,0,3.46,1.29,3.46,'stone',limestone)
     if(late){
       b(0,neck+8.71,0,.307,6.21,.38,'brass',gilt)
       b(0,neck+9.56,0,.31,.381,3.79,'brass',gilt)
       c(0,neck+5.783,0,.71,.32,'metal',metal,.48,14)
       for(const s of sides){
         b(0,neck+9.56,1.844*s,.397,.631,.189,'brass',gilt)
         at(s*.19,neck+9.56,0,PI*.5,()=>ring(0,0,0,.467,.064,'brass',gilt,16,true))
       }
       b(0,neck+11.718,0,.391,.239,.638,'brass',gilt)
     }
   }
 }

 function pier(x,z,y,tall,r,full,stump=0){
   const h=stump||tall,shaft=full?'stone':'ashlar'
   if(y<1)foot(x,z,2.68*r,2.68*r)
   b(x,y+.146,z,2.68*r,.31,2.68*r,'stone',limestone)
   skin(x,y,z,[[1.3*r,.29],[1.33*r,.393],[1.17*r,.462],[1.09*r,.54],[1.18*r,.646],[r,.693],[r*.837,h-.806],[r*.942,h-.719],[r*.982,h-.611],[r*1.27,h-.28]],shaft,full?pale:cream,full?10:7)
   if(full&&!stump)for(const side of sides){
     b(x+side*.481*r,y+h-.52,z+r*.868,r*.373,.467,r*.527,'stone',chalk,[.31,0,-.38*side])
   }
   b(x,y+h-.135,z,r*2.69,.285,r*2.69,'stone',cream)
 }
 function vendor(x,z,paint,packed=false){
   at(x,0,z,0,()=>{
     foot(0,0,4.21,2.59)
     for(const s of sides)for(const t of sides)b(s*1.998,1.37,t*1.23,.1,2.74,.1,'timber',oak)
     b(0,2.75,0,4.44,.128,.146,'timber',wood)
     for(let i=0;i<6;i++){
       f(2,6,(u,v)=>[(i+u-3)*.74,2.68+.41*sin(v*PI)+.04*sin(PI*u),v*3-1.5],'linen',i%2?paint:cream)
       f(4,1,(u,v)=>[(i+u-3)*.74,2.681-v*(.18+.059*sin(u*PI)),-1.5],'linen',i%2?paint:cream)
     }
     b(0,.49,-.54,3.65,.909,1.18,'timber',wood)
     b(0,.96,-.54,3.93,.081,1.29,'timber',oak)
     for(const s of sides){
       skin(s*1.38,1,-.71,[[.12,0],[.21,.22],[.22,.42],[.104,.57],[.092,.642],[.115,.68],[.081,.71]],'plaster',packed?limestone:clay,9)
       c(s*1.38,1.686,-.71,.091,.01,'plain',dark,.091,8)
     }
     for(let i=0;i<4;i++)b(.1,1.067+i*.145,-.45,1.86,.143,.97,'linen',i%2===1?paint:base,[0,.048*i,0])
   })
 }
 function gate(theta,isSide){
   at(78*sin(theta),0,78*cos(theta),theta,()=>{
     if(late&&theta===PI/2){
       for(const s of sides){
         b(s*8.2,2.1,0,3.31,4.2,4.818,'roman',brick)
         b(s*8.2,4.28,0,3.65,.33,5.176,'stone',limestone)
         foot(s*8.2,0,3.66,5.18)
       }
       return
     }
     const r=isSide?6.42:6.71,span=r+3.8
     for(const s of sides){
       const x=s*(r+1.9)
       b(x,4.61,0,3.8,9.24,5,'ashlar',cream)
       foot(x,0,4.44,5.72)
       for(const y of [.32,1.11,8.57,9.07])b(x,y,0,4.13,.347,5.33,'stone',y<2?limestone:cream)
       for(const t of sides)pier(x,t*2.58,0,9.124,.665,true)
     }
     arch(0,9.193,0,2*r,r,5,r+1.39,'ashlar',limestone,22)
     for(const s of sides){
       b(s*(r+1.9),9.193+(r+1.39)*.5,0,3.78,r+1.39,5,'ashlar',cream)
       // Individual voussoirs stand proud of the arch.
       at(0,9.19,2.531*s,0,()=>{
         for(let i=0;i<31;i++){
           const a=(i+.5)*PI/31
           b((r+.485)*cos(a),(r+.485)*sin(a),0,1.02,.102*(r+.285),.15,'stone',i%2?cream:limestone,[0,0,a])
         }
       })
     }
     const h=10.59+r
     for(const [y,w,d,height,col] of [[.122,.7,6.47,.37,pale],[.44,.47,5.79,.29,base],[1.66,.11,5.43,2.24,cream],[2.81,.56,6.02,.312,limestone],[3.03,1.16,6.74,.226,chalk]])b(0,h+y,0,2*span+w,height,d,'stone',col)
     for(const s of sides){
       b(0,h+1.66,2.74*s,12.41,1.74,.097,'purple',0xe3b5a2)
       ring(0,h+1.66,s*2.837,.755,.067,'gold',gilt,16,true)
       b(0,h+1.66,2.836*s,.091,1.24,.128,'gold',gilt)
       b(0,h+1.79,2.836*s,1.03,.102,.142,'gold',gilt)
       for(let i=-3;i<=3;i++)if(i)b(i*1.64,h+1.66,2.833*s,.517,.517,.086,'brass',gilt,[0,0,PI/4])
     }
   })
 }
 function arcades(){
   const sectors=80,step=TAU/sectors,r=72,w=2*r*Math.tan(step/2)
   const selected=i=>{
     const slot=((i+10)%20)-10
     return Math.abs(slot+.5)>2
   }
   const complete=i=>early||i>=4&&i<13||i>=33&&i<42||i>=53&&i<56||i>=68&&i<73
   for(let i=0;i<sectors;i++){
     const a=step*(i+.5)
     if(!selected(i))continue
     const intact=complete(i)
     at(r*sin(a),0,r*cos(a),a,()=>{
       if(!intact){
         if(i%4!==0)pier(-w*.5,0,0,4,.515,false,1.9+3.24*rng1())
         if(i%4===0||i%7===0){
           b(0,.48,-.6,3.46,.89,1.12,'masonry',limestone,[0,.15,.028])
           foot(0,-.6,3.64,1.63)
         }
         if(i%3===0)evergreen(1.34,3.99,8+rng1()*7)
         return
       }
       const top=early||i<10||i>36&&i<40
       for(let level=0;level<(top?2:1);level++){
         const bottom=level*9.383,h=level?5.18:6.18
         pier(-w*.5,0,bottom,h,level?.419:.521,!level)
         if(!selected((i+1)%80)||!complete(i+1))pier(w*.5,0,bottom,h,level?.419:.521,!level)
         arch(0,bottom+h,0,w,2.444,1.189,2.81,'stone',chalk,9)
         b(0,bottom+h+2.956,0,w+.11,.333,1.782,'ashlar',cream)
         b(0,bottom+h+3.123,0,w+.11,.113,1.938,'stone',pale)
         if(level){
           b(0,bottom+.58,.01,w-1.04,1.159,.196,'stone',limestone)
           b(0,bottom+1.19,0,w,.109,.334,'stone',cream)
           for(let t=-1;t<=1;t++)b(t*1.36,bottom+.58,-.097,.632,.632,.068,'stone',chalk,[0,0,PI/4])
         }
       }
       const H=top?17.83:9.41
       if(top)b(0,9.18,5.998,w+1.04,.39,12.1,'ashlar',limestone)
       b(0,H-.467,5.99,w+1.21,.396,12.26,'timber',oak)
       for(const s of sides)f(1,1,(u,v)=>{
         const z=5.99+s*7.67*(1-v)
         return [(u-.5)*(w*(r+z)/r+.05),H-.24+2.38*v,z]
       },'shingles',i%3?clay:brick)
       const W=w*1.176
       b(0,H*.5,12,W,H,1.3,'roman',brick)
       foot(0,12,W,1.3)
       for(const t of sides){
         const z=12+.659*t
         p(0,2.323,z,3.513,4.619,'timber',oak)
         p(0,2.077,z+t*.03,2.94,4.112,'timber',wood)
         b(0,2.114,z+t*.058,.12,4.171,.052,'timber',oak)
         b(0,4.586,z,3.863,.376,.421,'stone',limestone)
         if(top){
           p(0,13.22,z,2.32,3.19,'pane',metal)
           b(0,11.65,z,2.64,.16,.39,'stone',chalk)
         }
       }
       if(i%7===3)vendor(0,6.38,i%2?0x884134:0x425656,late)
     })
   }
   for(let j=0;j<4;j++)gate(j*PI/2,j%2===0)
 }

 function house(x,z,w,d,angle,floors,main=false){
   at(x,0,z,angle,()=>{
     const h=1.05+3.2*floors,windows=Math.max(2,Math.floor(w/3.2)),pitch=w/windows
     const col=pick(now?[0xd1bca5,0xd3a987,0xc0c2b3,0xddceb7,0xf2e0bc]:[0xc9a276,0xe2b582,0xc68e65,0xdbc7a9])
     foot(0,0,w,d)
     if(late){
       // Rebuilt plots face the centre of the square. Preserve the existing
       // seeded tree and lot layout when replacing simplified elevations.
       const center=m.point(0,0,0),towards=m.point(0,0,1)
       const inward=(center.x-493)*(towards.x-center.x)+(center.z-576)*(towards.z-center.z)<0
       const plot=Math.abs(Math.round(center.x*3.21+center.z*11))
       const paint=[0x523932,0x874635,0x43635c,0x816045][plot%4]
       at(0,0,(inward?1:-1)*d*.5,inward?0:PI,()=>workshop(m,{w,d,main,endL:true,endR:true,shop:plot%4!==0,paint,h,ground:4.25,level:3.2,storeys:floors}))
       b(0,h,0,w+.389,.28,d+.36,'timber',wood)
       const rise=1.72+(plot%6)*.146
       for(const s of sides){
         f(1,1,(u,v)=>[(u-.5)*(w+.89),h+.146+v*rise,s*(.5*d+.47)*(1-v)],'shingles',clay)
         f(2,1,(u,v)=>[s*w*.5,h+.13+v*rise*(1-2*Math.abs(u-.5)),(u-.5)*d],'plaster',col)
         if(s<0||main)for(let i=0;i<windows*(floors-1);i++)rng1()
         if(main)rng1()
       }
       rod([-w*.535,h+.17+rise,0],[w*.535,h+.17+rise,0],.12,'shingles',clay,8)
       return
     }
     b(0,h/2,0,w,h,d,'plaster',col)
     b(0,.53,0,w+.15,1.06,d+.15,'masonry',limestone)
     b(0,h,0,w+.36,.428,d+.34,'timber',now?cream:oak)
     if(!now||floors<4){
        for(const s of sides)f(1,1,(u,v)=>[(u-.5)*(w+.87),h+.22+v*2.611,s*(.5*d+.43)*(1-v)],'shingles',clay)
        for(const s of sides)f(2,1,(u,v)=>[s*w*.5,h+.11+v*(2.72-5.092*Math.abs(u-.5)),(u-.5)*d],'plaster',col)
     }else{
       b(0,h+.3,0,w+.39,.19,d+.39,'lead',lead)
       b(.143*w,h+1.112,0,w*.379,1.55,d*.36,'plaster',chalk)
     }
     for(const s of sides){
       const face=s*d*.5
       for(let i=0;i<windows;i++){
         const X=pitch*(i+.5)-w*.5
         for(let j=0;j<floors;j++){
           const ground=!j,ww=ground?pitch*.745:now?1.54:1.02,hh=ground?3.12:1.62,y=ground?1.61:2.51+3.2*j
           p(X,y,face+.089*s,ww+.25,hh+.21,now?'ashlar':'timber',now?chalk:oak)
           p(X,y,face+.115*s,ww,hh,ground&&!now?'timber':'pane',ground&&!now?wood:metal)
           if(s<0||main){
             b(X,y,face+.147*s,.075,hh,.069,'timber',now?cream:oak)
             b(X,y+.219*hh,face+.149*s,ww,.065,.07,'timber',now?cream:oak)
             if(j>0)b(X,y-.865,face+.15*s,ww+.35,.125,.275,'ashlar',cream)
             if(!now&&j>0&&rng1()<.64)for(const t of sides)b(X+t*.83,y,face+.089*s,.453,hh,.082,'timber',0x665639)
           }
         }
       }
       if(main){
         const shade=pick([0x954332,0x615548,0xc89f63,0x665452,0x415259])
         for(let i=0;i<8;i++){
           const tone=i%2?shade:now?0xffead6:shade
           f(1,2,(u,v)=>[(u+i-4)*w/8,3.512-v*.624-.09*sin(v*PI),face+s*(.076+v*1.38)],'linen',tone)
           b((i-3.5)*w/8,2.801,face+s*1.46,w/8,.188,.033,'linen',tone)
         }
       }
     }
   })
 }
 function antiquity(){
   disk(85,.024,late?'street':'flags',late?0xc2b29d:0xecd7b6)
   for(const [r,w,col] of [[69,.58,base],[68,.16,brick],[16,.69,base],[14,.35,limestone],[8,.2,clay]]){
     f(90,1,(u,v)=>[(r+w*v)*sin(u*TAU),.033,(r+w*v)*cos(u*TAU)],'stone',col)
   }
   if(early){
     circuit(64,65.53,i=>{
       b(0,.034,0,1.64,.012,1.64,i%2?'purple':'green',pale,[0,PI*.25,0])
     },.5)
     for(const s of sides){
       terrace(0,s*9,140,.71,.037,0xe9c99b,'stone')
       terrace(0,s*9.52,140,.135,.038,brick,'stone')
     }
   }
   arcades()
   // Behind the main gallery the workshop fronts trace the street.
   circuit(36,96.37,(i,a)=>{
     if([0,8,9,17,18,26,27,35].includes(i))return
     if(late&&rng1()<.41){evergreen(0,0,10+rng1()*8);return}
     house(0,0,14.64,13,0,early?2:1+Math.floor(rng1()*2))
   },.5)
   if(early){
     // A pedimented entrance on the Senate side. Its central passage
     // remains clear so the building can lead to the cross street.
     at(0,0,93,0,()=>{
       for(const s of sides){
         b(s*8.76,6,3,5.4,12,6,'ashlar',cream)
         foot(s*8.76,3,5.4,6)
         for(let i=0;i<2;i++)pier(s*(6.875+3.72*i),-3.41,0,12,.619,true)
       }
       b(0,12.4,0,23.12,1.224,13,'ashlar',chalk)
       for(const s of sides){
         f(2,1,(u,v)=>[(u-.5)*23.89,13+4.44*v*(1-2*Math.abs(u-.5)),s*6.51],'stone',limestone)
         b(s*6,15.26,0,12.904,.468,14,'stone',cream,[0,0,-s*.361])
       }
     })
     // Paired pedestals with antique draped figures.
     for(const s of sides)for(const t of sides){
       at(51*s,0,15*t,-s*PI/2,()=>{
         for(const [w,y,h] of [[3.61,.171,.323],[3.32,.477,.293],[2.88,1.454,1.67],[3.14,2.4,.224],[3.44,2.63,.24]])b(0,y,0,w,h,w,'stone',cream)
         foot(0,0,3.61,3.61)
         skin(0,2.74,0,[[.68,0],[.72,.21],[.52,1.94],[.46,2.34],[.68,2.92],[.58,3.11],[.215,3.31]],'iron',0x567464,11)
         for(let j=0;j<10;j++){
           const a=j*TAU/10
           rod([.74*sin(a),2.85,.74*cos(a)],[.485*sin(a+.18),5.13,.485*cos(a+.18)],.052,'iron',0x638279,5,.017)
         }
         ball(0,6.304,0,.285,.399,.34,'iron',0x567464,8)
         for(const h of sides){
           rod([h*.46,5.76,0],[h*.734,5.071,.24],.149,'iron',0x597567,6)
           rod([h*.734,5.071,.24],[h*.462,5.39,.61],.138,'iron',0x597567,6,.089)
         }
       })
     }
   }else{
     // Reuse and infill are hypothetical in the fifteenth-century square.
     for(const s of sides)for(const t of sides){
       for(let i=0;i<3;i++)house((20+13.2*i)*s,t*(42+4*sin(i*1.71)),10.87,12.42,.083*sin(i),i===0?1:2,true)
       house(57*s,21*t,13,12,PI/2+.136,2,true)
       for(let j=0;j<2;j++)evergreen(s*(13.85+4*j),t*(26.94+2*j),9+4*rng1(),j===0)
       vendor(24*s,14*t,t>0?0x844329:0xa48d65,true)
       at(34*s,0,24*t,-.18,()=>{
         c(0,.21,0,1.7,.42,'masonry',base,1.7,10)
         c(0,.681,0,.76,.94,'stone',limestone,.72,12)
         foot(0,0,3.242,3.242)
         rod([1.57,.548,-1.38],[5.73,.598,-1.38],.562,'stone',limestone,10,.591)
         foot(3.67,-1.38,4.21,1.18)
       })
     }
   }
 }

 function meshWindow(x,y,z,s,w,h){
   p(x,y,z,w+.43,h+.43,'stone',cream)
   p(x,y,z+.024*s,w,h,'pane',iron)
   for(let j=-2;j<=2;j++)b(x+j*w*.187,y,z+s*.068,.025,h,.028,'iron',iron)
   for(let j=-3;j<=3;j++)b(x,y+j*h*.138,z+s*.072,w,.03,.024,'iron',iron)
   b(x,y-.5*h-.079,z+s*.05,w+.5,.164,.369,'ashlar',cream)
 }
 function bath(){
   at(-41.44,0,23.62,-.035,()=>{
     for(const s of sides){
       const x=s*9.63
       b(x,6.32,0,19.26,12.64,24,'roman',brick)
       b(x,2.406,0,19.319,4.81,24.14,'ashlar',limestone)
       foot(x,0,19.33,24.14)
       for(const h of [4.79,9.2,12.62])b(x,h,0,19.33,.262,24.44,'ashlar',chalk)
       for(const t of sides)for(let j=-2;j<=2;j++){
         const X=x+3.48*j,z=t*12.18
         meshWindow(X,7.44,z,t,1.41,2.28)
         meshWindow(X,10.89,z,t,.86,1.34)
         if(j!==0)meshWindow(X,2.62,z,t,1.45,2.43)
         else{
           p(X,1.91,z,2.473,3.76,'timber',oak)
           for(let l=-1;l<=1;l++)b(X+.609*l,1.91,z+.033*t,.055,3.76,.079,'timber',wood)
           b(X,3.97,z,3.509,.335,1.7,'stone',pale)
         }
       }
       c(x,13.34,0,9.37,1.62,'ashlar',base,9.36,12)
       dome(x,14.03,0,9.17,6.83,21)
       c(x,21.371,0,1.14,1.31,'pane',metal,1.14,9)
       dome(x,22.01,0,1.29,.69,9)
       for(let j=-2;j<=2;j++)at(x,0,0,PI*j/6,()=>c(0,18.24,-5.442,.286,.52,'pane',metal,.29,7))
     }
     for(const x of [-12,0,12]){
       b(x,4.57,18.62,12,9.14,13.22,'ashlar',limestone)
       foot(x,18.62,12,13.22)
       dome(x,9,18.62,5.62,4.66)
     }
   })
 }
 function mosque(){
   at(50.18,0,27.8,.255,()=>{
     b(0,6.96,0,30,13.92,19.16,'ashlar',0xd8c7ad)
     foot(0,0,30,19.16)
     b(0,7.394,-12.56,15.11,14.77,6.26,'ashlar',0xd8c7ad)
     foot(0,-12.56,15.11,6.26)
     dome(0,14.02,-8.28,7.5,6.63)
     for(const s of sides)for(const t of sides)dome(s*11.34,13.93,t*4.66,3.61,3.23)
     for(const h of [7.04,12.05,13.86])b(0,h,0,30.62,.341,19.48,'stone',cream)
     c(0,16.14,0,8.16,5.262,'masonry',cream,8.16,16)
     circuit(16,8.02,()=>{
       p(0,16.602,.024,1.272,2.77,'pane',metal)
       b(0,16.609,.049,.062,2.75,.031,'stone',cream)
       b(0,17.313,.049,1.33,.079,.037,'stone',cream)
     },.5)
     dome(0,18.618,0,8.41,7.227,24)
     for(const t of sides){
       for(const y of [3.56,9.72])for(const x of [-12.53,-9,9,12.53])meshWindow(x,y,t*9.77,t,1.42,2.85)
       for(const y of [3.56,9.72])for(const x of [-5.39,-1.789,1.789,5.39])meshWindow(x,y,-15.756,-1,1.58,2.86)
       at(15*t,0,0,t*PI/2,()=>{
         for(let j=-2;j<=2;j++)for(const y of [3.55,9.72])meshWindow(j*3.57,y,.156,1,1.478,2.45)
       })
     }
     b(0,2.58,9.644,3.11,5.17,.147,'timber',wood)
     for(let j=0;j<=5;j++){
        const x=-14.54+j*5.816
        pier(x,15.17,0,5.172,.433,true)
        if(j===5)break
        arch(x+2.908,5.17,15.17,5.816,2.389,.76,2.83,'stone',cream)
        dome(x+2.908,7.956,12.54,2.866,2.52)
     }
     b(0,8.019,12.54,30,.36,6.9,'ashlar',limestone)
     at(16.44,0,8.7,0,()=>{
       skin(0,0,0,[[2.28,0],[2.29,8.25],[2.4,8.444],[2.38,8.77],[1.346,11.3],[1.156,11.68],[1.043,24.642],[1.3,25.24],[1.29,25.549],[1.63,25.75],[1.75,26.24],[1.89,26.37],[1.896,26.723],[.94,26.721],[.926,32.44]],'ashlar',cream,16)
       foot(0,0,4.531,4.531)
       c(0,27.25,0,1.86,1.04,'stone',cream,1.864,20,true)
       c(0,36,0,1.239,7.29,'lead',lead,.024,18)
       c(0,40,0,.057,.76,'brass',gilt,.042,8)
     })
   })
 }
 function tram(){
   const bend=x=>{
     const t=Math.min(1,Math.max(0,(Math.abs(x)-51)/57))
     return -12.35*(1-t*t*(3-2*t))
   }
   for(const s of sides){
     const track=(u,v,offset,width,h)=>{
       const x=(u-.5)*216
       return [x,h,1.65*s+bend(x)+(v-.5)*width+offset]
     }
     f(64,1,(u,v)=>track(u,v,0,3.3,.038),'asphalt',0x7d7e7e)
     for(const t of sides){
       f(64,1,(u,v)=>track(u,v,.7175*t,.155,.045),'iron',0x2c2a2a)
       f(64,1,(u,v)=>track(u,v,.7175*t,.068,.052),'iron',0xc7c5bf)
     }
     f(64,1,(u,v)=>track(u,v,1.74*s,.167,.04),'flags',chalk)
     for(let i=-6;i<6;i++){
       const x=i*18,z=bend(x)+1.65*s
       rod([x,5.57,z],[x+18,5.57,bend(x+18)+1.65*s],.022,'iron',iron,4)
     }
   }
   for(let i=-4;i<=4;i++){
     const x=i*18,z=bend(x)
     c(x,3.35,z-4.41,.142,6.7,'iron',0x61716a,.076,8)
     b(x,5.71,z-1.18,.083,.083,6.47,'iron',iron)
     rod([x,6.44,z-4.41],[x,5.71,z+1.79],.026,'iron',iron,4)
     foot(x,z-4.41,.279,.279)
   }
   for(const x of [-27,26]){
     const z=-17.5
     for(let j=-2;j<=2;j++){
       b(x+j*4,1.507,z,.115,3,.119,'iron',iron)
       foot(x+j*4,z,.15,.15)
       if(j<2){
         b(x+j*4+2,2.98,z-.746,4,.09,3.63,'pane',lead,[.051,0,0])
         b(x+j*4+2,2.938,z-2.57,4,.39,.103,'iron',0x384347)
         b(x+j*4+2,2.941,z-.588,4,.143,.111,'iron',metal)
       }
     }
     terrace(x,z-.83,19,3.54,.108,chalk)
     for(const t of sides)b(x,3.02,z+t*1.166-.54,16.5,.273,.149,'iron',lead)
     for(let j=0;j<48;j++)b(x-8.29+j*.339,.123,z-.13,.291,.031,.356,'plain',0xe0bf58)
   }
 }
 function today(){
   disk(107,.023,'flags',0xc3b7a8)
   for(let i=-8;i<=8;i++)terrace(i*10,0,.189,128,.031,0x8e8279)
   for(let i=-7;i<=7;i++)terrace(0,i*10,144,.178,.033,0x988b7d)
   bath();mosque();tram()
   for(const s of sides){
     for(let i=0;i<5;i++)house(s*(13.25+i*13.59),-34.99,13.44,15.41,0,3+i%3,true)
     for(let i=0;i<4;i++)house(s*(14.69+16.596*i),64.13,15.75,19.89,.011,3+(i+1)%3,true)
     for(let i=0;i<4;i++)house(s*(17+i*15),-62,14.67,17.44,0,3+i%2)
     for(const z of [-42,-24,22,41])house(s*83,z,14.7,14.47,PI/2,4,true)
     for(const x of [12.82,20.53,28.78]){
       const z=s>0?x*.97+1:x*.99
       if(x>25&&s<0)continue
       evergreen(s*13.9,z,11+(x%4),true)
       c(s*13.9,.144,z,1.41,.259,'masonry',cream,1.41,16)
       c(s*13.9,.278,z,1.26,.043,'turf',base,1.256,16)
       foot(s*13.9,z,2.625,2.625)
     }
     for(const i of [0,1,2]){
       const x=s*11.39,z=11.7+9.03*i
       at(x,0,z,-s*PI/2,()=>{
         for(const t of sides)b(t*.751,.268,0,.09,.481,.477,'iron',metal)
         for(let j=0;j<4;j++){
           b(0,.498,-.209+j*.144,2.24,.071,.111,'timber',wood)
           b(0,.618+.119*j,-.32-.029*j,2.24,.094,.068,'timber',oak)
         }
         for(const t of sides)b(t*.751,.722,-.341,.068,.542,.057,'iron',iron,[-.22,0,0])
         foot(0,0,2.24,.736)
       })
     }
     for(let i=0;i<3;i++){
       const x=s*(8.67+i*8.173),z=11.09
       c(x,1.963,z,.112,3.926,'iron',iron,.061,8)
       c(x,.46,z,.176,.85,'iron',metal,.142,8)
       c(x,4.03,z,.136,.439,'pane',cream,.333,6)
       c(x,4.399,z,.424,.304,'iron',iron,.024,6)
       foot(x,z,.381,.381)
     }
   }
 }
 column()
 if(now)today()
 else antiquity()
}

