import {tau} from '../lands/court-batch.js'
const {sin,cos,PI,floor,abs,max,min,hypot}=Math
const sides=[-1,1]

// The camera can approach every wall. Even the stone floor uses actual cuts,
// shallow bevels, staggered bonds and dark mortar under the chipped edges.
export function ground(r,zone) {
  const {g,m,random}=r,{quad,grid,box}=g
  const link=zone===3
  const width=link?5:26,depth=link?8:24
  const rows=link?12:[59,39,29][zone],rh=depth/rows
  const palette=[
    [0xb7a697,0xd3c5b4,0xcac5bd,0xc9beb0,0xe9d5bc,0xbab1aa],
    [0xb8b9ad,0x919786,0xc7c7b4,0xb7b5a1],
    [0xb3bac7,0xb6adad,0xc5c6ce,0xaeb4b8],
    [0x9c8d82,0xaaa19c,0xbab1a2]
  ][zone]
  const mat=zone===2?m.polished:m.cobble
  box(m.dark,0,-.121,0,width,.19,depth,0x5c4c44)
  for(let j=0;j<rows;j++) {
    const z=depth*.5-j*rh,front=z-.003,back=z-rh+.003
    let x=-width/2
    while(x<width*.5-.01){
      const w0=rh*(1.1+random()*.78),w=width*.5-x<w0+.261?width*.5-x:w0
      const a=x+.003,b=x+w-.003,h=.005*random()-.003
      const c=palette[floor(random()*palette.length)],shade=.72+.36*random()
      const u=random(),v=random(),e=.008+random()*.011
      const p=(X,Z,Y,light)=>[X,Y,Z,X*.4+u,Z*.4+v,light]
      const path=[[a,front],[b,front],[b,back],[a,back],[a,front]]
      grid(mat,4,1,(s,t,i)=>{
        const [X,Z]=path[i]
        return p(X+(X===a?e:-e)*t,Z+(Z===front?-e:e)*t,t?h:-.028,t?1:.38)
      },c,shade)
      quad(mat,p(a+e,front-e,h,1),p(b-e,front-e,h,1),p(b-e,back+e,h,1),p(a+e,back+e,h,1),c,shade)
      x+=w
    }
  }
  const strip=(a,b,x0,x1,material,tint,h=.005)=>{
    const p=(x,z)=>[x,h,z,x*.69,z*.38]
    quad(material,p(x0,b),p(x1,b),p(x1,a),p(x0,a),tint)
  }
  for(const s of sides) {
    const u=link?2.11:zone===0?1.942:zone===1?2.26:8.66
    for(let j=0;j<depth;j++){
      if(!link&&abs(j-depth/2+.5)<[3,3,0][zone])continue
      const a=j-depth/2+.006,b=a+.987
      strip(a,b,s*u-.183,s*u+.183,m.dark,0xada3a2)
      const edge=zone===2?m.gold:m.trim
      for(const d of sides)strip(a,b,s*u+.127*d-.023,s*u+.127*d+.023,edge,0xdca761,.007)
      if(zone===2||j%2===0) {
        const x=s*u,z=a+.498
        quad(edge,[x-.099,.008,z],[x,.008,z+.295],[x+.099,.008,z],[x,.008,z-.295],0xe4b666,.7)
      }
    }
  }
  if(link)return
  const radius=zone===2?7.65:3.779
  const pt=(a,d,h=.008)=>[cos(a)*d,h,-sin(a)*d,cos(a)*d*.44,sin(a)*d*.44]
  function ring(mat,a,b,c,h=.008) {
    grid(mat,112,1,(u,v)=>pt(tau*u,v?a:b,h),c)
  }
  ring(m.dark,radius-.47,radius,0x948782)
  const gild=zone===2?m.gold:m.trim
  for(const d of [.026,.394])ring(gild,radius-d-.05,radius-d,0xc3a26e,.01)
  const n=zone===2?72:36
  for(let j=0;j<n;j++){
    const a=j*tau/n,d=radius-.231
    quad(gild,pt(a-.034,d,.011),pt(a,d+.126,.011),pt(a+.034,d,.011),pt(a,d-.126,.011),0xe3ac68,.8)
  }
  const R=zone===2?4.53:zone===0?1.39:1.89
  ring(m.dark,.001,R,0xaa9e98,.004)
  if(zone===2) {
    ring(gild,5.161,5.237,0xe8a645)
    ring(m.maroon,4.535,5.14,0xa65241)
    ring(gild,R-.101,R,0xfeb854)
  }
  for(let j=0;j<16;j++) {
    const a=j*PI/8,rad=R*(j%2?.66:.912)
    quad(gild,pt(a,.001,.007),pt(a-.192,.35*R,.007),pt(a,rad,.007),pt(a,.35*R,.007),0xdca568,.85)
    quad(m.trim,pt(a,.001,.007),pt(a,.35*R,.007),pt(a,rad,.007),pt(a+.192,.35*R,.007),0xb59775,.62)
  }
  ring(m.dark,.001,R*.239,0xbfa998,.009)
  ring(gild,R*.135,R*.171,0xf8c66d,.011)
}

export function banner(r,x,y,z,w,h) {
  const {g,m}=r
  g.tube(m.gold,[[x-w*.65,y,z,.042],[x+w*.65,y,z,.042]],8)
  for(const d of sides) {
    g.oval(m.gold,x+d*w*.653,y,z,.091,.085,.087,0xeec883,1,8,5)
    g.tube(m.iron,[[x+d*w*.412,y,z,.04],[x+d*w*.412,y,z-.459,.04]],7)
  }
  g.grid(m.banner,24,12,(u,v)=>{
    const f=sin(u*tau*3+.6*v)
    return [x+(u-.5)*w,y-h*(1-v)*(1-.143*abs(2*u-1)),z+.052*f+.02*cos(u*7*tau)+.12*(1-v)**3,u,v,.86+.133*f]
  })
}

export function column(r,x,z,h,w=.3,gilt=false) {
  const {g,m}=r
  g.box(m.dark,x,.176,z,w*2.7,.372,w*2.7)
  g.box(m.trim,x,.382,z,w*2.86,.106,w*2.86)
  g.lathe(m.trim,x,0,z,[[w*1.36,.433],[w*1.31,.513],[w*1.1,.562],
    [w*1.14,.642],[w*.96,.71],[w*.844,h-.821],[w*.997,h-.767],[w*1.01,h-.677],
    [w*.98,h-.584],[w*1.32,h-.325],[w*1.347,h-.253]],14,0xe1ded7)
  for(const y of [.683,h-.71]){
    g.lathe(gilt?m.gold:m.dark,x,y,z,[[w,-.052],[w*1.161,-.021],[w*1.151,.03],[w,.061]],14)
  }
  for(let i=0;i<8;i++){
    const a=i*PI/4
    g.lathe(m.trim,x+w*.851*cos(a),.63,z+w*.851*sin(a),[[w*.165,.03],[w*.17,h-1.38]],6,0xccc3ae)
    g.oval(gilt?m.gold:m.trim,x+w*1.11*cos(a),h-.39,z+w*1.115*sin(a),w*.216,.153,w*.226,0xffe7ac,.85,6,4)
  }
  g.box(m.dark,x,h-.226,z,w*2.943,.124,w*2.943)
  g.box(m.trim,x,h-.101,z,w*3.113,.134,w*3.113)
}

// Rolled mouldings and hand-set voussoirs follow two arcs meeting at a cusp.
export function gothic(r,x,y,z,half,height,weight,cap=0,gilt=false) {
  const {g,m,random}=r
  const ang=Math.acos(.38),rx=half/.62,ry=height/sin(ang),n=10
  for(const s of sides) {
    const arc=(t,d,dz)=>{
      const a=t*ang,dx=cos(a)*ry,dy=sin(a)*rx,L=hypot(dx,dy)
      const edge=t===1
      return [x+(edge?0:s*(rx*(cos(a)-.38)+d*dx/L)),y+ry*sin(a)+d*(edge?L/dy:dy/L),z+dz,a*rx*.58,(d+dz)*.63]
    }
    if(cap){
      for(let j=0;j<n;j++) {
        const a=arc(j/n,0,-.118),b=arc((j+1)/n,0,-.118)
        const p=(v,h)=>[v[0],h,z-.118,v[0]*.44,h*.44]
        g.quad(m.stone,p(a,a[1]),p(b,b[1]),p(b,cap),p(a,cap),0xffffff,.86)
        const side=(v,d)=>[v[0],v[1],z+d,v[3],d]
        g.quad(m.trim,side(a,-.646),side(b,-.646),side(b,.047),side(a,.047),0xffffff,.61)
      }
    }
    for(let j=0;j<n;j++){
      const d=weight*(.27+.075*random()),W=j===n-1?1.097:1
      const profile=[[0,-.152],[0,.107],[.124,.202],[.203,.202],[.286,.123],[.348,.123],[.392,d],[W-.066,d],[W,d-.082],[W,-.159]]
      g.grid(m.trim,1,profile.length-1,(u,v,i,k)=>{
        const [q,h]=profile[k]
        return arc((j+(u?(j===n-1?1:.989):.011))/n,q*weight,h*weight)
      },0xf6eee1,.81+.22*random())
    }
    for(const off of [.26,.935]){
      const p=Array.from({length:n+1},(_,j)=>[...arc(j/n,off*weight,weight*(off<.5?.21:.313)).slice(0,3),.046*weight])
      g.tube(gilt?m.gold:m.dark,p,6)
    }
  }
}

export function lancet(r,x,y,z,w,h,glass=false) {
  const {g,m}=r
  const rad=w*.5,rise=rad*1.39,spring=y+h-rise
  const panel=glass?m.glass:m.light
  const uv=(u,v)=>[x+u*rad,v,z, .481*u,(1.5+4.28*(v-y)/h)/2.5]
  g.quad(panel,uv(-1,y),uv(1,y),uv(1,spring),uv(-1,spring))
  g.grid(panel,16,1,(u,v)=>{
    const k=u*2-1
    return uv(k,spring+rise*v*Math.sqrt(max(0,1-(abs(k)*.62+.38)**2))/Math.sqrt(1-.38**2))
  })
  for(const k of [-1,1])g.box(m.trim,x+k*(rad+.071),(spring+y)/2,z,.16,spring-y,.264)
  gothic(r,x,spring,z+.03,rad,rise,.219)
  g.box(m.trim,x,y-.084,z,w+.533,.18,.37)
  g.box(m.dark,x,y-.22,z-.016,w+.383,.101,.271)
  g.box(m.dark,x,y+h*.449,z+.067,w*.051,.897*h,.103)
  for(let j=1;j<=3;j++)g.box(m.iron,x,y+j*(spring-y)*.25,z+.059,w,.035,.068)
  if(glass) {
    const ring=(a,d)=>[x+.188*w*cos(a),y+h*.785+.188*w*sin(a),z+.077,d]
    g.tube(m.trim,Array.from({length:33},(_,i)=>ring(i*tau/32,.051)),7)
    for(const s of sides){
      const pts=Array.from({length:16},(_,i)=>{
        const a=i*PI/15
        return [x+s*w*.25+.249*w*cos(a),y+.48*h+.22*h*sin(a),z+.068,.043]
      })
      g.tube(m.trim,pts)
    }
  }
}

export function rose(r,x,y,z,radius) {
  const {g,m}=r
  const p=(a,d,v)=>[x+d*cos(a)*radius,y+d*sin(a)*radius,z+v]
  for(const [rad,w,mat] of [[1.07,.075,m.trim],[1.155,.035,m.gold],[.998,.039,m.dark],[.28,.03,m.trim],[.218,.021,m.gold]]){
    g.tube(mat,Array.from({length:49},(_,j)=>[...p(j*tau/48,rad,.055),w*radius]),8)
  }
  const colors=[0xff904a,0xc13223,0x5365bd,0xad2525,0xf6c591,0xe84727,0xffca74]
  for(let j=0;j<48;j++) {
    const a=tau*j/48,b=tau*(j+1)/48
    for(let i=0;i<8;i++){
      const u=i/8,v=(i+1)/8
      g.quad(m.jewel,p(a,u,0),p(a,v,0),p(b,v,0),p(b,u,0),colors[(i*4+j%4+floor(j/8))%7],.8+.25*sin(i*6+j))
    }
    if(j%4===0) {
      const low=p(a,.26,.074),high=p(a,1,.074)
      g.tube(m.trim,[[...low,.023*radius],[...high,.026*radius]],6)
      const u=a+tau/24
      g.tube(m.dark,Array.from({length:25},(_,i)=>[...p(u+.191*cos(i*tau/24),.625+.347*sin(i*tau/24),.083),.017*radius]),5)
      const [cx,cy]=p(u,.843,.119)
      g.tube(m.gold,Array.from({length:19},(_,i)=>[cx+.14*radius*cos(i*tau/18),cy+.14*radius*sin(i*tau/18),z+.127,.014*radius]),5)
    }
  }
}

export function brazier(r,x,z,y=0,size=1.34) {
  const {g,m,fire,block}=r
  g.frame(x,y,z)
  const a=size/1.34
  if(y<.1) {
    block(x,z,.51*a)
    g.box(m.dark,0,.129,0,.824*a,.27,.824*a)
    g.lathe(m.trim,0,0,0,[[.38*a,.26],[.392*a,.33],[.31*a,.401],[.261*a,.546],[.219*a,.851],[.342*a,.974],[.347*a,1.055]],10)
    g.lathe(m.gold,0,.901,0,[[.29*a,-.042],[.31*a,0],[.305*a,.028]],12)
  }
  g.lathe(m.iron,0,1,0,[[.236*a,-.042],[.445*a,.129],[.501*a,.28],[.51*a,.34],[.466*a,.357],[.426*a,.25],[.01,.212]],18)
  for(const [y,d] of [[1.102,.423],[1.316,.516]])g.lathe(m.gold,0,y,0,[[a*(d-.03),-.04],[a*d,-.024],[a*d,.022],[a*(d-.036),.031]],18)
  for(let i=0;i<10;i++){
    const c=cos(i*tau/10),s=sin(i*tau/10)
    g.tube(m.iron,[[c*.24*a,.991,s*.24*a,.022],[c*.473*a,1.171,s*.473*a,.025],[c*.502*a,1.421,s*.502*a,.015]],6)
    g.oval(m.coal,c*.29*a,1.311,s*.29*a,.127,.063,.137,0xff5522,.36+.5*r.random(),6,4)
  }
  fire(x,y+1.34,z,size)
}

export function sconce(r,x,y,z,yaw=0) {
  const {g,m}=r
  g.frame(x,y,z,yaw)
  g.box(m.iron,0,-.46,.05,.199,.521,.099)
  g.tube(m.iron,[[0,-.636,0,.039],[0,-.679,.313,.032],[0,-.38,.424,.032]],7)
  g.lathe(m.wood,0,0,.421,[[.036,-.622],[.068,-.193]],7)
  g.lathe(m.iron,0,0,.421,[[.083,-.284],[.17,-.147],[.162,-.014],[.01,0]],10)
  for(const y of [-.177,-.038])g.lathe(m.gold,0,y,.421,[[.161,-.023],[.179,0],[.171,.02]],10)
  r.fire(x+sin(yaw)*.421,y,z+cos(yaw)*.421,.726)
}

// Main gate. All profiles spring at the same 3.5 m elevation as the passage.
export function portal(r,z,yaw,style=0) {
  const {g,m}=r
  g.frame(0,0,z,yaw)
  const cap=style===0?7.716:8.631
  for(const s of sides){
    g.box(m.stone,7.85*s,cap*.5,-.546,10.7,cap,1.092)
    g.box(m.dark,7.85*s,.223,.054,10.7,.45,.248)
    g.box(m.trim,7.85*s,.507,.101,10.7,.162,.246)
    for(const [x,w] of [[2.783,.54],[3.272,.336]]) {
      g.box(m.dark,s*x,.231,.197,w,.478,.445)
      g.box(m.trim,s*x,.541,.227,w+.016,.152,.477)
      g.lathe(m.trim,s*x,0,.201,[[w*.46,.613],[w*.533,.756],[w*.422,.829],[w*.363,3.102],
        [w*.498,3.237],[w*.457,3.32],[w*.553,3.412]],12)
      g.box(m.trim,s*x,3.426,.168,w+.05,.148,.549)
    }
  }
  gothic(r,0,3.5,.103,2.5,2.75,.853,cap,style===2)
  g.box(m.dark,0,cap+.05,0,26.36,.208,.669)
  g.box(m.trim,0,cap+.235,-.043,26.39,.196,.827)
  for(let i=-9;i<=9;i++) {
    g.box(m.stone,i*1.389,cap+.719,-.207,.765,.77,.716)
    g.box(m.trim,i*1.389,cap+1.105,-.207,.821,.124,.769)
    g.box(m.dark,i*1.389,cap-.193,.175,.33,.38,.37)
  }
  rose(r,0,cap-.34,.485,.454)
  for(const s of sides)sconce(r,s*3.248,2.693,z+.394*cos(yaw),yaw)
}

export function passage(r) {
  const {g,m}=r
  ground(r,3)
  for(const s of sides){
    g.box(m.stone,s*2.801,1.81,0,.6,3.7,8.01)
    g.box(m.trim,s*2.557,.217,0,.121,.439,8)
    g.box(m.dark,s*2.558,3.43,0,.157,.146,8)
  }
  const arc=(s,u,z,d)=>{
    const a=Math.acos(.38)*u
    return [s*(2.5/.62*(cos(a)-.38)-d*(1-u)),3.5+2.75*sin(a)/Math.sqrt(1-.38**2)-d*u,z,u*2.21,z*.51,.58+.26*u]
  }
  for(const s of sides) {
    g.grid(m.stone,20,10,(u,v)=>arc(s,u,v*8-4,0))
    for(const z of [-3.28,0,3.28]) {
      const pts=Array.from({length:19},(_,i)=>[...arc(s,i/18,z,.031).slice(0,3),.111])
      g.tube(m.trim,pts,8)
      for(const k of [-1,1])g.tube(m.dark,pts.map(([x,y,z])=>[x,y,z+.131*k,.044]),6)
    }
    for(const z of [-1.638,1.638]){
      for(const k of [-1,1])g.tube(m.trim,Array.from({length:19},(_,i)=>[...arc(s,i/18,z+k*(i/18-.5)*3.24,.041).slice(0,3),.072]),7)
      g.oval(m.gold,0,6.164,z,.207,.116,.188)
    }
    sconce(r,s*2.467,2.461,-1.71*s,-s*PI*.5)
  }
}
