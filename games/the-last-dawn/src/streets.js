import {PI,TAU,sin,cos,rng} from './model.js'
import {workshop,wares,cisternHead} from './workshops.js'

// Interpretive street fabric. The irregular plots leave continuous paths
// through the 1453 quarter to the monuments beyond the church.
// In local coordinates every shop faces +Z and the frontage is at z = 0.
const leftRight=[-1,1],chalk=0xf6e5c7,bone=0xe1cbad,dark=0x282122
const cream=0xfff7e6,timber=0x8b5e3e,walnut=0x603925,terra=0xc96f4b
const tiles=[0xa65740,0xba663f,0xbc7452,0xa34c34,0x984e3b,0xcc8561]
const fabrics=[0x892e23,0xb76543,0xe1c79a,0x595e69,0x71816c,0xc89255]
const shutters=[0x45625b,0x654832,0x986449,0x4a4d44,0x773930,0x4d616a]
const konak=[0xecd8c4,0xd8c9b4,0xa3b4ac,0xc97961,0xe4ba78,0xa4b2ba,0xf3e7d4]
const washes=[0xf3dbb6,0xb79e82,0xe2c499,0xd09e77,0xc29472,0xf0cda0,0xe6cfba]
export function streets(m,year){
  const first=year===537,now=year===2026,late=!first&&!now
  const random=rng(7931+year),between=(a,b)=>a+(b-a)*random(),pick=a=>a[Math.floor(random()*a.length)]
  const at=m.at.bind(m),box=m.box.bind(m),rod=m.rod.bind(m),cyl=m.cyl.bind(m)
  const face=m.surface.bind(m),panel=m.panel.bind(m),block=m.obstacle.bind(m)
  const shade=(x,z,w,d)=>m.shade(x,0,z,w,d,.75)
  const front=(x,y,z,w,h,c,k='plain')=>panel(x,y,z,w,h,k,c)

  // A raised ridge, four sloping tile fields and deep timber eaves. The
  // diagonal hip varies from a full hipped roof almost to a gable.
  function roof(w,d,y,r,c,hip){
    const b=w/2,f=d/2,B=b*(1-hip)
    for(const s of leftRight){
      face(1,1,(u,t)=>[(2*u-1)*(b+(B-b)*t),y+t*r,s*f*(1-t)],'shingles',c)
      face(1,1,(u,t)=>[s*(b+(B-b)*t),y+t*r,(2*u-1)*f*(1-t)],'shingles',c)
    }
    if(B>.1)rod([-B,y+r,0],[B,y+r,0],.098,'shingles',c,5)
  }

  function planter(){
    const h=between(.33,.57),r=h*.65
    cyl(0,h/2,0,r*.64,h,'plaster',pick([terra,0x94452e,0xad7657]),r,9)
    cyl(0,h,0,r*1.1,.076,'plaster',0xb36447,r*1.1,9)
    cyl(0,h+.046,0,r*.927,.021,'plain',dark,r*.927,8)
    for(let i=0;i<11;i++){
      const a=i*2.4,end=between(.44,1.51)*r,reach=between(.58,1.79)*h
      face(1,2,(u,v)=>{
        const w=(u-.5)*r*(1.12*sin(v*PI)+.058)
        return [end*sin(a)*v+w*cos(a),h+reach*(v-.86*v*v*v),end*cos(a)*v-w*sin(a)]
      },'hedge',pick([0x536d39,0x809353,0x364a2e]))
    }
  }

  function jar(x,z,h,c){
    const r=h*between(.193,.251)
    m.skin(x,0,z,[[.43*r,0],[.6*r,.13*h],[r,.56*h],[r*.89,h*.737],[r*.365,h*.822],[r*.34,h*.937],[r*.459,h*.96],[r*.485,h],[r*.3,h]],'plaster',c,9)
    cyl(x,.965*h,z,.321*r,.012,'plain',dark,.321*r,8)
    for(const s of leftRight){
      const handle=[x+s*r*.897,h*.916,z]
      rod([x+s*.35*r,h*.926,z],handle,r*.09,'plaster',c,4)
      rod(handle,[x+s*.86*r,h*.708,z],r*.084,'plaster',c,4)
    }
  }

  function market(x,z){
    at(x,0,z,0,()=>{
      const h=between(.71,.88),produce=pick([0xb54e24,0xc99332,0x778844,0xbf7c37])
      for(const s of leftRight)box(.929*s,h*.5,0,.118,h,.637,'timber',walnut)
      box(0,h,0,2.191,.099,.845,'timber',timber)
      // A hanging cloth conceals part of the frame, with a contrasting hem.
      const dye=pick(fabrics)
      for(const [a,b,c] of [[0,.05,chalk],[.05,.9,dye],[.9,1,dye]]){
        face(14,1,(u,t)=>{
          const v=a+(b-a)*t
          return [1.545*(u-.5),h-.57*(1-v)+.04*sin(7*u),.441+.026*sin(u*TAU*6)*(1-v)]
        },'linen',c)
      }
      for(let j=-1;j<=1;j++)at(j*.684,h+.053,0,0,()=>{
        box(0,.084,0,.64,.168,.65,'timber',pick([0x966b45,0x765639]))
        box(0,.168,0,.56,.014,.566,'plain',0x473c29)
        const c=j===1?0xa14a2d:j===-1?0x898448:produce
        for(let i=0;i<9;i++)m.sphere((i%3-1)*.164,.207+random()*.036,(Math.floor(i/3)-1)*.16,.105,.099,.111,'plain',c,4)
      })
      block(0,0,2.2,.87);shade(0,0,1.79,.76)
    })
  }

  function shadeCloth(w,y,d,paint){
    const stripes=now?Math.ceil(w*1.7):1
    for(let j=0;j<stripes;j++){
      const c=j%2?cream:paint
      const patch=(u,v,hem)=>{
        const t=(j+u)/stripes
        return [(t-.5)*w,y-.56*v-.146*sin(PI*v)-.092*sin(t*PI)-hem,d*v+.078]
      }
      face(now?1:8,now?2:4,(u,v)=>patch(u,v,0),'linen',c)
      face(now?2:9,1,(u,v)=>patch(u,1,v*(now?.091+.074*sin(PI*u):.174)),'linen',c)
    }
    rod([-w/2,y-.635,d],[w/2,y-.635,d],.043,'timber',walnut)
    for(const s of leftRight)rod([w*.492*s,y-.062,.012],[w*.492*s,y-.574,d+.088],.037,now?'iron':'timber',walnut,5)
  }

  // A shallow recess is modeled in layers. The sill and open shutters break
  // the facade silhouette while the far elevations use fewer, flat reveals.
  function window(x,y,w,h,dye,detail,arched=false){
    const trim=now?cream:first?bone:walnut,frame=now?'timber':first?'ashlar':'timber'
    if(detail)front(x,y,.023,w+.29,h+.261,dark)
    front(x,y,.043,w+.222,h+.19,trim,frame)
    front(x,y,.061,w,h,now?0xa3c6d2:0x54605c,'pane')
    if(!detail)return
    front(x,y,.076,.059,h,trim,frame)
    front(x,y+h*.154,.078,w,.05,trim,frame)
    if(now)front(x,y-h*.19,.079,w,.042,trim,frame)
    const sill=y-h*.5-.092
    face(1,3,(u,v,i,j)=>[x+(w+.387)*(u-.5),sill+(j<2?-.065:.065),j===1||j===2?.263:0],'ashlar',chalk)
    if(arched){
      const a=y+h*.5
      for(const [b,c] of [[.136,bone],[0,0x32312c]]){
        face(6,1,(u,v)=>[x+(w/2+b)*cos(u*PI),a+(w*.391+b)*sin(u*PI)*v,.11-b*.31],b?'ashlar':'plain',c)
      }
      front(x,a,.121,w,.089,bone)
    }else if(dye){
      for(const s of leftRight)at(x+s*(w/2+.102),y,.099,-s*.29,()=>{
        front(w*.224*s,0,.008,w*.448,h,dye,'timber')
        for(const t of leftRight)front(w*.224*s,h*.342*t,.039,w*.403,.079,walnut,'timber')
      })
    }else front(x,y+h*.5+.12,.096,w+.41,.129,trim,frame)
  }

  function doorway(x,h,dye,shop){
    const k=now?'timber':'ashlar',trim=now?cream:bone,w=shop?1.77:1.297
    box(x,h/2,.058,w+.361,h+.13,.175,k,trim)
    front(x,h/2,.148,w+.173,h+.027,dark)
    front(x,h/2,.158,w,h,now?dye:walnut,'timber')
    for(const s of leftRight){
      const a=x+s*w*.25
      front(a,h*.59,.172,w*.397,h*.689,now?0x85a2a7:timber,now?'pane':'timber')
      front(a,h*.137,.174,w*.392,h*.139,walnut,'timber')
      for(const y of [.214,.886])front(a,h*y,.198,w*.48,.075,now?cream:dark,now?'timber':'iron')
      rod([x+s*.121,h*.451-.079,.212],[x+s*.121,h*.451+.079,.212],.043,'brass',undefined,4)
    }
    box(x,h+.158,.094,w+.559,.201,.349,k,trim)
    box(x,.066,.169,w+.351,.132,.419,'ashlar',bone)
  }
  function arcade(w,h){
    const depth=2.91,n=Math.max(2,Math.round(w/3.92)),step=(w-.654)/n
    const top=h-.29,spring=h-.91
    box(0,top+.125,depth/2,w,.259,depth+.6,'ashlar',chalk)
    box(0,top+.316,depth/2,w+.123,.157,depth+.745,'roman',terra)
    for(let j=0;j<=n;j++){
      const x=step*(j-n*.5)
      box(x,.18,depth,.587,.36,.587,'ashlar',bone)
      cyl(x,(spring+.166)/2,depth,.193,spring-.415,'ashlar',pick([cream,bone,0xc2bcad]),.162,9,true)
      cyl(x,spring-.149,depth,.166,.231,'ashlar',cream,.324,8,true)
      box(x,spring,depth,.632,.133,.596,'ashlar',chalk)
      block(x,depth,.599,.599);shade(x,depth,.534,.54)
      if(j<n){
        const z=depth+.263
        const edge=u=>spring+.589*sin(PI*u)
        face(6,1,(u,v)=>[x+.1+(step-.2)*(.5-.5*cos(PI*u)),edge(u)+(top-edge(u))*v,z],'ashlar',bone)
        face(6,1,(u,v)=>[x+.1+(step-.2)*(.5-.5*cos(PI*u)),edge(u),z-.541*v],'ashlar',bone)
        face(6,1,(u,v)=>[x+step/2-(step*.5-.11+v*.095)*cos(PI*u),edge(u)+.105*v,z+.034],'roman',0xbc6848)
      }
    }
  }

  function projectingRoom(w,y,h,d,c,trim){
    box(0,y+h*.5,d/2,w,h,d,'timber',c)
    box(0,y,d/2,w+.261,.171,d+.274,'timber',trim)
    box(0,y+h,d/2,w+.453,.195,d+.42,'timber',trim)
    for(const s of leftRight){
      box(s*(w/2-.086),y+h/2,d+.025,.146,h,.118,'timber',trim)
      rod([s*w*.41,y-.903,.066],[s*w*.41,y-.051,d-.111],.105,'timber',trim,4)
      at(s*(w*.5+.014),y,d/2,s*PI/2,()=>window(0,h*.544,.565,1.49,0,false))
    }
    at(0,y,d,0,()=>{
      for(let i=-1;i<=1;i++)window(i*w*.288,h*.524,w*.199,h*.605,0,true)
    })
  }

  function balcony(w,y){
    box(0,y,.711,w,.14,1.536,'timber',timber)
    for(const s of leftRight){
      rod([s*w*.419,y-.947,.066],[s*w*.419,y-.007,1.39],.085,'timber',walnut,4)
      box(w*.486*s,y+.976,.728,.079,.093,1.441,'timber',walnut)
    }
    for(let i=0;i<=10;i++)box(w*(i*.0972-.486),y+.535,1.422,.081,.91,.082,'timber',timber)
    box(0,y+.99,1.417,w+.092,.116,.137,'timber',walnut)
  }

  function laundry(w,y){
    const n=Math.max(3,Math.floor(w*.69))
    for(const s of leftRight)rod([w*s*.5,y,.063],[w*s*.5,y,1.55],.041,'timber',walnut,4)
    const point=t=>[(t-.5)*w,y-.533*sin(t*PI),1.474]
    for(let j=0;j<n;j++){
      rod(point(j/n),point((j+1)/n),.017,'timber',walnut,4)
      const len=between(.74,1.46)
      if(random()<.22)continue
      face(9,4,(u,t)=>{
        const [x,h,z]=point((j+.13+u*.718)/n)
        return [x+.136*t,h-len*t,z+(.072*t+.023)*sin(4*PI*u)+.18*t,u,2+t]
      },'linen',pick([cream,chalk,...fabrics]))
    }
  }

  function house(w,d,main,endL,endR){
    const wash=pick(now?konak:washes),dye=pick(shutters),trim=now?cream:late?walnut:chalk
    const ground=first?3.98:3.51,level=between(2.786,3.239)
    const storeys=now?pick([2,3,3,3,4]):first?pick([2,2,2,3]):pick([1,2,2,2,2,3])
    const h=ground+(storeys-1)*level
    const built=first?'ashlar':late?'masonry':random()<.5?'plaster':'ashlar'
    const shop=random()<(main?.816:.339)
    const arcadeFront=first&&(main||random()<.247)
    const bay=now&&storeys>1&&w>8.2&&random()<.69
    const porch=!first&&!bay&&storeys>1&&random()<.31
    const open=shop&&!arcadeFront
    const spread=bay?Math.min(5.616,w*.553):0
    block(0,-d*.5,w,d+.236,0,h)
    shade(0,-d*.5,w*.772,d*.774)
    const lateFront=late&&workshop(m,{w,d,main,endL,endR,shop,paint:dye,h,ground,level,storeys})
    if(!late){
      box(0,ground*.5,-d*.5,w,ground,d,built,first?0xead6b9:wash)
      box(0,.278,-d*.5,w+.12,.556,d+.106,'masonry',0xa08871)
      if(storeys>1)box(0,(h+ground)/2,-d*.5,w,h-ground,d,now?'timber':'plaster',wash)
      for(let j=1;j<storeys;j++)box(0,ground+(j-1)*level,-d/2,w+.255,.184,d+.251,first?'ashlar':'timber',trim)
      if(first){
        for(const y of [1.082,2.727])for(let j=0;j<2;j++)front(0,y+j*.111,.014,w,.085,terra,'roman')
      }else for(const s of leftRight)box(s*(w*.5-.109),h*.5,.046,.181,h,.129,'timber',trim)
    }
    // Shallow eaves, ridge tiles and chimney stacks differ by period.
    const eave=now?.519:late?.377:.298
    box(0,h-.031,-d/2,w+eave*2,.19,d+eave*2,'timber',trim)
    at(0,0,-d*.5,0,()=>{
      const rise=between(1.33,2.22),clay=pick(tiles),hip=now?between(.37,.935):between(.11,.769)
      roof(w+2*eave,d+2*eave,h+.055,rise,clay,hip)
      if(late&&main)for(const s of leftRight){
        const x=s*(w/2+eave)
        for(const f of leftRight)rod([x,h+.087,f*(d/2+eave)],[x*(1-hip),h+rise+.098,0],.081,'shingles',clay,5)
      }
    })
    if(random()<(now?.876:late?.403:.159)){
      const x=pick(leftRight)*w*.291
      box(x,h+1.056,-d*.37,.653,2.63,.571,now?'plaster':'roman',pick(washes))
      box(x,h+2.352,-d*.37,.818,.141,.732,'roman',terra)
    }
    if(late){
      if(!lateFront.gallery&&storeys>1&&random()<.269)laundry(w*.737,ground+1.664)
      if(shop&&random()<(main?.481:.174)){
        const x=lateFront.x
        for(const s of leftRight)jar(x+s*.415,.84,between(.783,1.329),pick(tiles))
        block(x,.845,1.48,.621)
      }
      if(random()<(main?.626:.275)){
        const x=w*.5-.75
        at(x,0,.528,0,()=>planter())
        block(x,.528,.48,.475)
      }
      return
    }
    const n=Math.max(2,Math.round(w/(now?2.58:3.154)))
    const door=shop?-w*.256:0
    doorway(door,ground*.68,dye,shop)
    if(shop){
      const shopW=Math.max(1.716,w*.418),x=w*.174
      front(x,1.515,.068,shopW+.303,2.106,timber,'timber')
      front(x,1.512,.085,shopW,1.891,now?0x8f9caa:dark,now?'pane':'plain')
      for(const s of leftRight)front(x+s*shopW*.184,1.512,.107,.067,1.904,now?cream:walnut,'timber')
      box(x,.622,.186,shopW+.263,.159,.453,'timber',timber)
      if(!now&&main){
        // Low and high shelves, with different vessels on each frontage.
        box(x,1.62,.192,shopW,.067,.353,'timber',timber)
        const count=Math.floor(shopW/.573)
        for(let i=0;i<count;i++){
          const y=i%3===0?.711:1.658,bx=x+(i-(count-1)*.5)*.55
          const h=.306+.265*(.5+.5*cos(i*5.123+w))
          m.skin(bx,y,.254,[[.082,0],[.147,.46*h],[.061,.86*h],[.086,h],[.032,h]],'plaster',tiles[i%tiles.length],6)
        }
      }
      if(open)shadeCloth(Math.min(w-.24,7.681),ground-.236,between(1.731,2.679),pick(fabrics))
      if(random()<(main?.6:.249)){
        if(now||random()<.439)market(x,1.022)
        else{
          for(const s of leftRight)jar(x+s*.512,.83,between(1.069,1.451),pick(tiles))
          block(x,.845,1.58,.621);shade(x,.845,1.375,.736)
        }
      }
    }else for(const s of leftRight)window(w*.292*s,1.74,1.047,1.366,dye,true,first)
    for(let j=1;j<storeys;j++){
      const y=ground+level*(j-.466)
      for(let i=0;i<n;i++){
        const x=w*((i+.5)/n-.5)
        if(bay&&j===1&&Math.abs(x)<spread*.5+.571)continue
        window(x,y,now?1.035:.988,now?1.684:1.364,random()<.59?dye:0,true,first&&j===1)
      }
    }
    if(bay)projectingRoom(spread,ground,level,between(.955,1.288),wash,trim)
    else if(porch)balcony(Math.min(w-.95,5.141),ground)
    if(arcadeFront)arcade(w,ground)
    if(!porch&&storeys>1&&!bay&&!first&&random()<(now?.081:.339))laundry(w*.737,ground+1.536)
    if(random()<(main?.488:.19)){
      const x=w*.5-.834
      at(x,0,.529,0,()=>planter())
      block(x,.529,.463,.441);shade(x,.529,.431,.463)
    }
    // Side streets and rear alleys remain fully walkable. A quieter facade
    // uses the same window proportions as the frontage.
    function side(w,entry){
      const b=Math.max(2,Math.round(w/3.357))
      if(entry){
        front(0,1.195,.029,1.586,2.39,bone,'ashlar')
        front(0,1.101,.043,1.34,2.202,dark)
        front(0,1.059,.056,1.17,2.118,dye,'timber')
        front(.361,1.13,.072,.066,.18,walnut)
      }
      for(let j=0;j<storeys;j++)for(let i=0;i<b;i++){
        const x=w*((i+.5)/b-.5)
        if(!j&&((entry&&Math.abs(x)<1.622)||(!entry&&i%2)))continue
        window(x,j?ground+(j-.476)*level:1.921,.896,j?1.34:.959,dye,entry&&j===0)
      }
    }
    at(0,0,-d,PI,()=>side(w,false))
    if(endL)at(-w/2,0,-d*.5,-PI/2,()=>side(d,true))
    if(endR)at(w/2,0,-d*.5,PI/2,()=>side(d,true))
  }
  // The inner ring follows the plaza edges. The outer loop and cross streets
  // connect several rows of smaller plots. Gaps are passages, not dead ends.
  function row(x,z,angle,len,depth,main){
    at(x,0,z,angle,()=>{
      const count=Math.max(1,Math.round(len/(first?12.9:now?11.02:10.63)))
      const lot=len/count,offset=between(-.253,.331)
      for(let j=0;j<count;j++){
        const gap=late&&count>1&&j===1&&random()<.57?2.14:.314
        const width=lot-gap,front=offset+between(-.371,.354)
        const d=depth-between(.05,1.33)
        at(lot*(j+.5-count/2),0,front,0,()=>house(width,d,main,j===0,j===count-1))
      }
    })
  }
  const spans=[[-126,-115.1],[-104.7,-90.5],[-78,-46],[-40,-7],[7,45],[51,87],[101,119],[124,141],[155,177],[189,212]]
  const runs=[[-70,-45.5],[-34.5,-8],[8,32],[39,75],[89,107],[113,131]]
  for(const [lo,hi] of spans){
    const z=(hi+lo)*.5,n=hi-lo
    row(-82.85,z,PI/2,n,13.893,true)
    row(-113.541,z,-PI/2,n,13.884,false)
    row(-126.51,z,PI/2,n,13.497,false)
    row(-147.134,z,PI/2,n,12.976,false)
    if(now&&hi>14&&lo<144)continue
    row(144.581,z,-PI/2,n,10.281,true)
    row(167.411,z,PI/2,n,10.121,false)
    row(180.617,z,-PI/2,n,13.77,false)
  }
  for(const [lo,hi] of runs){
    const x=(hi+lo)*.5,n=hi-lo
    row(x,-90.53,0,n,12.745,true)
    row(x,-116.52,0,n,10.423,false)
    row(x,154.695,PI,n,10.18,true)
    row(x,176.77,0,n,10.101,false)
    row(x,189.427,PI,n,13.548,false)
  }
  function parkedCar(x,z,a,c,taxi=false){
    at(x,0,z,a,()=>{
      block(0,0,1.929,4.457)
      shade(0,0,1.63,3.186)
      const black=0x181a1b,alloy=0xa7adaf
      // Rings of bodywork follow the belt line up to the glazed cabin.
      const section=([y,w,z0,z1,ch],j)=>{
        const p=[[-w+ch,z0],[w-ch,z0],[w,z0+ch],[w,z1-ch],[w-ch,z1],[-w+ch,z1],[-w,z1-ch],[-w,z0+ch]][j%8]
        return [p[0],y,p[1]]
      }
      const waist=[.943,.861,-1.901,1.922,.159],glass=[.997,.847,-1.725,1.271,.119]
      const crown=[1.46,.692,-1.032,.538,.186]
      function strip(rows,k,color){
        for(let i=0;i<8;i++)face(1,rows.length-1,(u,v,p,j)=>section(rows[j],i+p),k,color)
      }
      strip([[.192,.806,-2.078,2.042,.174],[.373,.899,-2.222,2.197,.153],[.718,.921,-2.162,2.168,.197],waist,glass],'plain',c)
      strip([glass,crown],'pane',0x516066)
      strip([crown,[1.529,.559,-.939,.422,.124]],'plain',c)
      box(0,1.513,-.265,1.083,.032,1.337,'plain',c)
      box(0,.244,0,1.722,.151,4.02,'iron',black)
      for(const s of leftRight){
        for(const j of s<0?[7,6]:[2,3])rod(section(glass,j),section(crown,j),.046,'plain',c,5)
        box(s*.776,1.228,-.324,.071,.493,.116,'iron',black,[0,0,s*.307])
        box(.913*s,.997,.652,.217,.149,.219,'plain',c)
        box(.926*s,.561,.039,.025,.074,3.89,'plain',taxi?0x2c557e:alloy)
        for(const t of leftRight){
          const b=1.367*t
          at(.871*s,.337,b,s*PI/2,()=>{
            rod([0,0,-.135],[0,0,.128],.339,'plain',black,14)
            for(const [r,d,col] of [[.34,.13,black],[.225,.135,alloy],[.173,.139,0x35363a]]){
              face(14,1,(u,v)=>[r*cos(u*TAU)*v,r*sin(u*TAU)*v,d],'plain',col)
            }
            for(let j=0;j<5;j++)rod([.03*cos(j*TAU/5),.03*sin(j*TAU/5),.153],[.19*cos(j*TAU/5),.19*sin(j*TAU/5),.153],.036,'plain',alloy,4)
          })
        }
        box(s*.566,.706,2.132,.367,.17,.079,'plain',0xffefce)
        box(s*.599,.753,-2.111,.374,.154,.099,'plain',0xa03028)
        box(s*.899,.864,.022,.038,.04,.209,'iron',black)
        box(s*.899,.864,-1.116,.038,.04,.209,'iron',black)
      }
      box(0,.622,2.171,.78,.201,.047,'iron',black)
      for(const t of leftRight)box(0,.437,t*2.21,.459,.106,.026,'plain',cream)
      if(taxi){
        box(0,1.601,.037,.452,.159,.224,'plain',0xffc93e)
        for(const s of leftRight)at(0,1.597,0,s>0?0:PI,()=>{
          const glyphs=['02 17','61 18 35','06 24 48','20 03 35 58 86','14 47']
          const pt=(n,i)=>[(i-2)*.081+((n%3)-1)*.031,(1-Math.floor(n/3))*.046,.156]
          glyphs.forEach((letter,i)=>letter.split(' ').forEach(([a,b])=>rod(pt(a,i),pt(b,i),.007,'plain',dark,4)))
        })
      }
    })
  }
  function cart(x,z,a){
    at(x,0,z,a,()=>{
      block(0,-.34,1.876,3.49)
      shade(0,0,1.53,2.021)
      box(0,.69,0,1.521,.191,2.049,'timber',walnut)
      for(const s of leftRight){
        rod([.569*s,.7,.273],[.569*s,.089,-2.102],.051,'timber',walnut,5)
        for(let j=0;j<3;j++)box(.731*s,.846+.137*j,0,.087,.123,2.047,'timber',timber)
        for(const t of leftRight)box(.697*s,.949,.956*t,.076,.664,.114,'timber',walnut)
        box(0,.909,1.003*s,1.334,.374,.081,'timber',timber)
        at(s*.886,.568,0,s*PI/2,()=>{
          m.ring(0,0,0,.506,.063,'timber',walnut,16,true)
          rod([0,0,-.239],[0,0,.142],.121,'timber',timber,8)
          for(let i=0;i<8;i++)rod([0,0,0],[.492*cos(i*PI/4),.492*sin(i*PI/4),0],.036,'timber',timber,4)
        })
      }
      for(let j=0;j<5;j++)at(.337*(j%2?1:-1),.781,(Math.floor(j/2)-1)*.612,0,()=>jar(0,0,between(.734,1.14),pick(tiles)))
    })
  }
  if(now){
    for(const [x,z,a,c,taxi] of [
      [-116.56,-24,0,0xf2b72c,true],[-116.49,-17,0,0xc6c8ca],[-123.68,15,PI,0x425062],
      [-116.61,67,0,0xe6dfd6],[-123.7,128,PI,0x39464a],[-79.19,105,0,0xf1b531,true],
      [51,186.372,PI/2,0xf9b720,true],[58,186.286,PI/2,0xeeeae5],[-20,179.739,-PI/2,0x434d56],
      [105,-113.264,PI/2,0x394a52],[177.42,-62,PI,0xebeaeb],[177.42,-54.3,PI,0xd2d1ce]
    ])parkedCar(x,z,a,c,taxi)
  }else{
    for(const [x,z,a] of [[-72,-27,.08],[-72.38,49,PI],[-123.614,118,0],[134.778,66,PI],[23,144.369,PI/2],[89,-80.44,PI/2]])cart(x,z,a)
  }
  // Freestanding stalls set back from the route along the south side of the
  // market street. The contemporary carts carry stacks of sesame rings.
  function stall(x,z,turn,paint,goods='wine'){
    at(x,0,z,turn,()=>{
      const w=now?2.224:3.303,d=now?1.412:2.37,post=now?.036:.061
      const b=now?.806:1.438,r=now?.411:.916
      const top=now?2.141:2.527,edge=now?.177:.235
      const rail=now?0x9d1f20:walnut
      block(0,0,b*2+post*2,r*2+.24)
      shade(0,0,w*.812,d*.936)
      for(const s of leftRight){
        for(const t of leftRight){
          const foot=now?.993:0
          box(s*b,(top+foot)*.5,t*r,post*2,top-foot,post*2,now?'plain':'timber',rail)
          if(!now)rod([b*s,top-.615,r*t],[(b-.575)*s,top-.141,r*t],.052,'timber',timber,4)
        }
        box(0,top-.071,r*s,2*b+.151,.101,.096,now?'plain':'timber',rail)
        box(s*b,top-.072,0,.09,.091,d,now?'plain':'timber',rail)
        const count=now?11:3
        for(let i=0;i<count;i++){
          const c=i%2?cream:paint
          face(1,3,(u,v)=>[w*((i+u)/count-.5),top+.506*(1-v)-.061*sin(PI*v),s*v*d/2],'linen',c)
          face(now?4:6,1,(u,v)=>[w*((i+u)/count-.5),top-v*(edge+.051*sin(PI*u)),s*d/2],'linen',c)
        }
        face(2,1,(u,v)=>[s*w/2,top+v*.506*(1-Math.abs(2*u-1)),d*(u-.5)],'linen',paint)
      }
      if(late){
        rod([-w*.49,top+.447,0],[w*.49,top+.447,0],.071,'timber',walnut,6)
        for(const s of leftRight){
          for(const t of leftRight){
            rod([s*b,top-.05,t*r],[s*b,top+.447,0],.049,'timber',timber,5)
          }
          face(27,1,(u,v)=>[w*(u-.5),top-.175+.033*v-.025*cos(6*PI*u),s*(d/2+.012)],'linen',0xe8b974)
        }
        wares(m,goods,paint)
      }else if(now){
        box(0,.675,0,1.751,.657,.844,'plain',rail)
        box(0,1.014,0,1.87,.087,1.027,'plain',cream)
        box(0,.404,0,1.758,.046,.883,'brass')
        for(const s of leftRight){
          at(0,0,0,s===1?0:PI,()=>{
            front(0,.692,.425,1.603,.45,0xf8b85c)
            front(0,.692,.43,1.566,.418,0xb52d29)
            m.ring(0,.692,.455,.157,.015,'brass',undefined,12,true)
            for(const t of leftRight){
              const x=.573*t
              m.ring(x,.265,.467,.228,.038,'iron',dark,12,true)
              for(let j=0;j<5;j++){
                const a=PI*j/5
                rod([x-.228*sin(a),.265-.228*cos(a),.466],[x+.228*sin(a),.265+.228*cos(a),.466],.012,'iron',cream,4)
              }
            }
          })
          for(let i=-2;i<=2;i++){
            const x=.302*i
            for(let j=0;j<2+((i+2)%2);j++){
              m.ring(x+.023*cos(i+j),1.092+.061*j,s*.182+.026*sin(j+i),.109,.037,'plaster',j%2?0xc78234:0xb2652b,9)
            }
          }
        }
      }else{
        market(0,.379)
        for(const s of leftRight){
          jar(s*1.238,-.241,1.146,pick(tiles))
          box(.605*s,.357,-.681,.926,.711,.583,'timber',timber)
        }
        for(let j=0;j<3;j++){
          box(-.615,.763+j*.111,-.697,.787,.109,.533,'linen',j===1?cream:paint)
        }
      }
    })
  }
  stall(32.3,144.64,-.041,now?0xc02926:0x9d462f,'bread')
  stall(-24.7,144.572,.085,now?0xa4181c:0xc8a171)
  if(!now){
    stall(27.67,144.461,.056,0xb29468,'cloth')
    stall(15.31,144.763,-.039,0x9a593b)
    stall(-29.74,144.5,.022,0x6a796a,'cloth')
    stall(-72.611,64.752,-PI/2,0xa75942,'bread')
    stall(-72.517,69.195,-PI/2,0xe5cb9b)
  }

  if(late){
    cisternHead(m,-78.45,28.3,PI*.434,true)
    cisternHead(m,140.4,21.1,-PI*.475,false)
    cisternHead(m,123,-85.5,.08,true)
  }

  // The adjacent quarters are now streamed by the peninsula renderer.
}
