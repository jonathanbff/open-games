import {PI,TAU,sin,cos,rng} from './model.js'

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



 column()
 if(now)today()
 else antiquity()
}

