// A relief map, with an approximate early shoreline, exaggerated heights and
// enlarged monuments. Coordinates in metres east and south of the Great Church.
// Street blocks are illustrative. They do not reconstruct individual plots.
import * as T from 'three'
import {elevationSkin} from './evolution.js'

const {abs, max, min, PI, sin, cos, atan2, hypot, sqrt} = Math
const TAU = 2*PI
const both=[-1,1]
const v=(x,y,z)=>new T.Vector3(x,y,z)
export const ease=t=>{t=min(1,max(0,t));return t*t*(3-2*t)}
const shore=[[-9300,-7500],[-4900,-3900],[-3830,-2950],[-3010,-1910],[-2590,-1610],[-2210,-1310],[-1720,-1140],[-1300,-1100],[-1000,-1030],[-800,-970],[-700,-800],[-600,-760],[-510,-810],[-325,-737],[-125,-785],[0,-876],[210,-900],[330,-669],[420,-435],[400,-152],[387,110],[319,367],[182,534],[-132,725],[-397,795],[-730,834],[-1050,730],[-1250,804],[-1420,905],[-1840,970],[-2030,850],[-2130,771],[-2490,774],[-2640,880],[-2860,1153],[-3670,1530],[-4550,2210],[-5400,2460],[-9330,4400]]
const pera=[[-9900,-10100],[-5700,-6080],[-3620,-3740],[-2740,-2760],[-1960,-2140],[-1310,-1830],[-1110,-1600],[-895,-1550],[-608,-1480],[-420,-1390],[40,-1470],[303,-1590],[680,-1680],[1070,-1960],[1500,-2430],[1760,-2890],[1870,-3400],[1660,-4100],[1580,-4420],[1810,-5270],[2640,-6220],[2440,-10800]]
const asia=[[4840,-10900],[3970,-6980],[3800,-5800],[3230,-4200],[2820,-3700],[3020,-2890],[3110,-2250],[2800,-1540],[3010,-1000],[3300,390],[3130,1490],[3190,1830],[3350,2050],[3000,2530],[2780,3410],[3140,4300],[11500,9400],[11800,-12000]]
const theodosian=[[-3850,-2920],[-3884,-2620],[-4170,-2330],[-4490,-1810],[-4710,-1120],[-4790,-477],[-4700,100],[-4600,639],[-4600,1210],[-4510,1740],[-4440,2135]]
const constantine=[[-2730,-1700],[-2960,-1020],[-3070,-204],[-2920,450],[-2670,890]]
const mese=[[-122,77],[-442,108],[-635,74],[-1120,60],[-1430,4],[-1920,52],[-2500,405],[-3210,761],[-3890,1220],[-4510,1740]]
const northern=[mese[5],[-2570,-348],[-2900,-670],[-3720,-1320],theodosian[3]]
const valens=[[-2738,-561],[-2340,-576],[-2060,-623],[-1755,-650]]
const docks=[[-1840,960],[-1986,1123],[-2213,1113],[-2453,1100]]
function segment(x,z,a,b){
  const dx=b[0]-a[0],dz=b[1]-a[1],t=min(1,max(0,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)))
  return (x-a[0]-dx*t)**2+(z-a[1]-dz*t)**2
}
function near(x,z,path,polygon=false){
  let nearest=Infinity,inside=false
  for(let j=polygon?0:1;j<path.length;j++){
    const a=path[j===0?path.length-1:j-1],b=path[j]
    nearest=min(nearest,segment(x,z,a,b))
    if(polygon&&((a[1]>z)!=(b[1]>z))&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]) inside=!inside
  }
  return (inside||!polygon?1:-1)*sqrt(nearest)
}
function coast(x,z){
  const d=max(near(x,z,shore,true),near(x,z,pera,true),near(x,z,asia,true))
  return d+sin(x*.013+z*.027)*6+cos(x*.05-z*.04)*2.4
}
function height(x,z,d=coast(x,z)){
  if(d<0)return max(-14,d*.18)
  const rise=ease((hypot(x,z)-188)/385)
  const hills=34+rise*(12+19*cos(.0032*x)*sin(.0045*z)+13*sin(.005*x+.001*z)+3*sin(.016*x-.005*z)*cos(.009*z)+max(0, -z-1900)*.016)
  // Terraced forecourts on the first hill. In particular the race track
  // needs a single level across the slope above the Sphendone.
  let h=min(135,hills)
  if(x>-920&&x<420&&z>-920&&z<890){
    const arenaX=.868*(x+324)+.497*(z-310),arenaZ=-.497*(x+324)+.868*(z-310)
    const level=(u,v,w,l,top)=>{h+=(top-h)*(1-ease(max(abs(u)-w,abs(v)-l)/97))}
    level(x+635,z-74,111,111,45)
    level(x,z,210,131,34)
    level(x,z+418,182,258,35)
    level(x+125,z-371,167,182,30)
    level(arenaX,arenaZ,81,275,33)
  }
  return h*min(1,d/245+.065*sin(d*.0128))
}
function pathLength(path){
  return path.slice(1).reduce((total,[x,z],i)=>total+hypot(x-path[i][0],z-path[i][1]),0)
}
function trace(path,step,fn){
  let passed=0
  const length=pathLength(path)
  for(let j=1;j<path.length;j++){
    const [x,z]=path[j-1],dx=path[j][0]-x,dz=path[j][1]-z
    const dist=hypot(dx,dz),count=Math.ceil(dist/step),yaw=-atan2(dz,dx)
    for(let i=0;i<count;i++){
      const p=(i+.5)/count
      fn(x+p*dx,z+p*dz,yaw,dist/count,(passed+p*dist)/length,i)
    }
    passed+=dist
  }
}
const cream=0xecd6a9,sand=0xd3ad78,ivory=0xffebbc,chalk=0xf0e0c4,stone=0xbca486,
      shadow=0x423a34,oak=0x814122,red=0xad492e,tile=0xbd6041,lead=0x607982,
      bronze=0x574337,gold=0xfcbb3d,water=0x368e96,green=0x284535
function roofForm(){
  const geo=new T.BufferGeometry()
  const pos=[-.5,0,-.5,.5,0,-.5,.5,0,.5,-.5,0,.5,-.37,1,0,.37,1,0]
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setIndex([0,4,5,0,5,1,1,5,2,2,5,4,2,4,3,3,4,0,0,1,2,2,3,0])
  const roof=geo.toNonIndexed();roof.computeVertexNormals()
  geo.dispose()
  return roof
}
const forms={
  box:new T.BoxGeometry().translate(0,.5,0),
  roof:roofForm(),
  column:new T.CylinderGeometry(1,1,1,14).translate(0,.5,0),
  dome:new T.SphereGeometry(1,20,9,0,TAU,0,PI/2),
  cone:new T.CylinderGeometry(0,1,1,9).translate(0,.5,0),
  shrub:new T.IcosahedronGeometry(1,0)
}
// One merged mesh per building group, with a separate foundation height and
// construction sequence on every component. No per-frame geometry allocations.
class Builder{
  constructor(){
    this.p=[];this.n=[];this.c=[];this.s=[];this.i=[]
    this.origin(0,0,0)
  }
  origin(x,z,y=height(x,z),angle=0,delay=0){
    this.x=x;this.z=z;this.y=y;this.angle=angle;this.delay=delay
    this.ca=cos(angle);this.sa=sin(angle)
  }
  form(shape,color,x,y,z,w,h,d,angle=0){
    const g=forms[shape],p=g.attributes.position.array,n=g.attributes.normal.array
    const col=typeof color==='number'?new T.Color(color):color
    const c=cos(angle+this.angle),s=sin(angle+this.angle)
    const x0=this.x+this.ca*x+this.sa*z,z0=this.z-this.sa*x+this.ca*z
    const base=this.p.length/3
    for(let j=0;j<p.length;j+=3){
      const X=p[j]*w,Z=p[j+2]*d
      this.p.push(x0+c*X+s*Z,this.y+y+p[j+1]*h,z0-s*X+c*Z)
      const dx=n[j]/w,dy=n[j+1]/h,dz=n[j+2]/d,k=1/sqrt(dx*dx+dy*dy+dz*dz)
      this.n.push(k*(c*dx+s*dz),k*dy,k*(c*dz-s*dx))
      this.c.push(col.r,col.g,col.b)
      this.s.push(this.y,this.delay)
    }
    if(g.index){const idx=g.index.array;for(let j=0;j<idx.length;j++)this.i.push(base+idx[j])}
    else for(let j=0;j<p.length/3;j++)this.i.push(base+j)
  }
  box(...p){this.form('box',...p)}
  round(col,x,y,z,r,h){this.form('column',col,x,y,z,r,h,r)}
  cap(col,x,y,z,r,h){this.form('dome',col,x,y,z,r,h,r)}
  roof(...p){this.form('roof',...p)}
  cone(col,x,y,z,r,h){this.form('cone',col,x,y,z,r,h,r)}
  finish(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3))
    g.setAttribute('color',new T.Float32BufferAttribute(this.c,3))
    g.setAttribute('rise',new T.Float32BufferAttribute(this.s,2))
    g.setIndex(this.i)
    g.computeBoundingSphere()
    return g
  }
}
function landscape(){
  const spread=(radius,start,end,n)=>{
    const out=[]
    for(let i=-n;i<=n;i++){
      const f=i/n
      out.push(radius*f+(f<0?start:end)*f**3)
    }
    return out
  }
  const longitude=spread(2120,7100,6800,185),latitude=spread(1860,7900,5060,159)
  const colors=[],positions=[],indices=[],g=new T.BufferGeometry(),temp=new T.Color()
  const meadow=new T.Color(0x778356),olive=new T.Color(0x455a45),dust=new T.Color(0xbea272),bay=new T.Color(0x5e9388)
  for(const [i,z] of latitude.entries())for(const [j,x] of longitude.entries()){
    const d=coast(x,z),y=height(x,z,d),k=positions.length/3
    positions.push(x,y,z)
    const shift=.4+.17*sin(.014*x+.018*z)+.12*cos(.027*z-.034*x)+.21*sin(x*.005)
    temp.copy(olive).lerp(meadow,shift).lerp(dust,.16+.26*sin(.0035*x-.005*z)**2+.39*(1-ease(d/125))+.29*(1-ease(hypot(x,z)/700))).lerp(bay,1-ease((y+6)/6))
    colors.push(temp.r,temp.g,temp.b)
    if(i&&j){const q=k-longitude.length;indices.push(k-1,k,q,k-1,q,q-1)}
  }
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices);g.computeVertexNormals()
  return g
}

function racecourse(b,late){
  b.origin(-324,310,33,-.52)
  b.box(stone,0,-32,0,144,33,406)
  b.round(stone,0,-34,201,72,35)
  b.box(sand,0,1,0,110,1,403)
  b.round(sand,0,1,201,55,1)
  for(const side of both){
    for(let i=0;i<6;i++)b.box(i%2?cream:stone,side*(49+4*i),1,0,4.1,3+i*2.6,406)
    for(let i=-20;i<=20;i++){
      b.box(cream,side*70,16,10*i,3,8,2.25)
      b.box(shadow,side*72,-12,10*i,1,22,5)
    }
    b.box(cream,side*69,24,0,10,2,412)
    b.roof(red,side*69,26,0,413,3,12,PI/2)
  }
  for(let i=0;i<24;i++){
    const a=(i+.5)*PI/24-PI/2
    for(let row=0;row<3;row++){
      let r=52+8*row
      b.box(row===0?cream:stone,r*sin(a),1,201+r*cos(a),r*.136,5+row*5.5,8.5,a)
    }
    b.box(shadow,72*sin(a),-14,201+72*cos(a),5,26,1.5,a)
    b.box(chalk,70*sin(a),16,201+70*cos(a),2,8,2,a)
    b.box(tile,69*sin(a),24,201+69*cos(a),10,2,11,a)
  }
  b.box(cream,0,2,-193,143,15,17);b.roof(tile,0,17,-193,151,8,24)
  for(let i=-5;i<=5;i++) b.box(shadow,i*11,2,-184,8,10,1)
  b.box(cream,0,2,27,8,1,303)
  for(let i=-4;i<=4;i++) b.round(cream,0,3,i*33+30,2.4,5+i%2*3)
  if(late){
    b.box(cream,68,14,-97,24,18,48);b.roof(tile,68,32,-97,50,8,28,PI/2)
  }
}
function obelisk(b){
  b.origin(-335,330,35,-.52)
  b.box(cream,0,-3,0,9,10,9)
  b.box(0xb06146,0,7,0,3.9,22,3.9)
  b.cone(0xc67957,0,29,0,2.7,4)
  b.round(0x457460,0,0,51,1,9)
  b.box(stone,0,0,87,4,29,4)
}
function forum(b){
  b.origin(-635,74)
  b.round(cream,0,-10,0,109,11)
  b.round(sand,0,1,0,85,.8)
  for(let i=0;i<76;i++){
    const a=TAU*i/76,x=97*sin(a),z=97*cos(a)
    if(abs(z)<20)continue
    b.round(chalk,x,1,z,2,18)
    b.box(cream,x,19,z,8.5,3,19,a)
    b.box(red,x,22,z,8.55,1.7,19,a)
    b.box(stone,1.08*x,1,1.08*z,9.5,18,3,a)
  }
  b.box(cream,0,1,0,18,6,18)
  b.round(0x83382e,0,7,0,4,46)
  for(let i=0;i<=8;i++) b.round(i===8?gold:bronze,0,6+i*5.85,0,4.4,.87)
  b.round(gold,0,54,0,1.6,6)
  b.cap(gold,0,60,0,1.45,2)
}
function road(b,route,w,portico){
  trace(route,19,(x,z,a,d,f,i)=>{
    b.origin(x,z,height(x,z),a,.45*(1-f))
    b.box(cream,0,-1.8,0,d+.7,3.6,w)
    if(portico&&x> -1970&&abs(x+635)>106)for(const side of both){
      b.box(cream,0,-2,side*w*.5,2,12,2)
      b.box(red,0,10,side*w*.5,d+.6,1.8,6)
    }
  })
}
function rampart(b,path,full){
  trace(path,full?86:112,(x,z,a,d,f,i)=>{
    const y=height(x,z),h=full?20:12
    b.origin(x,z,y,a,.68*(1-f))
    b.box(stone,0,-20,0,d+1,h+20,9)
    b.box(sand,0,h-5,0,d+1,1.65,10)
    b.box(cream,0,h-1,0,d+1,1.6,10)
    if(full){
      b.box(stone,0,-22,25,d+.9,33,6)
      b.box(cream,0,10,25,d+1,1.7,7.2)
      b.box(stone,d*.4,-20,26,11,36,13)
      b.box(chalk,d*.4,15,26,13,2,14)
      for(let i=-5;i<=5;i++)b.box(cream,i*d/11,h,4,4,2.7,2)
    }
    b.box(cream,0,-18,3,17,h+28,18)
    b.box(red,0,h+6,3,18,1.5,19)
    b.box(cream,0,h+9,3,19,2.5,20)
    if(full){
      for(const s of both)for(let j=-1;j<=1;j++){
        b.box(chalk,j*7,h+11,s*9+3,3.6,3.2,3)
        b.box(shadow,j*4,h,9.2*s+3,1.6,4.6,1)
      }
    }
  })
}
function conduit(b){
  // A continuous watercourse above a stepped valley. The piers descend to
  // the hillside and the upper channel follows a shallow grade.
  const y=83
  trace(valens,18,(x,z,a,d,f,i)=>{
    b.origin(x,z,y-f*2,a,f*.58)
    b.box(cream,0,-3,0,d+.25,3,8)
    b.box(water,0,-.1,0,d+.25,.4,3)
    b.box(stone,0,-74,0,d*.29,74,6)
    for(let j=0;j<2;j++){
      b.box(stone,0,-3-j*15,0,d+.3,1.8,7.6)
      for(const side of both)for(let k=0;k<3;k++){
        b.box(cream,side*(.18*d+k*1.75),-7-j*15+k*1.52,0,2.6,4-k*1.4,6)
      }
    }
  })
}
function hall(b,x,z,w,d,h,color=tile){
  b.box(cream,x,-8,z,w,h+8,d)
  b.roof(color,x,h,z,w+3,h*.36,d+2)
  for(let i=1;i<Math.floor(w/6);i++)for(const s of both)
    b.box(shadow,x-w/2+6*i,h*.5,z+s*d*.5,2,h*.28,.5)
}
function palace(b){
  b.origin(-83,330,31,-.51)
  b.box(sand,0,-31,0,223,32,255)
  for(const s of both){
    hall(b,0,115*s,222,22,18)
    for(let i=-1;i<2;i++)hall(b,i*76,50*s,65,28,15)
    b.box(cream,101*s,0,0,16,17,220)
    b.roof(red,101*s,17,0,220,6,18,PI/2)
  }
  b.round(cream,0,0,0,27,22)
  b.cap(bronze,0,22,0,27,17)
  b.round(gold,0,39,0,1,5)
  for(let i=0;i<14;i++)b.round(chalk,-78+12*i,0,99,1.6,16)
}
function basilica(b,second){
  b.origin(0,0,34,-.54)
  b.box(stone,0,-2,0,117,3,76)
  b.box(chalk,-2,1,0,102,15,64)
  b.roof(tile,-2,16,0,106,12,68)
  b.box(cream,0,12,0,100,20,30)
  b.roof(red,0,32,0,106,10,35)
  b.round(cream,48,0,0,13,23);b.cap(tile,48,23,0,13,7)
  for(const s of both){
    for(let i=0;i<14;i++){
      b.box(shadow,i*6.8-45,25,s*15,3,5.5,.32)
      b.box(shadow,i*6.8-45,6,s*32,3,6,.32)
      b.box(chalk,i*6.8-48,1,s*32,1.8,15,1.8)
    }
    b.box(cream,-79,0,s*29,52,11,7)
    b.roof(tile,-79,11,s*29,55,4,9)
  }
  b.box(sand,-79,-1,0,70,1.3,70)
  for(let i=-5;i<=5;i++)b.round(chalk,-61,0,i*6,1.3,16)
  b.box(chalk,-57,15,0,14,2,65)
  b.roof(tile,-57,17,0,66,5,15,PI/2)
  b.box(shadow,-53,1,0,1,11,9)
  if(second){
    for(let j=0;j<4;j++)b.box(chalk,-65-j*2,.1,0,5,3.7-j*.8,68)
    b.box(cream,-59,16,0,19,6,22)
    b.roof(tile,-59,22,0,24,6,22,PI/2)
    b.box(gold,-59,25,0,1.23,10,1.23)
    b.box(gold,-59,31,0,1.23,1.23,6)
  }
}
function cistern(b){
  // The reservoir is exposed only for the cutaway chapter. Its twelve
  // rows of twenty-eight columns are visible through the open ceiling.
  b.origin(-193,-4,34,-.54)
  b.box(stone,0,-4,0,157,5,83)
  b.box(water,0,1,0,151,1,77)
  for(const s of both){
    b.box(stone,0,0,s*39,156,12,3)
    b.box(stone,s*76,0,0,4,12,78)
  }
  for(let i=0;i<28;i++){
    b.delay=i*.019
    for(let j=0;j<12;j++){
      b.round(cream,(i-13.5)*5.3,1,(j-5.5)*6,1,11)
      b.box(chalk,(i-13.5)*5.3,12,(j-5.5)*6,2.7,1.1,2.7)
    }
  }
}
function mosque(b,x,z,angle,blue){
  b.origin(x,z,height(x,z),angle)
  b.box(cream,0,-25,-48,173,27,251)
  b.box(sand,0,2,-90,110,1,95)
  for(let i=-4;i<=4;i++)for(const s of both){
    b.box(cream,i*13,2,-90+s*51,13,13,11)
    b.cap(lead,i*13,15,-90+s*51,6,5)
    b.box(cream,s*54,2,-90+i*12,11,13,13)
    b.cap(lead,s*54,15,-90+i*12,6,5)
  }
  b.box(chalk,0,0,12,112,26,102)
  b.box(cream,0,25,12,78,13,78)
  for(const s of both){
    for(let i=-3;i<=3;i++){
      b.cap(lead,s*48,26,i*13.3+12,7,6)
      for(let j=0;j<2;j++) b.box(shadow,i*13,10+j*8,12+s*51,4,5,.5)
    }
    for(const t of both)b.cap(lead,34*s,38,12+34*t,10,10)
    b.cap(lead,0,38,12+s*29,21,18)
    if(blue)b.cap(lead,s*29,38,12,21,18)
    for(const u of blue?[-1,0,1]:[-1,1]){
      const px=58*s,pz=u*92-36,h=u===-1?66:82
      b.round(cream,px,2,pz,3.8,22)
      b.round(chalk,px,24,pz,2.45,h-24)
      for(let i=0;i<(u===-1?2:3);i++)b.round(chalk,px,h-6-i*14,pz,4.25,2.3)
      b.cone(lead,px,h,pz,3,17)
      b.round(gold,px,h+17,pz,.5,3)
    }
  }
  b.round(chalk,0,37,12,26,14)
  b.cap(lead,0,51,12,26,24)
  b.round(gold,0,75,12,1,6)
  b.round(chalk,0,2,-90,8,7);b.cap(lead,0,9,-90,9,6)
}
function topkapi(b){
  b.origin(40,-413,36,.18)
  for(let i=0;i<3;i++){
    const z=129-i*139,w=118-i*11
    b.delay=.17*i
    b.box(0x7c9155,0,-31,z,w*2,33,145)
    b.box(sand,0,2,z,16,1,144)
    for(const s of both){
      b.box(chalk,s*w,1,z,13,12,145)
      b.roof(lead,s*w,13,z,146,6,16,PI/2)
      hall(b,s*w*.56,z+66,w*.9,22,16,lead)
      b.round(cream,s*16,1,z+66,5,27)
      b.cone(lead,s*16,28,z+66,5,12)
    }
    if(i>0) for(let j=0;j<7;j++)for(const s of both){
      b.cap(lead,w*s,15,z+j*17-48,9,8)
      b.cap(lead,j*23-69,17,z+65,9,7)
    }
  }
  b.box(cream,-74,0,-57,22,48,22)
  b.roof(lead,-74,48,-57,25,11,25)
  hall(b,0,-232,160,52,21,lead)
}
function bridge(b){
  trace([[-1000,-977],[-871,-1595]],36,(x,z,a,d,f,i)=>{
    b.origin(x,z,0,a,f*.65)
    b.box(oak,0,0,0,d*.7,6,35)
    b.box(sand,0,6,0,d+.5,3,32)
    for(const s of both)b.box(stone,0,9,s*16,d+.5,2,1.4)
  })
}
function growth(shader,u){
  shader.uniforms.phase=u
  shader.vertexShader='attribute vec2 rise; uniform float phase;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float built=smoothstep(rise.y,1.,phase);
    transformed.y=mix(rise.x-2.,position.y,built);
  `)
}
// Architectural grain, window recesses in the smaller residential blocks,
// and irregular joints in masonry. The pattern fades before it aliases.
function finish(shader,city=false){
  shader.vertexShader='varying vec3 site,face;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n site=position; face=normal;')
  shader.fragmentShader=`
    varying vec3 site,face;
    float hash(vec2 p){vec3 p3=fract(p.xyx*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
  `+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 uvStone=abs(face.y)>.62?site.xz:vec2(dot(site.xz,vec2(face.z,-face.x)),site.y);
    float fade=1.-smoothstep(.18,1.25,fwidth(uvStone.x)+fwidth(uvStone.y));
    vec2 p=uvStone*vec2(.54,1.18);
    p.x+=.5*mod(floor(p.y),2.);
    vec2 d=.5-abs(fract(p)-.5);
    diffuseColor.rgb*=1.+.064*(hash(floor(uvStone*.3))-.5)+fade*(.124*(hash(floor(p))-.5)-.19*(1.-smoothstep(.008,.075,min(d.x,d.y))));
    @WINDOWS
  `.replace('@WINDOWS',city?`
    vec2 grid=abs(fract(uvStone/vec2(5.3,5.))-.5);
    float recess=(1.-smoothstep(.105,.18,grid.x))*(1.-smoothstep(.18,.27,grid.y));
    diffuseColor.rgb*=1.-.73*recess*(1.-smoothstep(.55,3.7,fwidth(uvStone.x)))*(1.-smoothstep(.0,.02,abs(face.y)));
  `:''))
}
function districts(add,rand){
  const blocks=new Map(),trees=new Builder()
  const get=year=>{if(!blocks.has(year))blocks.set(year,new Builder());return blocks.get(year)}
  const rooftops=[0xa64931,0xc15d38,0xb35a39,0x874331,0x904c32,0xa9694a,0xb86b40]
  const walls=[0xe0c99e,0xc4a57c,0xe3d3b6,0xbf9d76]
  const pick=arr=>arr[Math.floor(rand()*arr.length)]
  for(let i=0;i<26000;i++){
    const r=rand(),x=r<.27?rand()*1470-1060:r<.63?rand()*3000-2680:rand()*6800-5480
    const z=r<.27?rand()*1680-893:r<.63?rand()*3020-1720:rand()*6650-4470
    const d=coast(x,z)
    if(d<25)continue
    const arenaX=.868*(x+324)+.497*(z-310),arenaZ=-.497*(x+324)+.868*(z-310)
    if(hypot(x,z)<142||hypot(x+635,z-74)<118||abs(arenaX)<88&&abs(arenaZ)<285||
      abs(x+183)<112&&abs(z)<74||abs(x+125)<175&&abs(z-380)<182||
      abs(x+1680)<148&&abs(z+886)<143||near(x,z,theodosian)<40||near(x,z,valens)<17||
      near(x,z,mese)<31||near(x,z,northern)<21) continue
    let y=height(x,z,d)
    const head=x> -138&&z< -207&&z> -664&&x<191
    const radius=12+min(31,hypot(x,z)*.012)
    const early=hypot(x+92,z+402)<352&&x< -118
    const n=rand()
    if((n<.35||head)&&!early){
      if(n>.12||rand()<.21||head&&abs(x-40)<122)continue
      const w=(.28+rand()*.45)*radius,h=radius*(.75+rand()*.72)
      const col=pick([green,0x294239,0x496436,0x596833,0x739046,0x445225])
      trees.origin(x,z,y)
      if(rand()<.3)trees.cone(col,0,-2,0,w*.51,h*1.42)
      else trees.form('shrub',col,0,h*.32,0,w,h*.58,w)
      continue
    }
    const north=near(x,z,pera,true)>0
    let year=early?-650:north?(rand()<.22?1261:rand()<.5?1557:1849):
      (x> -747?rand()<.54?203:330:x> -2670?rand()<.55?330:415:x< -4490?1849:rand()<.5?413:537)
    if(!early&&rand()<.3)year=rand()<.54?1478:1935
    const w=radius*(.87+rand()),depth=w*(.53+rand()*.4)
    const orientation=Math.round(sin(x*.003+z*.003)*3)*.23+(rand()-.5)*.11
    const key=Math.floor(x/36)*1e4+Math.floor(z/36)
    if(seen.has(key)&&!early)continue
    seen.add(key)
    const b=get(year),h=(.37+rand()*.47)*w*(year>=1849?1.5:1)
    b.origin(x,z,y,orientation,rand()*.62)
    b.box(pick(walls),0,-12,0,w,h+12,depth)
    b.roof(year>=1478&&rand()<.42?lead:pick(rooftops),0,h,0,w+2,depth*.31,depth+1.5)
  }
  for(const [year,b] of blocks)add(year,b,1e5,true)
  add(-1e5,trees)
  seen.clear()
}
const seen=new Set()
function ships(scene,rand){
  const b=new Builder()
  b.origin(0,0,0)
  b.box(oak,0,0,0,38,5,10)
  b.box(sand,0,5,0,37,.6,9)
  b.box(cream,0,3,0,38,.5,10.5)
  b.box(bronze,0,4,0,1,23,1)
  b.box(chalk,0,11,0,.5,14,18)
  b.box(oak,0,25,0,.9,1,20)
  for(const s of both){
    b.box(oak,19*s,1,0,4,7,7)
    b.box(oak,22*s,3,0,4,7,4)
  }
  const geom=b.finish(),mat=new T.MeshLambertMaterial({vertexColors:true})
  const ferry=new Builder()
  ferry.box(0x213445,0,-1,0,62,5,14)
  ferry.box(chalk,0,4,0,61,2,14.4)
  for(let i=0;i<2;i++){
    ferry.box(ivory,-1,6+i*4,0,48-i*6,4,11)
    ferry.box(0x243e50,-1,7+i*4,0,48.4-i*6,2,11.4)
    ferry.box(chalk,-1,9+i*4,0,53-i*6,1,14)
  }
  ferry.round(0xe5a539,-8,14,0,2.7,8)
  ferry.round(0x263545,-8,21,0,2.8,2)
  ferry.box(cream,13,14,0,9,3,9)
  ferry.box(oak,14,17,0,.6,7,.6)
  const modern=ferry.finish()
  const fleet=[]
  for(let i=0;i<66;i++){
    const bay=i<12,horn=i>=12&&i<34,anchored=i>=34&&i<=44
    const x=bay?-2450+rand()*559:horn?-1940+rand()*1790:anchored?463+rand()*211:-4250+rand()*6500
    const z=bay?928+rand()*138:horn?-1150+x*.245+rand()*142:anchored?-883+rand()*1280:1680+rand()*1230
    if(coast(x,z)>-37)continue
    const ship=new T.Mesh(geom,mat)
    ship.scale.setScalar(.99+rand()*.9)
    ship.rotation.y=anchored?1.9+rand()*.8:-.34+rand()*.6
    ship.castShadow=true
    scene.add(ship)
    fleet.push({ship,x,z,bay,horn,phase:rand()*8})
  }
  return (year,t)=>{
    for(const {ship,x,z,bay,horn,phase} of fleet){
      ship.geometry=year>=1935?modern:geom
      ship.visible=bay?year>=390&&year<1204:(!horn||year>=203)&&!(year>=1849&&Math.abs(x+940)<63)
      ship.position.set(x+sin(phase+t*.07)*35,.25+sin(phase+t*1.4)*.34,z+cos(phase+t*.07)*16)
      ship.rotation.z=sin(t*1.2+phase)*.024
    }
  }
}

export function buildAtlas(scene){
  let seed=2026
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const relief=new T.MeshLambertMaterial({vertexColors:true})
  relief.onBeforeCompile=s=>finish(s)
  const ground=new T.Mesh(landscape(),relief)
  ground.receiveShadow=true
  scene.add(ground)
  const phases=[],materials=new Map()
  function add(year,b,to=1e5,city=false){
    if(typeof b==='function'){const build=b;b=new Builder();build(b)}
    const key=year+':'+city
    if(!materials.has(key)){
      const mat=new T.MeshLambertMaterial({vertexColors:true}),depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
      const u={value:1}
      mat.onBeforeCompile=s=>{growth(s,u);finish(s,city)}
      mat.customProgramCacheKey=()=>city?'buildings':'stone'
      depth.onBeforeCompile=s=>growth(s,u)
      materials.set(key,{mat,depth,u})
    }
    const {mat,depth,u}=materials.get(key)
    const mesh=new T.Mesh(b.finish(),mat)
    mesh.castShadow=true;mesh.receiveShadow=true;mesh.customDepthMaterial=depth
    scene.add(mesh)
    phases.push({mesh,year,to,u})
    return mesh
  }
  districts(add,rand)
  const boats=ships(scene,rand)
  add(-650,b=>{
    b.origin(-51,-407,37,.58)
    b.box(cream,0,-23,0,113,25,87)
    hall(b,0,-9,75,32,17)
    for(let i=-4;i<=4;i++)b.round(chalk,i*8,2,16,2,15)
    b.roof(tile,0,16,0,83,8,49)
    b.box(stone,0,-14,40,53,18,17)
    b.origin(-134,-752,1,-.3);b.box(oak,0,-2,0,19,7,160)
    for(let j=-4;j<=4;j++) b.box(oak,j*33,-2,6,10,7,64)
  },330)
  add(203,b=>racecourse(b,false),330)
  add(330,b=>racecourse(b,true),1453)
  add(330,b=>{road(b,mese,31,true);road(b,northern,21,false);rampart(b,constantine,false)},413)
  add(413,b=>{road(b,mese,31,true);road(b,northern,21,false)})
  add(330,forum,1453)
  add(1453,b=>{
    b.origin(-635,74)
    b.round(stone,0,0,0,13,8);b.round(0x6a4638,0,7,0,4,37)
    b.origin(-310,324,34,-.52);b.box(sand,0,-27,0,141,28,416)
  })
  add(330,palace,1453)
  const first=add(360,b=>basilica(b,false),413)
  add(373,conduit)
  add(390,obelisk)
  add(390,b=>{
    trace(docks,47,(x,z,a,d,f)=>{b.origin(x,z,0,a,f*.63);b.box(stone,0,-5,0,d+3,14,31);b.box(chalk,0,8,0,d+3,2,19)})
    for(let i=0;i<10;i++){
      const x=-2500+i*55,z=i<8?777:852
      b.origin(x,z,0);b.box(oak,0,-3,0,14,9,176)
      hall(b,0,-86,48,40,19)
    }
  },1204)
  add(413,b=>rampart(b,theodosian,true))
  add(415,b=>rampart(b,shore.slice(2,-2),false))
  const second=add(415,b=>basilica(b,true),533)
  add(533,b=>{
    b.origin(0,0,34,-.54);b.box(cream,0,-3,0,183,3.34,153)
    b.box(sand,-100,-4,0,94,4.54,129)
    for(const sign of both){
      b.box(cream,-103,-2,sign*60,76,12,10)
      b.roof(tile,-103,10,sign*60,80,4,13)
      for(let i=0;i<12;i++)b.round(ivory,-65-6*i,0,sign*53,1,10)
    }
  },1478)
  add(536,cistern,537)
  add(1478,topkapi)
  add(1557,b=>mosque(b,-1670,-932,-.5,false))
  add(1617,b=>mosque(b,-166,431,-.51,true))
  add(1453,b=>{
    b.origin(-983,-2240)
    b.round(stone,0,-10,0,24,77)
    b.round(cream,0,63,0,27,10)
    b.cone(lead,0,73,0,25,39)
  })
  add(1849,bridge)

  const shells=new Map(),fracture={value:0},cut=new T.Plane(v(0,-1,0),500)
  const skin=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,clippingPlanes:[cut],clipShadows:true})
  skin.onBeforeCompile=s=>{
    finish(s)
    s.uniforms.loss=fracture
    s.fragmentShader='uniform float loss;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float reach=-sign(loss)*site.z;
      float damaged=min(min(reach-3.,23.-reach),min(site.y-27.,.78*reach+2.-abs(site.x))) +.46*sin(site.x*3.5+site.y);
      if(abs(loss)>.001&&damaged>13.*(1.-abs(loss)))discard;
    `)
  }
  function shell(y){
    if(!shells.has(y)){
      const group=new T.Group()
      // Stage the early Ottoman additions. The modern skin stores four
      // minarets, a finial and later tombs in two separate outer layers.
      // The location and date of the first minaret remain uncertain.
      const earlyOttoman=y===1478||y===1557
      const parts=elevationSkin(y)
      if(earlyOttoman)parts.pop().dispose()
      for(const [i,g] of parts.entries()){
        if(earlyOttoman&&i===parts.length-1){
          const a=g.getAttribute('position'),index=g.getIndex().array,keep=[]
          for(let j=0;j<index.length;j+=3){
            const vertex=index[j],x=a.getX(vertex),z=a.getZ(vertex)
            if((Math.abs(x)<6&&Math.abs(z)<6)||(z< -28&&Math.abs(x)>27&&(x>0||y===1557))){
              keep.push(index[j],index[j+1],index[j+2])
            }
          }
          g.setIndex(keep)
        }
        const mesh=new T.Mesh(g,skin)
        mesh.castShadow=mesh.receiveShadow=true
        group.add(mesh)
      }
      group.position.y=34
      group.scale.setScalar(1.45)
      group.rotation.y=-PI/2-.54
      scene.add(group)
      shells.set(y,group)
    }
    return shells.get(y)
  }
  return function update(event,time){
    const year=event.year,p=ease((time-.25)/4.4)
    for(const item of phases){
      item.mesh.visible=year>=item.year&&year<item.to
      item.u.value=year===item.year?p:1
    }
    if(event.kind==='fire'){
      const mesh=year===404?first:second
      mesh.scale.y=1-.78*ease((time-1.9)/2.7)
      mesh.position.y=(1-mesh.scale.y)*34
    }else for(const mesh of [first,second]){mesh.scale.y=1;mesh.position.y=0}
    const era=year>=1617?2026:year>=1478?year:year>=562?1453:537
    for(const [k,group] of shells)group.visible=k===era&&year>=533
    if(year>=533){
      shell(era).visible=true
      fracture.value=event.kind==='collapse'?(year===989?-1:1)*ease((time-1.3)/1.7):0
      cut.constant=34+1.45*(year===533?39*p:year===536?40:year===537?38+19*p:year===562?39+24*p:100)
    }
    boats(year,time)
  }
}
