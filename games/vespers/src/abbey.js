import * as T from 'three'

const PI = Math.PI, TAU=2*PI, {sin,cos,hypot}=Math
const repeat=2.5
const vec=new T.Vector3(), a=new T.Vector3(), b=new T.Vector3()
const rnd=(i)=>{ const v=sin(i*57.231+36.89)*17321.134; return v-Math.floor(v) }

// Templates use metres. Each elevation is drawn looking at the inside face (+Z).
// Store separate vertices at hard edges and cut UVs at architectural joints.
function template(make){
  const batches={}
  let c=1,s=0,tx=0,tz=0
  function frame(yaw=0,x=0,z=0){ c=cos(yaw);s=sin(yaw);tx=x;tz=z }
  function face(id,points,uv,shade=1,normals=null){
    const buf=batches[id]??={p:[],uv:[],color:[],i:[],n:[]}
    const i=buf.p.length/3
    a.fromArray(points[1]).sub(vec.fromArray(points[0]))
    b.fromArray(points[points.length-1]).sub(vec)
    a.cross(b)
    if(a.lengthSq()<1e-16) return
    a.normalize()
    for(let j=0;j<points.length;j++){
      const [x,y,z]=points[j]
      buf.p.push(c*x+s*z+tx,y,c*z-s*x+tz)
      const normal=normals?.[j]??a
      buf.n.push(c*normal.x+s*normal.z,normal.y,c*normal.z-s*normal.x)
      const [u,v]=uv?.[j]??[x,y]
      buf.uv.push(u/repeat,v/repeat)
      const lum=(Array.isArray(shade)?shade[j]:shade) * Math.min(1,.57+Math.max(0,y)*.87)
      buf.color.push(lum,lum,lum)
    }
    buf.i.push(i,i+1,i+2)
    if(points.length===4)buf.i.push(i+2,i+3,i)
  }
  function rect(m,x0,x1,y0,y1,z,shade=1){
    face(m,[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],null,shade)
  }
  function box(m,x0,x1,y0,y1,z0,z1,k=1){
    rect(m,x0,x1,y0,y1,z1,k);rect(m,x1,x0,y0,y1,z0,.9*k)
    for(const [a,b,y] of [[z1,z0,y1],[z0,z1,y0]]){
      const pts=[[x0,y,a],[x1,y,a],[x1,y,b],[x0,y,b]]
      face(m,pts,pts.map(([x,,z])=>[x,z]),y===y1?k:.73*k)
    }
    for(const [a,b,x] of [[z0,z1,x0],[z1,z0,x1]]){
      const pts=[[x,y0,a],[x,y0,b],[x,y1,b],[x,y1,a]]
      face(m,pts,pts.map(([,y,z])=>[z,y]),k*.89)
    }
  }
  // Stroke a closed or open course with a carved cross-section. At the apex
  // of a pointed arch the outward normals meet on the vertical mitre.
  function rail(m,path,profile,depth=0,k=1){
    const dp=[0]
    for(let j=1;j<profile.length;j++)dp.push(dp[j-1]+hypot(profile[j][0]-profile[j-1][0],profile[j][1]-profile[j-1][1]))
    let last,length=0
    path.forEach(([x,y,nx,ny],i)=>{
      const row=profile.map(([u,v])=>[x+nx*u,y+ny*u,depth+v])
      if(i){
        const next=length+hypot(x-path[i-1][0],y-path[i-1][1])
        for(let j=1;j<row.length;j++){
          face(m,[last[j-1],last[j],row[j],row[j-1]],
            [[dp[j-1],length],[dp[j],length],[dp[j],next],[dp[j-1],next]],
            k*(profile[j][2]??1))
        }
        length=next
      }
      last=row
    })
  }
  function lathe(m,x,z,levels,n=8,k=1){
    const p=(i,[r,y])=>[x+r*cos((i+.5)*TAU/n),y,z-r*sin((i+.5)*TAU/n)]
    for(let j=1;j<levels.length;j++){
      const low=levels[j-1],high=levels[j],ds=(low[0]+high[0])*PI/n
      for(let i=0;i<n;i++){
        const u=ds*i, v=low[1], w=high[1]+(v===high[1]?Math.abs(low[0]-high[0]):0)
        face(m,[p(i,low),p(i+1,low),p(i+1,high),p(i,high)],[[u,v],[u+ds,v],[u+ds,w],[u,w]],k*(high[2]??1))
      }
    }
  }
  make({frame,face,rect,box,rail,lathe})
  return Object.entries(batches).map(([id,buf])=>{
    const geo=new T.BufferGeometry()
    for(const [key,field,size] of [['position','p',3],['normal','n',3],['uv','uv',2],['color','color',3]])
      geo.setAttribute(key,new T.Float32BufferAttribute(buf[field],size))
    geo.setIndex(buf.i);geo.computeBoundingSphere()
    return [id,geo]
  })
}

// Two mirrored arcs, parameterised by eccentricity. The last station is
// exactly centered so that successive archivolts join without pinholes.
function arch(r,y,h,n=12,k=.33,cx=0,base=null){
  const points=[],A=Math.acos(k),rx=r/(1-k),ry=h/sin(A)
  for(let i=0;i<=n;i++){
    const t=A*i/n,nx=ry*cos(t),ny=rx*sin(t),d=hypot(nx,ny)
    points.push(i===n?[cx,y+h,0,d/ny]:[cx+rx*(cos(t)-k),y+ry*sin(t),nx/d,ny/d])
  }
  if(base!==null)points.unshift([cx+r,base,1,0])
  return points.concat(points.slice(0,-1).reverse().map(([x,y,nx,ny])=>[2*cx-x,y,-nx,ny]))
}
function circle(x,y,r,n=24){
  return Array.from({length:n+1},(_,i)=>{
    const a=i*TAU/n
    return [x+r*cos(a),y+r*sin(a),cos(a),sin(a)]
  })
}
function column({lathe,frame,face}){
  lathe('dark',0,0,[[.525,-.04],[.525,.18],[.48,.23],[.46,.25],[.46,.32],[.41,.36],[.28,.36]])
  lathe('trim',0,0,[[.37,.33],[.405,.375],[.42,.415],[.405,.45],[.36,.472],[.36,.52],[.34,.55],[.22,.55]])
  lathe('stone',0,0,[[.275,.52],[.275,3.82]],12,.77)
  for(let j=0;j<8;j++){
    const t=TAU*j/8
    frame(t,0,0)
    const r=j%2 ? .085 : .109
    lathe('trim',0,.269,[[r+.023,.54],[r+.023,.62],[r,.67],[r,3.68],[r+.022,3.73],[r+.022,3.81]],8)
    // Acanthus lobes splay out from the neck of each shaft.
    for(const side of [-1,1]){
      const tip=[side*.073,4.105,.436]
      const root=[0,3.839,.347],ridge=[0,4.038,.486],edge=[side*.128,3.996,.373]
      const tri=(p,l)=>face('trim',side>0?p:p.reverse(),null,l)
      tri([root,edge,ridge],1);tri([edge,tip,ridge],1.15);tri([tip,[0,4.141,.39],ridge],.87)
      tri([root,[side*.033,3.91,.422],ridge],.84)
    }
    lathe('trim',0,.427,[[.033,4.083],[.064,4.124],[.045,4.168]],6)
  }
  frame()
  lathe('trim',0,0,[[.31,3.749],[.4,3.77],[.405,3.823],[.36,3.851],[.344,3.88],[.429,4.13],[.455,4.18],[.48,4.185],[.48,4.227],[.466,4.25],[.513,4.275],[.513,4.355],[.475,4.38],[.01,4.38]],8)
  for(const y of [1.42,2.98])
    lathe('dark',0,0,[[.31,y],[.399,y+.027],[.399,y+.065],[.31,y+.092]],8,1.12)
}

// Radial offsets from the diagonal intrados; built from the back arris
// across two fluted shoulders and the roll at the centre.
const ogive=[[.14,-.124],[-.054,-.124],[-.092,-.095],[-.092,-.061],[-.122,-.061],[-.163,-.031],[-.163,.031],[-.122,.061],[-.092,.061],[-.092,.095],[-.054,.124],[.14,.124]]
function vault({frame,face,rail,lathe}){
  const n=12
  // The web between ogives is laid out as a curved triangular sail.
  // Each panel shares its diagonal edge and springs from the same pier.
  const ribs=arch(3,4.35,3.45,n,.21)
  for(let side=0;side<4;side++){
    frame(side*PI/2)
    for(const sign of [-1,1]){
      let v=0,prev
      for(let i=0;i<=n;i++){
        const [x,y,nx,ny]=ribs[i]
        const normal=new T.Vector3(sign*(.10*ny-nx),-ny,-.10*ny).normalize()
        if(i)v+=hypot(x-ribs[i-1][0],y-ribs[i-1][1])
        const next=Array.from({length:5},(_,j)=>{
          const w=j/4,z=x+(3-x)*w
          return {p:[x*sign,y-(z-x)*.10,z],uv:[z,v],k:(.63+.29*sin(PI*w))*(.78+.22*i/n),normal}
        })
        if(prev)for(let j=0;j<4;j++){
          const corners=i===1?[prev[j],next[j+1],next[j]]:[prev[j],prev[j+1],next[j+1],next[j]]
          if(sign<0)corners.reverse()
          face('stone',corners.map(e=>e.p),corners.map(e=>e.uv),corners.map(e=>e.k),corners.map(e=>e.normal))
        }
        prev=next
      }
    }
  }
  for(let dir of [-PI/4,PI/4]){
    frame(dir)
    rail('trim',ribs.map(([x,y,u,v])=>[x*Math.SQRT2,y,u,v]),ogive)
  }
  frame()
  lathe('trim',0,0,[[.002,7.45],[.102,7.475],[.132,7.541],[.207,7.57],[.227,7.635],[.19,7.72],[.19,7.83]],10)
  for(let i=0;i<8;i++)lathe('trim',.142*cos(i*PI/4),.142*sin(i*PI/4),[[.025,7.493],[.074,7.56],[.051,7.62]],5)
}
function crossArch({rail}){
  const path=arch(3,4.35,3.15,12,.26)
  rail('trim',path,[[.24,-.194],[-.07,-.194],[-.11,-.153],[-.11,-.115],[-.153,-.102],[-.153,-.06],[-.185,-.04],[-.185,.04],[-.153,.06],[-.153,.102],[-.11,.115],[-.11,.153],[-.07,.194],[.24,.194]])
}

function wallAbove({face,rect},path,r,z,base=0){
  for(const side of [-1,1]){
    rect('stone',side<0?-3.01:r,side<0?-r:3.01,base,8.1,z,[.86,.86,.76,.76])
  }
  for(let j=1;j<path.length;j++){
    const [x1,y1]=path[j-1],[x0,y0]=path[j]
    face('stone',[[x0,y0,z],[x1,y1,z],[x1,8.1,z],[x0,8.1,z]],null,[.76,.76,.79,.79])
  }
}
function segmented({rail,face},path,id,r1,r2,d,thickness,dogtooth=false){
  for(let i=1;i<path.length;i++){
    const p=path[i-1],q=path[i]
    const f=.018,interp=t=>p.map((v,j)=>v+(q[j]-v)*t)
    const key=path[0][0]!==path.at(-1)[0]&&Math.abs(i-path.length/2)<1
    const r=r2+(key ? .038 : 0),depth=d+(key ? .03 : rnd(i)*.009)
    rail(id,[interp(f),interp(1-f)],[[r1,-.05],[r1,thickness-.027],[r1+.019,thickness],[r-.022,thickness],[r,thickness-.025],[r,-.05]],depth,.84+.27*rnd(i+25))
    if(dogtooth){
      // Each voussoir carries a four-leaf dog-tooth, cut proud of the face.
      for(const t of [.25,.75]){
        const [x,y,nx,ny]=interp(t),z=depth+thickness
        const point=(a,b,h)=>[x+nx*(a+.414)-ny*b,y+ny*(a+.414)+nx*b,z+h]
        const tip=point(0,0,.054)
        for(let j=0;j<4;j++){
          const c=cos(PI*j/2),s=sin(PI*j/2)
          const leaf=point(.062*c,.062*s,.024)
          const edge=sign=>point(.052*c-sign*.052*s,.052*s+sign*.052*c,-.005)
          face('trim',[tip,edge(-1),leaf],null,.84)
          face('trim',[tip,leaf,edge(1)],null,1.06)
        }
      }
    }
  }
}
function portal(g){
  const {box,rail,lathe,frame}=g
  const y=3.3,r=1.9,h=2.61,archway=arch(r,y,h,13,.475)
  rail('stone',archway,[[0,-.24],[0,.24]],0,.75)
  for(let side of [-1,1]){
    const x=side*(r+.56)
    box('stone',x-.56,x+.56,-.04,y,-.24,.24)
  }
  for(let dir of [0,PI]){
    frame(dir)
    wallAbove(g,archway,r,.24,y)
    rail('dark',archway,[[-.007,.204],[-.007,.264],[.534,.264],[.534,.199]])
    rail('trim',archway,[[0,.204],[0,.288],[.047,.334],[.087,.334],[.118,.30],[.15,.30],[.157,.376],[.209,.41],[.246,.399],[.271,.347],[.314,.347],[.314,.256]])
    segmented(g,archway,'trim',.316,.52,.267,.079,true)
    rail('trim',archway,[[.52,.207],[.52,.32],[.562,.34],[.595,.312],[.595,.213]])
    for(const side of [-1,1]){
      const x=side*2.2
      box('dark',x-.308,x+.308,0,.29,.22,.493)
      box('trim',x-.32,x+.32,.29,.374,.218,.51)
      box('dark',x-.26,x+.26,.36,3.2,.221,.286,.81)
      for(let j=0;j<3;j++){
        const dx=side*(1.998+.201*j),z=j===1 ? .37 : .288
        lathe('trim',dx,z,[[.114,.353],[.114,.473],[.093,.512],[.101,.566],[.084,.611],[.084,2.938],[.103,2.97],[.103,3.014],[.078,3.034],[.119,3.157]],8)
      }
      box('trim',x-.351,x+.351,3.147,3.211,.21,.485,.89)
      box('trim',x-.374,x+.374,3.211,3.3,.218,.507)
      const flank=side*2.76
      box('dark',flank-.282,flank+.282,-.03,.365,.221,.38)
      box('trim',flank-.282,flank+.282,.365,.429,.221,.415)
      // The wall interrupts the ogive just above the abacus. A clustered
      // springer carries it up past the thickness of the screen.
      lathe('trim',side*2.912,.319,[[.329,4.343],[.313,4.46],[.262,4.514],
        [.255,4.846],[.217,5.12],[.192,5.18],[.084,5.459],[.002,5.677]],8,.91)
      lathe('trim',side*2.749,.463,[[.111,4.353],[.087,4.423],[.087,4.848],
        [.103,4.906],[.088,4.937],[.046,5.181],[.002,5.31]],7)
    }
  }
}

const fillet=[[-.036,-.07],[-.036,.016],[-.015,.041],[.015,.041],[.036,.016],[.036,-.07]]
function plinth({box}){
  box('dark',-3,3,-.025,.264,-.08,.135)
  box('trim',-3,3,.265,.321,-.064,.162,.88)
  box('trim',-3,3,.32,.386,-.091,.109)
}
function windowBay(g){
  const {rail,rect,box,lathe}=g
  const r=1.33,y=3.83,h=1.95,sill=1.5,top=arch(r,y,h,12,.38)
  wallAbove(g,top,r,0,-.03)
  rect('stone',-r,r,-.03,sill,0,[.93,.93,.77,.77])
  plinth(g)
  // A deeply splayed jamb catches the light before the recessed glazing.
  rail('trim',arch(r,y,h,12,.38,0,sill),[
    [-.125,-.46],[-.125,-.215],[-.084,-.17],[-.06,-.17],
    [0,-.026],[0,.047],[.055,.109],[.094,.109],[.13,.052],[.171,.052],[.171,-.027]])
  segmented(g,top,'trim',.17,.353,.006,.078)
  rail('trim',top,[[.35,-.02],[.35,.105],[.391,.122],[.431,.077],[.431,-.034]])
  for(const sign of [-1,1]){
    const x=sign*(r+.24)
    lathe('trim',x,.05,[[.126,1.49],[.126,1.57],[.089,1.641],[.089,3.633],[.113,3.667],[.089,3.707],[.144,3.794],[.144,3.835]],7)
    box('trim',x-.163,x+.163,3.767,3.829,-.094,.198)
  }
  box('trim',-1.62,1.62,1.372,sill,-.464,.302)
  box('trim',-1.7,1.7,1.289,1.386,-.061,.22,.88)
  box('dark',-1.632,1.632,1.239,1.291,-.03,.14)
  for(const x of [-1.196,1.196]){
    box('trim',x-.16,x+.16,1.137,1.262,-.04,.194)
    box('trim',x-.104,x+.104,.963,1.159,-.04,.118,.91)
  }
  for(const sign of [-1,1]){
    const light=arch(.569,3.553,.966,9,.42,sign*.6)
    rail('trim',light,[[-.052,-.401],[-.052,-.171],[-.023,-.134],[.023,-.134],[.052,-.171],[.052,-.401]])
  }
  rail('trim',[[0,sill,1,0],[0,3.563,1,0]],[[-.073,-.438],[-.073,-.17],[-.05,-.14],[-.028,-.14],[-.022,-.115],[.022,-.115],[.028,-.14],[.05,-.14],[.073,-.17],[.073,-.438]])
  rail('trim',circle(0,4.85,.457,28),[[-.058,-.42],[-.058,-.173],[-.03,-.14],[.03,-.14],[.058,-.173],[.058,-.42]])
  const foil=Array.from({length:37},(_,i)=>{
    const t=i*TAU/36,r=.318+.075*cos(4*t)
    return [r*cos(t),4.85+r*sin(t),cos(t),sin(t)]
  })
  rail('trim',foil,[[-.028,-.345],[-.028,-.203],[.028,-.203],[.028,-.345]])
  for(const height of [2.19,2.874,3.559])
    box('dark',-1.255,1.255,height-.012,height+.012,-.40,-.372)
  rect('daylight',-1.455,1.455,1.38,5.9,-.433)
}

function roseBay(g){
  const {face,rect,rail}=g
  plinth(g)
  const y=4.77,r=1.659,n=48,ring=circle(0,y,r,n)
  const square=ring.map(([,,c,s])=>{
    const t=3.005/Math.max(Math.abs(c),Math.abs(s))
    return [c*t,y+s*t,0]
  })
  for(let i=0;i<n;i++){
    face('stone',[[ring[i][0],ring[i][1],0],square[i],square[i+1],[ring[i+1][0],ring[i+1][1],0]],null,[.79,.94,.94,.79])
  }
  rect('stone',-3.005,3.005,-.018,y-3.005,0,.94)
  rect('stone',-3.005,3.005,y+3.005,8.123,0,.94)
  rail('trim',ring,[[-.066,-.41],[-.066,-.16],[.001,.035],[.047,.133],[.101,.133],[.149,.047],[.149,-.032]])
  segmented(g,ring,'trim',.146,.323,.005,.09)
  rail('trim',ring,[[.32,-.04],[.32,.1],[.355,.138],[.393,.138],[.43,.088],[.43,-.04]])
  rail('trim',circle(0,y,.399,36),[[-.049,-.4],[-.049,-.057],[-.022,-.025],[.022,-.025],[.049,-.057],[.049,-.4]])
  rail('trim',circle(0,y,.297,28),fillet,-.127)
  for(let i=0;i<12;i++){
    const t=i*TAU/12,c=cos(t),s=sin(t)
    const spoke=(r,across=0)=>[r*c-across*s,y+r*s+across*c,-s,c]
    rail('trim',[spoke(.4),spoke(1.359)],[[-.047,-.35],[-.047,-.057],[-.017,-.031],[.017,-.031],[.047,-.057],[.047,-.35]])
    const u=t+PI/12
    const path=circle(1.232*cos(u),y+1.232*sin(u),.32,18)
    rail('trim',path,fillet,-.081)
    const cusp=Array.from({length:22},(_,j)=>{
      const theta=TAU*j/21,d=.218+.057*cos(3*theta)
      return [1.232*cos(u)+d*cos(theta+u),y+1.232*sin(u)+d*sin(theta+u),cos(theta+u),sin(theta+u)]
    })
    rail('trim',cusp,[[-.02,-.291],[-.02,-.117],[.02,-.117],[.02,-.291]])
    const petal=Array.from({length:21},(_,j)=>{
      const theta=TAU*j/20,dx=.713+.256*cos(theta),dy=.136*sin(theta)
      return [dx*cos(u)-dy*sin(u),y+dx*sin(u)+dy*cos(u),cos(u+theta),sin(u+theta)]
    })
    rail('trim',petal,[[-.018,-.315],[-.018,-.093],[.018,-.093],[.018,-.315]])
  }
  rect('rose',-1.75,1.75,y-1.75,y+1.75,-.387)
}

// Thin lead cames and the irregular amber, pearl and ruby of mouth-blown
// glass. The luminous panes sit behind real stone tracery; only the stone
// casts a shadow. A generated texture keeps the glass a single draw per wing.
function glass(rose=false){
  const size=512,buf=new Uint8Array(size*size*4)
  const line=t=>Math.abs(t-Math.round(t))
  for(let i=0;i<size*size;i++){
    const u=(i%size+.5)/size,v=(Math.floor(i/size)+.5)/size
    const x=(u-.5)*2.5,y=(v-.5)*2.5
    const jitter=.004*sin(31*x+17*y)
    let a=(x+y)*4+jitter,b=(x-y)*4+jitter
    let tint=[1,.935,.766],lead=.018
    if(rose){
      const r=hypot(x,y),angle=Math.atan2(y,x)*6/PI
      b=r*7+jitter
      a=angle*(r>.5?4:2)+.29*sin(PI*b)+jitter
      const red=(r>.8&&r<.9)||(r<.246&&r>.146)
      const blue=(r>.46&&r<.635&&line(angle)<.27)||(r>.964&&r<1.065)
      tint=red?[.92,.194,.086]:blue?[.215,.426,.57]:line(a)>.29?[1,.879,.587]:[1,.668,.249]
      lead=.036
    }
    const ripples=.019*sin(32*x+5*cos(9*y))+.012*sin(68*y+19*x)+rnd(i)*.035
    let light=.86+.147*rnd(92*Math.floor(a)+Math.floor(b))+ripples
    if(Math.min(line(a),line(b))<lead) light*=rose ? .207 : .46
    for(let j=0;j<3;j++)buf[4*i+j]=Math.min(255,255*light*tint[j])
    buf[4*i+3]=255
  }
  const map=new T.DataTexture(buf,size,size)
  map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.needsUpdate=true
  if(rose){map.repeat.setScalar(2.5/3.5);map.offset.set(.5,.5-4.77/3.5)}
  return new T.MeshBasicMaterial({map,color:new T.Color().setScalar(rose?2.24:2.86),fog:false})
}

export function buildAbbey(scene,materials){
  const mats={daylight:glass(),rose:glass(true)}
  for(const key of ['trim','dark','stone']){
    mats[key]=materials[key].clone()
    mats[key].vertexColors=true
    mats[key].shadowSide=T.DoubleSide
  }
  const plans={pier:column,window:windowBay,rose:roseBay,vault,arch:crossArch,portal}
  const parts=Object.fromEntries(Object.entries(plans).map(([name,fn])=>[name,template(fn)]))
  const bays=[
    [0,3],[0,-3],[0,-9],[0,-15],[0,-21],[0,-27],
    [6,-27],[12,-27],[18,-27],
    [24,-27],[24,-33],[24,-39],[24,-45]
  ]
  const joins=new Set(),corners=new Set(),wings=[{},{},{}]
  function place(wing,type,x,z,yaw=0,sx=1){
    const local=new T.Matrix4().makeRotationY(yaw)
    if(sx!==1)local.scale(new T.Vector3(sx,1,1))
    local.setPosition(x,0,z)
    const list=wings[wing][type]??=[]
    list.push(local)
  }
  for(const [x,z] of bays){
    const w=x===0?0:x===24?2:1
    place(w,'vault',x,z)
    for(let dx of [-3,3])for(let dz of [-3,3]){
      const key=[x+dx,z+dz].join()
      if(!corners.has(key)){
        corners.add(key)
        const portalJoint=(x===0&&[-6,-18].includes(z+dz))||(x===24&&z+dz===-36)
        if(portalJoint){
          for(const sign of [-1,1])place(w,'pier',x+dx,z+dz+.248*sign)
        }else place(w,'pier',x+dx,z+dz)
      }
    }
    for(const [dx,dz,yaw] of [[0,-3,0],[0,3,PI],[-3,0,PI/2],[3,0,-PI/2]]){
      const ax=x+dx,az=z+dz,key=[ax,az].join()
      if(joins.has(key))continue
      joins.add(key)
      place(w,'arch',ax,az,yaw)
      if(bays.some(([bx,bz])=>bx===x+2*dx&&bz===z+2*dz))continue
      if((ax===0&&az===-30)||(ax===24&&az===-48)||(ax===27&&az===-27)||(ax===0&&az===6)){
        place(w,'rose',ax,az,yaw)
      }else if(x===12){
        for(const off of [-1.5,1.5])place(w,'window',ax+off,az,yaw,.5)
      }else place(w,'window',ax,az,yaw)
    }
  }
  place(0,'portal',0,-6)
  place(0,'portal',0,-18)
  place(1,'portal',12,-27,-PI/2)
  for(const wall of [-30,-24])for(const sign of [-1,1])place(1,'pier',12+.248*sign,wall)
  place(2,'portal',24,-36)
  const group=new T.Group()
  const groups=wings.map(()=>new T.Group())
  group.add(...groups)
  group.name='Abbey'
  for(const [wing,batches] of wings.entries()){
    for(const [part,transforms] of Object.entries(batches)){
      for(const [id,geometry] of parts[part]){
        const mesh=new T.InstancedMesh(geometry,wing===1&&id==="daylight"&&materials.glass?materials.glass:mats[id],transforms.length)
        mesh.name=['Nave','Transept','Choir'][wing]+' '+part+' '+id
        transforms.forEach((m,i)=>mesh.setMatrixAt(i,m))
        mesh.castShadow=mesh.receiveShadow=id!=='daylight'&&id!=='rose'
        mesh.matrixAutoUpdate=false
        mesh.computeBoundingSphere()
        groups[wing].add(mesh)
      }
    }
  }
  scene.add(group)
  // The side aisles are mutually occluded once the camera clears the bend.
  return camera=>{
    const {x,z}=camera.position
    groups[0].visible=!(x>21&&x<27&&z< -34.5)
    groups[2].visible=!(x> -3&&x<3&&z> -19.8)
  }
}
