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

export function lettering(m,lines,w,h,y,z,color=0x705643){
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
