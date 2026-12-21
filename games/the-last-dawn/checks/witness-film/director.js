import * as T from 'three'
import {create} from '../../src/scene.js'
import {siege,at} from './siege.js'
const mode=new URL(location.href).searchParams.get('mode'),board=mode==='boards'
const film=document.querySelector('#film'),src=document.querySelector('#world'),status=document.querySelector('#status')
const ctx=film.getContext('2d',{alpha:false})
const game=await create(),{light,camera}=game
const artillery=siege(light.city.scene)
let prev=-1,hh=-1,spool
const ease=u=>u<0?0:u>1?1:u*u*(3-2*u)
const {PI,sin,cos,exp}=Math
function frame(n){
 const j=n<90?0:n<129?1:n<186?2:n<248?3:4
 const change=j!==prev
 const samples=board||j===4?1:2
 for(let k=0;k<samples;k++){
   let t=(n+.68*(k+.5)/samples)/30,sun=89,fov=73,age=null,boom=-1,day=1,oil=1.38,ex=1.167
   const look=(a,b,r=0)=>{camera.position.set(...a);camera.lookAt(...b);camera.rotateZ(r)}
   artillery(j===1?t-3:-1)
   if(j===0){
     const u=t/3
     age=.74+2.18*t
     sun=73;day=.77;oil=1.67;ex=1.277
     camera.position.set(-3.7+.019*sin(u*PI*2),1.65-.023*u,23-.188*u)
     camera.rotation.set(-.079-.024*u,.38+.022*sin(u*PI),.018-.028*u,'YXZ')
     fov=79-6*ease(u)
   }else if(j===1){
     const u=t-3,b=Math.max(0,u-.875)
     const kick=sin(b*85)*exp(-b*11)
     look(at(4610.14-u*.93,7.89+.24*u,1378.13+u*1.1),at(4601,8.65+kick*.277,1380.41),-.052+.098*u+.04*kick)
     sun=30;fov=66-8*u+9*ease(b*5);ex=.956
   }else if(j===2){
     const u=(t-4.3)/1.9,b=Math.max(0,t-4.575),kick=sin(b*58)*exp(-b*5)
     look(at(4596-13*u,12.65+7.6*u+kick,1364+21*u),at(4560,12.8+u*2.3,1380.3),.053-.105*u+kick*.048)
     sun=37;fov=49+8*ease(u);ex=1.045
   }else if(j===3){
     const u=(t-6.2)/(62/30)
     const lift=ease(u*.86)
     look([-.2+1.21*u,1.24+1.32*lift,23.56-7.22*u],[.21,4.21+14.42*lift,-3.6],.043-.12*u)
     sun=110;fov=80+10*u;boom=u*2.07
   }else{
     const alt=n===248
     look(alt?[109,76,147]:[76,45,154],[0,23,0])
     sun=61;fov=alt?34:32
   }
   if(hh!==sun){light.setSun(sun,true);hh=sun}
   camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld()
   light.setLight(day,oil,ex)
   if(change&&!k&&(j===1||j===2||j===4))for(let r=0;r<18;r++)light.city.prepare(camera,t)
   game.animate(t+4,boom,t+4)
   light.draw(t+4,change&&!k?10:1/(samples*30),age)
   ctx.globalAlpha=1/(k+1);ctx.drawImage(src,0,0)
 }
 prev=j;ctx.globalAlpha=1
}
async function capture(){
 const indices=board?[0,14,30,48,69,88,90,102,114,118,124,128,129,142,160,184,186,207,229,247,248,249]:Array.from({length:250},(_,i)=>i)
 const w=board?360:1080,h=w*16/9
 film.width=w;film.height=h;light.resize('high',1,w,h)
 const start=performance.now(),queue=[]
 for(const [i,n] of indices.entries()){
   if(n===248){film.width=board?640:2048;film.height=board?400:1280;light.resize('high',1,film.width,film.height)}
   frame(n)
   const blob=await new Promise(y=>film.toBlob(y,'image/jpeg',.978))
   const id='reel-'+String(n+(board?9000:0)).padStart(4,'0')
   queue.push(fetch('/__frame',{method:'POST',headers:{'X-Frame':id},body:blob}).then(async r=>{
     if(!r.ok)throw Error('POST '+r.status)
     spool=await r.text()
   }))
   if(queue.length>=3)await queue.shift()
   if(i%30===2)console.log(i,spool,((i+1)*1000/(performance.now()-start)).toFixed(2))
 }
 await Promise.all(queue)
 status.value='COMPLETE '+spool
}
capture().catch(e=>{console.error(e.stack);status.value='FAILED '+e.message})
