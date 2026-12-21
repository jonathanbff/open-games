import * as T from 'three'
import {G,R,H,PI,TAU,sin,cos,abs,max,sqrt,v,rng} from './model.js'
const signs=[-1,1], iv=0xf4e3cc, charcoal=0x6a6362
const chord=R*cos(PI/6), span=R*.5, crown=H+R
export function basilica(m){
  const random=rng(209)
  const box=m.box.bind(m),rod=m.rod.bind(m),panel=m.panel.bind(m),at=m.at.bind(m),sheet=m.surface.bind(m)
  function trim(w,y,d,z=0){
    // Projecting ledge, a dark shadow line, carved roll and polished lip.
    for(const [dy,h,b,k,col] of [[-.82,.12,.04,'green'],[-.74,.05,.06,'stone'],[-.635,.17,.075,'band'],[-.516,.044,.13,'stone'],[-.275,.087,.17,'green'],[-.246,.039,.182,'stone']])
      box(0,y+dy,z,w+2*b,h,d+2*b,k,col)
    if(w>20)for(let i=-39;i<=39;i++){
      box(i*w/80,y-.134,z,.136,.127,d+.44,'stone',iv)
    }
    for(const [dy,h,b,k,c] of [[-.39,.36,.09,'lace',iv],[-.18,.08,.18,'brass'],[-.06,.18,.23,'stone',iv],[.06,.06,.26,'brass']])
      box(0,y+dy,z,w+2*b,h,d+2*b,k,c)
  }
  // A semicircular intrados with deep reveals and independent springing height.
  function arch(y,r,d,band=.25,k='band',rise=r,wall=0,material='gold',n=22){
    const z=d/2
    sheet(n,1,(u,t)=>[r*cos(PI*u),y+rise*sin(PI*u),d*(t-.5),u*r,t],'gold')
    for(const side of signs){
      if(wall>0)sheet(n,1,(u,t)=>{
        const h=y+rise*sin(PI*u)
        return [r*cos(PI*u),h+(wall-h)*t,side*z,u,t]
      },material)
      sheet(n,1,(u,t)=>[(r+band*t)*cos(PI*u),y+(rise+band*t)*sin(PI*u),side*(z+.018),u*PI*r/band/3,t],k)
      if(r>1)sheet(n,1,(u,t)=>[(r+band+.055*t)*cos(PI*u),y+(rise+band+.055*t)*sin(PI*u),side*(z+.025),u,t],'brass')
    }
  }
  // Rounded, recessed glass lights and bronze or stone transennae.
  function windowBay(w,bottom,h,r,top,mat='gold',depth=.68,base=0){
    const y=bottom+h-r,p=(w-2*r)/2
    arch(y,r,depth,.095,'band',r,top,mat,14)
    for(const s of signs)box(s*(r+p*.5),(base+top)/2,0,p+.019,top-base,depth,mat)
    if(bottom>base)box(0,(base+bottom)/2,0,2*r,bottom-base,depth,mat)
    box(0,bottom-.06,0,2*r+.18,.13,depth+.16,'stone')
    const rear=-depth*.45
    sheet(16,1,(u,t)=>[(u*2-1)*r,bottom+t*(y-bottom+sqrt(max(0,1-(u*2-1)**2))*r),rear,u,t],'glass')
    const n=r>.8?4:2
    for(let i=1;i<n;i++){
      const x=r*(2*i/n-1),len=y-bottom+sqrt(r*r-x*x)
      box(x,bottom+len/2,rear+.06,.055,len,.11,'stone',charcoal)
    }
    for(let b=bottom+.82;b<y;b+=.86)box(0,b,rear+.035,2*r,.04,.075,'metal')
  }
  // Vertical revetment zones. The joints have an inset edge, with thin fillets
  // of stone. A pair of cut faces share the vein at their centre.
  function framed(w,h,y,k,z=.086,col=0xffffff){
    box(0,y,z,w,h,.055,'green',0xc8b38c)
    const b=Math.min(.079,w*.053,h*.048)
    panel(0,y,z+.03,w-2*b,h-2*b,k,col)
    for(const s of signs){
      box(s*(w*.5-b*.56),y,z+.031,b*.32,h,.025,'stone',iv)
      box(0,y+s*(h*.5-b*.56),z+.031,w,b*.32,.025,'stone',iv)
    }
  }
  function panels(w,h,y=0){
    const n=Math.ceil(w/2.3),step=w/n,vein=random()>.54
    for(let i=0;i<n;i++){
      const x=(i+.5)*step-w/2
      box(x,y+h*.5,.02,step-.055,h-.13,.06,'stone',i%4<2?0xc3b19c:0xe5d8c8)
      at(x,y,0,0,()=>{
        const varied=n<3?vein:((i+Math.floor(vein))%4<2)
        framed(step-.12,h*.357,h*.257,varied?'cipollino':'honey',.071,varied?0xd7dcc5:0xe8d3be)
        framed(step-.12,h*.316,h*.712,varied?'purple':'green',.072,0xfff8e8)
        if(w>=3.6&&w<7&&h>9&&i%2===0)panel(0,h*.712,.108,Math.min(step*.7,h*.227),Math.min(step*.7,h*.227),'roundel')
      })
      for(const s of signs)box(x+s*(step/2-.05),y+h/2,.055,.038,h,.06,'brass')
    }
    for(const j of [.065,.477,.51,.549,.88,.932])box(0,y+h*j,.09,w,h*(j===.477?.06:.022),.12,j===.477?'band':'green')
    box(0,y+.14,.1,w,.28,.25,'stone',charcoal)
  }
  function column(r,h,k='green',base=0,detail=true){
    const n=r>.6?40:22
    m.obstacle(0,0,2.24*r,2.24*r,base,h)
    m.shade(0,base,0,r*2.4)
    box(0,base+.12,0,2.43*r,.24,2.43*r,'stone',iv)
    m.skin(0,base,0,[[1.25*r,.2],[1.26*r,.31],[1.1*r,.35],[1.12*r,.42],[1.04*r,.49],[r,.54]],'stone',iv,n)
    const collar=base+h-r*1.44
    m.cyl(0,(collar+.44+base)/2,0,r,collar-.44-base,k,0xf5f1ed,r*.86,n,true)
    for(const y of [base+.56,collar-.09]){
      const f=y>base+1?.88*r:r
      m.cyl(0,y,0,f+.025,.16,'brass',undefined,f+.025,n,true)
      for(const s of signs)m.ring(0,y+.08*s,0,f+.024,.023,'brass',undefined,n)
    }
    // Flared basket, drilled scrollwork and projecting impost.
    sheet(32,6,(u,t)=>{
      const a=u*TAU,fac=r*(.86+.35*t)/((1-t)+t*max(abs(sin(a)),abs(cos(a))))
      return [fac*sin(a),collar+1.25*r*t,fac*cos(a),u*8,t]
    },'lace',iv)
    box(0,base+h-.11*r,0,2.65*r,.24*r,2.65*r,'lace',iv)
    box(0,base+h-.01,0,2.73*r,.07,2.73*r,'stone',iv)
    if(detail)for(let j=0;j<4;j++)at(0,collar,0,j*PI/2,()=>{
      m.ring(0,.68*r,1.1*r,r*.29,.052,'stone',iv,16,true)
      for(const s of signs){
        m.ring(s*.88*r,r,1.18*r,r*.21,r*.072,'stone',iv,13,true)
        for(let a=0;a<4;a++){
          const x=s*(.16+a*.235)
          rod([x*r,.13*r,.9*r],[x*r*1.35,.99*r,1.19*r],.042*r,'stone',iv,5,.021*r)
        }
      }
    })
  }
  function rail(w){
    box(0,G+.49,0,w,.91,.27,'stone',iv)
    for(const y of [G+.1,G+.99])box(0,y,0,w,.11,.41,'stone',charcoal)
    box(0,G+.56,0,w,.42,.29,'green')
    box(0,G+.56,0,w,.358,.304,'fret')
    for(let j=0;j<3;j++){
      const x=(j-1)*w/3
      box(x+w/6,G+.535,0,.097,.86,.32,'stone',iv)
      if(j===1)for(const s of signs)panel(x,G+.55,.173*s,.57,.57,'roundel')
    }
    m.obstacle(0,0,w,.4,G)
  }
  // The surviving crown is 55.60 m. The first envelope is lowered by 20 Byzantine feet.
  const drumTop=43.25, angle=TAU/40
  for(let i=0;i<40;i++)at(0,0,0,i*angle,()=>{
    at(0,0,-R,0,()=>windowBay(2*R*Math.tan(angle/2)+.1,40.24,2.92,.742,drumTop,'gold',.57,crown-.1))
    for(const first of [false,true]){
    m.period=first?'first':'later'
    const rise=(first?49.36:55.6)-drumTop
    const hood=(u,t,rad=R)=>{
      const a=angle*(u-.5),f=PI/2*t,r=rad*cos(f)
      return [r*sin(a),drumTop+rise*sin(f),-r*cos(a),u,t]
    }
    sheet(5,24,(u,t)=>hood(u,t),'canopy')
    sheet(2,24,(u,t)=>{
      const p=hood(.91+.18*u,t,R-.08-.28*sin(u*PI))
      p[1]-=.18*t;p[3]=t*8;p[4]=u;return p
    },'band')
    m.period=first?'first':'today'
    sheet(10,10,(u,t)=>{
      const p=hood(u,.792+.208*t,R-.25);p[1]-=.24
      const a=angle*i
      p[3]=.5+(cos(a)*p[0]+sin(a)*p[2])/10.09
      p[4]=.5+(-sin(a)*p[0]+cos(a)*p[2])/10.09
      return p
    },first?'earlyGold':'seal')
    if(first)continue
    m.period='middle'
    m.hypothesis=true
    sheet(8,8,(u,t)=>{
      const p=hood(u,.772+.228*t,R-.21);p[1]-=.21
      const a=angle*i
      p[3]=.5+(cos(a)*p[0]+sin(a)*p[2])/11.15
      p[4]=.5+(-sin(a)*p[0]+cos(a)*p[2])/11.15
      return p
    },'christ')
    m.hypothesis=false
    }
    m.period=''
  })
  for(const [y,r,t,k] of [[crown,R,.207,'stone'],[40.21,R,.093,'brass'],[43.2,R,.15,'brass'],[54.66,5.46,.135,'brass']]){
    m.period=y>54?'middle':''
    m.hypothesis=y>54
    m.ring(0,y,0,r,t,k,undefined,128)
    m.hypothesis=false
  }
  m.period=''
  // Spherical triangles are cut by the two vertical planes of the crossing.
  for(let j=0;j<4;j++)at(0,0,0,j*PI/2,()=>{
    function sail(u,t,lift=0){
      const rad=R*sqrt(2-t*t),a=Math.acos(Math.min(1,R/rad)),phi=a+u*(PI/2-2*a)
      return [(rad-lift)*cos(phi),H+R*t,-(rad-lift)*sin(phi),u,t]
    }
    sheet(28,32,(u,t)=>sail(u,t),'gold')
    m.period='later'
    m.hypothesis=j>=2
    sheet(18,20,(u,t)=>{
      let p=sail(.5+(u-.5)*(.94-.51*t),.42+t*.52,.084);p[3]=u;p[4]=t;return p
    },'angel')
    m.hypothesis=false
    m.period=''
    at(0,0,-R,0,()=>arch(H,R,1.1,.66,'band',R,0,'gold',56))
  })
  const perimeter=[]
  // Arcades in the two tympana. Five bays below, seven on the gallery.
  for(const side of signs){
    at(R*side,0,0,-side*PI/2,()=>{
      for(const floor of [0,G]){
        const n=floor?7:5,w=2*(R-2.08)/n,start=-n*w/2,sy=floor?19.4:8.12
        for(let i=0;i<=n;i++){
          if(i>0&&i<n)at(start+w*i,0,0,0,()=>column(floor?.52:.81,sy-floor,'green',floor))
          if(i<n)at(start+w*(i+.5),0,0,0,()=>{
            arch(sy,w*.5,1.45,.27,'band',w/2,floor?H:G-.3,'lace')
            if(floor)rail(w+.03)
            const y=floor?22.53:10.92
            // Discs over the capitals, carved vine spandrels and archivolts.
            for(const s of signs){
              if(i)panel(-w/2,y-.51,.767*s,floor?1.03:1.19,floor?1.03:1.19,'roundel')
              const k=floor?.272:.31
              for(const j of [0,1])sheet(32,1,(u,t)=>{
                const r=w/2+k+j*.063+.052*t
                return [r*cos(PI*u),sy+r*sin(PI*u),s*(.782+j*.012),u,t]
              },j?'stone':'purple')
            }
          })
        }
        trim(R*2,floor?H:G,1.7)
      }
      // Two rows of arc-headed daytime lights cut into the north and south tympana.
      const base=29
      box(0,26.45,-.34,2*R,5.1,.94,'gold')
      for(let i=-3;i<=3;i++)at(i*4,0,-.34,0,()=>{
        arch(26.62,1.49,1.068,.21,'band',1.71)
        for(const s of signs)box(s*1.515,25.56,.524,.18,2.19,.075,'band')
        m.hypothesis=true
        sheet(1,1,(u,t)=>[1.72*(u-.5),24.79+3.51*t,.541,(i+3+u)/8,t],'saint')
        m.hypothesis=false
      })
      for(let i=-5;i<=5;i++)at(i*2.36,0,-.33,0,()=>windowBay(2.36,29.28,3.28,.79,33,'gold',.95,base))
      for(let i=-2;i<=2;i++)at(3.57*i,0,-.33,0,()=>windowBay(3.57,33.32,4.84-abs(i)*.73,1.14,38.38-abs(i)*.65,'gold',.95,33))
      // Follow the arch soffit at the top and close the two curved haunches.
      for(const s of signs){
        for(let i=0;i<5;i++)sheet(14,1,(u,t)=>{
          const x=s*([0,1.785,5.355,8.925,12.98][i]+u*[1.785,3.57,3.57,4.055,R-12.98][i])
          const b=[38.38,37.73,37.08,33,29][i]
          return [x,b+t*(H+sqrt(max(0,R*R-x*x))-b),.16]
        },'gold')
      }
    })
    for(const end of signs){
      const x=side*(R+2.55),z=R*end
      box(x,H/2,z,5.17,H,4.25,'stone',0xb4a491)
      m.obstacle(x,z,5.17,4.25,0,30);m.shade(x,0,z,5.4,4.5);m.shade(x,G,z,5.4,4.5)
      at(x,0,z,0,()=>{
        for(const y of [G,H])trim(5.17,y,4.25)
        for(const a of [0,PI,PI/2,-PI/2])at(0,0,0,a,()=>{
          const w=sin(a)**2>.5?4.25:5.17
          at(0,0,w===4.25?2.59:2.13,0,()=>{
            panels(w,11.5);panels(w,11.4,G)
            m.hypothesis=true
            if(w===5.17)sheet(1,1,(u,t)=>[(u-.5)*2.96,13.18+t*8.2,.195,(u+(side===1?2:7))/8,t],'saint')
            if(w===4.25){panel(0,17.95,.185,3.34,4.47,end>0?'christ':'virgin')}
            m.hypothesis=false
          })
        })
      })
    }
  }
  // East and west conches, each with three subsidiary vaults.
  for(const end of [0,PI])at(0,0,0,end,()=>{
    at(0,0,-R,0,()=>{
      for(let j=-2;j<=2;j++){
        const a=j*PI/5
        at(0,0,0,a,()=>at(0,0,-R*cos(PI/10),0,()=>{
          windowBay(2*R*sin(PI/10)+.24,25.01,3.02,1,28.65,'gold',1.1,24)
          box(0,24.47,0,2*R*sin(PI/10)+.4,.4,1.35,'band')
        }))
      }
      sheet(64,18,(u,t)=>{
        const a=PI*(u-.5),b=t*PI/2
        return [R*sin(a)*cos(b),28.44+(crown-28.44)*sin(b),-R*cos(a)*cos(b)]
      },'vault')
      // Fill between the polygonal springing of the drum and the vault.
      // Bands of red, pearls and interlace follow the half-dome springing.
      for(const [h,s,k] of [[.01,.28,'purple'],[.29,.5,'band'],[.79,.105,'stone'],[.9,.08,'green']]){
        sheet(80,3,(u,t)=>{
          const a=PI*(u-.5),b=(h+s*t)/(crown-28.44),r=R*cos(b)-.07
          return [r*sin(a),28.5+(crown-28.44)*sin(b),-r*cos(a),u*28,t]
        },k)
      }
      for(const y of [24.06,28.53])sheet(64,1,(u,t)=>[(R-2.65*t)*sin(PI*(u-.5)),y,-(R-2.65*t)*cos(PI*(u-.5))],'gold')
      for(const a of [-PI/3,0,PI/3])at(0,0,0,a,()=>at(0,0,-chord,0,()=>{
        const b=span
        arch(17.46,b,1.04,.43,'band',6.5,24.15,'gold',38)
        // Small spandrels bridge the curved drum and the straight lintels.
        sheet(28,1,(u,t)=>[b*(2*u-1),24.04,-t*(sqrt(R*R-(b*(2*u-1))**2)-chord)],'gold')
        for(const s of signs){
          box(s*b,12,0,1.59,24.25,1.66,'stone',0xb09b84)
          at(s*b,0,.835,0,()=>{
            panels(1.59,11.32);panels(1.59,5.24,G)
            for(const y of [G,17.44])trim(1.66,y,1.6,-.835)
          })
          m.obstacle(s*b,0,1.61,1.7,0,26);m.shade(s*b,0,0,2.24)
        }
        if(a){
          const path=u=>[b*sin((u-.5)*PI),-4.72*cos((u-.5)*PI)]
          const addPoint=(x,z)=>{const p=m.point(x,0,z);perimeter.push(new T.Vector2(p.x,-p.z))}
          // Clear the curved row of arcades with the gallery slab.
          for(let i=0;i<=18;i++)addPoint(...path(i/18))
          for(const floor of [0,G]){
            const n=floor?5:3
            for(let i=0;i<n;i++){
              const [x,z]=path(i/n),[xx,zz]=path((i+1)/n),w=Math.hypot(xx-x,zz-z)
              if(i)at(x,0,z,0,()=>column(floor?.39:.68,floor?4.05:8.1,'purple',floor))
              at((x+xx)/2,0,(z+zz)/2,Math.atan2(z-zz,xx-x),()=>{
                arch(floor?16.05:8.1,w/2+.06,1.28,.22,'band',floor?1.32:2.96,floor?17.9:11.95,'lace')
                box(0,floor?17.84:11.79,0,w+.52,.36,1.61,'stone',iv)
                if(floor)rail(w+.26)
              })
            }
          }
          sheet(32,12,(u,t)=>{
            const [x,z]=path(u)
            return [x*cos(t*PI/2),17.55+6.6*sin(t*PI/2),z*cos(t*PI/2)]
          },'gold')
        }else{
          const depth=35-R-chord
          for(const s of signs){
            const p=m.point(s*b,0,0);perimeter.push(new T.Vector2(p.x,-p.z))
            box(s*(b+.77),11,-depth/2,1.6,22,depth,'stone',iv)
            m.obstacle(s*(b+.77),-depth/2,1.6,depth,0,24)
          }
          sheet(36,1,(u,t)=>[b*cos(PI*u),17.46+6.56*sin(PI*u),-depth*t],'gold')
          if(!end){
            for(const s of signs){
              const p=m.point(s*b,0,-depth);perimeter.push(new T.Vector2(p.x,-p.z))
            }
            at(0,0,-depth,0,()=>{
              for(let j=-2;j<=2;j++)at(0,0,0,j*PI/5,()=>at(0,0,-b*cos(PI/10),0,()=>{
                windowBay(2*b*sin(PI/10)+.23,10.77,6.44,1.03,17.55,'stone',1,0)
                at(0,0,.5,0,()=>panels(5,10.6))
                box(0,17.49,0,5.4,.27,1.5,'band')
              }))
              m.period='later'
              sheet(54,26,(u,t)=>{
                const a=PI*(u-.5),f=t*PI/2
                return [b*sin(a)*cos(f),17.54+6.48*sin(f),-b*cos(a)*cos(f),.5+sin(a)*cos(f)*.733,.002+1.088*t]
              },'virgin')
              m.period='first'
              sheet(54,26,(u,t)=>{
                const a=PI*(u-.5),f=t*PI/2
                return [b*sin(a)*cos(f),17.54+6.48*sin(f),-b*cos(a)*cos(f),.5+sin(a)*cos(f)*.88,(t-.4)*1.28+.5]
              },'earlyGold')
              m.period=''
            })
          }else{
            for(let j=-1;j<=1;j++)at(j*5.29,0,0,0,()=>{
              arch(15.86,2.66,1,.2,'band',2.22,19.2,'gold')
              if(j)at(-Math.sign(j)*2.64,0,0,0,()=>column(.44,3.86,'green',G))
              rail(5.4)
            })
            box(0,10.47,0,2*b,2.93,1.4,'stone')
            trim(2*b,12,1.4)
            sheet(26,1,(u,t)=>[b*cos(PI*u),18.85+5.4*t,0],'gold')
          }
        }
      }))
    })
  })
  // A continuous horseshoe-shaped floor, including both apsidal sides.
  const shape=new T.Shape([[-33,-44],[33,-44],[33,35.1],[-33,35.1]].map(([x,y])=>new T.Vector2(x,y)))
  perimeter.sort((a,b)=>Math.atan2(b.y,b.x)-Math.atan2(a.y,a.x))
  shape.holes.push(new T.Path(perimeter.filter((p,i)=>!i||p.distanceTo(perimeter[i-1])>.01)))
  const gallery=new T.ShapeGeometry(shape).rotateX(-PI/2)
  m.put(gallery,'top',iv,0,G,0);m.put(gallery,'stone',charcoal,0,G-.29,0)
  box(0,-.17,.865,66.7,.34,87.73,'floor')
  // Side aisles, additional rows of columns, groin vaults and exterior openings.
  for(const side of signs){
    at(33.41*side,0,0,-side*PI/2,()=>{
      for(const f of [0,G]){
        for(let i=0;i<10;i++)at((i-4.5)*7,0,0,0,()=>{
          windowBay(7,f+1.46,5.86,1.3,f+11.85,'stone',.85,f-.2)
          box(0,f+.38,.53,7,.73,.25,'green')
          for(const s of signs)at(s*2.44,f,.437,0,()=>panels(2.1,9.41))
        })
      }
    })
    for(let i=0;i<=10;i++){
      const z=-35+7*i
      for(const f of [0,G]){
        if(i>0&&i<10)at(25*side,0,z,0,()=>column(.53,7.62,i%2?'stone':'green',f,false))
        if(i<10){
          at(25*side,f,z+3.5,PI/2,()=>arch(7.6,3.5,1.4,.25,'band',3.38,11.73,'stone'))
          // Groin surfaces meet along the diagonals of each rectangular bay.
          for(const x of [20.4,29.15])at(x*side,f,z+3.5,0,()=>{
            if(x<24&&abs(z+3.5)>18) return
            sheet(14,14,(u,t)=>{
              const a=2*u-1,b=2*t-1
              return [a*4.32,7.56+4.04*sqrt(max(0,1-Math.min(a*a,b*b))),b*3.53]
            },'gold')
          })
        }
      }
    }
    for(const z of [-35.4,35.4])at(20.5*side,0,z,z<0?0:PI,()=>{
      if(z<0)for(const f of [0,G]){
        if(side>0&&f){
          at(4.5,f,0,0,()=>windowBay(2,1.5,5.12,.72,12,'stone',.85))
          for(const [x,w] of [[-4.5,16],[9,7]])at(x,f,0,0,()=>{
            box(0,6,0,w,12,.85,'stone',iv);at(0,0,.43,0,()=>panels(w,10.86))
          })
        }else{
          box(0,f+6,0,25,12,.85,'stone',iv);at(0,f,.43,0,()=>panels(25,10.86))
        }
      }
    })
    // Seal the exterior roofs behind the side vaults.
    for(const z of [-26.55,26.55])box(23.25*side,24.11,z,20,.28,19.06,'gold')
    box(24.91*side,24.11,0,17.97,.27,36,'gold')
  }
  // Western wall with nine passages. Imperial doors face into the narthex.
  for(let i=-4;i<=4;i++)at(i*7.34,0,35,0,()=>{
    const w=3.67,r=i?1.23:2.17,h=i?4.36:6.98
    box(0,(11.98+h)/2,0,w*2,11.98-h,1.17,'stone',iv)
    for(const side of signs){
      box(side*(w+r)/2,h/2,0,w-r,h,1.17,'stone',iv)
      m.obstacle(side*(w+r)/2,0,w-r,1.2,0,h)
      at(side*(w+r)/2,0,.59,0,()=>panels(w-r,h))
      for(let j=0;j<4;j++){
        box(side*(r+.08+j*.132),h/2,.592,.14,h,.13+j*.09,j===2?'green':j?'stone':'brass',iv)
        box(0,h+.05+j*.144,.592,2*r+.95,.16,.12+j*.09,j===1?'green':j?'stone':'brass')
      }
      if(abs(i)<2)at(side*r,0,.62,side*(i?1.93:1.79),()=>{
        const x=-side*r*.5
        box(x,h/2,0,r,h,.17,'wood')
        m.obstacle(x,0,r,.22,0,h)
        for(let j=0;j<3;j++){
          const y=h*(j+.5)/3
          box(x,y,0,r-.094,h/3-.06,.223,'door')
          for(const l of signs){
            box(x+l*(r*.5-.062),y,0,.085,h/3,.263,'brass')
            box(x,y+h/6-.041,0,r,.089,.27,'brass')
          }
        }
        for(const s of signs){
          m.sphere(x*1.65,1.37,.14*s,.12,.12,.048,'brass')
          m.ring(x*1.65,1.25,.18*s,.112,.022,'brass',undefined,20,true)
        }
      })
    }
    // Nave side of the doors, with stone returns and bronze fascia.
    at(0,0,-.63,PI,()=>{
      for(const s of signs){
        at(s*(w+r)/2,0,0,0,()=>panels(w-r,10.24))
        box(s*(r+.04),h/2,0,.19,h,.21,'green')
        box(s*(r+.16),h/2,0,.07,h,.238,'brass')
      }
      box(0,h+.18,.055,2*r+.31,.33,.24,'band')
      box(0,h+.42,.071,2*r+.43,.14,.28,'stone')
      box(0,10.38,.048,2*w,.42,.21,'lace')
      panel(0,h+1.65,.064,2*r,2.29,'stone',iv)
      if(!i){
        m.ring(0,h+1.71,.12,.97,.048,'brass',undefined,32,true)
        box(0,h+1.71,.12,.156,2.08,.065,'brass')
        box(0,h+1.78,.12,1.83,.147,.065,'brass')
      }
    })
    at(0,0,.666,0,()=>{
      arch(h+.66,2.79,.1,.31,'band',2.48)
      if(!i)m.period='later'
      sheet(40,1,(u,t)=>[5.58*(u-.5),h+.66+2.48*t*sqrt(max(0,1-(2*u-1)**2)),.064,u,t*sqrt(max(0,1-(2*u-1)**2))],i?'gold':'leo')
      if(!i){m.period='first';sheet(40,1,(u,t)=>[5.58*(u-.5),h+.66+2.48*t*sqrt(max(0,1-(2*u-1)**2)),.064,u,.213+.51*t*sqrt(max(0,1-(2*u-1)**2))],'earlyGold');m.period=''}
    })
    for(const f of [0,G]){
      at(0,f,4.48,0,()=>{
        sheet(20,20,(u,t)=>{
          const a=2*u-1,b=2*t-1
          return [a*w,8.54+3.23*sqrt(max(0,1-Math.min(a*a,b*b))),b*4.55]
        },'gold')
        at(w,0,0,PI/2,()=>arch(8.48,4.52,.36,.28,'band',3.02,11.83,'gold'))
      })
      at(0,f,9.35,PI,()=>{
        if(f)windowBay(w*2,1.27,6.51,1.55,12,'stone',.74)
        else if(!i){
          // The outer threshold is only open for the Constantinople walk.
          // Recessed timber leaves, strapwork and paired bronze ring pulls.
          m.period='closed'
          box(0,2.69,.032,4.15,5.44,.18,'wood',0x443022)
          for(const s of signs){
            const mid=s*1.025
            box(mid,2.69,.151,2.025,5.35,.112,'door')
            for(let j=0;j<4;j++){
              const yc=.68+j*1.335
              box(mid,yc,.218,1.74,1.108,.042,'wood',0x694332)
              box(mid,yc,.248,1.606,.977,.032,'door')
              for(const q of signs){
                box(mid+q*.835,yc,.249,.043,1.08,.036,'brass',0xbd9259)
                box(mid,yc+q*.512,.251,1.64,.04,.034,'brass',0xbd9259)
              }
              m.ring(mid,yc,.279,.254,.018,'brass',0xd29d59,36,true)
              for(let i=0;i<8;i++){
                const a=i*PI*.25
                m.sphere(mid+.13*sin(a),yc+.13*cos(a),.282,.045,.095,.033,'brass',0xdab174,8,[0,0,-a])
              }
              m.sphere(mid,yc,.281,.069,.069,.051,'brass',0xf9da94,10)
            }
            for(let j=0;j<=4;j++){
              const y=.052+j*1.32
              box(mid,y,.257,2.03,.085,.055,'metal')
              for(let r=-3;r<=3;r++)m.sphere(mid+r*.26,y,.288,.024,.025,.017,'brass',0xe3b76b,7)
            }
            box(s*.04,2.69,.296,.057,5.38,.066,'brass',0xd3a25d)
            box(s*.324,1.47,.276,.31,.373,.052,'metal')
            m.sphere(s*.324,1.524,.316,.072,.072,.101,'brass',0xd3a665,12)
            m.ring(s*.324,1.386,.395,.144,.026,'brass',0xc39c5a,32,true)
          }
          m.period=''
          for(const side of signs){
            box(side*(w+2.05)*.5,6,0,w-2.05,12,.76,'stone',iv)
            for(let j=0;j<3;j++)box(side*(2.105+j*.135),2.73,.405,.12,5.46,.19+j*.11,j===1?'green':'stone',iv)
          }
          box(0,8.69,0,4.1,6.62,.76,'stone',iv)
          for(let j=0;j<3;j++)box(0,5.45+j*.139,.41,4.99,.14,.2+j*.09,j===1?'green':'band')
          box(0,7.52,.397,w*2,2.82,.11,'green')
          box(0,9.04,.444,w*2,.19,.29,'lace')
        }else{
          box(0,6,0,w*2,12,.76,'stone')
          at(0,0,.389,0,()=>panels(w*2,9))
          if(i%2===0)for(const s of signs)box(s*.83,2.69,.65,1.64,5.38,.14,'door')
        }
      })
      if(f&&abs(i)<2)box(0,21.8,32.4-35,7.36,3.4,5.45,'gold')
    }
  })
  box(0,24,39.36,67,.34,10.5,'gold')
  box(33.4,12,39.46,.85,24,9.3,'stone')
  // Deësis on the east face of a pier, facing along the south gallery.
  at(20,G,10.42,PI,()=>{
    box(0,5.64,0,7.74,11.33,1.23,'stone',iv)
    m.obstacle(0,0,7.74,1.23);m.shade(0,0,0,5,1.6)
    at(0,0,.623,0,()=>panels(7.72,7.6))
    m.period='later'
    panel(0,3.28,.796,6.52,3.46,'deesis')
    for(const s of signs){
      box(0,3.28+s*1.8,.81,6.88,.13,.1,'brass')
      box(3.34*s,3.28,.81,.14,3.6,.1,'green')
    }
  })
  // The two donor panels flank a light in the east wall of the south gallery.
  // Leave a deep reveal to give their gilded surfaces grazing light.
  at(25,G,-34.64,0,()=>{
    for(const s of signs){
      const x=s*3.32
      m.period='middle'
      box(x,3.18,0,4.72,3.61,.21,'green')
      panel(x,3.18,.11,4.44,3.34,s<0?'zoe':'komnenos')
      for(const side of signs){
        box(x+side*2.29,3.18,.137,.105,3.59,.116,'purple')
        box(x,3.18+side*1.743,.136,4.62,.103,.116,'band')
      }
      box(x,1.297,.106,4.87,.118,.34,'stone',iv)
      m.period='today'
      const center=s<0?x:x+.44
      const width=s<0?4.18:5.26,height=s<0?3.48:2.77
      box(center,3.18,0,width+.17,height+.18,.21,'stone',iv)
      panel(center,3.18,.11,width,height,s<0?'zoe':'komnenos')
      for(const side of signs){
        box(center+side*(width/2+.043),3.18,.13,.086,height+.17,.1,'stone',iv)
        box(center,3.18+side*(height/2+.043),.13,width+.17,.086,.1,'stone',iv)
      }
      box(center,3.18-height/2-.13,.106,width+.32,.11,.34,'stone',iv)
    }
  })
  m.period=''
  m.period='oil';ramp(m);m.period=''
}

// Helical passage outside the NW corner. One and three-quarter turns, with a
// landing cut in the cylindrical wall at each end of the walk.
export const rampX=-39.25,rampZ=35.65,rampR=3.7,arc=TAU*1.75
function ramp(m){
  const cx=rampX,cz=rampZ,r=rampR
  for(const f of [0,G]){
    m.box(-33.37,f+6,41.95,.84,12,4.4,'brick')
    m.box(-33.37,f+8,37.37,.84,8,4.88,'brick')
    m.box(-33.37,f+2,36.52,.84,4,3.37,'brick')
    const w=f?3.86:6.31
    m.box(-33-w/2,f-.15,39.35,w,.3,2.43,'brick')
    m.box(-33-w/2,f+2,40.71,w+.24,4.2,.34,'brick')
    m.box(-35.06,f+2,37.99,f?3.16:4.3,4.2,.34,'brick')
    m.box(-33-w/2,f+4.21,39.35,w,.43,2.95,'brick')
    m.hypothesis=true
    m.at(-33.1,f,40.78,PI/2,()=>{
      m.box(0,1.72,.29,.35,.12,.47,'brass')
      m.flare(0,1.85,.39,1.4);m.light(0,1.89,.46,2.6)
    })
    m.hypothesis=false
  }
  m.cyl(cx,8.9,cz,2.49,18.5,'brick',undefined,2.49,64)
  for(const y of [0,5.91])m.surface(140,1,(u,t)=>[cx-(r-1.27+2.61*t)*sin(u*arc),G*u+y,cz+(r-1.27+2.61*t)*cos(u*arc),u*30,t],'brick')
  function drum(start,end,bottom,h){
    m.surface(84,1,(u,t)=>[cx-4.88*sin(start+u*(end-start)),bottom+t*h,cz+4.88*cos(start+u*(end-start))],'brick')
  }
  // A second exterior skin catches grazing rays at the joints.
  m.cyl(cx,-.32,cz,5.12,.22,'brick')
  for(const s of [-1,1]){
    m.box(cx,9,cz+5.17*s,10.42,19,.28,'brick')
    if(s<0)m.box(cx+5.17*s,9,cz,.28,19,10.42,'brick')
  }
  drum(0,TAU-1.044,-.3,5)
  drum(0,TAU,4.52,7.43)
  drum(0,TAU-PI/2,11.93,6.38)
  // Square landing on the uppermost bend.
  m.box(cx+r,G-.15,cz+1.25,2.46,.3,2.51,'brick')
  m.box(cx+2.35,G+2,cz+2.5,.3,4.1,5.1,'brick')
  m.box(cx+5,G+2,cz+1.2,.3,4.1,2.48,'brick')
  m.box(cx+r,G+4.11,cz+2.4,2.65,.3,5.1,'brick')
  m.box(cx,18.26,cz,10,.36,10,'stone')
  m.box(cx+4.91,9.2,cz+.6,.31,7.65,9.73,'brick')
  m.hypothesis=true
  for(let i=0;i<=11;i++){
    const a=i*arc/11
    m.at(cx-2.72*sin(a),12*i/11+.23,cz+2.72*cos(a),-a,()=>{
      m.box(0,1.09,-.098,.17,.072,.41,'brass')
      m.skin(0,1.114,.043,[[.02,0],[.07,.016],[.119,.076],[.127,.102],[.1,.114],[.005,.1]],'brass')
      m.cyl(0,1.22,.046,.019,.026,'metal')
      m.flare(0,1.26,.05,1.6);m.light(0,1.32,.14,2.44)
    })
  }
  m.hypothesis=false
}
