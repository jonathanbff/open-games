import {PI,TAU,cos,sin,G,rng} from './model.js'
import {shrines} from './devotion.js'
import {socket,tray} from './offering.js'
const signs=[-1,1]
export function dress(m){
  const rnd=rng(1453),at=m.at.bind(m),box=m.box.bind(m),rod=m.rod.bind(m),ring=m.ring.bind(m)
  const brass='brass',pale=0xf5ddb7
  function cross(x,y,z,s){
    at(x,y,z,0,()=>{
      box(0,0,0,.09*s,1.22*s,.087*s,brass)
      box(0,.19*s,0,.8*s,.09*s,.09*s,brass)
      ring(0,.19*s,0,.18*s,.022*s,brass,undefined,22,true)
      for(const [i,j] of [[0,.61],[-.4,.19],[.4,.19]])m.sphere(i*s,j*s,0,.07*s,.07*s,.06*s,brass)
    })
  }
  function polycandelon(x,y,z,r,height,n=11){
    at(x,y,z,0,()=>{
      for(const i of [-1,1])ring(0,i*.07,0,r,.028,brass,undefined,38)
      m.surface(n*4,1,(u,t)=>[r*cos(u*TAU),.125*(t-.5),r*sin(u*TAU),n*u,t],'band',0xe2c789)
      // Scalloped bronze rim, suspended droplets and pendant.
      for(let j=0;j<n;j++){
        const a=(j+.5)*TAU/n,px=r*cos(a),pz=r*sin(a)
        at(px,-.074,pz,PI/2-a,()=>{
          m.ring(0,.055,0,.078,.012,brass,undefined,8,true)
          m.sphere(0,-.062,0,.024,.052,.024,brass,undefined,6)
        })
      }
      rod([0,-.15,0],[0,-.43,0],.018,brass)
      cross(0,-.58,0,.314)
      const top=r*1.56+1
      for(let i=0;i<3;i++){
        const a=TAU*i/3
        rod([r*cos(a),.06,r*sin(a)],[0,top,0],.023,'metal')
        rod([r*cos(a),0,r*sin(a)],[0,-.12,0],.021,brass)
        for(let j=1;j<=3;j++){
          const f=j*.25
          m.sphere(r*(1-f)*cos(a),top*f,r*(1-f)*sin(a),.046,.068,.046,brass,undefined,6)
        }
      }
      rod([0,top,0],[0,height-y,0],.033,'metal')
      m.sphere(0,top,0,.094,.16,.094,brass)
      m.sphere(0,-.15,0,.15,.16,.15,brass)
      for(let i=0;i<n;i++){
        const a=i*TAU/n,bx=r*cos(a),bz=r*sin(a)
        m.cyl(bx,.108,bz,.05,.124,brass,undefined,.107,9)
        m.cyl(bx,.17,bz,.08,.012,'fire',undefined,.08,8)
        m.flare(bx,.237,bz,1.20)
      }
      m.light(0,.24,0,.81*n)
    })
  }
  function taper(x,y,z,r,h,lit=true){
    const wax=rnd()>.43?0xf1cb80:0xffe2a9
    m.cyl(x,y+h/2,z,r,h,'skin',wax,r*.9,11)
    m.cyl(x,y+h+.013,z,.004,.034,'metal',undefined,.004,5)
    for(let j=0;j<3;j++){
      const a=rnd()*TAU,l=(.1+rnd())*.28*h
      const bx=x+r*.9*cos(a),bz=z+r*.9*sin(a)
      rod([bx,y+h,bz],[bx,y+h-l,bz],r*.16,'skin',wax,5,r*.08)
      m.sphere(bx,y+h-l,bz,r*.137,r*.24,r*.137,'skin',wax,5)
    }
    if(lit)m.flare(x,y+h+.056,z,.68+rnd()*.39)
    else m.wicks.push(m.point(x,y+h+.054,z))
  }
  function candles(x,z,h,r,n=11,y=0){
    at(x,y,z,0,()=>{
      m.shade(0,0,0,.82,.79);m.obstacle(0,0,r*1.7,r*1.7)
      m.skin(0,0,0,[[.25,0],[.26,.045],[.23,.072],[.21,.1],[.13,.14],[.093,.23],[.057,.29],[.046,h*.61],[.067,h*.76],[.103,h-.18],[.194,h-.128],[r-.014,h-.066],[r,h],[.01,h]],brass)
      m.sphere(0,h*.54,0,.112,.127,.112,brass)
      m.cyl(0,h-.027,0,r+.001,.091,'band',pale,r+.004,38,true)
      for(const [a,b] of [[.22,.09],[.107,h-.18],[r,h+.018],[r,h-.071],[.07,h*.4]])ring(0,b,0,a,.013,brass,undefined,36)
      m.cyl(0,h+.007,0,r*.92,.018,'stone',0xba9053,r*.92,30)
      for(let i=0;i<n;i++){
        const a=i*2.4,rad=.82*r*Math.sqrt((i+1)/n)
        taper(cos(a)*rad,h+.014,sin(a)*rad,.017+.017*rnd(),.067+rnd()*.36)
      }
      taper(0,h+.013,0,.031,.48,false)
      for(let i=0;i<7;i++){
        const a=rnd()*TAU,rx=r*cos(a),rz=r*sin(a),l=.01+rnd()**2*.18
        m.sphere(rx,.002+h,rz,.038,.017,.028,'skin',pale,6)
        rod([rx,h,rz],[rx,h-l,rz],.013,'skin',pale,6,.006)
      }
      m.light(0,h+.32,0,n*.72)
    })
  }
  for(const s of signs){
    candles(s*1.54,37.14,1.01,.353,s<0?10:15)
    candles(s*2.32,37.87,s<0?.8:1.16,.314,9)
    candles(s*3.46,32.51,.86,.48,18)
    for(const z of [-22,-11,2,16,26]){
      candles(s*(z===26?6.6:z===-11?12.4:10.96),z,.96,.39,12)
      polycandelon(s*(z===26?5.8:10.2),4.73+rnd()*.9,z-2.5,1.16,27.5,14)
    }
    for(const z of [-15.8,15.8]){
      // Bronze lamp on a bracket, close enough to rake light along the pier.
      at(s*15.86,2.83,z,-s*PI/2,()=>{
        box(0,.2,.02,.32,.52,.15,'brass')
        rod([0,.04,.08],[0,.61,.74],.027,brass)
        rod([0,.61,.04],[0,.61,.74],.032,brass)
        for(let j=0;j<3;j++){
          const a=TAU*j/3
          rod([0,.63,.72],[.17*cos(a),-.06,.72+.17*sin(a)],.012,brass)
        }
        m.skin(0,-.24,.72,[[.03,0],[.06,.04],[.14,.086],[.186,.166],[.17,.19],[.074,.192]],brass)
        m.cyl(0,-.039,.72,.094,.014,'fire')
        m.flare(0,.04,.72,1.54);m.light(0,.12,.67,4.3)
      })
    }
    for(let i=0;i<5;i++){
      const z=11.03-i*5.51
      polycandelon(s*15.45,4.43,z,.67,11.27,8)
      polycandelon(s*23.01,3.45,z*2.03,.47,10.55,6)
      polycandelon(s*22.14,15.42,z*2.04,.52,22.44,7)
    }
    for(let j=0;j<4;j++){
      const x=s*(4.1+7.3*j)
      polycandelon(x,3.98,39,.49,10.54,7)
      polycandelon(x,15.68,38.64,.62,22.44,7)
    }
    candles(20+s*3.39,8.21,1.04,.31,10,G)
    candles(s*29.52,38.23,1.13,.32,10)
    candles(s*18.39,-2.44,.98,.27,7,G)
    candles(s*28,-9.48,1.06,.33,10)
  }
  for(let i=0;i<8;i++){
    const a=TAU*(i+.5)/8
    polycandelon(6.75*cos(a),6.9,6.75*sin(a),1.02,55,13)
  }
  polycandelon(0,12.72,0,3.2,55.6,38)
  // Sanctuary screen and ciborium. Interpretive late furnishings.
  at(0,0,-23.4,0,()=>{
    for(let j=0;j<3;j++)box(0,.064+j*.132,-6.46,15.7-j*.36,.134,14.4-j*.62,'stone',pale)
    m.obstacle(0,-6.46,15.7,14.44)
    m.shade(0,0,-3.42,11.8,5)
    for(let i=-4;i<=4;i++){
      const x=i*1.64
      if(i!==0){
        for(const side of signs){
          box(x+side*.689,2.83,.138,.045,2.36,.07,'brass')
          box(x,2.83+side*1.175,.138,1.426,.052,.068,'brass')
          m.cyl(x+side*.72,2.82,.154,.049,2.51,'purple',0xffece0,.048,12)
        }
        // An openwork, lobed arch over each icon.
        for(let j=0;j<16;j++){
          const a=j*PI/16,b=(j+1)*PI/16
          rod([x+.691*cos(a),3.56+.446*sin(a),.149],[x+.691*cos(b),3.56+.446*sin(b),.149],.033,brass)
          m.sphere(x+.667*cos(b),3.56+.414*sin(b),.157,.017,.017,.024,'stone',pale,6)
        }
        box(x,1.22,0,1.54,1.61,.27,'green')
        box(x,2.89,0,1.41,2.21,.17,'wood')
        m.surface(1,1,(u,t)=>[x+(u-.5)*1.34,2.825+(t-.5)*2.31,.117,(i+(i<0?4:3)+u)/8,t],'saint')
        box(x,1.21,0,1.29,1.21,.31,'door')
      }
      for(const s of signs){
        m.cyl(x+s*.796,2.52,0,.084,4.32,'stone',pale,.081,12)
        for(const y of [.59,1.9,3.96,4.49])m.cyl(x+s*.796,y,0,.11,.123,brass,undefined,.11,12)
      }
      m.cyl(x,4.86,0,.089,.28,brass);m.sphere(x,5.02,0,.141,.156,.141,brass)
    }
    for(const y of [.62,1.83,4.22,4.57])for(const s of signs)box(4.12*s,y,0,6.62,.131,.43,brass)
    box(0,4.39,0,14.92,.29,.402,'purple')
    m.surface(72,1,(u,t)=>[(u-.5)*14.92,4.245+.29*t,.205,u*8,t],'band')
    for(const s of signs){
      for(let j=0;j<=7;j++){
        const x=s*(.813+.82*j)
        m.sphere(x,4.76,.026,.057,.1,.061,brass)
        m.cyl(x,4.42,.229,.04,.124,brass,undefined,.028,7)
      }
    }
    m.surface(48,1,(u,t)=>[cos(u*TAU)*.953*t,4.62+sin(u*TAU)*.953*t,.294,.5+.47*cos(u*TAU)*t,.5+.47*sin(u*TAU)*t],'christ')
    ring(0,4.62,.29,.98,.067,brass,undefined,48,true)
    ring(0,4.62,.306,.9,.021,brass,undefined,48,true)
    m.cyl(0,5.81,0,.06,1.36,brass)
    cross(0,6.64,.08,1.23)
    for(const s of signs){
      for(const z of [-5.6,-10.48])m.cyl(2.28*s,3.38,z,.214,6,'purple')
      candles(2.43*s,2.32,1.04,.54,24)
      candles(5.87*s,1.83,1.23,.38,13)
      polycandelon(4*s,6.43,1.23,.71,17.88,8)
    }
    box(0,6.55,-8.04,5.2,.5,5.61,'band')
    at(0,7.99,-8.04,PI/4,()=>m.cyl(0,0,0,3.73,2.47,brass,undefined,.06,4))
    cross(0,9.84,-8.04,1.15)
    for(const s of signs)for(const end of signs){
      const x=s*2.51,z=-8.04+end*2.62
      rod([x,6.71,z],[0,9.24,-8.04],.066,brass)
      m.cyl(x*.9,6.18,z,.33,.34,'lace')
    }
    box(0,1.1,-7.04,3.73,1.44,2,'stone',pale)
    box(0,1.76,-7.04,3.94,.29,2.16,'cloth',0x922f28);cross(0,2.58,-7.04,1.05)
    m.light(0,2.46,-6.05,8)
  })
  // Conjectural devotional furnishings, kept out of the architectural study.
  // Shallow raised lips and a slightly recessed gesso ground on the boards.
  function shrine(x,z,a,k){
    at(x,0,z,a,()=>{
      m.obstacle(0,0,1.01,.64);m.shade(0,0,0,1.04,.84,.92)
      box(0,.06,0,1.11,.121,.77,'stone',0xbdab98)
      box(0,.176,0,.972,.13,.65,'green')
      for(const s of signs){
        for(const q of signs){
          const bx=s*.369,bz=q*.198
          m.skin(bx,0,bz,[[.091,.19],[.114,.26],[.076,.319],[.06,.64],[.078,.71],[.112,.766]],'purple',0xfff2ed,18)
          for(const h of [.31,.683])ring(bx,h,bz,.083,.015,brass)
        }
        box(s*.448,1.392,-.1,.054,1.25,.118,'fret')
        m.cyl(s*.447,1.4,.014,.043,1.18,'green')
        for(const y of [.84,1.93])m.cyl(s*.447,y,.014,.055,.095,brass)
      }
      box(0,.777,0,1.061,.114,.74,'cipollino')
      box(0,1.385,-.094,.847,1.113,.119,'wood')
      m.surface(1,1,(u,t)=>[(u-.5)*.751,.89+.986*t,-.027,k+.003+.994*u,.004+.992*t],'panelIcon')
      for(const s of signs){
        for(const [d,w,k] of [[.389,.034,brass],[.412,.021,'wood'],[.372,.009,brass]]){
          box(s*d,1.385,-.019,w,1.06,.025,k)
          box(0,1.385+s*(d+.117),-.019,.796,w,.025,k)
        }
        for(let i=0;i<=12;i++)m.sphere(s*.388,.898+.081*i,-.002,.008,.008,.007,'stone',pale,5)
      }
      box(0,1.983,-.085,1.034,.081,.354,'stone')
      m.surface(28,1,(u,t)=>[(.427+.08*t)*cos(PI*u),1.99+(.234+.074*t)*sin(PI*u),.046,u*3,t],'band')
      for(const r of [.431,.501])for(let j=0;j<28;j++){
        const edge=t=>[r*cos(t*PI/28),1.99+(r-.192)*sin(t*PI/28),.046]
        rod(edge(j),edge(j+1),.013,brass)
      }
      cross(0,2.377,.046,.18)
      for(const s of signs){
        const bx=s*.341
        m.skin(bx,.821,.208,[[.086,0],[.075,.038],[.032,.06],[.021,.121],[.073,.162],[.079,.185],[.013,.192]],brass)
        m.light(bx,1.23,.208,.57)
      }
      // A low cup for the spare taper, and a footed bronze socket in front
      // of the panel. Both have a hollow lip so the wax seats inside.
      for(const [xx,base,zz] of [tray,socket]){
        const H=base-.834
        at(xx,.834,zz,0,()=>{
          if(H>.04){
            m.skin(0,0,0,[[.065,0],[.066,.006],[.05,.011],[.023,.014],[.013,.025],[.015,.047],[.026,.052],[.05,.062],[.064,.076],[.059,.076],[.05,.068],[.021,.063]],brass,0xe6bc7a,36)
            for(const y of [.021,.04])ring(0,y,0,.015,.003,brass)
            ring(0,.076,0,.062,.0026,brass)
            m.cyl(0,.064,0,.036,.005,'skin',0xddaf6a)
            for(let j=0;j<9;j++){
              const a=j*2.4
              m.sphere(.03*sin(a),.068,.03*cos(a),.006,.0024,.005,'skin',0xf3cd86,8)
            }
          }else{
            m.skin(0,0,0,[[.056,.001],[.065,.006],[.069,.021],[.065,.023],[.048,.009],[.013,.009]],brass,0xb7894c,32)
            ring(0,.021,0,.068,.003,brass)
          }
          m.skin(0,0,0,[[.021,H-.014],[.016,H+.004],[.018,H+.026],[.0124,H+.026],[.0124,H],[0,H]],brass,0xf4cd8c,28)
          ring(0,H+.025,0,.016,.0021,brass)
        })
      }
    })
  }
  shrines.forEach(([x,z,a],i)=>shrine(x,z,a,i))
  // East end of the south gallery. The floor inlay belongs to the pavement shader.
  for(const s of signs) candles(25+5.21*s,-33.62,.95,.32,12,G)
}

