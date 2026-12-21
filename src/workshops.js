import {windowDress,household,tiledEave} from './quarters.js'
// Local convention: a shop faces +Z. All distances are metres. The walls
// stop at the reveals, so the recesses stay open from oblique street views.
import {PI, TAU, cos, sin, rng} from './model.js'

const sides=[-1,1], soot=0x271d19, oak=0x704831, beam=0x553522, bone=0xe1c9a2
const bronze=0xb79865, iron=0x37302b, brick=0xa24e35, chalk=0xf1dfbc
const jars=[0xab5739,0xcc9366,0x7e4031,0x995c40,0xdbab77]
const fabric=[0x8d322d,0x31525b,0xce9758,0xdad1b5,0x576953,0x6b3b44]
const timber=[0x735039,0x996341,0x642d1b,0x835035]
const plaster=[0xdcc6a9,0xd4ac80,0xb8916b,0xf2dfa8,0xb07d57,0xb9afa0]

// The outer brick course and the shadow under the arch share a spring line.
function brow(m,x,y,r,rise,z,c,thick=.13){
  const point=(u,v)=>[x+(r+thick*v)*cos(u*PI),y+(rise+thick*v)*sin(u*PI),z]
  m.surface(10,1,point,'roman',c)
  m.surface(10,1,(u,v)=>[x+r*cos(u*PI),y+rise*sin(u*PI)*v,z-.018],'plain',soot)
  for(const s of sides)m.panel(x+s*(r+.047),y,z+.017,.237,.116,'ashlar',bone)
}

function entrance(m,x,h,w,tone,rich){
  const z=-.233
  // Split planks sit behind the front plane and the stone threshold.
  m.panel(x,h*.5,z-.012,w,h,'plain',soot)
  for(const s of sides){
    const post=x+s*(w/2+.085)
    m.box(post,h/2,.017,.163,h,.143,'ashlar',bone)
    const mid=x+s*w/4
    m.panel(mid,h*.5,z,w*.49,h,'timber',tone)
    for(const y of [.41,h-.327]){
      m.panel(mid,y,z+.021,w*.476,.083,'iron',iron)
      if(rich)for(const t of sides)m.panel(mid+t*w*.17,y,z+.025,.031,.033,'brass',bronze)
    }
    if(rich){
      m.panel(mid,1.18,z+.008,.009,h*.84,'plain',soot)
      m.panel(post,.247,.095,.204,.424,'masonry',0xbba48c)
    }
  }
  m.box(x,h+.08,.032,w+.57,.154,.273,'ashlar',chalk)
  m.box(x,.082,-.037,w+.308,.164,.57,'ashlar',bone)
  m.panel(x+.131,1.197,z+.026,.119,.181,'iron',iron)
  m.surface(10,1,(u,v)=>[x+.131+(.063+.022*v)*cos(TAU*u),1.144+(.076+.022*v)*sin(TAU*u),z+.056+.02*cos(u*TAU)],'brass',bronze)
  if(rich){
    brow(m,x,h+.154,w*.55,.442,.061,brick)
    m.panel(x,h+.318,.055,.045,.245,'iron',0xb4a387)
    m.panel(x,h+.353,.06,.201,.041,'iron',0xb4a387)
  }
}

function vessel(m,x,y,z,h,c,style=0){
  const r=h*(style?.4:.267)
  const profile=style?
    [[.5,0],[.95,.25],[1,.61],[.51,.75],[.64,.89],[.58,.91],[.42,.71]]:
    [[.4,0],[.64,.13],[1,.55],[.86,.73],[.39,.81],[.38,.95],[.53,.98],[.5,1],[.31,1],[.31,.84]]
  m.skin(x,y,z,profile.map(([a,b])=>[a*r,b*h]),'plaster',c,8)
  if(!style)for(const s of sides){
    m.surface(4,3,(u,v)=>[x+s*r*(.392+.563*sin(PI*u)+.475*u+.078*cos(TAU*v)),y+h*(.919-.193*u+.028*cos(TAU*v)),z+.091*r*sin(TAU*v)],'plaster',c)
  }
}

function loaf(m,x,y,z,r){
  m.skin(x,y,z,[[0,0],[r,.014],[.934*r,.054],[r*.665,.08],[0,.092]],'plaster',0xcd8f4b,8)
  for(const s of sides)m.surface(1,3,(u,v)=>[x+s*.046+.013*(u-.5),y+.091-.017*Math.abs(v-.5),z+r*(v-.5)],'plain',0x96572c)
}

function stack(m,x,y,z,c,w=.58){
  for(let i=0;i<3;i++){
    const dye=i===1?bone:c
    const X=x+.026*sin(i*9),Y=y+.049+i*.096
    m.box(X,Y,z,w,.094,.36,'linen',dye)
    for(const s of sides)m.panel(X+s*w*.34,Y,z+.184,.029,.09,'linen',i===1?c:chalk)
  }
}

// Counters just inside the wall plane. Different shops specialise in
// vessels, cloth or bread, with one or two bundles left on a back shelf.
function counter(m,x,w,kind,dye,rich){
  const base=.83,top=2.6,mid=1.574
  const z=-.782
  m.panel(x,(base+top)/2,z,w,top-base,'timber',0x34231c)
  for(const s of sides)m.box(x+s*(w*.5+.035),1.706,.028,.135,1.927,.18,'timber',beam)
  m.box(x,top+.06,.025,w+.496,.19,.278,'timber',oak)
  m.box(x,base,-.076,w+.23,.137,.54,'timber',oak)
  m.box(x,mid,-.424,w,.071,.697,'timber',beam)
  const n=rich?Math.max(3,Math.floor(w/.78)):2
  for(let i=0;i<n;i++){
    const a=x+w*((i+.5)/n-.5),y=i%2?mid+.036:base+.07
    const Z=i%2?-.292:-.055
    if(kind===0||kind===1&&i%2){
      vessel(m,a,y,Z,.416+.21*Math.abs(sin(5.21*i+w)),jars[(i+n)%5],i%2)
    }else if(kind===1){
      loaf(m,a,y,Z,.151)
      if(rich)loaf(m,a+.273,mid+.036,-.357,.117)
    }else stack(m,a,y,Z-.08,fabric[(i+kind)%6],Math.min(.64,w/n-.059))
  }
  if(rich){
    // Fabric travels over the front edge of the counter.
    for(const [a,b,c] of [[0,.07,chalk],[.07,.11,dye],[.11,.14,bone],[.14,1,dye]]){
      m.surface(13,1,(u,v)=>{
        const t=a+v*(b-a)
        return [x+w*(u-.5)*.762,.908-.556*(1-t)+.026*cos(u*11),.215+.024*(1-t)*sin(21*u)]
      },'linen',c)
    }
  }
}

function shutter(m,x,y,w,h,c,amount){
  for(const s of sides){
    m.at(x+s*(w/2+.035),y,.061,-s*amount,()=>{
      m.box(s*w*.233,0,.012,w*.466,h,.052,'timber',c)
      for(const t of sides)m.panel(s*w*.233,t*h*.336,.046,w*.449,.076,'timber',beam)
      m.panel(s*w*.238,0,.041,.013,h,'plain',soot)
    })
  }
}

// A simple draped awning for streets with canvas shade. The same ties
// support both the striped roof and its hanging selvage.
function shelter(m,x,w,y,d,dye,rich){
  const steps=rich?10:4
  const point=(u,v,t=0)=>[
    x+(u-.5)*w,
    y-.52*v-.12*sin(v*PI)-.121*sin(u*PI)*v+.031*sin(26*u)*v-t,
    .056+v*d+.019*sin(18*u)*t
  ]
  m.surface(steps*2,3,(u,v)=>point(u,v),'linen',dye)
  for(const [a,b,c] of [[0,.137,dye],[.137,.166,bone],[.166,.201,dye]]){
    m.surface(steps*2,1,(u,v)=>point(u,1,a+v*(b-a)),'linen',c)
  }
  if(rich){
    for(const edge of [.054,.919]){
      m.surface(2,3,(u,v)=>{
        const p=point(edge+.026*u,v);p[1]+=.014;return p
      },'linen',bone)
    }
  }
  for(const s of sides){
    const post=x+s*w*.49
    m.rod([post,y-.86,.03],[post,y-.537,d+.026],.053,'timber',oak,5)
    m.rod([post,y-.023,.049],[post,y-.534,d+.038],.019,'linen',bone,4)
  }
  m.rod([x-w*.504,y-.53,d-.035],[x+w*.504,y-.53,d-.035],.041,'timber',beam,5)
}

// Ground and upper floors are independent wall planes, never laid across
// openings. Side alleys get the same masonry but simpler relief.
function facade(m,w,start,h,openings,mat,tint){
  const end=start+h
  function part(left,right,y,Y){
    if(right>left+.002&&Y>y+.002)m.surface(1,1,(u,v)=>[u?right:left,v?Y:y,0],mat,tint)
  }
  let last=-w*.5
  for(const {x,width,bottom,top,depth} of openings){
    const l=x-width/2,r=x+width/2
    part(last,l,start,end)
    part(l,r,start,bottom)
    part(l,r,top,end)
    m.surface(4,1,(u,v,i)=>{
      const right=i===1||i===2
      return [right?r:l,i===2||i===3?top:bottom,-depth*v]
    },'masonry',0x9e856a)
    last=r
  }
  part(last,w*.5,start,end)
}

function chamber(m,w,level,y,tint,paint,rich,style,rnd){
  const n=Math.max(2,Math.round(w/3.21)), B=w/n, openings=[]
  const arch=style===1||style===4
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*B
    const width=arch?1.333:Math.min(1.11,B*.388)
    const bottom=y+(arch?.735:.78),h=arch?1.19:1.424,top=bottom+h
    const center=bottom+h/2
    openings.push({x,width,bottom,top,depth:.19})
    const blind=rnd()<.28
    const tint=blind?paint:rnd()>.22?0x2b211d:0x634235
    m.panel(x,center,-.188,width,h,blind?'timber':'plain',tint)
    m.panel(x,center,-.107,.078,h,'timber',oak)
    m.panel(x,center+.289,-.079,width,.068,'timber',oak)
    windowDress(m,x,center,width,h,style,rich,blind)
    if(!blind&&rnd()<.66)shutter(m,x,center,width,h,paint,.18+.39*rnd())
    if(arch){
      brow(m,x,top,width*.5,.414,.047,brick)
      m.panel(x,center,.03,.131,h,'ashlar',bone)
      m.panel(x,top-.112,.06,.254,.113,'masonry',chalk)
    }else m.panel(x,top+.12,.037,width+.47,.22,'timber',oak)
    if(rich)m.box(x,bottom-.069,.014,width+.41,.127,.378,'ashlar',bone)
    else m.panel(x,bottom-.065,.02,width+.37,.117,'masonry',bone)
  }
  facade(m,w,y,level,openings,style===2?'roman':'plaster',tint)
  if(!arch&&rich)for(let i=1;i<n;i++){
    const x=(i-n/2)*B
    m.panel(x,y+level/2,.034,.116,level,'timber',oak)
    if(style===0)m.rod([x,y+.074,.031],[x+.69,y+.748,.031],.082,'timber',oak,4)
  }
}

function loggia(m,w,y,level,rich,c){
  const f=1.27
  m.box(0,y,f/2,w,.172,f,'timber',oak)
  for(const s of sides){
    m.rod([.413*w*s,y-.9,0],[.413*w*s,y-.049,f-.1],.101,'timber',beam,4)
    m.box(.477*w*s,y+.931,f/2,.106,.115,f,'timber',beam)
    m.box(.477*w*s,y+.5,f-.071,.126,.986,.124,'timber',oak)
  }
  for(let i=1;i<12;i++)m.panel((i-6)*w*.0795,y+.487,f-.043,.108,.89,'timber',oak)
  m.box(0,y+.947,f-.068,w,.098,.158,'timber',beam)
  if(!rich)return
  for(const s of sides){
    m.box(s*.462*w,y+level*.53,f-.121,.114,level,.124,'timber',oak)
    m.rod([s*.462*w,y+level-.696,f-.12],[s*(.462*w-.598),y+level-.18,f-.12],.078,'timber',oak,4)
  }
  m.box(0,y+level-.161,f-.116,w+.166,.188,.189,'timber',beam)
  m.box(0,y+level+.017,f*.5,w+.344,.111,f+.589,'shingles',brick,[.146,0,0])
  // A throw over the rail, threaded behind the top board.
  for(const [a,b,t] of [[0,.06,c],[.06,.11,chalk],[.11,.16,c],[.16,.18,bone],[.18,1,c]]){
    m.surface(9,1,(u,v)=>{
      const r=a+v*(b-a)
      return [w*(.011+.318*u),y+.278+r*.743+.03*sin(u*9)*(1-r),f+.065+.028*cos(18*u)]
    },'linen',t)
  }
}

function flank(m,width,h,ground,level,storeys,paint,mat,tone,extra){
  const cap=ground+.019
  m.panel(0,ground/2,0,width,ground,mat,tone)
  if(h>ground)m.panel(0,(ground+h)/2,0,width,h-ground,'plaster',tone)
  m.panel(0,.235,.013,width,.47,'masonry',0x907562)
  const n=Math.max(2,Math.round(width/3.51))
  for(let k=0;k<storeys;k++){
    if(k)m.panel(0,cap+(k-1)*level,.016,width,.187,'timber',oak)
    for(let i=0;i<n;i++){
      const x=width*((i+.5)/n-.5)
      if(!k&&i===1&&extra){
        m.panel(x,1.181,.018,1.62,2.362,'masonry',bone)
        m.panel(x,1.122,.032,1.37,2.244,'timber',paint)
        for(const y of [.45,1.896])m.panel(x,y,.043,1.306,.089,'iron',iron)
        m.panel(x,2.27,.051,1.789,.14,'timber',beam)
      }else if(k||i%2===0){
        const y=k?ground+(k-.47)*level:1.818,w=k?.914:.789,H=k?1.283:.892
        m.panel(x,y,.019,w+.226,H+.204,'timber',oak)
        m.panel(x,y,.036,w,H,k?'plain':'timber',k?soot:paint)
        m.panel(x,y,.047,.063,H,'timber',beam)
        m.panel(x,y+.141,.058,w,.063,'timber',beam)
        if(extra){
          if(i%2===0&&k)shutter(m,x,y,w,H,paint,.164)
          m.panel(x,y-H/2-.09,.074,w+.287,.125,'masonry',chalk)
        }
      }
    }
  }
}

// The seed uses the position of the individual plot so changing one
// shop's furnishing never shifts the occupants of another lane.
export function workshop(m,{w,d,main,endL,endR,shop,paint,h,ground,level,storeys}){
  const p=m.point(0,0,0),seed=(Math.round(p.x*91)*6221+Math.round(p.z*107)*2017)>>>0
  const rnd=rng(seed),choose=a=>a[Math.floor(rnd()*a.length)]
  const street=Math.abs(p.z-155)<1.2,rich=main&&(street||rnd()>.25)
  const style=Math.floor(rnd()*6),type=street?Math.abs(Math.floor(p.x/10))%3:seed%3
  const dye=choose(fabric),wood=choose(timber),tint=choose(plaster)
  const wall=style===4?'roman':style===3?'plaster':'masonry'
  const tone=choose([0xbf9f78,0xddc5a3,0xb19982,0xd1b694,0xaa967e])
  const door=shop?-w*.279:(rnd()-.5)*.71,D=shop?1.564:1.255,H=2.23+rnd()*.16
  const openings=[{x:door,width:D,top:H,bottom:0,depth:.26}]
  const X=.157*w,W=Math.min(.446*w,4.69)
  const open=shop&&(street||rnd()<.798)
  if(open){
    openings.push({x:X,width:W,top:2.6,bottom:.83,depth:.796})
    counter(m,X,W,type,dye,rich)
  }else{
    for(const s of shop?[1]:sides){
      const x=shop?X:w*.296*s,y=1.782,b=shop?1.506:.905
      openings.push({x,width:b,top:y+.525,bottom:y-.525,depth:.158})
      m.panel(x,y,-.146,b,1.05,'timber',paint)
      for(const t of sides)m.panel(x,y+t*.356,-.112,b,.073,'timber',beam)
      m.panel(x,y,-.099,.058,1.042,'iron',iron)
      m.panel(x,y+.612,.046,b+.43,.177,'ashlar',bone)
      m.box(x,y-.581,.03,b+.32,.116,.277,'ashlar',bone)
      if(!shop&&s===-1&&rich)shutter(m,x,y,b,1.054,paint,.428)
    }
  }
  facade(m,w,0,ground,openings.sort((a,b)=>a.x-b.x),wall,tone)
  entrance(m,door,H,D,wood,rich||style===4)
  for(const s of sides){
    const x=s*(w/2-.102),width=Math.abs(x-door)-D*.5-.155
    m.panel(x-s*(width/2-.102),.236,.029,width+.203,.472,'masonry',0x977e68)
    m.panel(x,h*.5,.042,.205,h,style>2?'ashlar':'timber',style>2?bone:beam)
  }
  if(style!==4){
    for(let j=0;j<2;j++)m.panel(0,3.05+.115*j,.026,w-.31,.082,'roman',brick)
  }
  for(let j=1;j<storeys;j++){
    const y=ground+(j-1)*level
    chamber(m,w,level,y,tint,paint,rich,style,rnd)
    m.box(0,y,.012,w+.117,.161,.266,'timber',wood)
  }
  m.at(0,0,-d,PI,()=>flank(m,w,h,ground,level,storeys,paint,wall,tone,true))
  for(const s of sides)m.at(s*w/2,0,-d/2,s*PI/2,()=>{
    if(s<0?endL:endR)flank(m,d,h,ground,level,storeys,paint,wall,tone,main)
    else m.panel(0,h/2,0,d,h,'masonry',tone)
  })
  const gallery=storeys>1&&(style===0||style===4||street&&type===2)
  if(main){
    tiledEave(m,w,h,seed)
    if(storeys>1&&(gallery||style===2||style===3||seed%4===0))household(m,w,ground,seed,door,gallery)
  }
  if(gallery)loggia(m,Math.min(w-.962,5.77),ground,level,rich,dye)
  if(open&&(!gallery||street))shelter(m,X,Math.min(.608*w,W+1.625),3.124,1.637+rnd()*.904,dye,rich)
  if(rich){
    const n=Math.ceil(w/.674)
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5)
      m.box(x,h-.173,.135,.135,.18,.573,'timber',wood)
    }
    const a=door-D*.5-.381
    if(a>-.5*w+.181){
      // Bracket with a suspended lamp beside the lintel.
      m.rod([a,2.51,0],[a,2.51,.479],.033,'iron',iron,5)
      m.rod([a,2.29,0],[a,2.51,.364],.026,'iron',iron,4)
      m.rod([a,2.506,.388],[a,2.199,.388],.012,'iron',iron,4)
      m.skin(a,2.064,.388,[[.062,0],[.142,.032],[.105,.113],[.026,.171]],'brass',bronze,8)
      const burning=style%3!==1
      m.cyl(a,2.144,.388,.115,.062,burning?'fire':'linen',burning?0xffb759:0x8d7146,.119,8,true)
      if(burning)m.light(a,2.14,.452,1)
    }
  }
  return {gallery,x:X}
}

// A handful of stalls by the Great Church. The wares are left unattended.
// The scales are suspended, with pans hung independently from the beam.
export function wares(m,type,paint){
  const wood=type===1?'ashlar':'timber',slab=type===1?bone:oak
  const deck=.94
  m.box(0,deck-.076,.311,2.184,.152,.945,wood,slab)
  for(const s of sides){
    m.box(s*.86,.409,.311,.162,.818,.793,wood,slab)
    m.box(.57*s,.343,-.625,1.011,.686,.569,'timber',0x83543b)
    for(const t of sides)m.box(.57*s+t*.448,.34,-.635,.056,.709,.602,'timber',beam)
  }
  m.box(0,.323,.235,1.758,.079,.092,wood,slab)
  const drape=(u,v)=>[1.395*(u-.5),.947-.597*v+.034*sin(u*9)*v,.79+.042*v*sin(28*u)+.015*v]
  for(const [a,b,c] of [[0,.091,paint],[.091,.118,chalk],[.118,.787,paint],[.787,.811,bone],[.811,.872,paint],[.872,.954,0xc39550],[.954,1,paint]]){
    m.surface(18,2,(u,v)=>drape(u,a+v*(b-a)),'linen',c)
  }
  for(let i=0;i<21;i++){
    const p=drape((i+.5)/21,1)
    m.rod(p,[p[0]+.014,p[1]-.078,p[2]+.017],.011,'linen',bone,4,.003)
  }
  const basket=(x,y,z,r)=>{
    m.skin(x,y,z,[[r*.72,0],[r,.112],[r+.021,.138],[r,.155],[r-.024,.136],[r*.716,.028],[0,.028]],'timber',0xa87642,16)
    for(let j=0;j<3;j++)m.cyl(x,y+.053+j*.037,z,r*(.85+j*.09)+.01,.014,'timber',0x754828,r*(.85+j*.09)+.017,16,true)
  }
  if(type==='wine'){
    // Wine shop with coarse storage jars, table jugs and small cups.
    for(const s of sides){
      vessel(m,s*.763,.686,-.597,.977,jars[s+2])
      vessel(m,s*.661,deck,.285,.698,jars[s+1])
      vessel(m,s*.323,deck,.564,.265,paint,1)
      vessel(m,s*.251,.686,-.61,.565,brick)
    }
    vessel(m,0,deck,.115,.469,0xb9814e,1)
  }else if(type==='bread'){
    for(let i=-1;i<=1;i++){
      const x=i*.689,y=deck+.042
      basket(x,deck,.34,.294)
      for(let j=0;j<3;j++)loaf(m,x+.144*cos(j*TAU/3),y,.34+.131*sin(j*TAU/3),.125)
      loaf(m,x,y+.097,.317,.159)
    }
    for(const s of sides){
      const x=s*.549,z=-.592
      m.skin(x,.686,z,[[.218,0],[.29,.27],[.229,.596],[.265,.658],[.237,.693],[.201,.579]],'linen',bone,10)
      m.sphere(x,1.257,z,.213,.078,.211,'plaster',0xb9975c,8)
      for(let j=0;j<3;j++){
        const y=1.62+j*.194
        const end=[s*1.414,y,.874]
        m.rod([s*1.469,y+.043,.9],end,.032,'linen',j%2?bone:0x947449,6)
      }
    }
  }else{
    stack(m,-.57,deck,.443,paint)
    stack(m,.591,deck,.163,0x435565)
    for(const s of sides)stack(m,s*.559,.686,-.52,s<0?0x863522:0xb26949)
    m.rod([0,2.969,0],[0,2.067,.346],.014,'iron',iron,5)
    m.sphere(0,2.086,.346,.063,.053,.06,'brass',bronze,8)
    m.rod([-.389,2.015,.346],[.389,2.121,.346],.029,'brass',bronze,6)
    for(const s of sides){
      const x=.361*s,h=2.069+s*.049
      for(let j=0;j<3;j++){
        const a=j*TAU/3
        m.rod([x,h,.346],[x+.17*cos(a),h-.419,.346+.17*sin(a)],.008,'brass',bronze,4)
      }
      m.skin(x,h-.498,.346,[[0,.014],[.112,.032],[.173,.087],[.179,.093],[.174,.1],[.115,.054],[0,.02]],'brass',bronze,12)
    }
  }
}

// Only the nearest streamed lots have modelled openings. Wider trading
// fronts share the downtown joinery. The backs keep the inexpensive wall
// material used by the far versions of exactly the same plots.
export function laneFront(m,b){
  const {w,floors,seed,main,tint,h}=b
  const rnd=rng(seed+7083),paint=[0x695239,0x83472d,0x6d382d,0x395449,0x48524e][seed%5]
  const arch=seed%5===0
  const shop=main&&seed%6!==0
  const door=shop?-w*.273:(rnd()-.5)*.8,D=shop?1.59:1.318,H=2.28
  const openings=[{x:door,width:D,top:H,bottom:-.23,depth:.26}]
  const mat=seed%3===0?'roman':seed%4===0?'plaster':'masonry'
  if(shop){
    const X=w*.157,W=Math.min(w*.414,4.9)
    openings.push({x:X,width:W,top:2.6,bottom:.83,depth:.796})
    counter(m,X,W,seed%3,paint,false)
    if(seed%7)shelter(m,X,W+.844,3.141,1.89,fabric[seed%6],false)
  }else for(const s of sides){
    const x=w*.308*s
    openings.push({x,width:1.04,top:2.29,bottom:1.108,depth:.155})
    m.panel(x,1.699,-.152,1.04,1.182,'timber',paint)
    m.panel(x,1.699,-.124,.083,1.18,'timber',beam)
    for(const k of sides)m.panel(x,1.699+k*.396,-.102,1.05,.084,'iron',iron)
    m.panel(x,2.395,.057,1.47,.185,'timber',oak)
    m.box(x,1.045,.046,1.316,.127,.291,'ashlar',bone)
    if(seed%2&&s===1)shutter(m,x,1.699,1.04,1.18,paint,.208)
  }
  facade(m,w,-11,(floors===1?h:3.14)+11,openings.sort((a,b)=>a.x-b.x),mat,tint)
  m.panel(door,0,-.246,D,.47,'masonry',bone)
  entrance(m,door,H,D,timber[seed%4],arch||main)
  for(const s of sides){
    const x=s*(w/2-.107)
    m.panel(x,h/2,.013,.215,h,'masonry',bone)
    m.panel(x,h*.5,.034,.128,h,'timber',oak)
  }
  for(let j=1;j<floors;j++){
    const y=j*3.14
    chamber(m,w,j===floors-1?3.84:3.14,y,tint,paint,false,seed%6,rnd)
    m.box(0,y,.031,w+.106,.164,.217,'timber',paint)
  }
  if(main&&floors>1&&seed%7===3&&seed%5!==0)household(m,w,3.14,seed,door,false)
  if(main&&floors>1&&seed%5===0)loggia(m,Math.min(w-.83,5.389),3.14,3.14,false,paint)
}

// A stepped drum with an individual brick hood for each of the lights.
export function chapel(m,b,rich){
  const {w,d,h}=b
  const r=Math.min(2.749,w*.277,d*.316)
  m.cyl(0,h+2.028,0,r,4.21,'roman',brick,r,12,true)
  m.cyl(0,h+3.973,0,r+.157,.169,'ashlar',bone,r+.157,12,true)
  m.sphere(0,h+4.104,0,r+.159,r*.814,r+.159,'lead',0xa3a29b,12)
  const top=h+4.171+.814*r
  m.box(0,top+.564,0,.115,1.347,.117,'brass',bronze)
  m.box(0,top+.781,0,.847,.113,.115,'brass',bronze)
  if(!rich)return
  for(let j=0;j<12;j++)m.at(0,h,0,(j+.5)*TAU/12,()=>{
    const z=r*cos(PI/12)
    m.panel(0,2.983,z+.015,.659,1.48,'masonry',bone)
    m.panel(0,3.016,z+.026,.442,1.381,'plain',soot)
    m.panel(0,3.015,z+.037,.047,1.38,'ashlar',bone)
    brow(m,0,3.695,.236,.206,z+.055,bone,.089)
  })
  for(const s of sides){
    m.box(0,3.217,s*d/2,w+.18,.242,.232,'ashlar',bone)
    m.box(s*w/2,3.217,0,.214,.242,d+.18,'ashlar',bone)
    m.box(0,6.211,s*d/2,w+.129,.241,.168,'roman',brick)
    m.box(s*w/2,6.211,0,.167,.241,d+.129,'roman',brick)
  }
  m.at(0,0,d/2,0,()=>{
    m.panel(0,1.332,.051,2.197,2.664,'masonry',bone)
    m.panel(0,1.284,.067,1.85,2.568,'timber',beam)
    for(const s of sides)m.panel(.421*s,1.263,.072,.749,2.343,'timber',oak)
    m.panel(0,2.654,.082,2.46,.202,'ashlar',chalk)
    brow(m,0,2.726,1.016,.565,.083,brick,.251)
    for(let j=-1;j<=1;j++){
      const x=j*w*.346
      m.panel(x,4.684,.065,1.537,1.849,'masonry',bone)
      m.panel(x,4.74,.078,1.238,1.61,'plain',soot)
      m.panel(x,4.74,.092,.099,1.629,'ashlar',bone)
      brow(m,x,5.521,.631,.456,.153,brick,.161)
    }
  })
}

// Small street access to stored water. The bucket's handle sits directly
// under the rope wound around the spindle. The shaft is shaded at depth.
export function cisternHead(m,x,z,a,roofed){
  m.at(x,0,z,a,()=>{
    m.obstacle(0,0,2.56,2.12)
    m.cyl(0,.081,0,1.192,.162,'masonry',bone,1.16,12)
    m.skin(0,.155,0,[[.994,0],[1.03,.081],[.91,.161],[.868,.648],[.94,.724],[.914,.809],[.681,.809],[.624,.774],[.623,.121]],'ashlar',0xc1aa82,20)
    m.cyl(0,.231,0,.66,.118,'plain',0x121a1d,.659,18)
    for(let i=0;i<12;i++)m.at(0,0,0,i*TAU/12,()=>{
      m.panel(0,.578,.889,.228,.271,'roman',brick)
      m.box(0,.566,.915,.048,.247,.046,'ashlar',bone,[0,0,.742])
      m.box(0,.566,.915,.048,.247,.046,'ashlar',bone,[0,0,-.742])
    })
    const height=roofed?2.713:1.968
    for(const s of sides){
      m.box(s,1.026,0,.349,2.052,.312,'timber',beam)
      m.box(s,height*.5,0,.21,height,.206,'timber',oak)
      m.box(s,.291,0,.478,.582,.489,'masonry',bone)
      m.box(s,1.788,0,.356,.181,.326,'iron',iron)
    }
    m.rod([-1.268,1.798,0],[1.294,1.798,0],.113,'timber',oak,10)
    m.box(1.248,1.63,0,.117,.493,.094,'iron',iron)
    m.rod([1.217,1.401,0],[1.489,1.401,0],.041,'timber',oak,8)
    for(let i=0;i<17;i++){
      const u=(i-8)*.029
      m.rod([u-.012,1.798,0],[u+.012,1.798,0],.135,'linen',0xbaa077,10)
    }
    m.rod([.071,1.777,.127],[.038,1.262,.132],.018,'linen',bone,5)
    m.skin(.038,.743,.132,[[.136,0],[.191,.327],[.168,.338],[.12,.018],[0,.018]],'timber',oak,12)
    for(const t of [.061,.287])m.cyl(.038,.743+t,.132,.148+t*.17,.044,'iron',iron,.155+t*.17,12,true)
    for(const s of sides)m.rod([.038,1.273,.132],[.038+s*.194,1.044,.132],.014,'iron',iron,5)
    if(!roofed)return
    for(const s of sides){
      m.box(0,2.776,s*.562,2.916,.129,1.308,'shingles',brick,[s*.459,0,0])
      m.box(0,2.447,s*1.087,2.851,.119,.129,'timber',oak)
      m.box(s,2.462,0,.136,.177,2.335,'timber',oak)
      for(const t of sides)m.rod([s,2.028,0],[s,2.457,t*.795],.094,'timber',beam,4)
      m.surface(2,1,(u,v)=>[s*1.325,2.493+v*(.523-.523*Math.abs(2*u-1)),(u-.5)*2.161],'timber',oak)
    }
    m.rod([-1.512,3.079,0],[1.512,3.079,0],.088,'shingles',brick,9)
  })
}

