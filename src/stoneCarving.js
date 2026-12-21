// Local stonework in the Hippodrome and Forum. These are meshes in the
// district's static batches. Relief silhouettes self-shadow and stay lit by
// the same sun as the surrounding steps. All coordinates are in metres.
import {BufferGeometry,Float32BufferAttribute} from 'three'
import {PI,TAU,sin,cos,rng} from './model.js'

// A small lapidary hand. Paths on a 6 x 10 grid, y counted from the baseline.
// The rounded C serves also as the lunate sigma in late Greek lettering.
const letters={
 A:'003A60 1454', B:'000A4A68664505 054563625000',C:'685A1A0802105062',D:'000A3A596862514000',
 E:'6A0A0060 0555', F:'6A0A00 0555', G:'685A1A08021050626535',
 H:'000A 0565 606A',I:'303A 1050 1A5A',K:'000A 046A 2560',L:'0A0060',
 M:'000A346A60', N:'000A606A',O:'105062685A1A080210', P:'000A4A68664505',
 Q:'105062685A1A080210 3360',R:'000A4A68664505 3560',S:'685A1A080715456362501002',
 T:'0A6A 3A30',V:'0A306A',X:'0A60 006A',Y:'0A356A 3530',
 Π:'000A6A60',Λ:'003A60',Δ:'003A6000',Θ:'105062685A1A080210 1545',
 Ω:'00201203081A5A6863524060', Φ:'303A 190703115163675919', Ξ:'0A6A 1555 0060',Γ:'000A6A', ' ':''
}
const ancient={
 'Α':'A','Β':'B','Ε':'E','Η':'H','Ι':'I','Κ':'K','Μ':'M','Ν':'N','Ο':'O','Ρ':'P','Ϲ':'C','Σ':'C','Τ':'T','Υ':'Y','Χ':'X'
}
for(const [a,b] of Object.entries(ancient))letters[a]=letters[b]
const paths=Object.fromEntries(Object.entries(letters).map(([l,g])=>[l,g.split(' ').flatMap(s=>{
 const points=(s.match(/../g)||[]).map(([a,b])=>[Number(a)/6,parseInt(b,16)/10])
 return points.slice(1).map((p,i)=>[...points[i],...p])
})]))

export function lettering(m,lines,w,h,y,z,color=0x705643,circular=false){
 // Incised strokes. A tiny turned lip and the shadow in the cut share an
 // indexed mesh per inscription, avoiding thousands of individual boxes.
 const cut=rng(935),p=[],ix=[]
 const rows=lines.length,dy=h/rows
 const wide=word=>Array.from(word).map(l=>(l==='I'||l==='Ι')?.56:l===' '?.58:1)
 const lineW=a=>a.reduce((s,v)=>s+v,0)
 const spacing=w/Math.max(...lines.map(l=>lineW(wide(l))))
 for(let i=0;i<rows;i++){
   const line=lines[i],sizes=wide(line),pitch=Math.min(spacing*1.17,w/lineW(sizes))
   let x=-lineW(sizes)*pitch*.5
   for(let j=0;j<line.length;j++){
     const W=pitch*sizes[j],H=dy*(.684+cut()*.066),Y=y+dy*(rows*.5-i-.86+cut()*.027)
     const thick=Math.min(H*.071,pitch*.073)*(.86+.24*cut())
     for(const [a,b,c,d] of paths[line[j]]){
       const x0=x+W*(.137+.72*a), y0=Y+b*H,x1=x+W*(.137+.72*c),y1=Y+d*H
       const g=thick/Math.hypot(y1-y0,x1-x0),u=(y1-y0)*g,v=(x0-x1)*g
       const start=p.length/3
       for(const [X,B,sign] of [[x0,y0,1],[x1,y1,-1]]){
         const X1=X+sign*.61*v,B1=B-sign*.61*u
         for(const s of [-1,0,1])p.push(X1+u*s,B1+v*s,z+(s===0?.0015:.0015+thick*.48))
       }
       for(const j of [0,1]){const k=start+j;ix.push(k,k+1,k+3,k+3,k+1,k+4)}
     }
     x+=W
   }
 }
 if(circular)for(let i=0;i<p.length;i+=3){
   const angle=p[i]/z,r=p[i+2]
   p[i]=r*sin(angle);p[i+2]=r*cos(angle)
 }
 const g=new BufferGeometry()
 g.setAttribute('position',new Float32BufferAttribute(p,3))
 g.setAttribute('uv',new Float32BufferAttribute(new Float32Array(p.length/3*2),2))
 g.setIndex(ix);g.computeVertexNormals()
 m.put(g,'plain',color)
}

// The obelisk speaks in the first person, CIL III 737. Spacing and
// letterforms are interpretive. See the readings in notes/hippodrome.md.
export const latin=[
 'DIFFICILIS QVONDAM DOMINIS PARERE SERENIS',
 'IVSSVS ET EXTINCTIS PALMAM PORTARE TYRANNIS',
 'OMNIA THEODOSIO CEDVNT SVBOLIQVE PERENNI',
 'TER DENIS SIC VICTVS EGO DOMITVSQVE DIEBVS',
 'IVDICE SVB PROCLO SVPERAS ELATVS AD AVRAS'
]
export const greek=[
 'ΚΙΟΝΑ ΤΕΤΡΑΠΛΕΥΡΟΝ ΑΕΙ ΧΘΟΝΙ ΚΕΙΜΕΝΟΝ ΑΧΘΟϹ',
 'ΜΟΥΝΟϹ ΑΝΑϹΤΗϹΑΙ ΘΕΥΔΟϹΙΟϹ ΒΑϹΙΛΕΥϹ',
 'ΤΟΛΜΗϹΑϹ ΠΡΟΚΛΟϹ ΕΠΕΚΕΚΛΕΤΟ ΚΑΙ ΤΟϹΟϹ ΕϹΤΗ',
 'ΚΙΩΝ ΗΕΛΙΟΙϹ ΕΝ ΤΡΙΑΚΟΝΤΑ ΔΥΟ'
]
export const masonryPoem=[
 'ΤΟ ΤΕΤΡΑΠΛΕΥΡΟΝ ΘΑΥΜΑ ΤΩΝ ΜΕΤΑΡϹΙΩΝ',
 'ΧΡΟΝΩ ΦΘΑΡΕΝ ΝΥΝ ΚΩΝϹΤΑΝΤΙΝΟϹ ΔΕϹΠΟΤΗϹ',
 'ΟΥ ΡΩΜΑΝΟϹ ΠΑΙϹ ΔΟΞΑ ΤΗϹ ϹΚΗΠΤΟΥΧΙΑϹ',
 'ΚΡΕΙΤΤΟΝ ΝΕΟΥΡΓΕΙ ΤΗϹ ΠΑΛΑΙ ΘΕΩΡΙΑϹ',
 'Ο ΓΑΡ ΚΟΛΟϹϹΟϹ ΘΑΜΒΟϹ ΗΝ ΕΝ ΤΗ ΡΟΔΩ',
 'ΚΑΙ ΧΑΛΚΟϹ ΟΥΤΟϹ ΘΑΜΒΟϹ ΕϹΤΙΝ ΕΝΘΑΔΕ'
]

// Carved figure in shallow relief. A draped body and turned head are
// sections through the worn stone, with folds modelled into the surface.
const ivory=0xeadbc1,skin=0xe1caa8,rim=0xf9eacf,shadow=0xb9a48b
// Sections of the face from chin to crown. The sharper changes of depth
// above the cheek and around the brow leave a shadow in grazing light.
const head=[
 [.709,.095,.36],[.746,.193,.751],[.781,.244,.79],[.813,.271,.827],
 [.839,.275,.683],[.858,.282,.657],[.881,.286,.823],[.932,.273,.764],
 [.973,.214,.582],[.993,.125,.393],[1,.042,.121]
]
const robe=[
 [.012,.507,.54],[.133,.485,.698],[.307,.424,.731],[.483,.447,.687],
 [.55,.461,.707],[.613,.521,.772],[.657,.483,.728],[.684,.396,.583],
 [.709,.206,.497],[.767,.169,.326]
]
export function carve(m,x,y,z,w,h,turn,pose='robe',detail=false){
 const rnd=rng(Math.floor(102357+13831*x+92291*y+6521*h))
 const shoulders=pose==='bust',fine=detail||w>.189
 const dir=rnd()<.5?-1:1,lean=w*(turn*.69+(rnd()-.5)*.09)
 const d=Math.min(w*.469,h*.213)
 const faceScale=.937+.168*rnd(),hw=w*faceScale
 const X=x+lean*.767+turn*.048*w
 const shadowTone=[0xb69d7d,0xad997c,0xc6b294,0xb49e82][Math.floor(4*rnd())]
 const tunic=[ivory,0xedd7b4,0xdec8a7,0xd8c4a2][Math.floor(4*rnd())]
 const near=turn+.24*(rnd()-.5)
 const top=(r,a)=>X+hw*(r*sin(a)+near*.104*cos(a))
 const chisel=TAU*rnd(),run=2.25+2.25*rnd()
 // Eyes in recesses between the projecting brow and cheek. Turn the
 // centre line of each face independently of the tilt of its shoulders.
 m.surface(detail?12:fine?8:6,head.length-1,(u,v,i,j)=>{
   const [t,r,b]=head[j],a=(u-.5)*PI
   const c=cos(a),s=sin(a)
   const bridge=j===4||j===5?.196*Math.max(0,1-4*Math.abs(s)):0
   return [top(r,a),y+h*(t+.016*s*near),z+d*((b+bridge)*c+.023*cos(4*a+chisel))]
 },'stone',skin)
 // Worn curls over the brow and down the sides.
 const cap=rnd()*.043
 m.surface(detail?16:fine?11:7,detail?4:3,(u,v)=>{
   const a=(u-.5)*PI,c=cos(a),s=sin(a),wave=.019*cos(12*a+chisel+2*v)
   const r=(.309+wave)*cos(v*1.428)
   const t=.905+cap-.122*s*s+wave*.68
   return [top(r,a),y+h*(t+(1.023-t)*sin(v*PI/2)),z+d*(.916+wave*4)*c*cos(v*1.426)]
 },'stone',shadowTone)
 if(!fine)return miniature()
 const C=X+hw*near*.104
 // Rounded ears, inset eyes, angled brows, and a chipped nasal ridge.
 for(const s of [-1,1]){
   m.surface(5,2,(u,v)=>{
     const a=(u-.5)*PI
     return [X+s*hw*(.25+.075*sin(v*PI)*cos(a)),y+h*(.81+.058*sin(a)),z+d*(.051+v*.276)*cos(a)]
   },'stone',skin)
   const eye=C+s*hw*.123,ey=y+h*(.844+near*s*.011)
   m.surface(5,2,(u,v)=>{
     const a=(u-.5)*PI
     return [eye+s*.083*hw*sin(a),ey+.016*h*(v*2-1)*cos(a),z+d*(.615+.126*sin(v*PI)*cos(a)-.147*sin(a))]
   },'stone',shadow)
   m.rod([C+s*hw*.024,ey+.031*h,z+d*.867],[C+s*hw*.195,ey+.046*h,z+d*.631],hw*.031,'stone',rim,4,.018*hw)
 }
 const nose=.928+.164*rnd()
 m.surface(4,3,(u,v)=>{
   const a=(u-.5)*PI
   return [C+hw*((.07-.036*v)*sin(a)+.045*near*(1-v)),y+h*(.792+.093*v+.009*Math.abs(sin(a))),z+d*(.692+cos(a)*(nose-.692-.15*v))]
 },'stone',rim)
 m.rod([C-.09*hw,y+.768*h,z+d*.777],[C+.09*hw,y+.768*h,z+d*.777],.024*hw,'stone',shadow,4,.019*hw)
 if(pose==='raised'||detail&&shoulders){
   m.surface(10,1,(u,v)=>{
     const a=(u-.5)*PI
     return [top(.307,a),y+h*(.916+.031*v-.032*sin(a)**2),z+d*.928*cos(a)]
   },'stone',rim)
 }
 miniature()
 function miniature(){
   // Gather the mantle on one shoulder. Stronger folds fan out at the
   // hem, and the neck rises behind the lifted underside of the chin.
   const phase=TAU*rnd(),drape=rnd()*.099
   const body=shoulders?robe.slice(2):robe
   m.surface(detail?14:fine?10:6,body.length-1,(u,v,i,j)=>{
     const [t,r,b]=body[j],a=(u-.5)*PI
     const fold=cos(a*9+phase+run*v)*(.129+.024*cos(4*v))
     const edge=shoulders&&j===0?.109:0
     return [x+lean*(t-.12)+w*(r+.054*fold)*sin(a),y+(t-edge)*h,z+d*((b+fold)*cos(a)-edge*.93)]
   },'stone',tunic)
   const folds=fine?2:1
   for(let i=0;i<folds;i++){
     m.surface(detail?10:fine?7:4,2,(u,v)=>{
       const a=(u-.5)*PI,q=sin(a)*dir
       return [x+lean*.466+q*w*.449,y+h*(.678-(.166+drape)*sin(u*PI)-.071*i-.049*v-.046*q*dir),z+d*(.128+(.738+.111*sin(v*PI))*cos(a)-i*.038)]
     },'stone',i?skin:rim)
   }
   if(shoulders)return
   const handHigh=.392+rnd()*.203,handLow=.266+.211*rnd()
   const lifted=pose==='raised'
   for(const s of [-1,1]){
     const up=lifted&&s<0
     const reach=dir===s?handHigh:handLow
     const elbow=up?.74:.329+.082*rnd()
     // Sculpt one bent sleeve as a continuous soft tube instead of two
     // crossed bars. Hands end at different heights in the crowd.
     const wrist=(s===dir?.111:.186)+.131*rnd()
     const points=up?
       [[.367,.653,.328,.129],[.46,.681,.454,.142],[.501,elbow,.578,.116],[.455,.857,.733,.095],[.37,.954,.91,.066]]:
       [[.379,.643,.343,.142],[.446,.563,.478,.138],[.478,elbow+.037,.565,.129],[.46,elbow,.658,.123],[(.455+wrist)*.5,(reach+elbow)*.5,.907,.103],[wrist,reach,.981,.081]]
     m.surface(detail?8:fine?6:4,points.length-1,(u,v,i,j)=>{
       const [r,t,b,R]=points[j]
       const prev=points[Math.max(j-1,0)],next=points[Math.min(points.length-1,j+1)]
       const a=TAU*u,phi=Math.atan2((next[1]-prev[1])*h,(next[0]-prev[0])*w),radius=w*R
       return [x+lean*(t-.12)+s*(w*r+radius*cos(a)*sin(phi)),y+h*t-radius*cos(a)*cos(phi),z+d*b+radius*sin(a)]
     },'stone',ivory)
     const [r,t,b]=points.at(-1)
     m.sphere(x+lean*(t-.12)+s*w*r,y+h*t,z+d*b,w*.089,w*.121,w*.083,'stone',skin,5)
   }
   if(lifted)m.ring(X-.45*w,y+1.025*h,z+d*.84,w*.237,w*.056,'stone',rim,14,true)
 }
}

