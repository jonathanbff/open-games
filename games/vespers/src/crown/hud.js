import {distance,bearing,arc,names,labels,coffers,thresholds,goals,throne,clamp} from './simulation.js'
const $=id=>document.getElementById(id)
const write=(id,str)=>{const node=$(id);if(node.textContent!==String(str))node.textContent=str}
const scale=(id,f)=>$(id).style.transform='scaleX('+clamp(f,0,1)+')'
const {abs,cos,sin,min,max,PI}=Math
export function makeHud(stage){
 let messageTo=0,hurt=0,lastPrompt='',marks=[],bearingWidth=0
 const observer=new ResizeObserver(rows=>{bearingWidth=rows[0].contentRect.width})
 observer.observe($('bearing'))
 const note=(title,sub='',duration=2.45)=>{
  write('note',title);write('subnote',sub)
  $('banner').classList.add('show')
  messageTo=duration
 }
 function float(a,text){
  const uv=stage.project(a,a.kind==='king'?2.71:1.64)
  if(!uv)return
  const e=document.createElement('div')
  e.textContent=text
  e.style.left=uv[0]*100+'%';e.style.top=uv[1]*100+'%'
  $('popups').append(e)
  setTimeout(()=>e.remove(),900)
 }
 const alert=(type,a,size)=>{
  if(type==='hit')float(a,size)
  if(type==='hurt')hurt=.69
  if(type==='parry')float(a,'Parried')
  if(type==='heal')float(a,'Restored')
  if(type==='rage')note('The king calls his guard','Last stand')
  if(type==='warn')note('Evade the blast','Hollow King',1.22)
  if(type==='gate')note('The gate rises','Flasks restored')
  if(type==='death'&&a.kind==='king')note('The Hollow King falls')
  if(type==='wave')note('Wave '+size,'Last stand')
 }
 function update(g,dt){
  const p=g.p
  write('area',g.siege?'Last stand':names[g.location])
  write('goal',g.objective)
  write('flasks',p.flasks)
  scale('hp',p.hp/p.maxHp);scale('stamina',p.stamina/100);scale('focus',p.focus/100)
  $('spell').classList.toggle('hot',p.focus>=100)
  $('red').style.opacity=max(hurt,max(0,.3-p.hp/p.maxHp)).toFixed(2)
  hurt=max(0,hurt-dt*2)
  messageTo-=dt
  if(messageTo<0)$('banner').classList.remove('show')
  const targets=g.targets
  const target=targets.slice().sort((a,b)=>distance(a,p)-distance(b,p))[0]
  const yaw=stage.focus.yaw
  const h=(Math.round(-yaw*4/PI)+8)%8
  write('compass',['N','NE','E','SE','S','SW','W','NW'][h])
  $('needle').hidden=!target
  if(target){
   const angle=clamp(arc(yaw-bearing(p,target))*.39,-.49,.49)
   $('needle').style.transform='translateX(calc(-50% + '+(angle*bearingWidth).toFixed(2)+'px)) rotate(45deg)'
  }
  const info=g.prompt
  $('use').hidden=!info
  const text=info?(info.locked?'':'<kbd>E</kbd> ')+info.text:''
  if(text!==lastPrompt){$('use').innerHTML=text;lastPrompt=text}
  let used=0
  function marker(a,y,cls,html){
   const uv=stage.project(a,y)
   if(!uv||uv[0]<.015||uv[0]>.985||uv[1]<.134||uv[1]>.91)return
   let node=marks[used]
   if(!node){
    node=document.createElement('div');marks.push(node);$('markers').append(node)
   }
   used++;node.hidden=false
   if(node.cache!==html){node.innerHTML=html;node.cache=html}
   node.className=cls
   node.style.transform='translate('+ (100*uv[0]).toFixed(3)+'vw,'+(100*uv[1]).toFixed(3)+'vh) translate(-50%,-100%)'
  }
  const boss=g.boss
  const fight=g.stage.includes(boss)&&boss.hp>0&&boss.alert
  $('boss').hidden=!fight
  if(fight)scale('bosshp',boss.hp/boss.maxHp)
  for(const a of g.stage){
   if(!g.living(a))continue
   const dist=distance(a,p)
   if(dist>13&&a!==g.lock)continue
   const incoming=a.action==='attack'&&a.phase>.19&&a.phase<.65
   const warn=a.action==='stun'?'Staggered':incoming?(a.phase>.459?'Parry':'Guard'):a===boss?'':labels[a.kind]
   let html=warn
   if(a!==boss)html+='<div class="bar"><b style="transform:scaleX('+a.hp/a.maxHp+')"></b></div>'
   if(dist<7||a.alert||a===g.lock)marker(a,a===boss?2.92:a.kind==='hound'?1.93:2.12,(a===g.lock?'locked ':'')+(incoming?'warn':''),html)
  }
  if(!g.siege&&!g.nearest(3.6)){
   for(const a of targets)if(!a.kind&&distance(p,a)>2.46)marker(a,a.type==='gate'?2.9:2.22,'marker',Math.round(distance(a,p))+' m')
   for(const a of coffers){
    const d=distance(a,p)
    if(a.zone<=g.zone&&!g.run.relics.includes(a.id)&&d>2.4&&d<11)marker(a,1.23,'marker treasure','Relic')
   }
  }
  for(let j=used;j<marks.length;j++)marks[j].hidden=true
 }
 return {note,alert,update}
}

export function drawMap(canvas,g){
 const c=canvas.getContext('2d')
 const origin=clamp(Math.round(-g.p.z/32),0,2)
 c.fillStyle='#17120d';c.fillRect(0,0,640,640)
 c.translate(320,320);c.scale(20,20)
 c.translate(0,32*origin)
 c.lineWidth=.047
 const mark=(a,r,tint)=>{
  c.beginPath();c.fillStyle=tint;c.arc(a.x,a.z,r,0,2*PI);c.fill()
 }
 const base=-origin*32
 c.fillStyle='#382d21';c.fillRect(-13,base-12,26,24)
 c.strokeStyle='#a68452';c.strokeRect(-13,base-12,26,24)
 for(const s of [-1,1])if(origin+s*-1>=0&&origin+s*-1<=2){
  c.fillStyle='#382d21';c.fillRect(-2.5,base+(s===1?11.9:-16),5,4.1)
 }
 for(let i=-12;i<=12;i+=2){
  c.fillStyle='#bb966221'
  c.fillRect(-13,base+i,26,.038);c.fillRect(i,base-12,.038,24)
 }
 for(const b of g.scenery){
  if(b.r!==undefined)mark(b,b.r,'#6c5842')
  else{c.fillStyle='#6c5842';c.fillRect(b.x-b.w/2,b.z-b.d/2,b.w,b.d)}
 }
 if(!g.siege){
  for(const a of goals)mark(a,.49,g.run.lit.includes(a.id)?'#7b6954':'#ffcc5c')
  for(const a of coffers)if(!g.run.relics.includes(a.id))mark(a,.425,'#9dcff4')
  for(const gate of thresholds)if(gate.id>=g.run.gifts.length){c.fillStyle='#ae7352';c.fillRect(-2.55,gate.z-.1,5.1,.2)}
  mark(throne,.53,'#ffcc5c')
 }
 for(const e of g.stage)if(g.living(e))mark(e,e.kind==='king'?.57:.338,'#e06046')
 mark(g.p,.425,'#fff5d7')
 c.translate(g.p.x,g.p.z);c.rotate(-g.p.yaw)
 c.fillStyle='#fff5d7'
 c.beginPath();c.moveTo(0,-1.15);c.lineTo(.47,0);c.lineTo(-.47,0);c.fill()
}
