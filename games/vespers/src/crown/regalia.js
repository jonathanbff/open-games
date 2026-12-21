import * as T from 'three'
import {courtBatch} from '../lands/court-batch.js'
import {goals,coffers,thresholds,throne} from './simulation.js'
const {PI,cos,sin}=Math,TAU=PI*2
export function regalia(scene,mats,world){
 const brass=mats.gold.clone(),iron=mats.dark.clone(),stone=mats.trim.clone(),oak=mats.wood.clone(),gold=brass.clone()
 brass.color.setHex(0xc69343);brass.metalness=.72;brass.roughness=.38;brass.emissive.setHex(0x241305)
 iron.color.setHex(0x463e39);iron.metalness=.68;iron.roughness=.51
 stone.color.setHex(0x8c8479)
 oak.color.setHex(0x693912)
 gold.emissive.setHex(0x87450f)
 const coal=new T.MeshStandardMaterial({color:0x15100b,roughness:.87})
 const ember=new T.MeshBasicMaterial({color:new T.Color(3,1.4,.3)})
 const ruby=new T.MeshStandardMaterial({color:0xa50c09,metalness:.31,roughness:.2,emissive:0x930d00})
 const staticMesh=courtBatch(scene)
 function part(g,name){
  const root=new T.Group()
  root.position.set(g.x,0,g.z);root.name=name
  scene.add(root);return root
 }
 function octagon(G,x,y,z,r,w,m,n=8){
  const a=[]
  for(let i=0;i<=n;i++)a.push([x+sin(i*TAU/n)*r,y,z+cos(i*TAU/n)*r,w])
  G.tube(m,a,7)
 }
 function rosette(G,x,y,z,r,m,n=8){
  for(let i=0;i<n;i++){
   const a=TAU*i/n,b=TAU*(i+.5)/n
   G.quad(m,[x,y,z],[x+r*.32*sin(b),y+r*.32*cos(b),z],
    [x+r*sin(a),y+r*cos(a),z],[x+r*.32*sin(a-PI/n),y+r*.32*cos(a-PI/n),z])
  }
  G.oval(gold,x,y,z+.01,.05,.05,.035)
 }
 const altars=goals.map(g=>{
  const b=staticMesh
  b.frame(g.x,0,g.z)
  b.lathe(stone,0,0,0,[[.73,-.05],[.73,.09],[.68,.15],[.56,.15],[.56,.23],[.5,.27],[.43,.28],[.37,.49],[.28,.59],[.28,1.04],[.38,1.18]],8)
  b.lathe(iron,0,0,0,[[.28,1],[.47,1.2],[.7,1.46],[.7,1.54],[.61,1.54],[.54,1.37],[0,1.34]],12)
  for(const [h,r] of [[.21,.556],[.48,.396],[.6,.31],[1,.33],[1.21,.51],[1.51,.714]])octagon(b,0,h,0,r,.026,brass,12)
  for(let j=0;j<12;j++){
   const a=j*TAU/12
   const x=r=>sin(a)*r,z=r=>cos(a)*r
   b.tube(brass,[[x(.25),.72,z(.25),.033],[x(.39),1.07,z(.39),.041],[x(.73),1.47,z(.73),.032],[x(.73),1.74,z(.73),.002]],6)
   b.oval(gold,x(.59),1.31,z(.59),.048,.063,.048)
   b.oval(coal,x(.345),1.451,z(.345),.169,.09,.162,0xffffff,1,6,4)
  }
  b.lathe(coal,0,0,0,[[.49,1.36],[.44,1.47],[0,1.55]],12)
  const fire={x:g.x,y:1.48,z:g.z,size:1.96,active:false}
  world.fires.push(fire)
  return fire
 })
 const lids=coffers.map(g=>{
  const b=staticMesh
  b.frame(g.x,0,g.z)
  b.box(iron,0,.13,0,1.22,.185,.81)
  for(let i=0;i<4;i++)b.box(oak,0,.2+i*.103,0,1.158,.097,.776)
  b.box(brass,0,.607,0,1.24,.057,.83)
  for(const x of [-.51,-.32,.32,.51]){
   b.box(brass,x,.353,0,.058,.51,.82)
   for(const h of [.16,.33,.51])b.oval(gold,x,h,.421,.017,.017,.015)
  }
  for(const side of [-1,1])rosette(b,0,.36,.421*side,.172,brass,12)
  const root=part(g,'Coffer lid'),lid=courtBatch(root)
  root.position.y=.63;root.position.z-=.406
  for(let i=0;i<12;i++){
   const a=PI*i/12,B=a+PI/12
   const v=(x,t,r)=>[x,r*sin(t),.406+r*cos(t)]
   lid.quad(oak,v(-.583,a,.404),v(.583,a,.404),v(.583,B,.404),v(-.583,B,.404))
   for(const x of [-.51,-.32,.32,.51])lid.quad(brass,v(x-.038,a,.426),v(x+.038,a,.426),v(x+.038,B,.426),v(x-.038,B,.426))
   for(const x of [-.583,.583])lid.quad(iron,v(x,a,.409),v(x,B,.409),v(x,B,0),v(x,a,0))
  }
  lid.box(brass,0,0,.826,.18,.263,.05)
  lid.oval(gold,0,0,.857,.048,.053,.023)
  lid.finish()
  b.box(ember,0,.637,0,1.12,.011,.735)
  return root
 })
 const gates=thresholds.map(g=>{
  const root=part(g,'Portcullis'),b=courtBatch(root)
  for(let j=-7;j<=7;j++){
   const x=j*.344
   b.box(iron,x,3.46,0,.082,6.38,.132)
   b.lathe(brass,x,-.01,0,[[0,-.11],[.1,.27],[.1,.33],[.049,.4]],4)
   for(const h of [.73,1.9,3.18]){
    b.oval(brass,x,h,.123,.056,.056,.04)
    b.oval(brass,x,h,-.123,.056,.056,.04)
   }
  }
  for(const h of [.73,1.9,3.18,4.33,5.55])b.box(iron,0,h,0,5.18,.112,.218)
  for(const s of [-1,1]){
   const z=s*.16
   for(const r of [.54,.635]){
    const circ=Array.from({length:33},(_,i)=>[r*cos(i*PI/16),1.9+r*sin(i*PI/16),z,.028])
    b.tube(brass,circ)
   }
   rosette(b,0,1.9,z,.667,brass,12)
  }
  b.finish()
  return root
 })
 const b=staticMesh
 b.frame(throne.x,0,throne.z)
 b.lathe(stone,0,0,0,[[.85,-.02],[.85,.14],[.7,.19],[.53,.21],[.4,.47],[.36,1.01],[.59,1.15],[.61,1.26],[0,1.26]],12)
 for(const [r,y] of [[.78,.15],[.43,.49],[.38,1],[.6,1.17],[.64,1.23]])octagon(b,0,y,0,r,.025,brass,12)
 b.finish()
 const crown=part(throne,'The Ashen Crown'),c=courtBatch(crown)
 c.lathe(brass,0,0,0,[[.265,0],[.31,.012],[.306,.17],[.267,.183],[.26,0]],32)
 octagon(c,0,.14,0,.31,.017,gold,32)
 octagon(c,0,.03,0,.31,.017,gold,32)
 for(let j=0;j<12;j++){
  const a=j*TAU/12,X=sin(a),Z=cos(a),h=j%2?.225:.33
  c.tube(brass,[[X*.293,.11,Z*.293,.077],[X*.296,h,Z*.296,.04],[X*.328,h+.085,Z*.328,.001]],6)
  c.oval(ruby,X*.312,.091,Z*.312,.034,.046,.034)
  c.oval(ember,X*.328,h+.085,Z*.328,.015,.018,.015)
 }
 c.finish()
 // Projected rings mark the telegraphed area before the king's ground strike.
 const danger=new T.Group()
 const band=(radius,opacity)=>{
   const mesh=new T.Mesh(new T.RingGeometry(radius-.022,radius,112),new T.MeshBasicMaterial({color:0xff5519,opacity,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}))
   mesh.rotation.x=-PI/2;danger.add(mesh);return mesh
 }
 band(5.55,.9)
 const pulse=band(5.55,.8)
 scene.add(danger)
 const smooth=T.MathUtils.smoothstep
 return (game,t,dt)=>{
  for(let j=0;j<4;j++)altars[j].active=game.run.lit.includes(j)
  for(let j=0;j<3;j++){
    const v=game.run.relics.includes(j)?-1.78:0
    lids[j].rotation.x+=(v-lids[j].rotation.x)*(1-Math.exp(-dt*6.7))
  }
  for(let j=0;j<2;j++){
   const v=game.open[j]||0
   gates[j].position.y=smooth(v,0,1)*5.7
   gates[j].visible=v<.98
  }
  crown.position.y=1.56+.074*sin(t*1.8)
  crown.rotation.y=t*.6
  const king=game.boss
  danger.visible=king.hp>0&&king.action==='cast'&&king.phase<.73
  danger.position.set(king.x,.073,king.z)
  pulse.scale.setScalar(king.phase/.73)
 }
}
