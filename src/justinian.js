import {PI,TAU,sin,cos,rng,G} from './model.js'

// Procopius, Buildings I.1.65 attests the silver in the sanctuary. Paul's
// descriptions of the church and ambo belong to the *rebuilt* church of 562/3.
// Use that later witness as an analogy, never as a measured record of 537.
// The whole liturgical ensemble can be excluded together, including its lights.
export function justinian(m,rich=true){
  if(!rich)return
  const at=m.at.bind(m),box=m.box.bind(m),rod=m.rod.bind(m),sheet=m.surface.bind(m)
  const pair=[-1,1],rnd=rng(537),silver=0xbad7ff,ivory=0xfff3dc,gilt=0xffdf93
  const silverwork='metal',gold='brass',front=-23.45,base=.36
  function orbit(n,fn,phase=0){
    for(let i=0;i<n;i++)fn(phase+TAU*i/n,i)
  }
  // A small relief with splayed terminals, edged in gilt. A radial profile
  // permits more detail at the centre without expensive torus geometry.
  function cross(x,y,z,r,mat=gold,color=gilt,stipe=1){
    for(const s of pair){
      const lower=s<0?stipe:1
      for(const vertical of [true,false]){
        const a=vertical?[0,lower*s,0]:[s,0,0]
        const tip=[x+a[0]*r,y+a[1]*r,z]
        rod([x,y,z],tip,r*.124,mat,color,8,r*.213)
        if(r>.15)m.sphere(...tip,(vertical?.222:.054)*r,(vertical?.054:.222)*r,.22*r,mat,color,7)
      }
    }
    m.sphere(x,y,z,.224*r,.224*r,.249*r,silverwork,silver,7)
  }
  function medallion(x,y,z,r,gem='purple'){
    sheet(20,1,(u,t)=>[x+r*t*cos(TAU*u),y+r*t*sin(TAU*u),z+.018*(1-t*t),.5+.5*t*cos(TAU*u),.5+.5*t*sin(TAU*u)],gem)
    sheet(20,2,(u,t)=>{
      const d=r*(.86+.18*t)
      return [x+d*cos(TAU*u),y+d*sin(TAU*u),z+.106*r*sin(PI*t)]
    },gold,gilt)
    cross(x,y,z+.015,r*.625)
  }
  // Silver-sheathed shafts, turned bases and curved, lobed basket capitals.
  function column(x,z,r,h){
    at(x,0,z,0,()=>{
      box(0,r*.34,0,3*r,r*.68,3*r,'stone',ivory)
      m.skin(0,0,0,[[1.42*r,.6*r],[1.45*r,.95*r],[1.16*r,1.15*r],
        [1.28*r,1.38*r],[r,1.67*r],[r,h*.29],[.86*r,h-2.3*r],
        [1.04*r,h-2.17*r],[.89*r,h-1.94*r]],silverwork,silver,18)
      for(const y of [r*1.37,h-2.22*r])m.cyl(0,y,0,y>h/2?r*1.06:r*1.31,r*.18,gold,gilt,undefined,18,true)
      sheet(40,5,(u,t)=>{
        const a=u*TAU,flute=sin(a*6)**2
        const d=r*(.98+.63*t*t+.16*flute*sin(PI*t))
        return [sin(a)*d,h-r*(2.04-1.71*t),cos(a)*d,6*u,t]
      },silverwork,silver)
      orbit(12,a=>{
        const bx=sin(a)*r,bz=cos(a)*r
        rod([bx*1.065,h-r*1.61,bz*1.065],[bx*1.58,h-r*.46,bz*1.58],.018,gold,gilt,5,.031)
      })
      box(0,h-.186*r,0,3.18*r,.39*r,3.18*r,silverwork,silver)
    })
  }
  // Small warm glass cups for the oil. The "glass" id is reserved for windows.
  function cup(x,y,z,size=1){
    m.skin(x,y,z,[[.014,-.122],[.048,-.077],[.068,.025],[.095,.103]],'skin',0xf5aa56,8)
    m.cyl(x,y+.025,z,.078,.052,silverwork,silver,.088,8,true)
    m.cyl(x,y+.108,z,.073,.009,'fire',undefined,.073,8)
    m.flare(x,y+.163,z,size)
  }
  function lampTree(x,y,z){
    m.skin(x,y,z,[[.18,0],[.216,.081],[.11,.157],[.058,.25],[.026,1.36]],silverwork,silver,10)
    for(const [n,r,h] of [[6,.376,.433],[3,.239,.856]]){
      orbit(n,a=>{
        const dx=r*cos(a),dz=r*sin(a)
        rod([x,y+h-.127,z],[x+dx,y+h,z+dz],.022,silverwork,silver,5)
        cup(x+dx,y+h,z+dz,.93)
      })
    }
    cup(x,y+1.31,z,.94)
    m.light(x,y+.88,z,6.1)
  }
  function pluteus(w,h=1.14){
    const y=.5*h
    box(0,y,0,w,h,.142,silverwork,silver)
    for(const s of pair){
      box(0,y+s*(y-.066),0,w,.126,.236,silverwork,silver)
      box(0,y+s*(y-.131),0,w,.028,.253,gold,gilt)
      box(s*(w/2-.104),y,0,.14,h,.19,silverwork,silver)
      for(const t of pair){
        rod([s*(w*.47-.033),y,.079],[0,y+t*h*.4,.079],.037,silverwork,silver,6)
        rod([s*(w*.43-.03),y,.084],[0,y+t*h*.348,.084],.014,gold,gilt,5)
      }
    }
    medallion(0,y,.083,.299)
  }
  function bema(){
    // Three shallow risers. Keep the floor-level visitor at the western step.
    for(let i=0;i<3;i++){
      const d=12.26-.218*i
      box(0,.06+.12*i,-35+d*.5,15.55-i*.369,.12,d,'stone',ivory)
      box(0,.086+.12*i,-35+d,15.56-i*.369,.018,.012,'green')
    }
    m.obstacle(0,-28.87,15.55,12.26)
    m.shade(0,0,front,10.4,2.6)
    // Concentric seats of the clergy, tucked inside the polygonal apse.
    at(0,0,-35,0,()=>{
      const sweep=(r1,r2,y1,y2,k,c)=>sheet(54,1,(u,t)=>{
        const r=r1+(r2-r1)*t,a=(u-.5)*PI
        return [r*sin(a),y1+(y2-y1)*t,-r*cos(a),u*25,t]
      },k,c)
      sweep(0,3.23,base,base,'stone',ivory)
      for(let j=0;j<7;j++){
        const r=3.23+.51*j,h=base+.276*j
        sweep(r,r,h,h+.24,'stone',ivory)
        sweep(r-.033,r-.033,h+.239,h+.277,j===6?silverwork:'green',j===6?silver:ivory)
        sweep(r-.033,r+.511,h+.276,h+.276,j===6?silverwork:'stone',j===6?silver:ivory)
        for(const s of pair)sheet(1,1,(u,t)=>[s*(r+u*.511),base+(h+.276-base)*t,0],'stone',ivory)
      }
      sweep(6.72,6.76,2.292,2.953,silverwork,silver)
      sweep(6.72,6.87,2.927,2.977,gold,gilt)
      for(let j=-6;j<=6;j++)at(0,0,0,j*PI/13,()=>{
        const h=j===0?1.85:.705
        box(0,2.28+h/2,-6.74,1.5,h,.17,silverwork,silver)
        for(const s of pair)box(s*.738,2.32+h/2,-6.574,.078,h+.137,.22,gold,gilt)
        if(!j){
          box(0,3.985,-6.581,1.653,.15,.247,gold,gilt)
          medallion(0,3.42,-6.616,.37)
        }
      })
      for(let i=-4;i<=4;i++)at(0,0,0,i*PI/9,()=>m.obstacle(0,-3.51,2.51,7.02))
    })
  }
  function screen(){
    at(0,base,front,0,()=>{
      // Eight shafts across the front and two additional shafts per return.
      // The two smaller lateral openings supplement the central passage.
      const h=3.637,bays=[1.28,3.18,5.08,6.98]
      function beam(w){
        box(0,h+.275,0,w,.55,.31,silverwork,silver)
        for(const side of pair){
          box(0,h+.275+.25*side,0,w+.07,.089,.416,gold,gilt)
          box(0,h+.275+.317*side,0,w+.084,.067,.448,silverwork,silver)
        }
        const n=Math.round(w/1.1)
        for(let i=0;i<n;i++)medallion(w*((i+.5)/n-.5),h+.275,.16,.19,i%2?'green':'purple')
      }
      beam(14.45)
      for(const s of pair){
        for(const [i,b] of bays.entries()){
          column(s*b,0,.168,h)
          lampTree(s*b,h+.631,0)
          if(i)at(s*(b-.95),0,0,0,()=>pluteus(1.69))
        }
        at(s*6.98,0,-2.31,s*PI/2,()=>{
          beam(4.63)
          for(const x of [0,s*2.31])column(x,0,.168,h)
          at(s*1.155,0,0,0,()=>pluteus(2.1))
        })
      }
      cross(0,5.61,.036,.795,gold,gilt,1.77)
      for(const [x,y] of [[0,5.62],[0,6.33],[.71,5.62],[-.71,5.62],[0,4.87]])m.flare(x,y,.213,.74)
      m.light(0,5.57,.41,4.35)
    })
  }

  bema()
  screen()
  ciborium()
  ambo()
  solea()
  // Two concentric crowns of lights and a central disc, Ekphrasis 811–835.
  // A sideways pull on the chains keeps the centre of the dome unobstructed.
  orbit(16,(a,i)=>hanging(12.44*cos(a),7.211,12.44*sin(a),.752,40.151,9,15.82*cos(a),15.82*sin(a),i%2===1),PI/16)
  orbit(8,a=>hanging(6.37*cos(a),8.776,6.37*sin(a),.906,40.151,10,15.82*cos(a),15.82*sin(a)),PI/8)
  hanging(0,12.351,0,1.751,0,24)
  orbit(3,a=>rod([0,15.245,0],[15.82*cos(a),40.151,15.82*sin(a)],.027,'metal',undefined,5))
  for(const s of pair){
    tapers(s*1.594,37.112,1.013)
    tapers(s*3.392,32.314,.917)
    tapers(s*6.39,24.813,1.022)
    tapers(s*2.92,-5,.934)
    tapers(s*2.38,-21.34,1.037)
    tapers(s*5.729,-21.071,1.136)
    tapers(s*19.721,-3.655,.977,G)
    for(let j=-2;j<=2;j++){
      const z=j*5.51
      aisleLamp(s*15.316,4.179+.402*j*j,z,11.92)
      aisleLamp(s*22.956,3.462+.271*j*j,z*2.03,11.976)
      aisleLamp(s*22.334,15.723+.252*j*j,z*2.03,24.16)
    }
    for(let j=0;j<4;j++){
      const x=s*(4.073+7.22*j)
      hanging(x,3.78,39,.429,11.987,6)
      aisleLamp(x,15.576,38.76,24.05)
    }
    for(const side of pair){
      hanging(8.72*s,5.425,side*21.325,.779,39.86,10)
      hanging(4.84*s,5.032,side*26.877,.753,39.24,9)
    }
  }
}
