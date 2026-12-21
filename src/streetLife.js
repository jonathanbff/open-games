// All coordinates are authored in the walking model, not coordinates of
// reported individuals. Keep the visitor's path through a gathering clear.
import {cityPlaces,occupied} from './district.js'
import {details} from './details.js'
import {segment,segments,itinerary,ground} from './peninsula.js'
import {PI,TAU,rng} from './model.js'
const {sin,cos,hypot,atan2,min,max}=Math
const trails=itinerary.slice(1).map((p,i)=>segment(itinerary[i],p))
const points=[...cityPlaces,...details]
export function streetside(index){
  const cast=[]
  if(index.year!==1453)return cast
  const random=rng(23501)
  const pathClear=(x,z)=>{
    if(!index.dry(x,z)||points.some(([,X,,Z])=>hypot(x-X,z-Z)<1.64))return false
    if(trails.some(t=>t.dist(x,z)<1.08))return false
    for(const [i,j] of [[0,0],[.192,0],[-.192,0],[0,.192],[0,-.192]]){
      const p={x:x+i,z:z+j}
      if(index(p.x,p.z).some(b=>occupied(p,b)))return false
    }
    return !cast.some(b=>Math.abs(x-b.x)<b.length+1.12&&Math.abs(z-b.z)<b.length+1.12&&
      (b.line?b.line.dist(x,z)<1.1:(b.x-x)**2+(b.z-z)**2<1.1))
  }
  // A station is a short clear lane with two resting points, or a fixed
  // gathering. Do this work once, independently of frame rate or camera.
  function station(x,z,yaw,kind,walk=0,start=0,spread=1,pace){
    for(let probe=0;probe<31;probe++){
      const a=2.4*probe,r=spread*.49*Math.sqrt(probe)
      const X=x+cos(a)*r,Z=z+sin(a)*r
      if(!pathClear(X,Z))continue
      let length=0,line=null
      if(walk){
        for(let l=.22;l<=walk;l+=.22){
          if(!pathClear(X+sin(yaw)*l,Z+cos(yaw)*l))break
          length=l
        }
        if(length<min(walk*.6,4.6))continue
        line=segment([X,Z],[X+sin(yaw)*length,Z+cos(yaw)*length])
      }
      const scale=(kind===0||kind===3?.935:1)*(.948+.106*random())
      cast.push({x:X,z:Z,length,line,yaw,kind,scale,start,pace:pace||(.77+.414*random()),seed:random(),id:cast.length})
      return
    }
  }
  // Arrivals at the closed porticoes. A narrow centreline is always free.
  station(-2.3,107.5,2.48,0)
  station(-1.45,106.72,-.95,1)
  station(2.2,107.4,PI,3,16,.045)
  station(3.4,108.6,PI,4,18,.07)
  station(-4.87,104.3,PI,5,15,.17)
  station(4.57,99.8,-2.24,6)
  station(-1.45,93.9,PI,7)
  station(1.32,94,-1.84,8)
  station(-9.1,98.1,1.89,10)
  station(-8.3,97,-.47,2)
  station(7.25,98.3,-1.38,11)
  for(const [x,z,yaw,k] of [[-1.45,62,1.8,6],[-2,60,2.9,8],[3.4,59,-2.2,0],[1.7,52,PI,5],[-1.5,51,2.84,4],[-5.4,56,1.4,3],[5.8,74,2.41,7],[-8,77,2.7,2]]){
    station(x,z,yaw,k)
  }
  station(-3.9,74,PI,9,11,.32)
  station(2.18,77,PI,7,14,.02)
  station(-2.1,81,.02,4,7,.61)
  // The market has a group packing up and families on the move.
  station(33.1,145.6,-.9,2)
  station(31.88,146.1,2.1,6)
  station(30.6,151.2,PI/2,5,17,.12)
  station(21.1,150.2,1.54,0)
  station(22.3,150.2,-1.55,10)
  station(24.1,144.4,.91,4)
  station(26.6,146.55,-PI/2,7,16,.19)
  station(-81.5,18.3,1.32,8)
  station(-80.6,17.6,-.91,4)
  station(-78.6,12.1,.05,2,17,.21)
  station(-76.6,15.5,-1.9,9)
  station(-77.9,14.93,.67,11)
  // Populate the approach to each landmark rather than its camera itself.
  for(const [j,[,x,,z,,a]] of cityPlaces.entries()){
    if([0,1,4].includes(j))continue
    for(const [i,[d,l,face,walk]] of [[5.3,2.42,.64,0],[5.96,3.44,-2.22,0],[6,-2.59,0,12],[13,-4.1,2.98,0],[18,5,1.7,0],[24,1.8,-.22,8]].entries()){
      station(x-d*sin(a)+l*cos(a),z-d*cos(a)-l*sin(a),a+(walk?PI:0)+face,(j*3+i*5)%12,walk,.15,1.36)
    }
  }
  for(const [i,[,x,,z,,a]] of details.entries()){
    if(i===1||i===4)continue
    for(const s of [-1,1])station(x-2.55*sin(a)+s*2.93*cos(a),z-2.55*cos(a)-s*2.93*sin(a),a+PI+s*.57,(i*2+s+12)%12)
  }
  // Sparse travellers on the connecting roads, concentrated on the Mese.
  for(const lane of segments){
    const step=lane.i<3?78:176
    for(let d=19+random()*29;d<lane.len-13;d+=step*(.69+.72*random())){
      const side=random()<.5?-1:1,l=side*(1.93+1.86*random())
      const [x,z]=lane.pos(d,l),a=atan2(lane.u,lane.v)
      const k=Math.floor(random()*12),moving=random()<.68
      station(x,z,a+(side===1?PI:0),k,moving?9+random()*16:0,random(),.55)
      if(!moving||random()<.25){
        const [X,Z]=lane.pos(d+1.8,l+side*.73)
        station(X,Z,a+PI*(moving&&side===1||!moving&&side===-1?1:0),(k+3)%12,0,0,.6)
      }
    }
  }
  return cast
}

const ease=p=>p<0?0:p>1?1:p*p*(3-2*p)
// Ease into both halts. Advance the feet by distance travelled so that the
// gait slows with the body. A half turn takes place during the rest.
export function motion(b,time){
  if(!b.line)return {x:b.x,z:b.z,yaw:b.yaw,stride:0,cycle:0}
  const run=b.length/b.pace+.62,rest=3+4*b.seed,half=run+rest
  const phase=(time+b.start*run)%(2*half),back=phase>=half,t=phase%half
  const d=t<.62?t*t/1.24:t<run-.62?t-.31:run-.62-max(0,run-t)**2/1.24
  const u=min(b.length,d*b.pace)
  const [x,z]=b.line.pos(back?b.length-u:u)
  const yaw=b.yaw+(back?PI:0)+PI*ease((t-run-rest*.44)/1.16)
  const stride=ease(min(t,run-t)/.65)
  return {x,z,yaw,stride,cycle:(u/(1.17*b.scale)+b.seed)*TAU}
}
export function streetHeight(x,z){return ground(x,z)+.022}
