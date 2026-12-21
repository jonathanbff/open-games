import { CanvasTexture, Color, MeshBasicMaterial, SRGBColorSpace } from 'three'

// East gallery, the Book and the Lily. All coordinates below are glassmaker's
// cartoon coordinates, 400 units per metre with the top edge at y = 5.90 m.
export function galleryGlass() {
  const glass = document.createElement('canvas')
  glass.width = 1200
  glass.height = 1920
  const g = glass.getContext('2d', { alpha:false })
  const tau = Math.PI*2
  const {cos,sin} = Math
  let seed = 731
  const random = () => ((seed = (1664525*seed + 1013904223) >>> 0) / 4294967296)
  const choose = list => list[Math.floor(random()*list.length)]
  const lead = '#101227', ink = '#361e27', blue = '#172d89', lapis = '#2149bc'
  const azure = '#519bdd', ice = '#a3d5f2', cobalt = '#172262'
  const garnet = '#7e102b', wine = '#ae1932', ruby = '#da3031'
  const honey = '#f5a522', gold = '#ffcf56', brass = '#b85b20'
  const ivory = '#ffefbe', pearl = '#fff9e7', rose = '#e59261'
  const sky = [blue,lapis,'#1b388c','#293793','#3059b0','#143997','#2c6dc6']
  const milk = [ivory,'#ecd599','#ffdd8f','#ecc67c','#fbe4ad','#ffefc5','#f6c052']
  g.lineJoin = g.lineCap = 'round'

  function draw(path,fill,width=4,stroke=lead) {
    const p=typeof path==='string' ? new Path2D(path) : path
    if(fill) {g.fillStyle=fill; g.fill(p)}
    if(width) {g.strokeStyle=stroke; g.lineWidth=width; g.stroke(p)}
    return p
  }
  const line=(d,width=2,color=ink)=>draw(d,null,width,color)
  function oval(x,y,rx,ry,fill,width=3,color=lead) {
    const p=new Path2D()
    p.ellipse(x,y,rx,ry,0,0,tau)
    return draw(p,fill,width,color)
  }
  const disc=(x,y,r,fill,w=3)=>oval(x,y,r,r,fill,w)
  function star(x,y,r,n,fill,ratio=.48,w=2.5) {
    const p=new Path2D()
    for(let i=0;i<n*2;i++) {
      const a=i*Math.PI/n,d=(i%2 ? ratio : 1)*r
      p.lineTo(x+sin(a)*d,y-cos(a)*d)
    }
    p.closePath()
    draw(p,fill,w)
  }
  function at(x,y,angle,fn) {
    g.save()
    g.translate(x,y)
    g.rotate(angle)
    fn()
    g.restore()
  }
  function both(fn) {
    for(const sign of [-1,1]) {
      g.save()
      g.scale(sign,1)
      fn(sign)
      g.restore()
    }
  }
  function flower(x,y,r,petals,color,centre) {
    for(let i=0;i<petals;i++)at(x,y,tau*i/petals,()=>{
      oval(0,-r*.55,r*.263,r*.469,color,2.7)
    })
    disc(x,y,r*.28,centre,2.7)
  }
  // Small variations between panes are retained through the mip chain.
  function quarry(x,y,width,height,step,colours) {
    for(let i=0;i<=height/step+1;i++) {
      for(let j=0;j<=width/step+1;j+=2) {
        const u=x+(j-(i%2))*step,v=y+i*step
        draw(`M${u-step} ${v}l${step} -${step} ${step} ${step} -${step} ${step}Z`,choose(colours),3.3)
        if((j+3*i)%7===1)star(u,v,step*.39,4,gold,.33,1.8)
        else if((i+j)%3===0)disc(u,v,step*.117,honey,1.7)
      }
    }
  }
  function arch(r,h) {
    // Match the eccentricity of the stone lancet in the window bay.
    const rx=r/.58, ry=h/Math.sqrt(1-.42*.42)
    return `M${-r} 822V0A${rx} ${ry} 0 0 1 0 ${-h}A${rx} ${ry} 0 0 1 ${r} 0V822Z`
  }
  function canopy() {
    draw(arch(224,380),honey,6)
    draw(arch(206,360),ivory,4)
    draw(arch(198,347),garnet,3.7)
    draw(arch(171,308),gold,4)
    const aperture=draw(arch(162,295),blue,3.6)
    g.save()
    g.clip(aperture)
    quarry(-194,-310,400,1180,39,sky)
    g.restore()
    both(()=>{
      const jewel=i=>{
        if(i%2) {
          draw('M0 -16L10 0L0 16L-10 0Z',honey,2)
          disc(0,0,3,pearl,1.5)
        } else {
          flower(0,0,11,4,ivory,honey)
          disc(0,18,3,ice,1.7)
        }
      }
      for(let j=0;j<22;j++)at(184,19+j*37,0,()=>jewel(j))
      for(let j=0;j<=10;j++) {
        const t=(j+.18)*Math.acos(.42)/11
        const x=184*(cos(t)-.42)/.58,y=-328*sin(t)/Math.sqrt(1-.42**2)
        at(x,y,-Math.atan2(317*sin(t),361*cos(t)),()=>jewel(j))
      }
    })
    // Pierced canopy with little finials framing a rose over the halo.
    star(0,-249,28,8,gold,.43,3)
    disc(0,-249,7,ivory)
    both(()=>{
      draw('M0 -215 Q28 -177 101 -118 L115 -140 L125 -91 Q93 -94 63 -123Z',honey)
      draw('M0 -182Q73 -76 142 -68L150 -27Q80 -37 0 -144Z',ivory,3)
      line('M0 -163Q61 -69 147 -46',4,brass)
      for(let i=0;i<5;i++)disc(75+i*14,-98+i*11-i*i*.77,5.3,i%2 ? wine : gold,2.4)
    })
    disc(0,-104,79,honey,5)
    disc(0,-104,69,garnet)
    disc(0,-104,61,lapis)
    flower(0,-104,54,8,ivory,honey)
    star(0,-104,34,8,ruby,.59)
    disc(0,-104,13,gold)
    star(0,-104,8,4,pearl,.44,0)
  }

  function wings() {
    both(()=>{
      // Flame-coloured coverts and long individual flight feathers.
      draw('M37 237 C89 168 133 83 145 -29 C179 16 163 151 161 233 Q143 356 74 465Z',brass,6)
      draw('M46 218Q130 95 145 -29Q167 12 155 69Q143 132 46 218Z',ruby)
      draw('M62 224Q153 94 160 43Q168 96 148 145Q119 193 62 224Z',wine)
      for(let i=0;i<7;i++) {
        const y=102+31*i,x=160-1.46*i*i
        draw(`M47 269 Q${x-5} ${y+57} ${x} ${y} Q${x+10} ${y+60} 77 ${319+19*i}Z`,
          [ivory,gold,pearl,ivory,ice,pearl,honey][i],3.5)
        line(`M${x-4} ${y+32}Q${x-9} ${y+62} 68 ${310+14*i}`,2,brass)
      }
      for(let j=0;j<4;j++)at(113+j*4,135+30*j,.47,()=>{
        draw('M0 -26 Q-35 8 0 36 Q24 25 0 -26Z',j%2 ? honey : ivory,3.6)
        line('M0 -16L-2 21',1.9,brass)
      })
    })
  }
  function halo() {
    at(-3,111,0,()=>{
      disc(0,0,108,ivory,5.7)
      disc(0,0,99,honey,3.4)
      for(let i=0;i<24;i++)at(0,0,i*tau/24,()=>{
        draw('M-9 -95 L0 -59 L9 -95Z',i%2 ? ivory : gold,1.8,brass)
        disc(0,-103,2.4,i%3 ? honey : wine,1)
      })
      disc(0,0,80,gold,3.3)
      disc(0,0,71,ivory,2.7)
    })
  }
  function head() {
    // Three-quarter portrait with gilded curls, a painted brow and lowered gaze.
    draw('M-30 159L-43 195Q0 248 46 199L21 152Z',rose,4.5)
    draw('M-15 153L-20 188L11 214L30 195L21 149Z',ivory,2.6,brass)
    draw('M-57 168Q-70 145 -59 122Q-81 91 -53 70Q-48 36 -10 47Q26 25 48 62Q72 72 52 104L25 149Q-5 160 -29 187L-57 168Z',brass,5)
    for(const [x,y,r] of [[-49,74,17],[-26,57,17],[-5,54,14],[22,58,16],[43,75,15],[-55,97,16],[-50,120,17],[-53,148,16],[-37,163,15]]) {
      at(x,y,0,()=>{
        disc(0,0,r,honey,2.8)
        line('M9 6Q-4 16 -10 3Q-14 -10 -1 -10Q8 -9 5 -2Q0 4 -3 -1',2.7,brass)
      })
    }
    draw('M-39 103Q-30 70 9 66Q50 68 51 99L47 117L52 128L44 133Q42 161 21 174Q6 179 -11 160Q-25 155 -32 133Q-48 135 -49 119Q-51 105 -39 103Z',rose,4,ink)
    draw('M-24 95Q7 91 12 69Q50 74 48 104L42 117L49 127L41 131Q39 159 21 169Q-7 161 -13 144Q-21 121 -24 95Z',ivory,0)
    draw('M-43 84Q-12 48 18 66Q9 103 -29 99L-33 124L-45 100Z',honey,3.6,ink)
    line('M-37 84Q-3 84 11 67M-29 90Q-13 96 1 85',2.2,brass)
    line('M-13 108Q2 99 15 106Q23 110 23 124L28 131L18 132 M31 106Q40 103 44 108',3.1)
    line('M-10 114Q2 121 12 113 M32 115Q38 119 43 114',3.4)
    line('M-6 121Q3 124 9 119 M12 137Q19 134 25 138',1.6,brass)
    line('M12 146Q20 141 32 145Q21 155 12 146',2.6,garnet)
    line('M-25 130Q-20 152 -2 161 M-43 113Q-40 107 -35 120',2.1)
    disc(-34,135,5.5,pearl,2.2)
  }
  function robes(second) {
    const shadow=second ? garnet : cobalt, cloth=second ? wine : lapis
    const light=second ? ruby : azure, trim=second ? blue : wine
    // The stole is drawn over a pleated alb emerging from a heavy mantle.
    draw('M-85 221Q-130 284 -89 372Q-78 533 -137 679Q-80 707 -25 679L55 704L133 671Q90 544 85 340L103 232Z',shadow,5.5)
    draw('M-42 194Q-134 206 -108 292L-68 411Q-60 530 -114 664L-75 678Q-3 559 18 417L68 233Z',cloth,4)
    draw('M74 362Q78 533 123 669L88 679Q46 573 43 410Z',light,3)
    draw('M-27 269L52 269L46 403Q49 551 91 678L58 696L22 688L-8 710L-59 695L-85 681Q-26 530 -27 269Z',ivory,4.5)
    draw('M-7 403Q-29 600 -81 680L-54 683Q-7 588 -7 403Z',gold,3)
    draw('M20 424Q11 613 -29 694L-4 699Q28 609 20 424Z',pearl,3)
    draw('M35 397Q66 563 46 691L75 684Q39 555 35 397Z',honey,3)
    line('M29 522Q32 646 10 687 M-14 599L-46 687 M-68 507Q-72 587 -113 652',3,brass)
    draw('M-33 197Q-106 207 -112 257Q-137 324 -99 382Q-104 531 -128 592Q-45 560 39 416Q84 347 71 228Z',cloth,5)
    draw('M-83 347Q-84 448 -106 533Q-34 504 39 389Q-66 473 -83 347Z',shadow,3)
    draw('M-62 317Q-87 435 -43 449Q-4 443 44 361Q-12 411 -35 383Z',light,3)
    draw('M-37 191L60 245Q115 304 70 390Q-4 561 -123 607L-120 588Q-22 541 54 383Q86 298 45 260L-46 206Z',gold,4)
    line('M-110 591Q-25 550 61 388',2.6,brass)
    draw('M-41 185L15 215L39 184L72 201L36 273Q-28 234 -71 202Z',trim,4.6)
    draw('M-42 181Q-9 196 11 209L36 179L48 192L17 227L-51 193Z',gold,3)
    disc(25,239,19,honey,3.6)
    star(25,239,15,6,pearl,.6,2)
    disc(25,239,6,trim,2)
    draw('M-96 224Q-124 237 -125 299Q-133 393 -63 386L11 357L-15 298L-73 320L-68 255Z',cloth,5)
    draw('M-99 235Q-119 268 -108 333L-32 316Q-122 379 -112 344Q-133 259 -99 235Z',light,3)
    line('M-81 244Q-95 267 -86 311 M-68 323Q-80 337 -86 341 M-103 355Q-77 365 -30 339',2.6)
    draw('M-30 294L-8 291L14 358L-14 366Z',gold,3.7)
    draw('M64 203Q121 217 119 273Q147 367 68 373L46 310L72 287Z',cloth,4.4)
    draw('M81 230Q105 236 108 278L94 305L72 308Q100 273 81 230Z',light,3)
    draw('M77 297L95 312L69 374L49 360Z',gold,3)
    for(let i=0;i<4;i++) {
      disc(-18+i*4.5,305+i*15,4,trim,1.8)
      disc(82-i*5.5,313+i*13,3.6,trim,1.8)
    }
    for(let j=0;j<4;j++)star(-77-j*5,403+j*35,8.4,4,honey,.45,1.7)
  }

  function book() {
    at(38,302,-.13,()=>{
      draw('M-48 -62L44 -62L52 -50V67H-43L-48 57Z',ivory,4)
      draw('M-49 -63H43V56H-49Z',garnet,4.4)
      draw('M-38 -51H33V46H-38Z',ruby,2.6)
      draw('M-10 -42H5V-20H25V-5H5V36H-10V-5H-31V-20H-10Z',gold,2.6)
      disc(-3,-13,8,pearl,2.3)
      for(const x of [-38,33])for(const y of [-50,44])disc(x,y,6,honey,2)
      line('M-42 62H48',2,brass)
    })
    draw('M-8 312Q7 299 23 302L8 316Q46 300 37 313L36 326Q29 342 0 345Z',ivory,3.3,ink)
    line('M7 323L35 315M9 332L34 323M13 337L31 331',2,brass)
    draw('M90 315L74 302L65 304L66 311L59 325L67 337L79 338Z',ivory,3.6,ink)
    line('M66 311L78 316M63 318L75 324M64 326L72 330',2.1,brass)
  }
  function lily() {
    line('M62 569Q92 355 112 127',12)
    line('M62 569Q92 355 112 127',6,gold)
    draw('M103 241Q56 203 83 168Q106 179 103 241Z',ice,3)
    draw('M103 234Q112 166 150 166Q154 202 103 234Z',azure,3)
    at(112,127,.24,()=>{
      draw('M0 26C-7 5 -61 12 -43 -43Q-10 -26 0 26Z',ivory,3.6)
      draw('M0 26Q2 -30 38 -43Q52 -8 0 26Z',pearl,3.6)
      draw('M0 19Q-26 -28 0 -64Q26 -27 0 19Z',pearl,3.7)
      line('M0 15V-26M-28 -14L0 16L24 -12',2.4,brass)
      disc(0,20,8,honey,2.6)
    })
    draw('M-9 308Q1 298 24 284Q44 279 55 292L37 294L24 314L0 339Z',ivory,3.6,ink)
    line('M6 309Q19 292 34 288M13 312L27 296M21 311L29 303',2.2,brass)
    draw('M67 327Q73 298 89 301Q114 306 105 326L99 343L68 351Z',ivory,3.7,ink)
    line('M78 313L106 319M75 323L103 329M72 334L98 339',2.1,brass)
  }

  function dais() {
    draw('M-158 763V725L-116 707H116L158 725V763Z',honey,5)
    draw('M-130 725L-111 689H111L130 725Z',ivory,4)
    draw('M-164 739H164V816H-164Z',garnet,4)
    for(let x=-128;x<=128;x+=64)at(x,0,0,()=>{
      draw('M-31 799V774Q-25 754 0 743Q25 754 31 774V799Z',gold,3)
      draw('M-22 799V775Q-15 758 0 754Q15 758 22 775V799Z',lapis,3)
      star(0,778,17,6,ivory,.43,2)
      disc(0,778,5,ruby,2)
    })
    draw('M-165 800H165V818H-165Z',gold,4.4)
    both(()=>{
      draw('M7 693L31 676Q80 686 78 713Q44 726 16 708Z',brass,3.7)
      line('M29 702L49 694L57 704L37 711',2.5,ivory)
    })
  }
  function lancet(second) {
    g.save()
    g.translate(second ? 840 : 360,939)
    if(second)g.scale(-1,1)
    canopy()
    dais()
    wings()
    halo()
    head()
    robes(second)
    if(second)lily()
    else book()
    g.restore()
  }
  function quatrefoil() {
    // Axes, centre and radii align with the four lobes in the limestone.
    at(600,420,0,()=>{
      disc(0,0,204,gold,5)
      disc(0,0,179,blue,4)
      for(let i=0;i<16;i++)at(0,0,tau*(i+.5)/16,()=>{
        draw('M0 -168L22 -124L0 -84L-22 -124Z',i%2 ? ruby : lapis,3.5)
        disc(0,-141,6.3,pearl,2)
      })
      for(let i=0;i<4;i++)at(0,0,tau*i/4,()=>{
        disc(0,-81,70,wine,4)
        disc(0,-81,60,honey,3)
        disc(0,-81,51,blue)
        draw('M0 -139Q-33 -108 -12 -86Q-39 -118 -40 -85Q-39 -62 -13 -79L0 -51L13 -79Q39 -62 40 -85Q39 -118 12 -86Q33 -108 0 -139Z',ivory,3)
        disc(0,-83,11,ruby,2.6)
      })
      disc(0,0,70,gold,4)
      disc(0,0,62,ruby)
      star(0,0,59,12,ivory,.55,3)
      disc(0,0,34,lapis,4)
      star(0,0,30,8,honey,.58,2.4)
      disc(0,0,11,pearl,2.6)
    })
  }

  g.fillStyle=blue
  g.fillRect(0,0,glass.width,glass.height)
  quarry(0,0,1200,1920,49,milk)
  at(600,828,0,()=>{
    draw(arch(490,744),null,58,lead)
    draw(arch(490,744),null,50,wine)
    draw(arch(490,744),null,24,gold)
    draw(arch(490,744),null,12,ivory)
    both(()=>{
      for(let i=0;i<16;i++) {
        const a=(i+.13)*Math.acos(.38)/16
        const x=490*(cos(a)-.38)/.62,y=-744*sin(a)/Math.sqrt(1-.38**2)
        disc(x,y,16.5,blue,3.6)
        star(x,y,13,4,pearl,.41,2)
      }
      flower(304,-364,52,8,lapis,gold)
      flower(387,-237,35,6,wine,ivory)
      star(125,-522,25,8,garnet,.45,3)
    })
    flower(0,-647,39,6,ruby,pearl)
    star(0,-182,33,6,wine,.54,3)
    disc(0,-182,8,ivory,2.7)
  })
  lancet(false)
  lancet(true)
  quatrefoil()

  // A small tile of streaks and seeds in the glass. Apply once, before the
  // texture is uploaded, to keep the fragment cost identical to plain glass.
  const tile=document.createElement('canvas')
  tile.width=tile.height=256
  const c=tile.getContext('2d')
  const image=c.createImageData(256,256)
  const f=tau/256
  for(let y=0;y<256;y++)for(let x=0;x<256;x++) {
    const warp=sin(y*f*3+sin(x*f*2))
    const grain=230+11*sin(f*(x*4+y)+warp*2)+8*sin(y*f*9+3*warp)
      +7*cos(f*(x*14-y*7)+warp*2)+26*(random()-.5)
    const i=4*(x+256*y)
    image.data[i]=image.data[i+1]=image.data[i+2]=grain
    image.data[i+3]=255
  }
  c.putImageData(image,0,0)
  g.globalCompositeOperation='multiply'
  g.fillStyle=g.createPattern(tile,'repeat')
  g.fillRect(0,0,1200,1920)
  g.globalCompositeOperation='source-over'
  const map=new CanvasTexture(glass)
  map.colorSpace=SRGBColorSpace
  map.anisotropy=8
  map.repeat.set(2.5/3,2.5/4.8)
  map.offset.set(.5,-1.10/4.8)
  return new MeshBasicMaterial({map,color:new Color().setScalar(2.74),fog:false})
}
