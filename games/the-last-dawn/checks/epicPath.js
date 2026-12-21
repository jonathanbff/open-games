import {world,level,banks} from '../src/peninsula.js'
const {sin,cos,atan2,hypot,PI,pow,exp}=Math
export const ease=u=>u<0?0:u>1?1:u*u*(3-2*u)
export const fps=60,end=fps*44
export const cuts=[0,8.2,12.25,14.25,16.25,18.25,19.25,20.25,21.25,21.75,22.75,24.25,26.25,32.25,34.25,36.25,40.25,44].map(t=>Math.round(t*60))
const orbit=(x,y,z,r,a)=>[x+r*sin(a),y,z+r*cos(a)]
const aim=([x,y,z],[X,Y,Z],roll=0)=>[x,y,z,atan2(Y-y,hypot(x-X,z-Z)),atan2(x-X,z-Z),roll]
const near=(x,y,z)=>{const [X,Z]=world(x,z);return [X,y,Z]}
const horn=(x,y,z)=>near(682+x,y-26,banks(682)[0]-z)
const wall=(x,y,z)=>near(4557+x,level(4557,1380)+y,1380+z)
const coast=u=>(1-exp(-u*4.3))/(1-exp(-4.3))
export function path(n,poster=false){
 const j=cuts.findLastIndex(k=>n>=k),t=n/fps,u=(n-cuts[j])/(cuts[j+1]-cuts[j])
 const v=ease(u),m=.65*u+.35*v,q=sin(PI*u)
 let pt,ex=1.085,sun=110,day=1,oil=1.24,fov=95,year=1453,into=0,mix=0,taper=-1,N=3,iris=0,focus=0,shutter=.62
 const outdoor=j>0&&j<11
 function view(p,l,h,e=1.055){pt=p;fov=l;sun=h;ex=e}
 function lock(p,look,roll,l,h,e,a=0){
    view(aim(p,look,roll),l,h,e)
    focus=hypot(...p.map((z,i)=>z-look[i]));iris=a
 }
 if(j===0){
    // A single crane shot from the crown to the marble. The same camera
    // matrix renders every historical layer, down to the shutter sample.
    const a=.22*u+.35*coast(u)+.43*ease(u/.636)
    const swing=ease((t-.36)/4.77)
    view([.36*sin(a*PI*2),23.7-22.06*a,1.04+24.46*(1-(1-a)**1.62),1.557-1.19*swing+.092*ease((t-5.6)/2.6),.72*(1-swing),.44*(1-swing)-.059*sin(PI*u)],83+15*a-7*v,112,1.104)
    if(t<4.3){year=537;into=2026;mix=ease((t-2.34)/.89)}
    else{year=2026;into=1453;mix=ease((t-4.94)/1.22)}
    if(poster){year=1453;into=0;mix=0;view([0,1.54,20.42,.564,0,0],99,110,1.13)}
 }else if(j===1){
    const a=1.461-.913*m,r=151-36*u
    lock(orbit(0,80.1-50.6*m,0,r,a),[0,24.7+6.22*m,0],-.056+.076*m,66-4*u,53,1.023)
 }else if(j===2){
    lock(horn(50.8-13.8*m,1.26+2.58*m,100.3-33*m),horn(19-.9*u,6.03+.93*m,79),.061-.093*v,55+17*m,77,1.022)
 }else if(j===3){
    lock(wall(13-25*m,11.6+12.6*m,-41+27.54*m),wall(0,14.29+1.1*m,7.3+10*m),.082-.119*m,75-5*v,58,1.024)
 }else if(j===4){
    const a=-2.475+1.334*(.48*m+.52*coast(u))
    lock(orbit(92,38.1+9.51*m,41,22-6.91*q,a),[92,45.38+1.19*m,40.71],-.094+.172*m,55-8*q,59,1.078,.025)
    N=5
 }else if(j===5){
    lock(orbit(493,29.3-24.3*m,576,31-6*m,-2.79+1.2*u),[493,25.81-10.11*m,576],.142-.176*m,79+4*u,68,1.047)
    N=5
 }else if(j===6){
    lock(near(2240.3+5*(1-u)**2,6.49+1.83*m,-576-43*(u*.84+.16*u*u)),near(2239.21,9.62-4.24*m,-633-9*m),.114*q,94+9*m,71,1.057)
    N=5
 }else if(j===7){
    lock(orbit(420,36.1-29.6*m,205,34.1-16*u,.81-1.079*m),[420,11.65-3.66*m,205],-.14+.179*m,76+6*v,55,1.069)
    N=5
 }else if(j===8){
    lock([417.85+3.75*u,3.86-.77*m,210.21-.56*m],[420,4.12-.32*m,205],.023-.042*u,58-5*u,55,1.095,.024)
    N=5
 }else if(j===9){
    const turn=ease((u-.167)/.79)
    view([21.65*pow(1-u,1.62),1.88-.34*q,148.16-24.7*pow(u,3.27),.049+.163*m,1.562*(1-turn)+.026*q,-.125*q],84+12*q,68,1.075)
    N=5;shutter=.76
 }else if(j===10){
    const a=.4*u+.6*coast(u)
    view([.055*sin(2*PI*u),1.58+.22*m+.023*sin(4*PI*u),73.2-45.1*a,.127-.102*q+.155*v,.006*sin(2*PI*u),.017*sin(PI*2*u)],91+7*q,93,1.094)
    N=5
 }else if(j===11){
    lock([1.43-2.9*m,.28+.53*m,23.3-4.38*(.51*coast(u)+.49*u)],[.4,1.7+2.85*v,-9.4],.018-.027*v,83+4*m,99,1.139,.009)
    day=.69;oil=1.55
 }else if(j===12){
    taper=1.66+6.98*u
    day=.437;oil=1.56
    view([-3.7,1.65,23,-.1,.38,0],79-10*ease(u*2.44)+8*ease((u-.5)*2),60,1.242)
 }else if(j===13){
    lock([19.56+1.44*m,15.49-.21*m,7.69-2.17*u],[20,15.72-.43*m,9.63],-.04+.069*m,59+5*m,121,1.17,.014)
    N=4
 }else if(j===14){
    lock([-19.99+.25*m,13.49+2.98*m,8.11-11.48*u],[1.86,17.81+9.25*m,-1.58],-.071+.136*v,88+7*m,119,1.15)
    N=4
 }else if(j===15||j===16){
    const w=(t-36.25)/7.75,p=.13*w+.87*ease(w*2.09)
    const rise=.35*coast(w)+.65*ease(w*1.96)
    view([.36*sin(2*PI*p),2.35+rise*15.26+5.87*w,21.7-21.6*rise,.453+1.115*rise,-.041+1.15*w,-.052+.277*p+.557*w],96+7*sin(PI*p)-33*p-8*w,113,1.111)
    N=j===15?4:2
 }
 return {pt,fov,sun,ex,day,oil,year,into,mix,taper,N,iris,focus,j,t,u,shutter,outdoor}
}
export const test=[194,222,242,258,265,277,290,300,312,326,338,360,...[1,2,3,4].flatMap(j=>Array.from({length:6},(_,i)=>Math.floor(cuts[j]+(cuts[j+1]-cuts[j]-1)*i/5)))]
export const proof=[0,56,139,167,199,270,315,363,418,489,...cuts.slice(2).flatMap((n,k)=>[cuts[k+1],Math.floor((cuts[k+1]+n)*.5),n-1])]

