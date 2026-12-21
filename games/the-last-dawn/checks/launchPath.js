import {world} from '../src/peninsula.js'
const {sin,cos,atan2,hypot,PI,pow}=Math
export const ease=u=>u<0?0:u>1?1:u*u*(3-2*u)
export const fps=60,end=fps*24
export const cuts=[0,84,180,435,540,600,660,720,780,870,1000,1140,1200,1260,end]
const orbit=(x,y,z,r,a)=>[x+r*sin(a),y,z+r*cos(a)]
const aim=([x,y,z],[X,Y,Z],roll=0)=>[x,y,z,atan2(Y-y,hypot(x-X,z-Z)),atan2(x-X,z-Z),roll]
const near=(x,y,z)=>{const [X,Z]=world(x,z);return [X,y,Z]}
export function path(n,poster=false){
 const j=cuts.findLastIndex(k=>n>=k),t=n/fps,u=(n-cuts[j])/(cuts[j+1]-cuts[j])
 const m=.57*u+.43*ease(u),v=ease(u),q=sin(u*PI)
 let pt,ex=1.035,sun=105,day=1,oil=1.12,fov=95,year=1453,into=0,mix=0,tilt=.185,taper=-1,N=2,iris=0,focus=0
 function view(p,l,h,e=1.04){pt=p;fov=l;sun=h;ex=e}
 function lock(p,look,roll,l,h,e,a=0){
    view(aim(p,look,roll),l,h,e)
    focus=hypot(...p.map((z,i)=>z-look[i]));iris=a
 }
 if(j===0||j===13){
    const a=j===0?t:t-24
    // The last frames and the first use one continuous dolly.
    const z=19.3-3.6*a-.51*a*a
    view([0,1.82+.17*a,z,.51+.113*a+.063*a*a,.003*sin(2.2*a),.017*a],97-4*a,107,1.095)
    year=2026;into=1453;mix=ease((a+.49)/.98)
    if(poster){
      view([0,1.69,21,.453,0,0],95,109,1.12)
      mix=.51;tilt=.103
    }
 }else if(j===1){
    const a=.5+.31*m
    view([-.93+1.86*m,21.1+2.41*m,2.24-1.14*m,1.519,a+.62*u,.059-.27*v],75-9*u,117,1.06)
    year=537;into=2026;mix=ease((t-1.87)/.55);tilt=-.29
    N=3
 }else if(j===2){
    // No movement of the visitor between dates. Only the direction and FOV change.
    const arc=.27*m+.73*u
    const press=Math.exp(-((t-4.18)**2)/.017)+Math.exp(-((t-6.68)**2)/.017)
    view([0,1.66,24.75,.336+.156*m+.041*q,-.123+.213*arc,.012*q],93.5-6.5*m+2.6*press,112,1.095)
    if(t<5.2){year=2026;into=537;mix=ease((t-4)/.34);tilt=.09}
    else {year=537;into=1453;mix=ease((t-6.53)/.31);tilt=-.15}
 }else if(j===3){
    const a=1.044+.369*m,r=159-36*u
    lock(orbit(0,77-25*m,0,r,a),[5,27+4*m,1],.044-.083*m,64-6*m,68,1.012)
 }else if(j===4){
    lock(orbit(92,41.37+3.52*u,41,19-2.46*m,-2.28+.728*u),[92,46.68,40.73],-.086+.114*u,47-6*u,56,1.08,.018)
    N=4
 }else if(j===5){
    lock(orbit(420,35.2-24.2*u,205,41-23*m,.44+1.085*m),[420,12.38+2.81*u,205],-.084+.142*m,75+4*m,72,1.036)
    N=4
 }else if(j===6){
    lock(near(2241.2+3*(1-u)**2,6.09+1.39*m,-575-41*(u*.71+.29*u*u)),near(2239.5,10.2-3.15*u,-635-6*m),.104*q,91+9*m,66,1.055)
    N=4
 }else if(j===7){
    lock(orbit(493,6.7+16.6*m,576,33-11*u,-2.79+1.083*u),[493,21.97+6.17*m,576],.097-.16*m,79-6*u,74,1.055)
    N=3
 }else if(j===8){
    const turn=ease((u-.27)/.69)
    view([32*pow(1-u,1.57),1.95-.45*q,148.46-26.2*pow(u,3.42),.062+.148*m,1.574*(1-turn)+.037*q,-.132*q],89+9*q,68,1.07)
    N=4
 }else if(j===9){
    const a=.33*u+.67*(1-Math.exp(-3.25*u))/(1-Math.exp(-3.25))
    view([.079*sin(PI*2*u),1.59+.14*m+.028*sin(4*PI*u),70.2-42.06*a,.118-.067*sin(PI*u)+.17*v,.007*sin(PI*2*u),-.012*sin(PI*2*u)],93+4*q,80,1.087)
    N=3
 }else if(j===10){
    taper=3.19+3.29*(u*.69+.31*v)
    day=.49;oil=1.49
    view([-3.7,1.65,23,-.1,.38,0],76-8*q,58,1.24)
    N=3
 }else if(j===11){
    lock([-19.75+.12*m,13.48+1.11*u,7.86-9.15*u],[2,17.2+6.3*u,-2],-.061+.11*v,86+6*m,64+188*m,1.165)
    N=4
 }else if(j===12){
    view([0,2.18+5.2*m,16.9-11.87*m,.46+.998*m,-.019+.174*m,-.071+.29*m],103-15*m,118,1.11)
    N=4
 }
 return {pt,fov,sun,ex,day,oil,year,into,mix,tilt,taper,N,iris,focus,j,t,u}
}
export function storyPath(n){
 const t=n/60
 if(n<90)return {...path(n*.9),j:20,year:2026,into:1453,mix:.5+.21*sin(t*3.2),t}
 if(n<330){
    const u=(n-90)/240
    const year=n<180?537:n<270?2026:1453
    const pt=[0,1.76,23.4,.396+.164*u,0,0]
    return {...path(221),j:21,pt,year,into:0,mix:0,fov:99-9*u,t}
 }
 if(n<390)return {...path(1032+(n-330)*1.71),j:22,t}
 return {...path(435+(n-390)*.68),j:23,t}
}
export const proof=[0,13,40,74,87,115,127,137,166,185,211,241,250,263,306,343,385,402,420,437,478,531,544,570,597,602,631,655,663,688,713,722,751,778,781,812,843,866,872,910,936,973,994,1006,1059,1088,1138,1142,1169,1193,1205,1232,1257,1279,1350,1409,1422,1439]

