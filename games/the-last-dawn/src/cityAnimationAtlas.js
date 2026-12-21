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
  if(x>-1910&&x<420&&z>-1240&&z<890){
    const arenaX=.868*(x+324)+.497*(z-310),arenaZ=-.497*(x+324)+.868*(z-310)
    const level=(u,v,w,l,top)=>{h+=(top-h)*(1-ease(max(abs(u)-w,abs(v)-l)/97))}
    level(x+1665,z+980,136,155,51)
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

// An open voussoir course, with a curved soffit under a flat entablature.
// Reuse the same indexed profile across the merged monument batches.
function archBay(b,col,x,y,z,w,h,d,a=0){
  if(!forms.archBay){
    const p=[],idx=[],g=new T.BufferGeometry()
    for(let j=0;j<=10;j++){
      const theta=j*PI/10,X=-.5*cos(theta),Y=.79*sin(theta)
      const n=p.length/3
      p.push(X,Y,.5,X,1,.5,X,Y,-.5,X,1,-.5, X,Y,.5,X,Y,-.5, X,1,.5,X,1,-.5)
      if(j)idx.push(n-8,n,n+1,n-8,n+1,n-7, n-6,n+3,n+2,n-6,n-5,n+3,
                    n-4,n+5,n+4,n-4,n-3,n+5, n-2,n+6,n+7,n-2,n+7,n-1)
    }
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setIndex(idx);g.computeVertexNormals()
    forms.archBay=g
  }
  b.form('archBay',col,x,y,z,w,h,d,a)
}

function racecourse(b,late){
  b.origin(-324,310,33,-.52)
  // Broad sand lanes, a low retaining wall and progressively higher seats.
  b.box(stone,0,-32,0,144,33,404)
  b.round(stone,0,-34,201,72,35)
  b.box(sand,0,1,0,110,1,403)
  b.round(sand,0,1.02,201,55,1)
  const bays=40,dz=402/bays
  for(const s of both){
    b.box(0xb38b62,s*43,2,3,4,.08,399)
    b.box(0xc99d6a,s*10,2,31,3,.09,301)
    b.box(0x846a51,s*47.5,1,0,2,3,402)
    for(let row=0;row<13;row++){
      b.box([0xc8ac88,0xe2ceaa,0xbda788,0xd6bd97][row%4],s*(48+row*1.88),1,0,1.94,3+row*1.04,402)
    }
    // Brick outer arcade with dark recesses, lit piers and open upper gallery.
    for(let i=0;i<bays;i++){
      const z=(i-(bays-1)/2)*dz
      b.box(0x46362b,s*72.1,1,z,1,10,dz-.2)
      b.box(0xab8061,s*73,0,z-dz/2,2.3,8,2.6)
      b.box(cream,s*73.1,7,z-dz/2,2.6,.85,3.1)
      archBay(b,stone,s*73.1,7.7,z,dz,6,2,PI/2)
      b.box(0x9e6b4c,s*73.2,7.68,z-dz/2,1.9,4,2.5)
      if(i%4===2){
        for(let row=0;row<13;row++){
          b.box(0xa07d5e,s*(48+row*1.88),4+row*1.04,z,2,.25,2.25)
        }
      }
      if(!late)continue
      b.box(cream,s*70,16,z-dz/2,2.3,6.6,2)
      b.box(chalk,s*70,22,z-dz/2,2.86,1,3.12)
      archBay(b,cream,s*70,22.7,z,dz,4,2.2,PI/2)
    }
    for(const [y,c] of [[13.5,red],[14.3,cream],[16.4,stone]])b.box(c,s*72.85,y,0,3,.93,402)
    if(late){
      b.box(cream,s*69,26.6,0,10,1,405)
      b.roof(red,s*69,27.6,0,419,3,13,PI/2)
      b.box(tile,s*69,30.43,0,315,.58,.9)
    }
  }
  // The curved end (Sphendone) continues the terraces into the side stands.
  for(let i=0;i<28;i++){
    const a=(i+.5)*PI/28-PI/2,X=sin(a),Z=cos(a)
    for(let j=0;j<7;j++){
      const r=48.8+3.76*j
      b.box(j%2?0xe2ceaa:0xc8ac88,r*X,1,201+r*Z,(r+2.2)*.113,3+j*2.08,3.8,a)
    }
    b.box(shadow,72.8*X,-13,201+72.8*Z,5.5,22,1.6,a)
    b.box(stone,72.9*X,10,201+72.9*Z,8.41,5.2,1.6,a)
    if(!late)continue
    b.box(chalk,70*X,16,201+70*Z,2,10.6,2,a)
    b.box(cream,69*X,26.5,201+69*Z,8.6,1.1,12,a)
    b.box(tile,69*X,27.6,201+69*Z,8.65,1.7,13,a)
    b.box(red,69*X,29.3,201+69*Z,8.3,.9,5,a)
  }
  // Carceres opening on the sand, separated by masonry piers.
  b.box(cream,0,2,-195,143,15,14);b.roof(tile,0,17,-194,151,8,24)
  for(let i=-5.5;i<6;i++){
    const x=i*10
    b.box(0x382a22,x,2,-188,8.4,12,.6)
    archBay(b,chalk,x,8,-186.67,10,6,2.7)
    b.box(stone,x-5,2,-186.67,2,11,3)
  }
  b.box(chalk,0,14,-186.5,126,3,4)
  b.box(stone,0,2,27,8,1.35,303)
  b.box(cream,0,3.35,27,8.55,.56,303.5)
  for(const z of [-112,166])for(const s of [-1,0,1]){
    b.cone(0xa26a42,s*2.33,3.8,z,1.03,5.6)
  }
  for(let i=-4;i<=4;i++){
    const z=i*33+30
    if(abs(z-17)<15||abs(z-72)<9||abs(z-108)<9)continue
    b.round(stone,0,3.8,z,2.1,2)
    b.round(cream,0,5.8,z,1.16,4+i%2*2)
    b.round(0x527069,0,9.8+i%2*2,z,1.6,2)
  }
  if(late){
    b.box(cream,66,10,-97,29,23,48)
    b.box(0x421f1b,51.3,18,-97,1,12,41)
    b.box(0x742e34,49.8,16,-97,4,5,40)
    b.box(chalk,49,20,-97,4,1.3,43)
    for(let i=-3;i<=3;i++){
      b.round(chalk,49,20,-97+i*6.7,.92,11.4)
      b.box(gold,49,30,-97+i*6.7,2.6,1.6,2.6)
    }
    b.box(cream,48,31,-97,6,3,48)
    b.roof(tile,64,33,-97,54,9,37,PI/2)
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
function forum(b,ceremony=false){
  b.origin(-635,74)
  if(ceremony){
    // An interpretation of a crowded dedication day. No route, textile,
    // individual portrait or colour is claimed as an eyewitness detail.
    const purple=0x672140,saffron=0xd79642
    forms.chlamys??=new T.CylinderGeometry(.44,.64,1,7).translate(0,.5,0)
    const garments=[chalk,0xe6c791,0xb78458,0x8e4940,0x535960,0x8b734e]
    function person(x,z,tone,i){
      const tall=1.91+.13*cos(i*23),ground=2.19
      b.form('chlamys',tone,x,ground,z,1,tall,.91)
      b.form('shrub',i%3===0?0xc29769:0x613722,x,ground+tall+.24,z,.33,.43,.34)
    }
    let i=0
    if(ceremony!=='procession')for(const s of both){
      // Citizens leave a space along the paved axis of the Mese.
      for(let row=0;row<3;row++)for(let j=0;j<48;j++){
        const a=.23+(PI-.46)*j/47,r=31+row*2.52+sin(i*9)*.8
        b.delay=.16+.32*j/48
        person(r*cos(a),s*r*sin(a),garments[(i*17+row)%6],i++)
      }
      for(let j=0;j<18;j++){
        b.delay=.31+.34*j/18
        person(s*(5+sin(i*12)*.4),-62+j*1.58,j%3?stone:chalk,i++)
      }
    }
    if(ceremony!=='procession'){
      b.delay=.25
      b.box(0xba803b,-42,2.46,0,57,.13,6.45)
      b.box(purple,-42,2.6,0,57,.08,5.83)
      return
    }
    b.delay=.36
    // Litter canopy with fringe and purple standards.
    b.box(oak,-26,4.1,0,11,.48,8.8)
    b.box(0x993049,-26,4.58,0,10,.58,8)
    for(const s of both){
      b.box(0xcc9147,-26,3.98,s*3.52,16,.34,.42)
      for(const t of both)person(-26+7.4*t,s*3.52,saffron,i++)
    }
    b.box(gold,-26,8,0,11.75,.43,9.5)
    b.roof(purple,-26,8.43,0,12,3,10)
    b.box(saffron,-26,11.4,0,9,.45,.42)
    for(const s of both){
      for(const t of both){
        const x=-26+s*5,z=t*3.8
        b.round(gold,x,4.1,z,.21,5.06)
        b.round(saffron,x,9.2,z,.39,.49)
      }
      for(let j=0;j<12;j++){
        b.delay=.57-j*.028
        const x=-63+3.55*j+sin(i*.7)*.17
        person(x,s*(5+.24*sin(i*13)),j%3?chalk:purple,i++)
        if(j%4===1){
          b.round(bronze,x,2.19,s*5,.125,6.38)
          b.box(gold,x,8.47,s*5,.28,.25,2.94)
          b.box(purple,x,5.58,s*5,.21,2.95,2.53)
          b.box(saffron,x,5.4,s*5,.29,.21,2.53)
          b.round(gold,x,8.7,s*5,.32,.57)
        }
      }
    }
    return
  }
  // The Mese crosses the court. Its paving lies just below the portico steps.
  forms.pavement??=new T.CylinderGeometry(1,1,1,80).translate(0,.5,0)
  for(const [r,y,h,c] of [[109,-10,11.9,stone],[98,1.9,.21,cream],[86,2.11,.18,0xdcc7a4],[53,2.29,.12,0xd4b991],[46,2.41,.1,0xe4d2b6],[26,2.51,.09,0xc4a980]]){
    b.form('pavement',c,0,y,0,r,h,r)
  }
  const n=72,step=TAU/n
  for(let i=0;i<n;i++){
    const a=step*(i+.5),X=sin(a),Z=cos(a)
    if(abs(Z)<.18)continue
    const band=(color,r,y,h,d)=>b.box(color,r*X,y,r*Z,(r+d*.5)*step+.1,h,d,a)
    band(cream,95,2,.88,25)
    band(stone,96,2.88,.78,23)
    band(0x8a694e,98,3.66,.69,19)
    band(0x876042,105,4,17.8,3)
    band(0x402e26,103.45,4.2,14,1)
    for(const j of [0,1]){
      const y=4.2+9.6*j,angle=a-.5*step
      const x=89*sin(angle),z=89*cos(angle)
      b.round(j?ivory:chalk,x,y,z,1.06,6.12)
      b.box(cream,x,y,z,2.87,.75,2.87,angle)
      b.box(ivory,x,y+5.25,z,2.82,1,2.82,angle)
      archBay(b,cream,89*X,y+6,89*Z,7.96,3.06,2.3,a)
      band(j?cream:stone,97,y+9,.67,19)
    }
    band(bronze,96,23.46,.73,22)
    band(red,96,24.19,1.7,22)
    band(tile,96,25.89,1.45,13)
    band(red,96,27.34,.74,4)
  }
  // Monumental entrances on the axis of the avenue.
  for(const s of both){
    const x=96*s
    for(const t of both){
      b.box(cream,x,2,t*13,14,19,10)
      b.box(stone,x,2,t*13,15,3.2,11)
      b.box(0x945f4a,x,7,t*13,14.8,10,5)
      for(const side of both)b.round(ivory,x+7.5*side,5,t*9,1.25,14)
    }
    archBay(b,chalk,x,11,0,16,10,14,PI/2)
    b.box(cream,x,20.95,0,15,4,36)
    b.box(stone,x,24.95,0,17,1.3,37)
    b.box(0xb65a36,x,26.25,0,15,2,35)
    b.box(cream,x,28.25,0,16,1.34,36)
  }
  // Porphyry drums and projecting bronze collars on a stepped marble base.
  for(let j=0;j<5;j++)b.box(j%2?stone:cream,0,2.6+j*.69,0,26-2.9*j,.71,26-2.9*j)
  b.box(cream,0,6,0,11,5.4,11)
  b.box(chalk,0,11.4,0,12.5,1.3,12.5)
  for(let i=0;i<7;i++){
    b.round(i%2?0x763036:0x6b2d32,0,12.7+i*5.65,0,3.88,5.65)
    b.round(0x916135,0,12.7+i*5.65,0,4.36,.74)
  }
  b.round(0xb9844e,0,52.15,0,4.46,1.18)
  b.box(chalk,0,53.33,0,9.5,1.6,9.5)
  b.round(0xae7726,0,54.93,0,2.91,1.18)
  b.round(gold,0,56,0,1.43,5.7)
  b.cap(gold,0,61.7,0,1.35,1.7)
}
function road(b,route,w,portico){
  trace(route,19,(x,z,a,d,f,i)=>{
    b.origin(x,z,height(x,z),a,.45*(1-f))
    b.box(cream,0,-1.8,0,d+.7,3.6,w)
    if(portico&&x> -1970&&abs(x+635)>106)for(const side of both){
      const z=side*w*.5
      b.box(cream,0,-1,z,d+.6,3.29,6.5)
      b.box(stone,0,-.88,z-side*3.6,d+.6,2.94,1.3)
      for(let slot=-1;slot<=1;slot++){
        const X=slot*d/3
        b.round(ivory,X,2.1,z-side*2.19,.57,7.6)
        b.box(chalk,X,9.28,z-side*2.19,1.63,.66,1.63)
      }
      b.box(stone,0,1.9,z+2.89*side,d+.09,8.39,.82)
      b.box(chalk,0,9.8,z,d+.45,1.07,6.4)
      b.roof(red,0,10.83,z,d+.57,1.14,7.07)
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
  // Arches spring from paired courses of imposts. A narrow channel sits
  // between stone copings above the two tiers on a shallow grade.
  trace(valens,18,(x,z,a,d,f)=>{
    b.origin(x,z,83-f*2,a,f*.58)
    b.box(cream,0,-3,0,d+.25,3,8)
    b.box(water,0,-.1,0,d+.25,.25,3)
    for(const side of both)b.box(stone,0,0,2.56*side,d+.24,.89,2.08)
    for(const side of both)b.box(stone,side*d*.426,-82,0,d*.148,80,6)
    for(let j=0;j<2;j++){
      const top=-2-j*15
      archBay(b,0xb89570,0,top-8.2,0,d+.12,8.2,6.25)
      archBay(b,cream,0,top-8.2,0,d*.78,8.2,6.44)
      b.box(0xad6542,0,top-1.32,0,d+.3,.79,6.67)
      b.box(cream,0,top-.65,0,d+.3,.68,7.36)
      for(const s of both)b.box(cream,d*.42*s,top-8.9,0,d*.17,.91,6.8)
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
  // A sequence of terraces, courtyards, porticoes and reception halls.
  // The precinct is deliberately schematic across its long period of use.
  b.box(stone,0,-31,0,223,32,255)
  b.box(0xd0b48d,0,1,0,217,.73,247)
  b.box(cream,0,1.73,0,15,.17,213)
  b.box(cream,0,1.74,0,190,.17,16)
  for(const s of both){
    hall(b,0,115*s,222,22,18)
    for(let i=-1;i<2;i++){
      hall(b,i*74,50*s,65,28,15)
      b.box(stone,i*74,1.72,50*s,67,1.46,30)
      b.box(ivory,i*74,14,50*s,66.7,1.22,29.3)
      b.box(0x422e23,i*74,3,36*s,5,8,.9)
      b.box(chalk,i*74,1.73,85*s,54,.31,29)
      b.box(0x829356,i*74,2.04,85*s,50,.22,26)
      for(const side of both){
        b.box(cream,i*74+side*21,2.26,85*s,3,.21,26)
        b.box(0xbab199,i*74+side*9,2.26,85*s,14,.29,10)
        b.box(water,i*74+side*9,2.55,85*s,12,.2,8)
        for(const k of both){
          const x=i*74+side*18,z=85*s+k*7
          b.round(oak,x,2.2,z,.57,4.97)
          b.cone(green,x,4.63,z,2.81,10.8)
        }
      }
    }
    b.box(cream,101*s,0,0,16,17,220)
    b.roof(red,101*s,17,0,220,6,18,PI/2)
    b.box(stone,s*101,13,0,17,1.4,218)
    for(let i=-11;i<=11;i++){
      const x=i*8
      b.round(chalk,x-4,1.73,s*98,.9,9.87)
      archBay(b,cream,x,11.6,s*98,8.04,4.86,2.1)
      b.box(0x594236,s*109,5,x,1,6.91,3.18)
    }
    b.roof(tile,0,16.42,s*100,190,3.3,9)
  }
  b.round(stone,0,1.91,0,30,2)
  b.round(cream,0,3.91,0,27,18.6)
  for(let i=0;i<14;i++){
    const a=(i+.5)*TAU/14,x=26.4*sin(a),z=26.4*cos(a)
    b.box(i%5===0?0x612b29:shadow,x,7,z,5,11,.72,a)
    archBay(b,stone,x,15,z,5.1,3.3,1.25,a)
    b.box(ivory,27*sin(i*TAU/14),4,27*cos(i*TAU/14),2.13,17,1.71,i*TAU/14)
  }
  b.round(0x9d5738,0,19.9,0,27.5,1.13)
  b.round(chalk,0,21,0,27.97,1.5)
  b.cap(bronze,0,22.5,0,28,17)
  b.round(gold,0,39.5,0,1,5)
}
function basilica(b,second){
  b.origin(0,0,34,-.54)
  // The two lost churches are basilican studies. Clerestory windows rise
  // clear of the aisle roofs, above a continuous brick and marble cornice.
  b.box(stone,0,-2,0,117,3,76)
  b.box(chalk,-2,1,0,102,15,64)
  b.box(stone,-2,1,0,102.9,2,65.2)
  b.box(0xad6c4e,-2,13.7,0,102.55,.85,64.8)
  b.box(cream,-2,15.25,0,104,1.41,65.8)
  b.roof(tile,-2,16.66,0,107,11.15,68)
  b.box(cream,0,12,0,100,20,30)
  b.box(bronze,0,31,0,101,1.13,31.25)
  b.box(ivory,0,32.13,0,102,1.16,32.3)
  b.roof(red,0,33.29,0,106,9.91,35)
  b.box(tile,0,42.93,0,78.5,.65,.81)
  b.round(cream,48,0,0,13,23)
  b.round(stone,48,1,0,13.53,2)
  b.round(0xab6949,48,20.7,0,13.24,1.1)
  b.round(chalk,48,21.8,0,13.7,1.22)
  b.cap(tile,48,23,0,13.7,7)
  for(let j=-3;j<=3;j++){
    const a=(j+.5)*TAU/14
    b.box(shadow,48+12.72*cos(a),12,-12.72*sin(a),.41,6,2.82,a)
    b.box(cream,48+12.8*cos(a),12,-12.8*sin(a),.49,6,.41,a)
  }
  for(const s of both){
    // Timber shutters and small lights beneath the arcaded window heads.
    for(let i=0;i<14;i++){
      const x=i*6.8-45
      for(const [z,y] of [[15,24.3],[32,6.1]]){
        b.box(0x372b21,x,y,s*z,3.45,5.89,.56)
        archBay(b,stone,x,y+3.9,s*(z+.24),3.47,2.32,.57)
        b.box(cream,x,y,s*(z+.26),.38,5.77,.44)
        b.box(ivory,x,y-.45,s*(z+.28),3.83,.45,.88)
      }
      b.box(chalk,x-3,1,s*32,1.6,14.36,1.55)
      b.box(stone,x-3,1,s*32,2,2.15,2.4)
    }
    b.box(0xb36c50,0,23.78,s*15,100,.64,.3)
    b.box(cream,-79,0,s*31,52,11,3)
    for(let i=0;i<7;i++){
      const x=-103+i*6
      b.round(ivory,x,0,s*25,.75,8.75)
      archBay(b,cream,x+3,7.2,s*25,6.1,3.8,1.5)
    }
    b.roof(tile,-79,11,s*28,55,4,9)
  }
  // Open atrium and a shallow basin in the processional court.
  b.box(sand,-79,-1,0,70,1.3,70)
  b.box(0xdac49e,-86,.3,0,40,.25,49)
  b.round(cream,-86,.54,0,5.7,1.1)
  b.round(water,-86,1.64,0,4.49,.1)
  b.round(cream,-86,1.7,0,1.1,2.4)
  b.round(stone,-86,4.1,0,2.5,.53)
  for(let i=-5;i<=5;i++){
    b.round(chalk,-61,0,i*6,1.17,16)
    b.box(stone,-61,13.94,i*6,2.94,1.15,2.94)
  }
  b.box(chalk,-57,15,0,14,2,65)
  b.roof(tile,-57,17,0,66,5,15,PI/2)
  for(const i of [-1,0,1])b.box(shadow,-53,1,i*15,1,11,7.46)
  if(second){
    for(let j=0;j<4;j++)b.box(chalk,-65-j*2,.1,0,5,3.7-j*.8,68)
    b.box(cream,-59,16,0,19,6,22)
    b.roof(tile,-59,22,0,24,6,22,PI/2)
    b.box(gold,-59,25,0,1.23,10,1.23)
    b.box(gold,-59,31,0,1.23,1.23,6)
    b.box(0x98674b,-68.52,17,0,.45,3.8,21.6)
    for(let j=0;j<12;j++){
      const z=(j-5.5)*1.71
      b.form('shrub',chalk,-68.83,18.7,z,.3,.56,.71)
      b.form('shrub',ivory,-68.83,19.18,z+.52,.24,.34,.26)
    }
    for(const s of both){
      b.round(cream,-67,3.6,s*9,1.2,12.8)
      b.box(ivory,-67,15,s*9,3.3,1,3.3)
    }
  }
}
function cistern(b){
  // Leave the roof open over the near rows to show 336 columns. Retain
  // a few brick vaults on the far side as a section through the structure.
  b.origin(-193,-4,34,-.54)
  b.box(stone,0,-4,0,157,5,83)
  b.box(0x174b51,0,1,0,151,1,77)
  for(const s of both){
    b.box(0xa36843,0,0,s*39,156,13,3)
    b.box(0xa36843,s*76,0,0,4,13,78)
    b.box(stone,0,13,s*39,156,.72,3.3)
    b.box(stone,s*76,13,0,4.4,.72,78)
  }
  for(let i=0;i<28;i++){
    b.delay=i*.019
    for(let j=0;j<12;j++){
      const x=(i-13.5)*5.3,z=(j-5.5)*6
      b.round(i%4===0?0xc3ab8a:cream,x,1,z,.77,10)
      b.box(stone,x,2,z,2.06,.94,2.06)
      b.box(stone,x,10.78,z,1.91,1.13,1.91)
      b.box(chalk,x,11.91,z,2.47,.91,2.47)
      if(j<=2&&i<27)archBay(b,0x994928,x+2.65,12.8,z,5.4,3.4,1.23)
      if(j<2)archBay(b,0xb8653b,x,12.8,z+3,6.1,3.4,1.23,PI/2)
    }
  }
}
function mosque(b,x,z,angle,blue){
  b.origin(x,z,height(x,z)+.45,angle)
  // The forecourt has open perimeter galleries. The shadowed rear walls
  // and slender arcade separate it from the hall behind the entrance.
  b.box(stone,0,-30,-48,173,31,251)
  b.box(cream,0,1,-48,173.8,1.3,251.8)
  b.box(0xc3aa87,0,2.3,-90,110,.72,95)
  b.box(0xe4d4bb,0,3.02,-90,86,.26,77)
  for(const s of both){
    b.box(stone,0,2,-90+s*56,120,12,1.6)
    b.box(0x8e7a60,58.6*s,2,-90,1.5,12,111)
    b.box(cream,0,13.8,-90+s*51,119,1.53,13.5)
    b.box(chalk,54*s,13.8,-90,12,1.64,98)
    for(let j=-4;j<=4;j++){
      const X=j*12.9
      b.round(cream,X-6.44,3,-90+s*46,1.16,6.45)
      b.box(ivory,X-6.44,8.6,-90+s*46,3.2,.93,3.2)
      archBay(b,cream,X,9.4,-90+s*46,13,4.46,2.1)
      b.cap(lead,X,15.3,-90+s*51,6.13,5.82)
      b.round(gold,X,21.02,-90+s*51,.34,1.2)
      b.box(shadow,X,6.5,-90+s*56,3.25,5.34,2)
    }
    for(let j=-3;j<=3;j++){
      const Z=-90+j*13
      b.round(cream,s*49,3,Z+6.5,1.13,6.46)
      b.box(ivory,s*49,8.6,Z+6.5,3,.93,3)
      archBay(b,cream,s*49,9.4,Z,13,4.46,2.1,PI/2)
      b.box(shadow,s*58.7,6.5,Z,1.8,5.3,3.26)
      b.cap(lead,s*54,15.33,Z,6,5.7)
    }
    b.box(cream,0,2,-90+s*52,21,19,14)
    b.box(shadow,0,3,-90+s*59,11,14,1)
    archBay(b,chalk,0,13,-90+s*59,12,6,1.8)
    b.roof(lead,0,21,-90+s*52,23,5,15)
    for(let j=-6;j<=6;j++){
      const X=s*71,Z=j*16-43
      b.cone(j%2?0x304533:green,X,2,Z,3.87,14+j%3)
    }
  }
  b.box(chalk,0,0,12,112,26,102)
  b.box(stone,0,3.2,12,114,1.68,104)
  b.box(stone,0,24,12,114.2,2,104.7)
  b.box(cream,0,25,12,78,13,78)
  for(const s of both){
    for(let i=-3;i<=3;i++){
      const x=i*13,z=i*13.3+12
      b.cap(lead,s*48,26,z,7,6)
      b.box(stone,s*56,4,z+6.6,3.11,20,2.34)
      b.box(cream,x+6.5,4,12+s*51,2.19,20,3.23)
      for(const y of [7,16]){
        b.box(shadow,x,y,12+s*51,4.1,5.69,.68)
        b.box(shadow,s*56,y,z,.63,5.69,4.1)
        archBay(b,cream,s*56,y+3.65,z,4.46,2.42,1.1,PI/2)
        archBay(b,cream,x,y+3.65,12+s*51,4.46,2.42,1.1)
      }
    }
    for(const t of both){
      b.round(stone,34*s,32,12+34*t,9.83,6)
      b.cap(lead,34*s,38,12+34*t,10,10)
      b.round(gold,34*s,48,12+34*t,.51,2.1)
    }
    b.round(cream,0,26,12+s*29,20.91,12)
    b.cap(lead,0,38,12+s*29,21,18)
    if(blue){
      b.round(cream,s*29,26,12,20.91,12)
      b.cap(lead,s*29,38,12,21,18)
    }
    for(const u of blue?[-1,0,1]:[-1,1]){
      const px=58*s,pz=u*92-36,h=u===-1?66:82
      b.round(stone,px,2,pz,4.82,3.4)
      b.round(cream,px,5.4,pz,3.8,18.6)
      b.cone(cream,px,24,pz,3.8,11)
      b.round(chalk,px,24,pz,2.45,h-24)
      for(let i=0;i<(u===-1?2:3);i++){
        const y=h-6-i*14
        b.round(stone,px,y-1.5,pz,3.13,1.53)
        b.round(chalk,px,y,pz,4.25,1.02)
        b.round(0xcfb591,px,y+1.02,pz,4.14,1.28)
      }
      b.cone(lead,px,h,pz,3,17)
      b.round(gold,px,h+17,pz,.5,3)
    }
  }
  b.round(chalk,0,37,12,26,14)
  for(let j=0;j<14;j++){
    const a=(j+.5)*TAU/14
    for(const s of both){
      const xx=25.41*sin(a)+s*2.54*cos(a),zz=12+25.41*cos(a)-s*2.54*sin(a)
      b.box(shadow,xx,42,zz,3.22,6.29,.67,a)
      archBay(b,cream,xx,47,zz,3.53,1.8,1.21,a)
    }
  }
  b.round(cream,0,49.26,12,26.8,1.8)
  b.cap(lead,0,51,12,26.8,24)
  b.round(gold,0,75,12,1,6)
  b.round(cream,0,3.28,-90,7.64,3)
  for(let j=0;j<8;j++)b.round(chalk,7*sin(j*PI/4),6,-90+7*cos(j*PI/4),.56,4.64)
  b.cap(lead,0,10.64,-90,9,5.66)
  if(!blue){
    // Lower ranges suggest the scale of Sinan's surrounding charitable complex.
    for(const s of both){
      b.box(0x9d8d72,s*105,-25,-60,40,28,137)
      b.box(cream,s*116,3,-60,13,9,137)
      for(let j=-4;j<=4;j++)b.cap(lead,s*116,12,j*15-60,6.47,5.74)
    }
  }
}
function topkapi(b){
  b.origin(40,-413,36,.18)
  // Linked courts, walled garden walks, gatehouses and the service ranges.
  for(let i=0;i<3;i++){
    const z=129-i*139,w=118-i*11
    b.delay=.17*i
    b.box(stone,0,-31,z,w*2,32.3,139.4)
    b.box(i===1?0x839256:0x718949,0,1.3,z,w*2,.72,138.98)
    b.box(sand,0,2,z,16,1,138.9)
    b.box(cream,0,2.02,z-7,2*w-20,.78,9.5)
    for(const s of both){
      b.box(chalk,s*w,1,z,13,12,145)
      b.roof(lead,s*w,13,z,146,6,16,PI/2)
      hall(b,s*w*.56,z+66,w*.9,22,16,lead)
      b.box(cream,s*(w-15),2,z-7,9,.73,126)
      for(let j=-4;j<=3;j++){
        const Z=z+j*14-4
        b.box(shadow,s*w,5,Z,13.7,5,4)
        b.round(cream,s*(w-10),2,Z+7,1.2,6.28)
        archBay(b,cream,s*(w-10),8.12,Z,14.04,4.81,2.33,PI/2)
        b.box(lead,s*(w-7),12.93,Z,9,1.26,14.1)
      }
      for(let j=0;j<20;j++){
        const X=s*(17+(j%5)*(w-40)/5+sin(j*3.12+i)*2.48)
        const Z=z-57+Math.floor(j/5)*27+cos(j*7.6+s)*5
        if(abs(Z-z+7)<9||i===2&&abs(X)<32)continue
        b.round(oak,X,2,Z,.73,6)
        if(j%3===0)b.cone(green,X,4,Z,3.18,14+j%4)
        else{
          b.form('shrub',j%2?0x415933:0x5e703a,X,8,Z,6,6.38,5)
          b.form('shrub',0x75804a,X+1.4,11,Z-1.5,4,4.53,4.33)
        }
      }
      if(i===1){
        b.round(cream,s*16,1,z+66,5.5,27)
        b.round(stone,s*16,23,z+66,6.4,2)
        b.cone(lead,s*16,28,z+66,5.84,13)
      }
      if(i>0)for(let j=0;j<7;j++)b.cap(lead,w*s,15,z+j*17-48,9,8)
    }
    if(i>0)for(let j=-3;j<=3;j++)b.cap(lead,j*23,17,z+65,9,7)
    b.box(cream,0,2,z+66,24,16,18)
    b.box(shadow,0,3,z+75,11,12,.93)
    archBay(b,ivory,0,10,z+75,11.4,6,1.55)
    b.roof(lead,0,18,z+66,27,5,23)
  }
  b.box(cream,-74,0,-57,22,48,22)
  b.box(stone,-74,40,-57,23,3,23)
  for(const i of [-1,0,1])b.box(shadow,-74+i*6,30,-57,3.2,6.75,22.7)
  b.roof(lead,-74,48,-57,25,11,25)
  hall(b,0,-232,160,52,21,lead)
  hall(b,0,-133,49,35,15,lead)
  b.box(chalk,0,13,-133,51,1.26,37)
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
function finish(shader,city=false,land=false,trees=false){
  shader.vertexShader='varying vec3 site,face;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n site=position; face=normal;')
  if(city)shader.vertexShader='attribute vec2 facade; varying vec2 localFace;\n'+shader.vertexShader.replace('site=position;', 'localFace=facade; site=position;')
  if(land)Object.assign(shader.uniforms,land)
  shader.fragmentShader=(land?'uniform sampler2D lanes; uniform vec4 epochs;\n':'')+(city?'varying vec2 localFace;\n':'')+`
    varying vec3 site,face;
    float hash(vec2 p){vec3 p3=fract(p.xyx*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
    float grain(vec2 uv){
      vec2 i=floor(uv),f=fract(uv);
      f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y)-.5;
    }
  `+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 uvStone=abs(face.y)>.62?site.xz:vec2(dot(site.xz,vec2(face.z,-face.x)),site.y);
    float fade=1.-smoothstep(.18,1.25,fwidth(uvStone.x)+fwidth(uvStone.y));
    vec2 p=uvStone*vec2(.54,1.18);
    p.x+=.5*mod(floor(p.y),2.);
    vec2 d=.5-abs(fract(p)-.5);
    diffuseColor.rgb*=1.+.064*(hash(floor(uvStone*.3))-.5)+fade*(.124*(hash(floor(p))-.5)-.19*(1.-smoothstep(.008,.075,min(d.x,d.y))));
    float patina=hash(floor(uvStone*vec2(.12,.21)));
    vec2 weather=uvStone*.051;
    float mottled=sin(weather.y+sin(weather.x*2.4))+cos(weather.x+sin(weather.y*1.6));
    diffuseColor.rgb*=.96+.035*mottled+.07*(patina-.5);
    @WINDOWS
  `.replace('@WINDOWS',city?`
    if(localFace.y>-15.){
      vec2 cell=localFace*vec2(.228,.228);
      vec2 g=fract(cell)-.5;
      vec2 win=abs(g);
      float variation=hash(floor(cell)+floor(site.xz*.015));
      float soft=clamp(fwidth(cell.x)*.38,.017,.22);
      float recess=(1.-smoothstep(.156-soft,.156+soft,win.x))*(1.-smoothstep(.225-soft,.225+soft,win.y));
      float sill=(1.-smoothstep(.19,.245,win.x))*(1.-smoothstep(.016,.044,abs(g.y+.258)));
      float frame=(1.-smoothstep(.175,.212,win.x))*(1.-smoothstep(.235,.28,win.y));
      float clarity=1.-smoothstep(.28,1.42,soft*4.);
      float trim=smoothstep(.428,.478,win.y);
      float jamb=1.-smoothstep(.017,.046,abs(win.x-.21));
      float timber=(.65+.35*variation)*max(trim,jamb*frame);
      diffuseColor.rgb*=1.-.23*clarity*timber;
      float lintel=1.-smoothstep(.01,.035,abs(g.y-.273));
      diffuseColor.rgb+=.07*lintel*(1.-smoothstep(.21,.27,win.x))*clarity;
      float crossbar=1.-smoothstep(.006,.023,min(win.x,abs(g.y-.065)));
      diffuseColor.rgb*=mix(vec3(1.),vec3(.73+.27*smoothstep(.1,2.9,localFace.y)),.9);
      diffuseColor.rgb+=clarity*sill*.095;
      diffuseColor.rgb*=1.-clarity*(.18*frame+.64*recess);
      diffuseColor.rgb+=clarity*recess*(.032*crossbar+vec3(.023,.041,.058)*variation);
    }else if(localFace.y>-86.){
      vec2 tile=vec2(localFace.x*2.5,-localFace.y*1.8);
      float detail=1.-smoothstep(.32,1.65,fwidth(tile.x)+fwidth(tile.y));
      float ridge=sin(tile.x*6.283);
      diffuseColor.rgb*=.96+detail*(.12*ridge-.21*(1.-smoothstep(.0,.16,fract(tile.y)))+.12*(hash(floor(tile))-.5));
    }
  `:trees?`
    vec2 leaves=vec2(site.x+.58*site.z,site.y+site.z*.34);
    float light=grain(leaves*1.2)*.97+grain(leaves*2.8)*.92+grain(leaves*5.7)*.72;
    float detail=1.-smoothstep(.42,3.,fwidth(leaves.x)+fwidth(leaves.y));
    diffuseColor.rgb*=1.04+.57*grain(leaves*.48)+light*.7*detail;
    diffuseColor.rgb+=vec3(.085,.091,.022)*max(0.,light)*detail;
  `:land?`
    vec2 p0=site.xz*.023;
    float cover=grain(p0*.27)*1.45+grain(p0*1.4)+grain(p0*4.7)*.69+grain(p0*14.7)*.41;
    float fleck=hash(floor(site.xz*1.75))-.5;
    diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.48,.58,.47),diffuseColor.rgb*vec3(1.28,1.25,1.14),smoothstep(-1.9,1.9,cover+.65*fleck));
    diffuseColor.rgb*=1.+.14*fleck*(1.-smoothstep(.31,2.,fwidth(site.x)));
    vec2 at=(site.xz+vec2(5000.,3610.))/6144.;
    vec4 mask=texture2D(lanes,at)*epochs;
    float worn=max(max(mask.r,mask.g),max(mask.b,mask.a));
    float paths=smoothstep(.12,.96,worn+.16*fleck+.12*cover);
    vec3 grit=vec3(.475,.351,.214)*(.96+.15*cover+.19*fleck+.15*grain(site.xz*.5));
    diffuseColor.rgb=mix(diffuseColor.rgb,grit,.83*paths);
    diffuseColor.rgb=mix(vec3(.2,.16,.106),diffuseColor.rgb,smoothstep(.2,6.5,site.y));
  `:''))
}
// Small, indexed roof and wall faces carry the colour of the plaster,
// the soot beneath a projecting cornice and the shade near the ground.
function frontage(b,paint,verts,material){
  const [a,u,v]=verts,base=b.p.length/3
  const dx=u[0]-a[0],dz=u[2]-a[2],dy=v[1]-u[1]
  const nx=-dz*dy,ny=dz*(v[0]-u[0])-dx*(v[2]-u[2]),nz=dx*dy
  const k=1/hypot(nx,ny,nz)
  const colour=typeof paint==='number'?new T.Color(paint):paint
  const length=hypot(dx,dz),slope=material==='roof'?sqrt(1+((v[0]-u[0])*dz-(v[2]-u[2])*dx)**2/(length*dy)**2):0
  for(const [x,y,z,light=1] of verts){
    const xFace=((x-a[0])*dx+(z-a[2])*dz)/length-length*.5
    b.facades.push(xFace,material==='wall'?y:material==='roof'?-40-slope*(y-a[1]):-90)
    b.p.push(b.x+x*b.ca+z*b.sa,b.y+y,b.z-x*b.sa+z*b.ca)
    b.n.push((nx*b.ca+nz*b.sa)*k,ny*k,(nz*b.ca-nx*b.sa)*k)
    b.c.push(colour.r*light,colour.g*light,colour.b*light)
    b.s.push(b.y,b.delay)
  }
  b.i.push(base,base+1,base+2)
  if(verts.length===4)b.i.push(base,base+2,base+3)
}
function dwelling(b,x,z,w,d,h,wall,roof,detail,flat,rand){
  const sx=w*.5,sz=d*.5
  const crest=flat?.23:d*(.2+rand()*.125),over=flat?.36:.6+rand()*.5
  const ring=(xw,zd,y,k)=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([i,j])=>[x+i*xw,y,z+j*zd,k])
  const foot=ring(sx,sz,-11,.34),top=ring(sx,sz,h,1),eave=ring(sx+over,sz+over,h,.74)
  const ridge=ring(flat?sx+over:sx*(.37+rand()*.42),flat?sz+over:0,h+crest,1.11)
  const fascia=detail&&ring(sx+over,sz+over,h-.58,1)
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    frontage(b,wall,[foot[i],foot[j],top[j],top[i]],'wall')
    if(detail)frontage(b,flat?cream:0x543727,[fascia[i],fascia[j],eave[j],eave[i]])
    if(!flat)frontage(b,roof,i%2?[eave[i],eave[j],ridge[j],ridge[i]]:[eave[i],eave[j],ridge[i]],'roof')
  }
  if(flat){
    b.box(roof,x,h,z,w+.72,.23,d+.72)
    if(detail)b.box(cream,x+w*.15,h+.23,z,w*.22,2.5,d*.35)
  }else if(detail){
    b.box(roof,x,h+crest-.28,z,ridge[2][0]-ridge[0][0],.67,.74)
    if(b.era>=1478&&rand()<.74){
      const u=x+w*.23,v=z+d*.17
      b.box(0xb69b7b,u,h,v,1.81,crest+1.65,1.44)
      b.box(0x693b31,u,h+crest+1.64,v,2.08,.53,1.74)
    }
  }
  if(detail){
    const entry=x+(.5-rand())*w*.53,side=rand()<.5?1:-1,t=z+side*(sz+.12),a=entry-side*1.38,c=entry+side*1.38
    frontage(b,0x35271e,[[a,-1,t],[c,-1,t],[c,3.93,t],[a,3.93,t]])
    b.box(stone,entry,3.93,t,3.75,.59,1.25)
    if(b.era>=1478&&rand()<.55){
      // Broad eaves over projecting timber rooms and later balconies.
      const band=h-5,late=b.era>=1849
      if(!late)b.box(wall,x,band,t,w*.73,3.75,1.57)
      b.box(late?ivory:bronze,x,band-.43,t,w*.78,.59,2)
      if(!late){
        const left=x-side*w*.34,right=x+side*w*.34,tz=t+side*.81
        frontage(b,wall,[[left,band,tz],[right,band,tz],[right,band+3.77,tz],[left,band+3.77,tz]],'wall')
      }
    }
  }
}

// An asymmetric two-ring canopy gives distant trees a soft outline without
// the cost of separate branch and leaf meshes at the scale of a peninsula.
function grove(b,x,z,y,r,h,colour,rand,branch=false){
  b.trees=true
  const start=b.p.length/3,rotation=rand()*TAU
  const point=(dx,dy,dz,light)=>{
    b.p.push(x+dx*r,y+dy*h,z+dz*r)
    b.n.push(dx,dy-.32,dz)
    b.c.push(colour.r*light,colour.g*light,colour.b*light)
    b.s.push(y,0)
  }
  const cypress=h>r*2.5
  point(0,branch?0:-.19,0,.2)
  for(let j=0;j<10;j++){
    const low=j<5,a=rotation+j*TAU/5+(low?0:.46)
    const k=(low?1:cypress?.55:.81)*(.81+rand()*.3)
    point(cos(a)*k,(low?.25:.68)+.19*(rand()-.5),sin(a)*k,(low?.54:.9)*(.85+rand()*.25))
  }
  point(.1,1,0,1.17)
  for(let j=0;j<5;j++){
    const a=start+j+1,u=start+(j+1)%5+1
    b.i.push(start,a,u,a,a+5,u,u,a+5,u+5,start+11,u+5,a+5)
  }
  if(!branch&&!cypress&&hypot(x+540,z+240)<1560){
    let state=Math.floor((rotation+1)*148409)
    const rng=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
    for(let i=0;i<5;i++){
      const a=i*TAU/5+rotation,d=r*(.43+.27*rng())
      grove(b,x+d*cos(a),z+d*sin(a),y+h*(.06+.31*rng()),r*(.42+.27*rng()),h*(.45+.28*rng()),colour,rng,true)
    }
  }
}
// The same lots drive a ground mask for worn courtyards and paths. Each
// channel adds the approaches associated with one phase of settlement.
function districtPaths(){
  const n=3072,data=new Uint8Array(n*n*4)
  const texture=new T.DataTexture(data,n,n)
  texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter
  texture.generateMipmaps=true;texture.needsUpdate=true
  function yard(x,z,angle,w,d,year){
    const channel=year<0?0:year<=330?1:year<=537?2:3
    const cx=(x+5000)*.5,cz=(z+3610)*.5,r=Math.ceil(hypot(w,d)*.39+3)
    const c=cos(angle),s=sin(angle)
    for(let j=max(0,Math.floor(cz)-r);j<min(n-1,cz+r);j++){
      for(let i=max(0,Math.floor(cx)-r);i<min(n-1,cx+r);i++){
        const u=i+.5-cx,v=j+.5-cz
        const a=abs(u*c-v*s)-.249*w,b=abs(v*c+u*s)-.25*d
        const falloff=max(a-.65,b-1.4)
        const value=255*ease(1-falloff/2.75)
        const k=(j*n+i)*4+channel
        if(value>data[k])data[k]=value
      }
    }
  }
  const epochs={value:new T.Vector4(0,0,0,0)}
  return {uniforms:{lanes:{value:texture},epochs},texture,yard,at(year,t){
    const fade=start=>year<start?0:year===start?t:1
    epochs.value.set(fade(-650),fade(330),fade(537),fade(1478))
  }}
}
function districts(add,rand,yard){
  const blocks=new Map(),orchards=new Map(),trees=new Builder(),lots=new Map()
  class Dwellings extends Builder{
    constructor(){super();this.facades=[]}
    form(...args){
      super.form(...args)
      while(this.facades.length*3<this.p.length*2)this.facades.push(0,-90)
    }
    finish(){
      const g=super.finish()
      g.setAttribute('facade',new T.Float32BufferAttribute(this.facades,2))
      return g
    }
  }
  const get=(year,to=1e5)=>{
    const key=year+':'+to
    if(!blocks.has(key)){
      const b=new Dwellings()
      b.era=year;b.to=to
      blocks.set(key,b)
    }
    return blocks.get(key)
  }
  // Keep the street and parcel layout stable when replacing older housing.
  // The dates are visual stages for gradual changes to the urban fabric.
  let cycle=752
  const renewal=()=>((cycle=Math.imul(cycle,1664525)+1013904223>>>0)/4294967296)
  const pick=arr=>arr[Math.floor(rand()*arr.length)]
  const clay=[0x9d4a36,0xb45b41,0xd27e55,0x844437,0xa75843,0xb86546,0xbf7353,0x90503c]
  const lime=[0xdcbe97,0xc4ac8a,0xddcdb4,0xb9a083,0xe5d3b4,0xc9a278]
  const wood=[0x976650,0xa87553,0xc5c7b8,0xa79470,0xc29572]
  const modern=[0xd4c4ae,0xc69880,0xdfd6cb,0xb8b9b8,0xf1e1ba,0xbbab9e]
  const foliage=[0x2b482e,0x364c2d,0x506836,0x697341,0x425f32,0x2e4533,0x58683b].map(c=>new T.Color(c))
  // Reserve room for the monumental footprints of all periods, even where
  // only the surface of a square is visible before or after a building.
  function available(x,z,r,a=0,w=r,d=r){
    const east=.868*(x+324)+.497*(z-310),south=-.497*(x+324)+.868*(z-310)
    const head=x> -138-r&&x<204+r&&z> -704-r&&z< -176+r
    if(hypot(x,z)<125+r||hypot(x+635,z-74)<112+r||
      abs(east)<80+r&&abs(south)<275+r||abs(x+183)<104+r&&abs(z)<83+r||
      abs(x+125)<184+r&&abs(z-338)<185+r||head||hypot(x+983,z+2240)<35+r||
      abs(x+1660)<155+r&&abs(z+975)<171+r||abs(x+134)<53+r&&abs(z+753)<88+r||
      near(x,z,theodosian)<35+r||near(x,z,constantine)<15+r||near(x,z,valens)<8+r||
      near(x,z,mese)<20+r||near(x,z,northern)<13+r) return false
    const ix=Math.floor(x/90),iz=Math.floor(z/90),key=ix*1024+iz,ca=cos(a),sa=sin(a)
    for(let i=ix-1;i<=ix+1;i++)for(let j=iz-1;j<=iz+1;j++){
      const cell=lots.get(i*1024+j)
      if(!cell)continue
      // Separating axes let tight street frontages meet side by side
      // without a roof cutting through its neighbour on a bend.
      for(const [u,v,other,cb,sb,ow,od] of cell){
        const dx=x-u,dz=z-v
        if(dx*dx+dz*dz>=(r+other)**2)continue
        const c=abs(ca*cb+sa*sb),s=abs(sa*cb-ca*sb)
        if(abs(dx*ca-dz*sa)>w+ow*c+od*s||abs(dx*sa+dz*ca)>d+ow*s+od*c)continue
        if(abs(dx*cb-dz*sb)>ow+w*c+d*s||abs(dx*sb+dz*cb)>od+w*s+d*c)continue
        return false
      }
    }
    if(!lots.has(key))lots.set(key,[])
    lots.get(key).push([x,z,r,ca,sa,w,d])
    return true
  }
  // A site can carry a small group of olive trees or cypresses until
  // the quarter reaches that hillside. No geometry is allocated at playback.
  function copse(year,x,z,y,w,d,strong=false){
    if(!orchards.has(year))orchards.set(year,new Builder())
    const b=orchards.get(year)
    const cypress=rand()<.23,r=min(15,min(w,d)*.37)
    grove(b,x,z,y,cypress?r*.39:r,cypress?r*2.25:r*1.49,pick(foliage),rand)
    if(strong||rand()<.56){
      grove(b,x-r*.78,z+r*.51,y,cypress?r*.34:r*.61,cypress?r*1.91:r,pick(foliage),rand)
      if(strong)grove(b,x+r*.64,z-r*.45,y,r*.75,r*1.25,pick(foliage),rand)
    }
  }
  function plot(x,z,a,pitch){
    const w=pitch*(.703+rand()*.158),d=w*(.68+rand()*.24)
    const distance=coast(x,z),r=hypot(w*.5+1.1,d*.5+1.1)
    a+=(rand()-.5)*.036
    if(distance<r+19||!available(x,z,r,a,w*.5+1.1,d*.5+1.1))return
    const y=height(x,z,distance)
    const early=hypot(x+135,z+431)<314&&x< -137
    const north=near(x,z,pera,true)>0
    let year=early?-650:north?(rand()<.2?1261:rand()<.45?1557:1849):
      (x> -760?rand()<.52?203:330:x> -2670?rand()<.65?330:415:x< -4490?1849:rand()<.58?413:537)
    if(!early&&rand()<.36)year=rand()<.49?1478:1935
    yard(x,z,a,w,d,year)
    const turnover=renewal()
    const to=early?330:year<1478&&x> -2500&&turnover<.2?1478:
      year<1935&&turnover>.76&&x> -3200?1935:1e5
    const b=get(year,to),recent=year>=1849
    const close=hypot(x,z)<775||near(x,z,valens)<120||hypot(x+1650,z+929)<370
    const detail=close&&rand()<.55
    const roof=pick(clay),wall=pick(recent?modern:year>=1478?wood:lime)
    const h=min(1.76,pitch/31)*(early?6+rand()*5:recent?13+rand()*17:8+rand()*9)
    const flat=year>=1935&&rand()<.64
    b.origin(x,z,y,a,rand()*.59)
    if(close&&w>18&&rand()<.4&&!flat){
      dwelling(b,0,-d*.22,w,d*.56,h,wall,roof,detail,false,rand)
      dwelling(b,-w*.29,d*.28,w*.42,d*.45,h*.73,wall,pick(clay),false,false,rand)
      if(rand()<.58)dwelling(b,w*.32,d*.28,w*.36,d*.45,h*.84,wall,roof,false,false,rand)
      // A cypress in the central court of the larger houses.
      if(rand()<.56){
        const tree=pick(foliage)
        if(to!==1e5&&!orchards.has(to))orchards.set(to,new Builder())
        grove(orchards.get(to)||trees,x+d*.27*sin(a),z+d*.27*cos(a),y,w*.082,h*1.22,tree,rand)
      }
    }else dwelling(b,0,0,w,d,h,wall,flat?pick([0x998d80,0xa7927e,0xb4a797,0x85817e]):roof,detail,flat,rand)
    if(to<1e5){
      const newer=get(to),flat=to===1935&&renewal()<.78
      const wall=to===330?lime:to===1478?wood:modern
      const roofs=flat?[0x927f70,0xac9983,0xb1a28d,0x85888b]:clay
      const replacementH=(to===330?10+renewal()*8:to===1478?11+renewal()*9:15+renewal()*15)*min(1.56,pitch/31)
      newer.origin(x,z,y,a,renewal()*.4)
      dwelling(newer,0,0,w,d,replacementH,wall[Math.floor(renewal()*wall.length)],
        roofs[Math.floor(renewal()*roofs.length)],close&&renewal()<.2,flat,renewal)
    }
    const groveMask=.48+.24*cos(x*.019+z*.011)+.19*cos(z*.025)+.09*sin(x*.054)
    if(year>0&&rand()<groveMask*.74)copse(year,x,z,y,w,d,groveMask>.76)
  }
  // Close-packed frontages along the Mese. Beyond it, narrower lanes follow
  // the contours and bend together in groups instead of isolated houses.
  for(const road of [mese,northern])for(const side of both){
    trace(road,32,(x,z,a,d)=>{
      const offset=side*((road===mese?22:15)+d*.62)
      plot(x+sin(a)*offset,z+cos(a)*offset,a,d)
    })
  }
  for(const [lo,hi,front,back,pitch,fill] of [
    [-1090,420,-923,849,29,.975],[-2740,333,-1590,1110,44,.924],
    [-4820,1860,-3720,2120,64,.89]
  ]){
    for(let z=front;z<back;z+=pitch){
      for(let x=lo;x<hi;x+=pitch){
        if(rand()>fill)continue
        const u=x+35*sin(z*.006)+.11*z+pitch*(rand()-.5)*.10
        const v=z+41*cos(x*.005)+.1*x+pitch*(rand()-.5)*.11
        plot(u,v,atan2(.205*sin(x*.005)-.1,1),pitch)
      }
    }
  }
  for(let i=0;i<9100;i++){
    const core=i<3200,x=core?rand()*2120-1680:rand()*6400-5070,z=core?rand()*1980-1140:rand()*5980-3840
    if(!core&&sin(x*.009+z*.01)+cos(z*.008)<-.41)continue
    const d=coast(x,z),r=(core?3.8:7)*(1+rand()*.97)
    if(d<r+9||!available(x,z,r))continue
    const y=height(x,z,d),cypress=rand()<.28
    grove(trees,x,z,y,cypress?r*.45:r,cypress?r*2.15:r*1.46,pick(foliage),rand)
  }
  // Tree groups cover the vacant reserve for a later monumental court.
  for(let i=0;i<145;i++){
    const x=rand()*273-95,z=rand()*456-662
    if(hypot(x+51,z+407)<90||coast(x,z)<45)continue
    copse(1478,x,z,height(x,z),29,22)
  }
  for(const [year,b] of orchards)add(-1e5,b,year)
  for(const b of blocks.values())add(b.era,b,b.to,true)
  add(-1e5,trees)
}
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
  const paths=districtPaths()
  relief.addEventListener('dispose',()=>paths.texture.dispose())
  relief.onBeforeCompile=s=>finish(s,false,paths.uniforms)
  const ground=new T.Mesh(landscape(),relief)
  ground.receiveShadow=true
  scene.add(ground)
  const phases=[],materials=new Map()
  function add(year,b,to=1e5,city=false){
    if(typeof b==='function'){const build=b;b=new Builder();build(b)}
    const key=year+':'+city+':'+!!b.trees
    if(!materials.has(key)){
      const mat=new T.MeshLambertMaterial({vertexColors:true}),depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
      const u={value:1}
      const isTree=!!b.trees
      mat.onBeforeCompile=s=>{growth(s,u);finish(s,city,false,isTree)}
      mat.customProgramCacheKey=()=>city?'buildings':isTree?'canopy':'stone'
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
  districts(add,rand,paths.yard)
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
  add(330,b=>forum(b,true),360)
  const procession=add(330,b=>forum(b,'procession'),360)
  add(1453,b=>{
    b.origin(-635,74)
    b.round(stone,0,0,0,13,8);b.round(0x6a4638,0,7,0,4,37)
    b.origin(-310,324,34,-.52);b.box(sand,0,-27,0,141,28,416)
  })
  add(330,palace,1453)
  // Interpret the Senate house as a porticoed hall at the square. Neither
  // the exact footprint nor its elevations can be recovered from the fire.
  function senateCourt(b){
    b.origin(-61,67,34,-.54)
    b.box(0xc9b292,14,-3,8,112,3.29,77)
    b.box(chalk,0,.29,0,46,1.65,30)
    hall(b,0,0,42,24,15.4)
    b.box(cream,0,15.1,0,45,1.36,26)
    b.box(0x9f7559,0,14.46,0,43.1,.69,24.9)
    for(let j=-3;j<=3;j++){
      b.round(ivory,j*6.4,2,16,.83,12.5)
      b.box(cream,j*6.4,14.12,16,2.33,1.1,2.22)
    }
    b.box(cream,0,15.15,15,44,1.19,6.6)
    b.roof(red,0,16.33,15,46,1.99,9)
    for(let i=0;i<4;i++)b.box(stone,0,0,18+i,44,2-i*.44,1.48)
    for(const s of both){
      b.box(bronze,s*17,.35,30,3,2,3)
      b.round(cream,s*17,2.35,30,1.21,10.2)
      b.box(chalk,s*17,12.55,30,3,.9,3)
    }
  }
  add(330,senateCourt,533)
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
  // Court arcades, paving and visitors are interpretive.
  // Leave clear sightlines around the ashlar and the uphill approaches.
  add(537,b=>{
    b.origin(0,0,34,-.54,.08)
    for(const side of both){
      b.box(stone,0,-.7,side*75.7,183,1.26,1.66)
      b.box(0xad8460,0,.34,side*70.4,182,.063,.68)
      b.box(0xb4906c,0,.34,side*57.6,182,.064,1.3)
      for(let j=0;j<14;j++){
        const x=-78+12*j
        b.box(0xb49778,x,.345,side*64,.55,.043,13.7)
        if(j%3===0)b.box(0x9d7752,x+6,.349,side*64,2.5,.068,2.5,PI/4)
      }
      for(let j=0;j<3;j++)b.box(0xc0a685,91-j*1.18,0,side*33,1.5,.49+j*.22,65.8)
      for(let j=0;j<10;j++){
        const z=side*73.5,x=-30.7+j*9
        b.round(cream,x,.48,z,.67,8.5)
        b.box(chalk,x,8.58,z,1.69,.74,1.69)
        if(j<9)archBay(b,stone,x+4.5,6.78,z,8.89,3.4,1.22)
      }
      b.box(cream,9.8,10.11,side*73.5,83,.9,2.01)
      b.roof(tile,9.8,11,side*76,85,2.3,9)
      b.box(stone,9.8,-2,side*79.52,82,13,1.17)
    }
    for(let i=0;i<97;i++){
      const a=i*2.4,r=1.88+2*Math.sin(i*18)
      const x=i<57?78+r*Math.cos(a)+5*cos(i*.31):-76+Math.floor(i/4)*5.45+r*cos(a)
      const z=i<57?49*sin(i*.17)+r*sin(a):64+r*sin(a)
      const h=1.98+.22*cos(i*17)
      b.form('chlamys',[oak,0x7a3e2b,chalk,0x38343a,stone,0x697280][i%6],x,.49,z,1,h,.89)
      b.form('shrub',i%3?0x653f27:0xc2956c,x,.72+h,z,.34,.38,.36)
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
    paths.at(year,p)
    for(const item of phases){
      item.mesh.visible=year>=item.year&&year<item.to
      item.u.value=year===item.year?p:1
    }
    procession.position.x=-17*(1-ease((time-2.5)/4.7))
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
