import {world,portAngle,fromPort} from '../src/peninsula.js'
const {sin,cos,PI,atan2,hypot}=Math
export const cuts=[0,15,91,135,208,255,315,375,435,480,495,555,598,615,678,710,727,753,780,808,918]
export const end=cuts.at(-1)
export const proof=cuts.slice(1).flatMap((n,j)=>[cuts[j],Math.floor((cuts[j]+n)*.5),n-1])
export const ease=u=>Math.min(1,Math.max(0,u))**2*(3-2*Math.min(1,Math.max(0,u)))
const blend=(a,b,u)=>a+(b-a)*u
const lerp=(a,b,u)=>a.map((x,i)=>blend(x,b[i],u))
const aim=([x,y,z],[X,Y,Z],roll=0)=>[x,y,z,atan2(Y-y,hypot(x-X,z-Z)),atan2(x-X,z-Z),roll]
const sea=(x,y,z)=>{const [X,Z]=fromPort(x,z);return [X,y-26,Z]}
const hillside=(x,y,z)=>{const [X,Z]=world(x,z);return [X,y,Z]}
export function shot(n,tall){
 const j=cuts.findLastIndex(k=>n>=k),start=cuts[j],len=cuts[j+1]-start
 const u=(n-start)/len,v=ease(u),m=.58*u+.42*v,q=sin(PI*u)
 const year=[1453,2026,2026,1453,1453,537,537,537,537,537,537,537,1453,1453,1453,1453,537,1453,2026,1453][j]
 let focus=0,exposure=1,sun=63,day=1,oil=1.15,taper=-1,fov,pt
 function view(pos,lens,portrait,hour=63,e=1){
   pt=pos;fov=tall?portrait:lens;sun=hour;exposure=e
 }
 if(j===0){
   view([0,1.85+u*3.8,0,1.567,.91-u*.45,0],78-u*8,98-u*7,103)
 }else if([1,3,5].includes(j)){
   // Retain the same camera track at each of the three dates.
   const arc=-1.338+.49*(1.48*u-.48*u*u),r=(tall?173:155)-34*u
   view(aim([sin(arc)*r,69-24*m,cos(arc)*r],[0,tall?15:22,0],.086*(1-m)-.006),44-2*m,65-2*m,year===2026?95:year===1453?44:68,1.04)
 }else if(j===2){
   view(aim([-4.2+6.6*u,1.42+1.18*m,19-5.7*u],[1,11.5+6*v,-14],-.033+.046*m),64,91,118,1.07)
 }else if(j===4){
   taper=3.52+2.12*u
   view([-3.7,1.65,23,-.1,.38,0],59,73,58,1.17)
   day=.61;oil=1.35
 }else if(j===6){
   // Skate over the quay, keeping the great settee sail in the turn.
   const p=sea(11.8-m*17.7,2.86+8.95*v,-11.9+23.23*u)
   view(aim(p,sea(2.1,6.84+1.43*m,26.22),-.125+.19*v),56,84,71,1.11)
 }else if(j===7){
   const a=-1.12+.988*u,r=42-13*u
   view(aim([420+r*sin(a),24.8-15*u,205+r*cos(a)],[420,12.7+.57*u,205],-.11+.125*m),51,79,75,1.02)
 }else if(j===8){
   // A bank through the lower tier of the aqueduct.
   const p=hillside(2240+6*(1-u)**2,6.24+1.52*u,-565-42.55*(.58*u+.42*u*u))
   view(aim(p,hillside(2238.5,13.6-5*v,-618-5*u),-.09*q),65+7*m,87+9*m,72)
 }else if(j===9){
   const r=(93-24*u)*Math.SQRT1_2
   view([493-r,3.8+u,576-r,.24+.035*v,-.75*PI,-.045*q],60,86,82)
 }else if(j===10){
   const a=-2.63+.756*u,r=42-11*u
   view(aim([493+sin(a)*r,9.1+11.15*u,576+cos(a)*r],[493,19.6+4.5*u,576],.083-.074*m),61-4*u,85-6*u,82)
 }else if(j===11){
   // Curve left out of the centre lane around the last market cart.
   const a=ease((u-.22)/.78)
   view([27*(1-u)**1.56,1.83-.39*q,148.7-14.7*u**3.4,.057+.068*m,1.571*(1-a)+.05,-.134*q],66,88,57)
 }else if(j===12){
   view([0,1.76,61-11*u,.13-.058*u,0,.013*q],60+6*m,86+7*m,64)
 }else if(j===13){
   const w=1.51*u-.51*u*u
   view([-.068*q,1.78+.22*m,50-27.52*w,.065+.394*ease((u-.19)/.81),.002*sin(u*6.28),.006*sin(u*6.28)],66+4*v,90+6*v,79,1.075)
 }else if(j===14){
   view(aim([-20+1.35*u,13.49+.63*u,8.7-11.4*u],[1.2,15+3*u,-6],.05-.09*m),64,89,118,1.12)
 }else if(j===15){
   view(aim([-.83+1.5*u,1.74,-16.5-2.06*u],[.21,2.33,-24],.011),46,73,60,1.12)
 }else if(j<19){
   const w=(n-cuts[16])/(cuts[19]-cuts[16])
   view([0,1.81+1.65*w,22-8.21*w,.35+.33*w,0,.014-.028*w],66+4*w,95+3*w,92,1.08)
 }else{
   view([.12,2+u*1.5,.18,1.566,-.23-u*.162,0],66-8*m,87-5*m,75,.67)
 }
 return {year,fov,pt,taper,exposure,day,oil,sun,j,u,v,m,start,len}
}

