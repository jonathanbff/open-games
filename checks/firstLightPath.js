// At 30 fps. The phases are tied to the choral entrance, oud, drum and cutoff.
const {sin,cos,PI,atan2,hypot}=Math
export const cuts=[0,91,178,241,286,331,376,403,436,465,481,541,601,631,661,721,822]
export const end=cuts.at(-1)
export const proof=cuts.slice(1).flatMap((n,j)=>[cuts[j],Math.floor((cuts[j]+n)*.5),n-1])
export const ease=u=>u<0?0:u>1?1:u*u*(3-2*u)
const aim=([x,y,z],[X,Y,Z],roll=0)=>[x,y,z,atan2(Y-y,hypot(x-X,z-Z)),atan2(x-X,z-Z),roll]
const orbit=(x,y,z,r,a)=>[x+sin(a)*r,y,z+cos(a)*r]
export function shot(n){
 const j=cuts.findLastIndex(k=>n>=k),start=cuts[j],len=cuts[j+1]-start
 const u=(n-start)/len,v=ease(u),m=.61*u+.39*v,q=sin(PI*u)
 let focus=0,iris=0,exposure=1,sun=59,day=1,oil=1.12,taper=-1,fov,pt,samples=3
 function view(pos,lens,hour=59,e=1){pt=pos;fov=lens;sun=hour;exposure=e}
 function rack(pos,target,roll,lens,hour,e,aperture=0){
    view(aim(pos,target,roll),lens,hour,e)
    focus=hypot(...pos.map((v,i)=>v-target[i]))
    iris=aperture
 }
 if(j===0){
   const arc=-1.973+.66*m,r=19.6+2.5*u
   rack(orbit(92,43.64-3.6*m,41,r,arc),[92,44.05-.33*v,40.64+.23*m],-.032+.043*m,41.3-3.3*u,48,1.045,.018)
   samples=4
 }else if(j===1){
   const a=.983-.69*m,r=178-66*u
   rack(orbit(0,78-38*m,0,r,a),[0,21.9+8*m,0],.078-.102*v,59+5*m,44,1.03)
 }else if(j===2){
   const r=(89-41*(.54*u+.46*u*u))*Math.SQRT1_2
   view([493-r,2.17+.94*u,576-r,.165+.104*v,-.75*PI,-.057*q],82+8*m,79,1.04)
   samples=4
 }else if(j===3){
   const a=-2.88+1.242*u,r=26-5*u
   rack(orbit(493,12+20*m,576,r,a),[493,23.6+9.6*m,576],.076-.1*m,75-10*u,79,1.03)
   samples=4
 }else if(j===4){
   rack([-73.4,2.22+.67*m,25.15-13.5*u],[-83,3.59+.32*u,18.06-9.9*u],-.042+.062*u,76,71,1.108,.017)
 }else if(j===5){
   const a=-.66+1.01*u,r=43-18.6*m
   rack(orbit(420,24.1-17.3*m,205,r,a),[420,10.5-1.6*m,205],-.069+.123*m,70+9*m,57,1.045)
   samples=4
 }else if(j===6){
   rack([418.05+3.7*u,2.96+.86*m,199.41+.22*m],[420,3.83+.43*u,205],.013-.036*m,62-6*u,55,1.06,.018)
   samples=5
 }else if(j===7){
   rack(orbit(456.25,4.93+1.79*u,205,6.89-1.61*m,.92-1.12*u),[456.25,6.59+.32*u,205],-.067+.162*m,60,50,.99,.022)
   samples=5
 }else if(j===8){
   rack([38-10.2*u,1.62-.22*q,147.68],[31.25-9.6*u,1.5,144.61],.023-.046*q,79,63,1.07,.014)
   samples=4
 }else if(j===9){
   view([0,1.32+.46*u,66-25.2*(1.235*u-.235*u*u),.135-.067*u,0,.009*q],92,107,1.13)
   samples=5
 }else if(j===10){
   const d=.33*u+.67*(1-Math.exp(-4.3*u))/(1-Math.exp(-4.3))
   view([.078*q,1.78+.68*m,40.8-21.9*d,.068+.463*ease((u-.023)/.977),.003*sin(u*6.28),.012*sin(u*6.28)],92+5*v,107,1.13)
   samples=5
 }else if(j===11){
   taper=3.67+2.22*u
   view([-3.7,1.65,23,-.1,.38,0],66,63,1.17)
   day=.55;oil=1.42
 }else if(j===12){
   rack([18+3.3*u,13.83+.53*m,3.5],[20,14.68+.15*u,7.5],-.027+.04*m,56,110,1.15,.012)
 }else if(j===13){
   rack([-19.9+.42*m,13.6+.65*u,9.7-10.88*u],[1.9,15+3.3*u,-4],.048-.107*v,91,132,1.155)
   samples=4
 }else if(j===14){
   const b=.43*u+.57*v
   view([0,2.52+4.6*m,14.97-10.24*b,.47+1.004*(1.19*u-.19*u*u),-.037+.16*m,-.039+.341*m],101-14*v,107,1.14)
   samples=5
 }else{
   view([0,7.12+u*3,4.73,1.474,.123+.2*u,.302+.03*u],87-17*m,107,.81)
   samples=2
 }
 return {fov,pt,taper,exposure,day,oil,sun,j,u,v,m,start,len,iris,focus,samples}
}

