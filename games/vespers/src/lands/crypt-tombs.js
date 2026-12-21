import { Mason } from './crypt-masonry.js'

const {PI,cos,sin,abs}=Math,tau=PI*2
function slab(g,x,z,w,d,y,mat,light,rand){
  // Chipped octagonal flags, with a narrow bevel catching the skylight.
  const cuts=Array.from({length:4},()=>.009+rand()**3*.079)
  const outline=(s,h)=>{
    const a=x-w*.5+s,b=x+w*.5-s,c=z-d*.5+s,e=z+d*.5-s
    return [[a,h,c+cuts[0]],[a,h,e-cuts[1]],[a+cuts[1],h,e],[b-cuts[2],h,e],[b,h,e-cuts[2]],[b,h,c+cuts[3]],[b-cuts[3],h,c],[a+cuts[0],h,c]]
  }
  const top=outline(.013,y),rim=outline(0,y-.018)
  g.face(mat,top,light)
  for(let i=0;i<8;i++){
    const j=(i+1)%8
    g.face(mat,[top[j],top[i],rim[i],rim[j]],light*1.13)
  }
}
function path(g,rand){
  g.box('brick',0,-.498,-14.5,3.91,.864,45.6,.54)
  for(let i=0;i<48;i++){
    const z=7.5-i*.93
    for(let side of [-1,1]){
      const x=side*1.799
      slab(g,x,z,.352,.919,.027,'edge',.65+.26*rand(),rand)
      g.box('basalt',x,-.12,z,.356,.242,.919,.86)
      g.box('bronze',side*1.614,-.011,z,.031,.052,.901)
      // Opus sectile. A bronze lozenge set into each run of edging.
      g.face('bronze',[[x-.092,.029,z],[x,.029,z+.252],[x+.092,.029,z],[x,.029,z-.252]])
      g.face('basalt',[[x-.058,.030,z],[x,.03,z+.185],[x+.058,.03,z],[x,.03,z-.185]])
      if(i%3){
        for(let j=0;j<3;j++){
          const r=.015+rand()**3*.058
          g.orb('brick',x+(rand()-.5)*.28,.027,z+(rand()-.5)*.71,r,r*.37,r*.74,5,.62+rand()*.31)
        }
      }
    }
    let start=-1.598
    const columns=i%3===1?2:3
    for(let k=0;k<columns;k++){
      const end=k===columns-1?1.598:-1.598+3.196*(k+1)/columns+(rand()-.5)*.419
      slab(g,(start+end)*.5,z,end-start-.012,.918,-.006+.01*rand(),'road',.69+.36*rand(),rand)
      start=end
    }
  }
  for(const z of [3.52,-3.92,-11.36,-18.8,-26.24]){
    // A set of weathered, inset eight-point compass roses.
    for(let i=0;i<8;i++){
      const a=tau*i/8
      const p=(r,t)=>[r*cos(a+t),.006,z-r*sin(a+t)]
      g.face('bronze',[p(.084,0),p(.17,-.34),p(i%2?.298:.382,0),p(.17,.34)],.75)
    }
  }
}

function skull(g,x,y,z,s=1){
  const sphere=(m,dx,dy,dz,r,h,d)=>g.orb(m,x+dx*s,y+dy*s,z+dz*s,r*s,h*s,d*s,8)
  sphere('bone',0,.129,-.025,.084,.097,.106)
  sphere('bone',0,.086,.034,.074,.061,.056)
  for(const side of [-1,1]){
    sphere('bone',side*.064,.081,.038,.024,.029,.026)
    sphere('void',side*.035,.119,.067,.032,.032,.019)
  }
  sphere('void',0,.078,.084,.012,.019,.011)
  for(let i=-3;i<=3;i++){
    const d=i*.012
    g.box('bone',x+s*d,y+s*.033,z+s*(.073-abs(d)*.32),.010*s,.022*s,.019*s)
  }
  sphere('bone',0,.019,.035,.049,.018,.048)
}
function candle(g,flames,x,y,z,h,r){
  g.lathe('wax',x,z,[[r,y],[r*.94,y+h],[r*.64,y+h+.008],[.002,y+h-.002]],7)
  g.rod('void',[x,y+h-.004,z],[x,y+h+.018,z],.004,4)
  if(r>.044){
    for(let i=0;i<3;i++){
      const u=x+sin(i*2.14)*r,v=z+cos(i*2.14)*r
      g.rod('wax',[u,y+h,v],[u,y+h*(.61+.12*i),v],.009,5)
    }
  }
  flames.push([...g.world(x,y+h+.012,z),.064+r*.62,0])
}
function cluster(g,flames,x,y,z,n,rand){
  for(let i=0;i<n;i++){
    const d=Math.sqrt(i)*.106
    candle(g,flames,x+sin(2.38*i)*d,y,z+cos(2.38*i)*d,.10+rand()*.224+(i?0:.13),.031+rand()*.019)
  }
}

function sarcophagus(g,flames,rand){
  g.box('brick',0,-.355,0,1.87,1.26,3.49)
  g.box('basalt',0,.307,0,1.924,.143,3.581)
  g.box('edge',0,.445,0,1.477,.142,2.524)
  g.box('pillar',0,.826,0,1.332,.667,2.411)
  g.box('bronze',0,.543,0,1.375,.062,2.45)
  g.box('edge',0,1.175,0,1.403,.11,2.493)
  g.box('road',0,1.268,0,1.478,.103,2.554)
  g.box('edge',0,1.358,0,1.29,.109,2.366)
  g.box('pillar',0,1.426,0,1.09,.045,2.196)
  for(let i=-2;i<=2;i++){
    for(const sign of [-1,1]){
      const x=sign*.673,z=i*.511
      g.lathe('edge',x,z,[[.073,.552],[.073,.632],[.045,.666],[.045,1.018],[.082,1.066],[.082,1.129]],7)
      if(i<2)g.box('bronze',x,.828,z+.25,.038,.227,.038)
    }
  }
  g.hoop('bronze',0,.832,1.213,.235,.031,24)
  for(let i=0;i<8;i++){
    const t=i*PI/4
    g.rod('bronze',[0,.832,1.224],[cos(t)*.196,.832+sin(t)*.196,1.224],i%2?.009:.026)
  }
  g.box('bronze',0,1.469,-.09,.149,.063,1.56)
  g.box('bronze',0,1.467,-.295,.797,.064,.161)
  for(let i=-1;i<=1;i++)g.box('bronze',.326*i,1.475,-.299,.174,.072,.22)
  cluster(g,flames,-.334,1.448,.716,5,rand)
  skull(g,.234,1.45,.792,1.03)
  cluster(g,flames,.584,.378,1.495,6,rand)
}

function brazier(g){
  g.lathe('bronze',0,0,[[.018,-.666],[.083,-.573],[.07,-.523],[.142,-.483],[.119,-.403],[.296,-.337],[.397,-.201],[.443,-.088],[.47,-.075],[.47,-.009],[.414,.015],[.373,-.06],[.29,-.164],[.002,-.201]],16)
  g.lathe('gilt',0,0,[[.311,-.335],[.362,-.3],[.365,-.267],[.336,-.26]],16)
  g.lathe('gilt',0,0,[[.456,-.061],[.485,-.046],[.485,-.023],[.456,-.015]],16)
  g.lathe('ember',0,0,[[.397,-.067],[.015,-.043]],16)
  for(let i=0;i<12;i++){
    const a=tau*i/12
    g.rod('gilt',[.115*cos(a),-.437,.115*sin(a)],[.437*cos(a),-.105,.437*sin(a)],.017,5)
    if(i%4===0){
      g.rod('bronze',[.409*cos(a),-.085,.409*sin(a)],[0,1.036,0],.015,5)
      g.orb('gilt',.454*cos(a),-.07,.454*sin(a),.048,.065,.048,6)
    }
  }
  g.orb('gilt',0,1.013,0,.085,.098,.085)
  return g
}

function rail(g,flames,side,z,rand){
  const x=side*2.024
  g.lathe('basalt',x,z,[[.263,-.51],[.263,.143],[.225,.181],[.218,.235],[.141,.283],[.138,.638],[.202,.688],[.203,.779],[.152,.824],[.001,.824]],8)
  g.lathe('bronze',x,z,[[.174,.554],[.193,.563],[.193,.627],[.174,.637]],8)
  if(rand()<.42)skull(g,x,.826,z,.88)
  else candle(g,flames,x,.825,z,.078+rand()*.149,.053)
}

export function dressCrypt(scene,mats,rand){
  const g=new Mason(),flames=[],lamps=[],censers=[]
  path(g,rand)
  g.finish(scene,'Raised causeway',mats)
  for(let i=0;i<5;i++){
    const z=-5.5-i*7.5
    if(i!==4)for(const side of [-1,1]){
      const x=side*2.696,y=1.925+.21*rand()
      const anchor=z+.21
      censers.push([x,anchor,0,y])
      lamps.push({x,y:y+.174,z:anchor})
      for(let j=0;j<5;j++){
        const d=j?.243:0
        flames.push([x+d*cos(j*1.571),y-.032,anchor+d*sin(j*1.571),j?.285+rand()*.156:.64,1])
      }
      // Alternating links hang under the stone springer.
      for(let j=0;j<26;j++){
        g.frame(x,anchor,j%2?.374:1.944)
        g.hoop('bronze',0,y+1.10+j*.094,0,.061,.012,8)
      }
      g.frame()
    }
    for(let side of [-1,1]){
      const tx=side*3.711
      if((side===1&&i%2===0)||(side===-1&&i%2===1)){
        g.frame(tx,z+3.293,.12*side)
        sarcophagus(g,flames,rand)
        g.frame()
      }
      const x=side*2.024
      if(i<4){
        for(const dz of [.523,-1.972])rail(g,flames,side,z+dz,rand)
        const p=t=>[x,.583-.236*sin(PI*t),z+.523-2.495*t]
        for(let j=0;j<24;j++){
          const u=j/24
          g.rod('bronze',p(u),p(u+1/24),.022,5)
          g.orb('bronze',...p(u),.029,.032,.047,5)
        }
      }
      // Islets of votive lights in the dark, out past the arcade.
      for(const distance of [6.4,10.09,14.1]){
        const cx=side*(distance+rand()-.5),cz=z+2.14+rand()*2.74,r=.58+rand()*.27
        g.lathe('brick',cx,cz,[[r+.12,-.74],[r+.12,-.013],[r,.116],[r,.286],[.001,.286]],9)
        cluster(g,flames,cx,.286,cz,4+Math.floor(rand()*4),rand)
      }
    }
  }
  g.finish(scene,'Memorials',mats)
  brazier(new Mason()).finish(scene,'Hanging lamps',mats,censers)
  return {lamps,flames}
}

function filigree(g,x,y,z,r,n,material){
  g.hoop(material,x,y,z,r,.024,n*3)
  for(let i=0;i<n;i++){
    const a=tau*i/n
    const p=(d,t,bias)=>[x+d*cos(a+t),y+d*sin(a+t),z+bias]
    const f=tau/n
    const tip=p(r+.127,0,.035)
    const left=p(r+.021,-.34*f,0),right=p(r+.021,.34*f,0),foot=p(r+.011,0,.052)
    g.face(material,[foot,tip,right])
    g.face(material,[foot,left,tip],.75)
    if(i%2===0)g.orb('opal',...p(r,0,.026),.025,.025,.025,6)
  }
}
function sacredCross(g,y,z,r,material){
  for(let k=0;k<4;k++){
    const a=k*PI/2
    const p=(u,v,w)=>[r*(u*cos(a)-v*sin(a)),y+r*(u*sin(a)+v*cos(a)),z+w]
    const outline=[[.012,-.125],[.46,-.117],[.82,-.24],[1,-.228],[.905,0],[1,.228],[.82,.24],[.46,.117],[.012,.125]]
    for(let j=0;j<outline.length-1;j++){
      const b=outline[j],c=outline[j+1]
      g.face(material,[p(.17,0,.093),p(...b,.01),p(...c,.01)],j%2?.89:1.15)
      g.rod('gilt',p(...b,.015),p(...c,.015),.018)
    }
  }
  g.hoop('gilt',0,y,z+.09,.193*r,.038,18)
  g.orb('opal',0,y,z+.106,.158*r,.158*r,.085)
}
export function sanctuary(scene,mats,flames,rand){
  const g=new Mason()
  g.frame(0,-35)
  // Steps and a porphyry ciborium.
  for(let i=0;i<4;i++){
    g.box(i%2?'edge':'basalt',0,.066+.137*i,-.736,5.45-.395*i,.138,4.775-.453*i)
  }
  g.box('brick',0,-.49,-.736,5.45,.966,4.775)
  for(const sign of [-1,1]){
    for(let i=0;i<2;i++){
      const x=sign*1.626,z=.102-i*1.637
      g.lathe('basalt',x,z,[[.337,.499],[.337,.753],[.274,.832],[.252,.911],[.195,1.008],[.179,2.979],[.262,3.077],[.26,3.233]],16)
      for(const h of [.762,.908,2.925,3.104])g.lathe('gilt',x,z,[[.203,h],[.265,h+.016],[.265,h+.066],[.181,h+.078]],14)
      for(let j=0;j<8;j++){
        const a=tau*j/8
        g.rod('bronze',[x+.194*cos(a),.95,z+.194*sin(a)],[x+.182*cos(a),2.937,z+.182*sin(a)],.018)
      }
      g.box('edge',x,3.24,z,.661,.16,.661)
      g.box('gilt',x,3.321,z,.701,.035,.701)
    }
    for(const [x,y,z] of [[1.9,.137,1.478],[1.64,.274,1.24],[1.42,.411,.966],[1.11,.548,.758],[1.86,.548,-.523]]){
      cluster(g,flames,sign*x,y,z,6,rand)
    }
    skull(g,sign*1.51,.274,1.341,1.15)
  }
  // A tympanum of radial stone ribs and bronze interlace.
  g.arc('pillar',0,3.316,0,[[1.352,-1.719],[1.352,.217],[1.917,.217],[1.917,-1.719]],0,PI,38)
  for(const r of [1.361,1.451,1.794,1.908])
    g.arc('gilt',0,3.316,.226,[[r-.046,0],[r-.026,.067],[r+.022,.067],[r+.053,0]],0,PI,42)
  for(let i=0;i<25;i++){
    const a=PI*(i+.5)/25
    g.hoop('bronze',1.624*cos(a),3.316+1.624*sin(a),.239,.089,.021,10)
    g.orb('opal',1.624*cos(a),3.316+1.624*sin(a),.249,.055,.055,.046,7)
  }
  // Radiant icon, visible down the full nave.
  const y=2.944
  g.hoop('bronze',0,y,-.856,1.277,.118,72)
  g.hoop('awakening',0,y,-.739,1.281,.037,72)
  filigree(g,0,y,-.822,1.117,32,'gilt')
  g.hoop('gilt',0,y,-.794,.754,.032,54)
  for(let j=0;j<64;j++){
    const a=tau*j/64,r=j%2?.845:.649
    g.rod(j%2?'gilt':'awakening',[r*cos(a),y+r*sin(a),-.894],[1.333*cos(a),y+1.333*sin(a),-.894],j%2?.009:.015)
  }
  sacredCross(g,y,-.636,.91,'gilt')

  g.box('basalt',0,.686,.033,2.341,.328,1.27)
  g.box('bronze',0,.846,.033,2.43,.083,1.353)
  g.box('pillar',0,.922,.033,2.514,.112,1.416)
  g.box('gilt',0,.982,.033,2.52,.036,1.416)
  for(const side of [-1,1])cluster(g,flames,.981*side,1.006,.36,4,rand)

  // Reliquary with a central lamp, enamel arcades, twisted ribs and a
  // pyramidal lid. The lens is directly behind the pierced Gothic grille.
  g.box('bronze',0,1.088,.179,1.464,.16,.725)
  g.box('gilt',0,1.167,.179,1.481,.05,.754)
  g.box('basalt',0,1.401,.179,1.373,.459,.672)
  for(const y of [1.231,1.619])g.box('gilt',0,y,.183,1.46,.052,.748)
  for(let j=-3;j<=3;j++){
    const x=j*.192
    g.arc('gilt',x,1.453,.541,[[.071,-.022],[.071,.034],[.091,.042],[.108,.028],[.108,-.022]],0,PI,9)
    for(const side of [-1,1])g.rod('gilt',[x+side*.085,1.232,.548],[x+side*.085,1.458,.548],.016)
    if(abs(j)>1)g.orb('opal',x,1.394,.527,.041,.074,.039)
  }
  g.box('bronze',0,1.68,.18,1.51,.099,.779)
  const base=[[-.746,1.716,.566],[.746,1.716,.566],[.746,1.716,-.206],[-.746,1.716,-.206]]
  for(let j=0;j<4;j++){
    const top=[0,2.006,.18]
    g.face('bronze',[base[j],base[(j+1)%4],top])
    g.rod('gilt',base[j],top,.021)
  }
  g.orb('gilt',0,2.009,.18,.072,.072,.072)
  for(let j=-9;j<=9;j++){
    g.orb('gilt',j*.076,1.678,.582,.024,.027,.021,6)
    g.orb('gilt',j*.076,1.122,.564,.024,.027,.021,6)
  }
  g.orb('awakening',0,1.527,.578,.193,.193,.087,18)
  filigree(g,0,1.527,.618,.227,14,'gilt')
  g.hoop('bronze',0,1.527,.668,.167,.016,27)
  for(let j=0;j<4;j++){
    const a=PI*j/4,u=.158*cos(a),v=.158*sin(a)
    g.rod('gilt',[-u,1.527-v,.671],[u,1.527+v,.671],.011,5)
  }
  flames.push([0,1.535,-34.29,1.22,2],[0,y,-35.411,2.38,3])
  g.finish(scene,'Reliquary of the deep',mats)
}
