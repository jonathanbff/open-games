import * as T from 'three'
import {Part,cloth,fixedArm,facePart,swaddle} from './people.js'
import {PI,TAU,cos,sin} from './model.js'

// Portrait, outer tunic, wrap, hands, cap. Muted madder, indigo, russet,
// undyed linen and wool. Body parts are shared across distant districts.
const cast=[
 [0,0x73332c,0xbb996c,'mother'],
 [1,0x425460,0x865031,'clasp',1],
 [2,0x785537,0x3f4544,'basket',2],
 [3,0x584353,0xa99579,'bundle'],
 [2,0x4f604e,0x985135,'loose'],
 [1,0x7c3827,0x594133,'bundle',2],
 [3,0x68343a,0x4b6071,'jar'],
 [0,0x334556,0x97402f,'clasp'],
 [1,0x422c21,0x302622,'clasp',3],
 [2,0x384650,0x654335,'loose',1],
 [1,0x6a4b34,0x344645,'jar'],
 [0,0x38504d,0xb39368,'basket']
]
const sides=[-1,1]
function load(m,pose){
  if(pose==='mother'){m.at(.014,-.056,.015,0,()=>swaddle(m));return}
  const z=.342
  if(pose==='basket'){
    m.skin(0,-.021,z,[[.106,0],[.159,.105],[.162,.159],[.148,.159],[.101,.034]],'cloth',0xb1804c,22)
    for(let i=0;i<9;i++)m.ring(0,-.014+.018*i,z,Math.min(.164,.11+i*.009),.008,'wood',0xd3a064,20)
    for(let i=0;i<20;i++){
      const a=i*TAU/20
      m.rod([.111*sin(a),-.018,z+.111*cos(a)],[.16*sin(a),.135,z+.16*cos(a)],.004,'wood',0xc88c4b,4)
    }
    m.sphere(0,.152,z,.18,.073,.133,'cloth',0xbfad8d,15)
    for(let i=0;i<3;i++)m.sphere(.078*sin(2.1*i),.192,z+.069*cos(2.1*i),.071,.044,.079,'cloth',0xad6c36,9)
  }else if(pose==='jar'){
    m.skin(0,-.034,z,[[.065,0],[.071,.021],[.084,.06],[.134,.155],[.14,.181],[.134,.225],[.082,.266],[.06,.282],[.051,.33],[.068,.337],[.068,.356],[.05,.358],[.044,.323]],'brick',0xb26744,26)
    for(const y of [.121,.133,.188])m.ring(0,y,z,y<.18?.137:.135,.004,'brick',0xd5a978,26)
    for(const s of sides)m.ring(.11*s,.229,z,.059,.014,'brick',0x9a553b,17,true)
    m.cyl(0,.294,z,.045,.003,'cloth',0x241611,.046,11)
  }else if(pose==='bundle'){
    m.sphere(0,.113,z,.221,.151,.157,'cloth',0xbca27e,18)
    for(const s of sides){
      m.sphere(.061*s,.234,z,.085,.078,.073,'cloth',0x9c8167,10,[0,.2,.6*s])
      m.surface(17,1,(u,v)=>[s*(.081+.015*v),.112+.147*sin(u*TAU),z+.151*cos(u*TAU)],'wood',0xb0844f)
    }
    m.sphere(0,.264,z,.069,.05,.058,'wood',0x8c5331,10)
  }
}
function torso(kind){
  const [portrait,dye,wrap,pose,cap]=cast[kind]
  const hood=portrait===0||portrait===3||cap===3
  const phase=kind*1.916
  const body=new Part(),head=new Part(),arms=[],leg=new Part(),skirt=new Part()
  const band=kind%3?0xc29451:0xf0d093
  const collar=[[-.09,.204,.158,0,.019],[.01,.198,.152,0,.018],[.062,.186,.149,.002,.011],
    [.121,.181,.144,.004,.024],[.24,.194,.158,.008,.021],[.38,.218,.144,.017,.018],
    [.464,.229,.149,.015,.014],[.52,.212,.133,.019,.014],[.562,.173,.115,.019,.012],[.599,.063,.069,.016,.01]]
  cloth(body,collar,dye,phase)
  body.skin(0,.55,.025,[[.083,0],[.069,.042],[.059,.111],[.065,.147]],'flesh',0xa97a60,15)
  cloth(body,[[.045,.205,.162,0,.01],[.097,.198,.156,0,.009]],0x613d27,phase,0,'wood',30)
  body.box(0,.071,.167,.072,.038,.012,'brass',0xb58753)
  const loose=pose==='loose'
  if(!loose||kind!==9){
    const length=kind%3===1?.16:hood?.06:-.34
    const drape=[[length-.055,.303,.204,-.084,.032,.046],[length,.307,.212,-.084,.031,.042],
      [.258,.321,.231,-.028,.03,.021],[.481,.319,.188,-.009,.019,.019],[.538,.266,.159,.01,.014],
      [.581,.184,.124,.016,.01],[.606,.096,.104,.022,.009]]
    cloth(body,drape,wrap,phase,1.13)
    if(kind!==8)cloth(body,drape.slice(0,2).map(([h,x,r,z,a,t])=>[h,x+.005,r+.006,z,a,t]),band,phase,1.13,'brocade')
  }
  if(hood)cloth(body,[[.304,.227,.175,-.035,.021],[.482,.246,.19,-.015,.014],[.582,.184,.141,.001,.012],[.681,.113,.124,.003,.006]],wrap,phase,.783)
  facePart(head,portrait,wrap,phase,hood,true,false)
  if(cap===1||cap===2){
    const height=cap===1?.167:.207
    cloth(head,[[.054,.102,.103,-.014,.002],[.087,.113,.124,-.017,.004],[.12,.114,.122,-.012,.007],[height,.075,.07,-.021,.006],[height+.012,.003,.003,-.028,.001]],dye,phase,0,'cloth',27)
    cloth(head,[[.061,.111,.119,-.014,.003],[.092,.117,.13,-.016,.003]],wrap,phase,0,'cloth',26)
  }
  load(body,pose)
  for(const s of sides){
    const arm=(a,b,t,gesture='open')=>fixedArm(body,s,dye,kind===8?0:band,a,b,t,gesture,true)
    if(loose){
      const part=new Part()
      fixedArm(part,s,dye,0,[s*.316,-.029,.104],[s*.303,-.178,.154],-.51*s,'grip',true)
      arms.push(part)
    }else if(pose==='mother'){
      if(s<0)arm([-.145,.159,.269],[-.003,.184,.31],2.83)
      else arm([.176,.276,.325],[.044,.352,.357],-2.93)
    }else if(pose==='clasp'){
      arm([.071*s,.231+s*.039,.203],[-.054*s,.318+s*.039,.19],s*2.61)
    }else {
      // Curl the palms inward around the vessel, with the thumbs above
      // the handles and the fingertips following the forward curve.
      const jar=pose==='jar',h=jar?.094:.039,r=jar?.157:.168
      arm([s*r,h,.365],[s*(r-.078),h+.042,.502],-s*2.03)
    }
  }
  const bottom=hood?.143:loose?.37:.251
  const rings=[[bottom,.268,.223,0,.037],[bottom+.042,.263,.218,0,.038],
     [bottom+.127,.252,.205,-.002,.029],[.594,.218,.176,-.007,.031],
     [.785,.214,.154,.007,.023],[.94,.202,.15,0,.016],[1.025,.178,.14,0,.015]]
  cloth(skirt,rings,dye,phase,0,'cloth',36)
  if(kind!==8)cloth(skirt,rings.slice(0,2).map(([y,x,r,z,a])=>[y,x+.004,r+.006,z,a]),band,phase,0,'brocade',36)
  leg.sphere(0,.059,.049,.067,.052,.146,'wood',0x644631,12)
  leg.sphere(0,.024,.036,.07,.021,.16,'wood',0x37251a,12)
  leg.skin(0,.047,0,[[.075,0],[.061,.082],[.066,.183],[.079,.264],[.087,.411],[.076,.602]],'cloth',0x47362c,12)
  for(const y of [.131,.16,.273])leg.cyl(0,y,0,.083,.022,'wood',0x875934,.083,12,true)
  return {head,body,arms,skirt,leg,pose}
}
function geometry(part){
  let near
  part.finish(g=>{near=g})
  const far=new T.BufferGeometry()
  for(const [name,attr] of Object.entries(near.attributes))far.setAttribute(name,attr)
  far.index=near.userData.far||near.index
  return {near,far}
}
function atan2Local(dx,dz,yaw){
  const a=Math.atan2(dx,dz)-yaw
  return Math.atan2(sin(a),cos(a))
}
