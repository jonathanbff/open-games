// Fixed-step simulation in metres, independent of camera and drawing rate.
// Heading 0 faces -Z. A positive rotation about Y turns towards the left.
const {min,max,sin,cos,hypot,atan2,exp,abs,PI}=Math
export const clamp=(n,a,b)=>max(a,min(b,n))
export const arc=a=>atan2(sin(a),cos(a))
export const bearing=(a,b)=>atan2(a.x-b.x,a.z-b.z)
export const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export const names=['Ember Court','The Silent Cloister','The Crown Keep']
export const stories=[
 ['The bellfounder','“The king took our bells for his crown. I kept the last clapper. My daughter will know its sound.”'],
 ['The gardener','“If you pass the cloister, look for white roses. The roots survived the fire.”'],
 ['The heir','“Father, the city never needed another king. Bring back the bells and let us go home.”']
]
export const gifts=[
 ['The Smith','Your sword deals 30% more damage.'],
 ['The Warden','Gain 35 maximum health and take 15% less damage.'],
 ['The Alchemist','Carry an extra flask. Each dose restores 75 health.']
]
export const endings=[
 ['The last embers','You break the crown against the steps. The flames sink into the stone. In the quiet, the first gate opens from the outside.'],
 ['A throne of ash','The crown is warm. A thousand voices speak your name, then fall silent. The guards rise and kneel.'],
 ['The bells of morning','With the three keepsakes laid beside the crown, you strike the bronze. Across the valley the lost bells answer. The city wakes without a king.']
]
export const goals=[
 [-9,-6,'West brazier'],[9,-6,'East brazier'],[-9,-38,'West brazier'],[9,-38,'East brazier']
].map(([x,z,name],i)=>({x,z,name,zone:i>>1,type:'altar',id:i}))
export const coffers=[[-7,6],[7,-26],[-7,-58]].map(([x,z],i)=>({x,z,zone:i,type:'relic',id:i,name:'Reliquary'}))
export const thresholds=[0,1].map(i=>({x:0,z:-12-i*32,zone:i,type:'gate',id:i,name:i?'Royal gate':'Cloister gate'}))
export const throne={x:0,z:-74,name:'The fallen crown',type:'crown',zone:2}
const patrols=[
 [['guard',.8,-2],['hound',-6,-5],['guard',6.1,-7]],
 [['hound',2,-27],['guard',-5.7,-34],['guard',5.3,-36],['hound',.4,-40]],
 [['king',0,-68],['hound',-4,-69],['hound',4,-69]]
]
const config={
 hero:[110,.39,0,0,0],guard:[83,.43,17,2.16,1.15],hound:[56,.35,12,1.86,.82],king:[428,.61,29,2.87,1.31]
}
// A line names the origin of the cut in the attacker's frame. A thrust
// advances from low guard. Its point has more reach and much less sweep.
export const combatLines=['right','left','high','thrust']
export const oppositeLine={right:'left',left:'right',high:'thrust',thrust:'high'}
const strokes=[
 {period:.54,reach:2.2,arc:1.02,power:23,cost:12},
 {period:.57,reach:2.2,arc:1.02,power:26,cost:13},
 {period:.73,reach:2.34,arc:.63,power:38,cost:19},
 {period:.48,reach:2.42,arc:.342,power:19,cost:10}
]
const chargeTime=.40,readTime=2.8,impact=.44
export const labels={king:'Aldren, the Hollow King',guard:'Cinder Knight',hound:'Ashblade'}
export const difficulties=['Story','Knight','Dread']
const walls=[]
// Convex boundaries leave a 5 m portal in each curtain wall.
for(let j=0;j<2;j++){
 for(const s of [-1,1])walls.push({x:s*9.25,z:-16-j*32,w:13.5,d:8})
}
export function pushOut(a,b,r){
 const dx=a.x-b.x,dz=a.z-b.z
 if(b.r!==undefined){
   const limit=r+b.r
   if(abs(dx)>=limit||abs(dz)>=limit)return
   const d=hypot(dx,dz)
   if(d>=limit)return
   if(d<.000001){a.z+=limit;return}
   a.x+=dx*(limit/d-1);a.z+=dz*(limit/d-1)
 }else{
   const x=b.w*.5+r-abs(dx),z=b.d*.5+r-abs(dz)
   if(x<=0||z<=0)return
   if(x<z)a.x+=dx<0?-x:x
   else a.z+=dz<0?-z:z
 }
}
export function inObstacle(x,z,r,b){
 return b.r!==undefined?(x-b.x)**2+(z-b.z)**2<(b.r+r)**2:
    abs(x-b.x)<b.w*.5+r&&abs(z-b.z)<b.d*.5+r
}
function fighter(kind,x,z,index){
 const [hp,r,damage,reach,duration]=config[kind]
 return {kind,index,x,z,homeX:x,homeZ:z,reach,damage,duration,hp,maxHp:hp,r,yaw:kind==='hero'?0:PI,
   action:'idle',phase:0,combo:0,elapsed:0,period:1,moveAngle:0,
   guardLine:'auto',line:'right',guardTime:0,charge:0,feint:false,counter:false,riposte:false,
   sequence:0,sequenceTime:0,directed:false,
   speed:0,distance:0,stride:0,turnRate:0,alert:false,alertTime:0,strafe:index%2?1:-1,
   cooldown:.4,invuln:0,flash:0,recoil:1,delay:0,pending:false,vx:0,vz:0}
}
function act(a,action,period=1){
 a.action=action;a.blocked=false;a.phase=a.elapsed=0;a.period=period;a.pending=true
 if(action!=='attack'){
   a.charge=0;a.feint=a.counter=a.riposte=a.directed=false
 }
}
function advance(a,dt){
 a.elapsed+=dt
 a.phase=min(1,a.elapsed/a.period)
 a.cooldown-=dt;a.invuln-=dt;a.flash=max(0,a.flash-dt)
 if(a.guardTime>0&&(a.guardTime-=dt)<=0&&a.kind!=='hero')a.guardLine='auto'
 if(a.phase>=1&&a.action!=='dead'&&a.action!=='idle'&&a.action!=='prepare'&&
    !(a.action==='block'&&a.kind==='hero'))act(a,'idle')
}
// Limit angular speed and acceleration. Keep yaw continuous through ±pi,
// and finish an ongoing turn if a moving target crosses directly behind.
function turn(a,target,dt,limit){
 let d=arc(target-a.yaw)
 if(abs(d)>2.85&&d*a.turnRate<-.5)d-=Math.sign(d)*2*PI
 const cap=limit*4.6*dt
 a.turnRate+=clamp(clamp(d*5.8,-limit,limit)-a.turnRate,-cap,cap)
 a.yaw+=a.turnRate*dt
}
function shove(a,yaw,power){
 a.recoil=0
 a.impulseX=-sin(yaw)*power*.036;a.impulseZ=-cos(yaw)*power*.036
}
const ease=x=>x*x*(3-2*x)
// One measured step over the weight transfer, independent of update rate.
// Carrying forward momentum into a strike consumes part of the step.
function plant(a,targetDistance){
 const carry=-sin(a.yaw)*a.vx-cos(a.yaw)*a.vz
 a.stride=clamp(targetDistance-1.22,0,.35)
 a.stride=max(0,a.stride-max(0,carry)**2/16)
}
function advanceCut(a,dt,from,to){
 const position=phase=>ease(clamp((phase-from)/(to-from),0,1))
 const step=a.stride*(position(a.phase)-position(a.phase-dt/a.period))
 a.x-=sin(a.yaw)*step;a.z-=cos(a.yaw)*step
}
function createRun(difficulty=1,cycle=0){
 return {version:2,zone:0,difficulty,cycle,kills:[],lit:[],relics:[],gifts:[],time:0,parries:0,downs:0}
}
export function validSave(data){
 return data?.version===2&&[0,1,2].includes(data.zone)&&[0,1,2].includes(data.difficulty)&&
  ['kills','lit','relics','gifts'].every(k=>Array.isArray(data[k])&&data[k].every(v=>Number.isInteger(v)&&v>=0&&v<=({kills:22,lit:3,relics:2,gifts:2})[k]))&&
  data.gifts.length>=data.zone&&data.gifts.length<=Math.min(2,1+data.zone)&&
  ['kills','lit','relics'].every(k=>new Set(data[k]).size===data[k].length)&&
  ['cycle','time','parries','downs'].every(k=>Number.isFinite(data[k])&&data[k]>=0)
}

export class Campaign{
 constructor(obstacles=[],run=null,emit=()=>{}){
  this.emit=emit
  this.scenery=obstacles
  this.time=0
  this.restore(run)
 }
 restore(data){
  this.practice=false;this.siege=false;this.wave=0;this.buffer=null
  this.run=validSave(data)?structuredClone(data):createRun()
  this.zone=this.run.zone
  this.p=fighter('hero',0,[6,-21.55,-53.55][this.zone],-1)
  this.p.focus=22
  this.p.stamina=100
  this.p.armor=1
  this.p.power=1
  this.p.maxFlasks=3
  this.p.potion=51
  for(const perk of this.run.gifts)this.perk(perk)
  this.p.flasks=this.p.maxFlasks
  this.p.hp=this.p.maxHp
  this.bossRage=false
  this.lock=null
  this.queued=0
  this.queuedLine=null
  this.recovery=this.guardBuffer=this.parryCooldown=0
  this.parryTime=0
  this.riposteTime=0
  this.riposteTarget=this.interceptTarget=this.sequenceTarget=null
  this.staminaDelay=0
  this.hitStop=0
  this.chain=0;this.comboTime=0;this.killing=false
  this.delay=0;this.mode='play'
  this.regions=patrols.map((list,zone)=>list.map(([kind,x,z],i)=>{
   const a=fighter(kind,x,z,zone*10+i)
   a.zone=zone
   a.maxHp=Math.round(a.maxHp*[.80,1,1.19][this.run.difficulty]*(1+min(8,this.run.cycle)*.14))
   a.hp=a.maxHp
   if(this.run.kills.includes(a.index)){
    a.hp=0;act(a,'dead');a.elapsed=3;a.phase=1;a.absent=true
   }
   if(zone===2&&i!==0)a.hidden=true
   return a
  }))
  this.enemies=this.regions.flat()
  this.open=this.run.gifts.map(()=>1)
  this.updateWalls()
 }
 updateWalls(){
  this.static=[...walls,...this.scenery,...goals.map(g=>({...g,r:.75})),...coffers.map(g=>({...g,w:1.26,d:.83})),{...throne,r:.79}]
  this.colliders=[...this.static,...thresholds.filter(g=>!(this.open[g.id]>.66)).map(g=>({...g,w:5.08,d:.32}))]
 }
 newGame(difficulty,cycle=0){this.restore(createRun(difficulty,cycle));this.checkpoint()}
 checkpoint(){if(!this.siege&&!this.practice)this.emit('save',this.run)}
 startPractice(solo=false){
  this.restore()
  this.practice=true
  this.solo=solo
  this.p.z=1.18
  const partner=this.stage[0]
  partner.alert=true;partner.cooldown=.92
  partner.x=0;partner.z=-.96
  this.stage.forEach(a=>a.hidden=solo||a!==partner)
  this.lock=solo?null:partner
 }
 startSiege(difficulty=1){
  this.restore(createRun(difficulty));this.siege=true
  this.run.lit=[0,1]
  this.wave=0;this.nextWave()
 }
 nextWave(){
  this.wave++
  this.countdown=0
  this.bossRage=false
  const n=this.wave,royal=n%4===0
  const layout=royal?[['king',0,-6],['hound',-4,-5],['hound',4,-5]]:
    [['guard',-2,-6],['hound',4,-4],['guard',-5,2],['hound',5,3],['guard',2,-5]].slice(0,Math.min(5,2+Math.floor(n/2)))
  this.regions[0]=layout.map(([kind,x,z],i)=>{
   const a=fighter(kind,x,z,100*n+i)
   if(distance(a,this.p)<4)a.z=a.z<0?6:-6
   a.maxHp=Math.round(a.hp*(.8+.085*n)*[.77,1,1.23][this.run.difficulty])
   a.hp=a.maxHp;a.alert=true;a.hidden=royal&&i!==0
   a.cooldown=1.12;a.zone=0
   this.emit('summon',a)
   return a
  })
  this.enemies=this.stage
  this.lock=null
  if(n>1){
   this.p.hp=min(this.p.hp+38,this.p.maxHp)
   this.p.flasks=min(this.p.maxFlasks,this.p.flasks+1)
   this.p.power+=.075
  }
  this.emit('wave',this.p,n)
 }
 get stage(){return this.regions[this.zone]}
 get location(){return Math.min(this.zone,Math.max(0,Math.round(-this.p.z/32)))}
 get boss(){return this.siege&&this.stage[0]?.kind==='king'?this.stage[0]:this.regions[2][0]}
 living(a){return !a.hidden&&a.hp>0}
 enemiesNear(range,x=this.p){return this.stage.filter(a=>this.living(a)&&distance(a,x)<range).sort((a,b)=>distance(a,x)-distance(b,x))}
 nearest(range=12){return this.enemiesNear(range)[0]}
 // Select a real, committed blow. Read both facings and reject threats
 // behind cover, including in the interval between two simulation ticks.
 get counterTarget(){
  const p=this.p
  if(p.hp<=0||p.stamina<18||this.recovery>0||!['idle','block','prepare'].includes(p.action))return null
  let target=null,soonest=Infinity
  for(const a of this.stage){
   if(!this.living(a)||!a.pending||a.action!=='attack')continue
   const left=(.64-a.phase)*a.period
   if(left<-.00001||left>.190001||left>=soonest)continue
   if(distance(a,p)>min(a.reach+.12,2.51)||abs(arc(bearing(p,a)-p.yaw))>.93||
      abs(arc(bearing(a,p)-a.yaw))>.99||!this.clearLine(p,a))continue
   target=a;soonest=left
  }
  return target
 }
 get counterLine(){
  const target=this.counterTarget
  return target?oppositeLine[target.line]:null
 }
 get targets(){
  if(this.siege)return this.stage.filter(a=>this.living(a))
  if(this.location<this.zone)return [{x:0,z:thresholds[this.location].z-8.7,type:'path',name:'Return to battle'}]
  if(this.zone===2)return this.boss.hp>0?[this.boss]:[throne]
  if(this.run.gifts.length>this.zone)return [{x:0,z:thresholds[this.zone].z-8.7,type:'path',name:'Cross the gate'}]
  const remain=goals.filter(g=>g.zone===this.zone&&!this.run.lit.includes(g.id))
  if(remain.length)return remain
  const foes=this.stage.filter(a=>this.living(a))
  return foes.length?foes:[thresholds[this.zone]]
 }
 get objective(){
  if(this.siege)return this.countdown?'Reinforcements in '+Math.ceil(this.countdown):'Wave '+this.wave+'  ·  '+this.targets.length+' remain'
  const z=this.zone
  if(this.location<z)return 'Return to '+(this.location?'the keep':'the cloister')
  if(z===2)return this.boss.hp<=0?'Decide the fate of the crown':this.bossRage?'Survive the king’s last stand':'Defeat the Hollow King'
  if(this.run.gifts.length>z)return 'Enter '+(z===0?'the cloister':'the keep')
  const remain=this.stage.filter(a=>this.living(a)).length
  const count=goals.filter(g=>g.zone===z&&this.run.lit.includes(g.id)).length
  if(count<2)return 'Light both braziers  ·  '+count+' / 2'
  return remain?'Defeat the gate wardens  ·  '+remain+' left':'Open the '+(z?'royal':'cloister')+' gate'
 }
 get prompt(){
  if(this.siege)return null
  const p=this.p,z=this.zone
  const near=[...goals.filter(g=>!this.run.lit.includes(g.id)),...coffers.filter(g=>!this.run.relics.includes(g.id)),
   ...thresholds.filter(g=>g.id>=this.run.gifts.length),throne].find(g=>(g.zone===z||g.type==='relic'&&g.zone<z)&&distance(p,g)<(g.type==='gate'?3.15:2.56))
  if(!near)return null
  const g=near
  if(g.type==='gate'&&this.targets[0]!==g)return {locked:true,text:this.objective,g}
  if(g.type==='crown'&&this.boss.hp>0)return {locked:true,text:'Defeat the king first',g}
  if(this.enemiesNear(3.65).length)return {locked:true,text:'Clear nearby enemies',g}
  return {text:({altar:'Kindle the '+g.name.toLowerCase(),relic:'Open reliquary',gate:'Unseal the gate',crown:'Take the crown'})[g.type],g}
 }
 interact(){
  const info=this.prompt
  if(!info||info.locked||this.p.hp<=0||this.mode!=='play')return false
  const g=info.g
  if(g.type==='gate'){this.mode='gifts';return true}
  if(g.type==='crown'){this.mode='fate';return true}
  this.p.aim=bearing(this.p,g)
  act(this.p,'cast',.84)
  this.p.pending=false
  if(g.type==='relic'){
    this.run.relics.push(g.id)
    this.p.focus=100
    this.p.flasks=min(this.p.maxFlasks,this.p.flasks+1)
    this.emit('relic',g)
  }else{
    this.run.lit.push(g.id)
    this.p.hp=min(this.p.maxHp,this.p.hp+30)
    this.p.focus=min(100,this.p.focus+30)
    this.emit('ignite',g)
  }
  this.checkpoint()
  return true
 }
 perk(n){
  const p=this.p
  if(!n)p.power+=.3
  if(n===1){p.maxHp+=35;p.armor*=.85}
  if(n===2){p.maxFlasks++;p.potion=75}
 }
 choose(n){
  if(![0,1,2].includes(n))return
  if(this.mode==='gifts'){
   this.run.gifts.push(n)
   this.perk(n)
   this.p.flasks=this.p.maxFlasks
   this.p.hp=this.p.maxHp
   this.p.focus=min(100,this.p.focus+36)
   this.open[this.zone]=0
   this.mode='play'
   this.emit('gate',thresholds[this.zone])
   this.checkpoint()
  }else if(this.mode==='fate'){
   if(n===2&&this.run.relics.length<3)return
   this.mode='won';this.ending=n
   this.emit('victory',this.p,n)
  }
 }
 confine(a){
  const r=a.r
  if(this.practice){
   a.x=clamp(a.x,-2,2)
   a.z=clamp(a.z,-4.6,4.6)
  }
  for(let j=0;j<2;j++){
   for(const b of this.colliders)pushOut(a,b,r)
   a.x=clamp(a.x,-13+r,13-r)
   a.z=clamp(a.z,-76+r,12-r)
  }
 }
 clearLine(a,b,r=.1){
  const d=distance(a,b)
  for(let i=.42;i<d-.23;i+=.32){
   const k=i/d,x=a.x+(b.x-a.x)*k,z=a.z+(b.z-a.z)*k
   if(this.colliders.some(o=>inObstacle(x,z,r,o)))return false
  }
  return true
 }
 // Unobstructed view is the usual case. A breadth-first grid is rebuilt
 // only for a pursuer stuck behind a prop and cached as short waypoints.
 detour(a,b){
  const pos=(x,z)=>Math.round(x)+13+27*(Math.round(z)+76)
  const from=pos(a.x,a.z),end=pos(b.x,b.z)
  const prev=new Int16Array(27*89).fill(-1)
  const open=[from];prev[from]=from
  let best=from,dist=Infinity
  for(let i=0;i<open.length&&i<1200;i++){
   const v=open[i],x=v%27-13,z=Math.floor(v/27)-76
   const d=(x-b.x)**2+(z-b.z)**2
   if(d<dist){dist=d;best=v}
   if(d<1.5||v===end)break
   for(const off of [1,-1,-27,27]){
    const n=v+off,X=n%27-13,Z=Math.floor(n/27)-76
    if(abs(X)>12||Z<=-76||Z>=12||prev[n]!==-1||this.colliders.some(o=>inObstacle(X,Z,a.r+.04,o)))continue
    prev[n]=v;open.push(n)
   }
  }
  const path=[]
  while(best!==from){path.unshift({x:best%27-13,z:Math.floor(best/27)-76});best=prev[best]}
  return path
 }
 integrate(a,dt,vx,vz){
  const dx=vx-a.vx,dz=vz-a.vz
  const braking=dx*a.vx+dz*a.vz<0
  const acceleration=a===this.p?(braking?8:6.3):a.kind==='king'?3.6:a.kind==='hound'?5.7:4.5
  const response=min(1-exp(-10*dt),acceleration*dt/max(.0001,hypot(dx,dz)))
  a.vx+=dx*response;a.vz+=dz*response
  a.x+=a.vx*dt;a.z+=a.vz*dt
  if(a.recoil<1){
   const phase=min(1,a.recoil+dt/.26)
   const delta=ease(phase)-ease(a.recoil)
   a.x+=a.impulseX*delta;a.z+=a.impulseZ*delta
   a.recoil=phase
  }
  const x=a.x,z=a.z
  this.confine(a)
  // Cancel velocity into masonry while retaining motion along its face.
  const nx=a.x-x,nz=a.z-z,n2=nx*nx+nz*nz
  if(n2>1e-12){
   const lost=min(0,(a.vx*nx+a.vz*nz)/n2)
   a.vx-=nx*lost;a.vz-=nz*lost
  }
 }
 // A prepared cut can draw the enemy's guard onto its original line.
 // The blade is committed at release. Only a later attack can change it.
 startCut(line,charge,target,heading,counter,riposte){
  const p=this.p
  const directed=line!=='auto'
  const index=directed?combatLines.indexOf(line):this.comboTime>0?(this.chain+1)%3:0
  const stroke=strokes[index]
  const cost=counter?18:riposte?9:directed?stroke.cost:12
  if(p.stamina<cost)return false
  this.queued=0;this.queuedLine=null
  this.chain=index;this.comboTime=1.07
  p.directed=directed
  p.combo=index;p.line=combatLines[index]
  p.counter=counter;p.riposte=riposte
  p.charge=charge
  this.interceptTarget=counter?target:null
  this.riposteTime=0;this.parryTime=0
  act(p,'attack',stroke.period*(counter?.96:riposte?.9:1-.08*charge))
  p.stamina-=cost;this.staminaDelay=.32
  p.aim=target?bearing(p,target):heading
  plant(p,target?distance(p,target):Infinity)
  if(riposte)this.emit('riposte',p)
  this.emit('swing',p)
  return true
 }
 landCut(){
  const p=this.p,stroke=strokes[p.combo]
  p.pending=false
  const sweep=p.directed?stroke.arc:p.combo===2?1.18:1.02
  for(const a of this.enemiesNear(stroke.reach)){
   if(abs(arc(bearing(p,a)-p.yaw))>sweep||!this.clearLine(p,a))continue
   const overhead=p.combo===2
   if(!p.directed){
    this.wound(a,stroke.power,p,overhead?5.2:1.6,overhead)
    continue
   }
   // Directed strikes stop on the first body or guard in their path.
   if(a.action==='block'&&a.guardLine===p.line&&!p.feint&&!p.riposte&&!p.counter&&
      abs(arc(bearing(a,p)-a.yaw))<1.28){
    p.blocked=true;p.sequence=0;this.comboTime=0
    a.guardTime=readTime
    this.hitStop=.022
    shove(p,bearing(a,p),1.3)
    this.emit('guard',a)
    return
   }
   const changed=this.sequenceTarget===a&&p.sequenceTime>0&&p.lastLine!==p.line
   p.sequence=changed&&p.sequence<3?p.sequence+1:1
   p.sequenceTime=readTime;p.lastLine=p.line;this.sequenceTarget=a
   if(a.kind==='guard'){a.guardLine=p.line;a.guardTime=readTime}
   const finish=p.sequence===3
   const bonus=(finish?.28:changed?.09:0)+(p.riposte?.16:0)+.29*p.charge
   this.wound(a,stroke.power*(1+bonus),p,overhead||finish?5.2:1.6,overhead||finish)
   return
  }
  p.sequence=0
 }
 wound(a,power,from,force=2,stagger=false){
  if(a.hp<=0||a.invuln>0)return
  const hero=a===this.p,king=a.kind==='king'
  let dmg=power
  if(hero){
   const angle=abs(arc(bearing(a,from)-a.yaw))
   const guarded=(a.action==='block'||a.action==='parry')&&angle<1.77
   // The interception applies only to this one swing. Another foe can
   // still interrupt the attack, and damage still needs the release frame.
   if(a.action==='attack'&&a.counter&&a.pending&&from===this.interceptTarget&&
      from.action==='attack'&&angle<1.12){
    act(from,'stun',.92)
    this.run.parries++
    this.interceptTarget=null
    this.hitStop=.025
    this.emit('counter',from)
    return
   }
   if(guarded&&this.parryTime>0&&from.action==='attack'){
    act(a,'parry',.30);act(from,'stun',1.34)
    this.riposteTarget=from;this.riposteTime=.82
    this.parryTime=0;this.recovery=0
    this.run.parries++;a.invuln=.33
    a.focus=min(100,a.focus+38);a.stamina=min(100,a.stamina+22)
    this.hitStop=.031
    shove(from,bearing(a,from),3.7)
    this.emit('parry',from)
    return
   }
   const cost=from.action==='attack'&&a.guardLine===from.line?9:15
   if(guarded&&a.stamina>=cost){
    a.stamina-=cost;this.staminaDelay=.42
    if(from.action==='attack')from.blocked=true
    shove(a,bearing(from,a),force*.49)
    this.emit('block',a)
    return
   }
   this.riposteTime=0;a.sequence=0
   dmg=Math.round(dmg*[.56,1,1.4][this.run.difficulty]*a.armor*(1+.08*this.run.cycle))
   a.invuln=.66
   this.emit('hurt',a,dmg)
  }else{
   if(a.action==='stun')dmg*=1.48
   a.alert=true
   dmg=Math.round(dmg*this.p.power)
   this.p.focus=min(100,this.p.focus+12)
   this.emit('hit',a,dmg)
  }
  this.hitStop=max(this.hitStop,stagger?.024:.012)
  if(!this.practice)a.hp=max(0,a.hp-dmg)
  a.flash=.16
  shove(a,bearing(from,a),force*(king?.16:1))
  if(a.hp===0){
   act(a,'dead',hero?1.4:king?2.4:1.16)
   if(hero){
    this.delay=1.83;this.killing=true;this.run.downs++
    this.checkpoint()
   }else{
    if(this.lock===a)this.lock=null
    this.run.kills.push(a.index)
    if(king){
     for(const e of this.stage.slice(1))if(e.hp>0){act(e,'dead',1.2);e.hp=0}
     this.p.hp=this.p.maxHp
     this.lock=null
    }
    this.checkpoint()
   }
   this.emit('death',a)
  }else if(hero)act(a,'hit',.285)
  else if(a.action!=='stun'&&(!king&&(stagger||a.action!=='attack'||a.kind==='hound')||king&&stagger&&a.action!=='attack'&&a.action!=='cast')){
   act(a,'hit',stagger?.52:.24)
  }
 }
 cycleLock(){
  if(this.lock){this.lock=null;return}
  this.lock=this.nearest(15)||null
 }
 control(dt,i,incoming){
  const p=this.p
  this.queued-=dt;this.parryTime-=dt;this.staminaDelay-=dt;this.comboTime-=dt
  this.guardBuffer-=dt;this.parryCooldown-=dt;this.recovery-=dt
  this.riposteTime=max(0,this.riposteTime-dt)
  if(p.sequence>0&&(p.sequenceTime-=dt)<=0)p.sequence=0
  if(i.line==='auto'||combatLines.includes(i.line))p.guardLine=i.line
  if(p.action!=='attack'&&p.guardLine!=='auto')p.line=p.guardLine
  if(this.lock&&(!this.living(this.lock)||distance(this.lock,p)>17))this.lock=null
  if(i.lock)this.cycleLock()
  if(i.next){
   const list=this.enemiesNear(15)
   this.lock=list[(list.indexOf(this.lock)+1)%list.length]||null
  }
  if(i.use)this.interact()
  if(i.attack){this.queued=.235;this.queuedLine=p.guardLine}
  // A held button can start the next available cut. Only a fresh press
  // gets a buffer, so lifting the finger stops the chain immediately.
  else if(i.repeatStrike&&this.queued<=0){this.queued=dt;this.queuedLine=p.guardLine}
  if(i.block&&p.action==='attack'&&p.phase>=impact)this.guardBuffer=.105
  const mx=i.x||0,mz=i.z||0
  const amount=min(1,hypot(mx,mz))
  const course=amount>.02?atan2(-mx,-mz):p.yaw
  const heading=this.lock?bearing(p,this.lock):i.yaw??p.yaw
  const inputAngle=arc(course-heading)
  // Back and side inputs retain the guard. Angled forward steps can lead
  // with the body, allowing the camera to look across the path.
  const travelYaw=this.lock||abs(inputAngle)>PI*.32?heading:course
  const preparing=p.action==='prepare'
  const can=['idle','block'].includes(p.action)
  const returning=p.action==='parry'&&p.elapsed>=.08&&this.riposteTime>0
  const cancel=p.action==='attack'&&p.phase>=.57&&!p.pending
  const spend=n=>{p.stamina-=n;this.staminaDelay=.52}
  if(preparing){
   if(p.elapsed<.125)p.openingLine=p.line
   p.feint=p.line!==p.openingLine
   p.charge=p.phase
  }
  if(i.dodge&&(can||cancel||preparing)&&p.stamina>=21){
   act(p,'dodge',.68)
   p.invuln=.425;p.slide=amount>.05?course:p.yaw+PI
   p.entryX=p.vx;p.entryZ=p.vz;p.vx=p.vz=0
   spend(21);this.emit('dodge',p)
  }else if(can&&i.heal&&p.flasks>0&&p.hp<p.maxHp){
   act(p,'heal',1.03)
  }else if(can&&i.nova&&p.focus>=99.99){
   act(p,'cast',1.05)
   p.aim=p.yaw
   p.invuln=1.01;p.focus=0
  }else if((can||preparing||cancel)&&(i.block||this.guardBuffer>0)){
   // The shield can cover the withdrawal early. The sword hand must still
   // recover most of its stroke, so toggling guard cannot chain instant hits.
   if(cancel)this.recovery=max(0,(.86-p.phase)*p.period)
   this.guardBuffer=0
   this.queued=0;this.queuedLine=null
   if(p.action!=='block'){
    act(p,'block',10)
    this.parryTime=this.parryCooldown<=0?.24:0
    this.parryCooldown=.39
   }
  }else if(this.recovery<=0&&(can||returning||preparing)&&(this.queued>0||preparing&&!i.charge)){
   const line=this.queued>0?this.queuedLine:p.guardLine
   const counter=!!incoming&&line===oppositeLine[incoming.line]
   const prior=this.riposteTarget
   const riposte=!counter&&this.riposteTime>0&&this.living(prior)&&
     distance(p,prior)<2.65&&abs(arc(bearing(p,prior)-p.yaw))<1.16&&this.clearLine(p,prior)
   const nearest=this.enemiesNear(3.65).find(a=>abs(arc(bearing(p,a)-p.yaw))<1.5)
   const target=counter?incoming:riposte?prior:this.lock&&distance(this.lock,p)<3.6?this.lock:nearest
   if(!this.startCut(line,preparing?p.charge:0,target,amount>.02?travelYaw:heading,counter,riposte)&&
      (preparing||p.action==='block'))act(p,'idle')
  }else if(this.recovery<=0&&(can||returning)&&i.charge&&p.stamina>=9){
   act(p,'prepare',chargeTime)
   p.openingLine=p.line=p.guardLine==='auto'?'right':p.guardLine
   this.parryTime=0
  }else if(p.action==='block'&&this.parryTime<=0)act(p,'idle')
  if(this.staminaDelay<=0&&p.action!=='prepare'){
   const recovery=p.action==='block'?0:p.action==='attack'?7:33
   p.stamina=min(100,p.stamina+dt*recovery)
  }
  let v=0,facing=p.yaw
  const forward=cos(course-p.yaw)
  const walk=amount*(1.29+forward*(forward>0?.36:.26))
  if(p.action==='prepare'){
   p.combo=combatLines.indexOf(p.line)
   p.aim=heading
   facing=heading
   v=walk*.46
   if(p.stamina>19)spend(min(p.stamina-19,dt*6))
  }else if(p.action==='attack'){
   if(p.phase<impact)facing=p.aim
   advanceCut(p,dt,.045,.54)
   if(p.pending&&p.phase>=impact)this.landCut()
  }else if(p.action==='dodge'){
   // Cubic Hermite step. Preserve entry momentum, finish planted, and
   // keep the chest facing the threat even when stepping backwards.
   const lo=p.phase,hi=min(1,lo+dt/p.period)
   const travel=1.65*(ease(hi)-ease(lo))
   const carry=p.period*(hi*(1-hi)**2-lo*(1-lo)**2)
   p.x+=carry*p.entryX-sin(p.slide)*travel
   p.z+=carry*p.entryZ-cos(p.slide)*travel
   if(this.lock)facing=heading
  }else if(p.action==='heal'){
   v=amount*.68
   if(p.pending&&p.phase>.45){
    p.pending=false;p.flasks--
    p.hp=min(p.maxHp,p.hp+p.potion)
    this.emit('heal',p)
   }
  }else if(p.action==='cast'){
   facing=p.aim
   if(p.pending&&p.phase>=.45){
    p.pending=false
    this.emit('nova',p,6.3)
    for(const a of this.enemiesNear(6.3))if(this.clearLine(p,a))this.wound(a,65,p,8,true)
   }
  }else if(p.action==='block'){
   const a=this.lock||this.nearest(5)
   facing=a?bearing(p,a):heading
   v=walk*.62
  }else if(p.action==='idle'){
   if(this.lock||amount>.02)facing=travelYaw
   v=walk
   if(p.stamina<2)p.winded=true
   else if(p.stamina>23)p.winded=false
   if(i.sprint&&amount>.1&&!this.lock&&!p.winded&&cos(inputAngle)>.56&&forward>.52){
    v+=amount*2.1*clamp((forward-.52)/.48,0,1)
    spend(dt*10)
   }
  }
  turn(p,facing,dt,3.45)
  this.integrate(p,dt,-sin(course)*v,-cos(course)*v)
 }
 ai(a,dt){
  const p=this.p,king=a.kind==='king',rogue=a.kind==='hound'
  const dist=distance(p,a),aim=bearing(a,p)
  const rage=king&&this.bossRage
  let vx=0,vz=0,facing=a.yaw
  if(!a.alert&&dist<(king?12.7:rogue?6.6:7.3)&&this.clearLine(a,p)){
   a.alert=true;a.cooldown=.45
   this.emit('notice',a)
  }
  if(a.alert)a.alertTime+=dt
  if(a.action==='attack'){
   if(a.phase<.44)facing=aim
   advanceCut(a,dt,.27,.69)
   if(a.phase>=.64&&a.pending){
    a.pending=false
    this.emit('swing',a)
    if(dist<a.reach+.12&&abs(arc(aim-a.yaw))<(king?1.29:1.04)&&this.clearLine(a,p))this.wound(p,a.damage+(rage?5:0),a,king?6:3.9)
   }
  }else if(a.action==='cast'){
   if(a.pending&&a.phase>.72){
    a.pending=false
    this.emit('nova',a,5.55)
    if(dist<5.55)this.wound(p,33,a,8)
   }
  }else if(a.action==='idle'&&p.hp>0){
   if(king&&a.hp<=a.maxHp*.52&&!this.bossRage){
    this.bossRage=true
    for(const h of this.stage.slice(1)){
     h.hidden=false;h.alert=true;h.cooldown=1.8
     if(h.hp>0)this.emit('summon',h)
    }
    a.cooldown=1
    this.emit('rage',a)
   }
   if(!a.alert){
    const u=this.time*.43+a.index*3.21
    if(!king){
     const tx=a.homeX+1.12*sin(u)-a.x,tz=a.homeZ+.72*cos(u)-a.z
     vx=tx*.72;vz=tz*.72
     if(hypot(vx,vz)>.14)facing=atan2(-vx,-vz)
    }else facing=aim
   }else{
    facing=aim
    const attacking=this.stage.some(o=>o!==a&&o.action==='attack'&&o.phase<.51)
    const see=this.clearLine(a,p)
    // Commit to a guard before contact. An enemy already swinging or
    // staggered cannot turn a late observation into a retroactive block.
    const read=a.kind==='guard'&&p.action==='attack'&&p.directed&&p.pending&&p.phase>=.14&&
      !p.riposte&&!p.counter&&(p.feint||a.guardLine===p.line)&&dist<2.78&&
      abs(arc(aim-a.yaw))<1.22&&abs(arc(bearing(p,a)-p.yaw))<1.02&&see
    if(read){
     if(p.feint)a.guardLine=p.openingLine
     a.guardTime=readTime
     act(a,'block',.39)
    }else if(king&&a.cooldown<=0&&a.alertTime>(rage?5.8:8.2)&&dist<5&&see){
     act(a,'cast',1.87);a.alertTime=0;a.cooldown=2.36
     this.emit('warn',a)
    }else if(dist<a.reach&&a.cooldown<=0&&see&&abs(arc(aim-a.yaw))<.76&&(!attacking||king)){
     a.combo=(a.combo+1)%(king?3:4)
     a.line=combatLines[a.combo]
     act(a,'attack',a.duration*(rage?.78:1))
     plant(a,dist)
     a.cooldown=a.period+(rogue?.69:king?.59:.85)
     this.emit('windup',a)
    }else{
     let forward=clamp((dist-(a.reach*.81))*1.52,-.73,rogue?2.25:king?1.35:1.67)
     let side=this.practice?0:clamp(a.reach+1.2-dist,0,1)*clamp((a.cooldown-.16)*2,0,1)*a.strafe*(rogue?.68:.45)
     let dir=aim
     if(!see){
      a.delay-=dt
      if(a.delay<=0){a.path=this.detour(a,p);a.delay=.69}
      while(a.path?.length&&distance(a,a.path[0])<.38)a.path.shift()
      if(a.path?.length){dir=bearing(a,a.path[0]);facing=dir;forward=1.5;side=0}
     }
     forward*=clamp(.48+.52*cos(dir-a.yaw),.08,1)
     vx=-sin(dir)*forward+cos(dir)*side
     vz=-cos(dir)*forward-sin(dir)*side
    }
   }
  }
  turn(a,facing,dt,king?1.99:rogue?3.1:2.46)
  this.integrate(a,dt,vx,vz)
 }
 step(dt,i={}){
  if(this.mode!=='play'||dt<=0)return
  const p=this.p
  this.time+=dt
  if(this.hitStop>0){
   this.hitStop-=dt
   if(i.line!==undefined)(this.buffer??={}).line=i.line
   if(i.attack)(this.buffer??={}).attack=true
   if(i.block)(this.buffer??={}).block=true
   for(const k of ['dodge','use','heal','nova','lock','next'])if(i[k])(this.buffer??={})[k]=true
   return
  }
  if(this.buffer){i={...i,...this.buffer};this.buffer=null}
  this.run.time+=dt
  for(let j=0;j<this.open.length;j++)if(this.open[j]<1){
   const before=this.open[j]
   this.open[j]=min(1,before+dt/2.1)
   if(before<=.66&&this.open[j]>.66)this.updateWalls()
  }
  const active=[p,...this.stage.filter(a=>!a.hidden&&!a.absent)]
  const incoming=i.attack||p.action==='prepare'&&!i.charge?this.counterTarget:null
  for(const a of active){
   a.oldX=a.x;a.oldZ=a.z
   advance(a,dt)
  }
  if(this.practice){
   // A practice bout never modifies progression or fires an interaction.
   this.lock=this.solo?null:this.stage[0]
   i={attack:i.attack,repeatStrike:i.repeatStrike,line:i.line,charge:i.charge,block:i.block,dodge:i.dodge,x:i.x,z:i.z,yaw:this.solo?0:undefined}
  }
  if(p.hp>0)this.control(dt,i,incoming)
  else if(this.killing&&(this.delay-=dt)<=0)this.mode='dead'
  for(const a of active){
   if(a===p||a.hp<=0)continue
   this.ai(a,dt)
  }
  for(let j=0;j<active.length;j++){
   const a=active[j]
   if(a.hp<=0)continue
   for(let k=j+1;k<active.length;k++){
    const b=active[k],d=distance(a,b),space=a.r+b.r+.14
    if(b.hp<=0||d>=space)continue
    const x=d>0?(a.x-b.x)/d:1,z=d>0?(a.z-b.z)/d:0
    const force=(space-d)*.51
    a.x+=x*force;a.z+=z*force;b.x-=x*force;b.z-=z*force
    this.confine(a);this.confine(b)
   }
  }
  for(const a of active){
   const dx=a.x-a.oldX,dz=a.z-a.oldZ,d=hypot(dx,dz)
   a.speed=min(7,d/dt);a.distance+=d
   a.moveAngle=a.speed>.04?arc(atan2(-dx,-dz)-a.yaw):0
  }
  if(this.siege&&p.hp>0&&!this.stage.some(a=>this.living(a))){
   if(!this.countdown)this.countdown=4.5
   else if((this.countdown-=dt)<=0)this.nextWave()
  }
  if(this.zone<2&&this.run.gifts.length>this.zone&&p.z<-20.1-this.zone*32){
   this.run.zone=++this.zone
   this.lock=null;this.checkpoint();this.emit('zone',p)
  }
 }
}
