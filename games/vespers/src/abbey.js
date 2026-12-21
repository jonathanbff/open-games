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

// Radial offsets from the diagonal intrados; built from the back arris
// across two fluted shoulders and the roll at the centre.
const ogive=[[.14,-.124],[-.054,-.124],[-.092,-.095],[-.092,-.061],[-.122,-.061],[-.163,-.031],[-.163,.031],[-.122,.061],[-.092,.061],[-.092,.095],[-.054,.124],[.14,.124]]
function crossArch({rail}){
  const path=arch(3,4.35,3.15,12,.26)
  rail('trim',path,[[.24,-.194],[-.07,-.194],[-.11,-.153],[-.11,-.115],[-.153,-.102],[-.153,-.06],[-.185,-.04],[-.185,.04],[-.153,.06],[-.153,.102],[-.11,.115],[-.11,.153],[-.07,.194],[.24,.194]])
}


const fillet=[[-.036,-.07],[-.036,.016],[-.015,.041],[.015,.041],[.036,.016],[.036,-.07]]
function plinth({box}){
  box('dark',-3,3,-.025,.264,-.08,.135)
  box('trim',-3,3,.265,.321,-.064,.162,.88)
  box('trim',-3,3,.32,.386,-.091,.109)
}



