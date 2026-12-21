// Armour-space performances, quantized to 0.1 mm and 0.0001 radians.
// Keep one unpacked copy shared across the whole cast. No mixer allocations
// on the frame path and no network or decoder dependency for the offline game.
import {fields,profiles,clips} from './capture-data.js'
const {cos,floor,max,min,abs}=Math
const stride=fields.length
const motions=Object.create(null)
for(const [key,track] of Object.entries(clips)){
  const packed=atob(track.data),values=new Float32Array(packed.length/2)
  for(let i=0;i<values.length;i++){
    const bits=packed.charCodeAt(2*i)|(packed.charCodeAt(2*i+1)<<8)
    values[i]=((bits<<16)>>16)*.0001
  }
  motions[key]=values
}
export const strikes=['forehand','returning','overhead']
const sat=x=>min(1,max(0,x))
const pose=()=>Object.fromEntries(fields.map(k=>[k,0]))
export function sample(name,t,out=pose()){
  const data=motions[name],end=data.length/stride-1
  const pos=sat(t)*end,i=min(end-1,floor(pos)),u=pos-i
  for(let j=0;j<stride;j++){
    const k=i*stride+j
    out[fields[j]]=data[k]+(data[k+stride]-data[k])*u
  }
  return out
}
function profile(values,t){
  const x=t*(values.length-1),i=min(floor(x),values.length-2)
  return .001*(values[i]+(values[i+1]-values[i])*(x-i))
}
export function ankleLift(t,run){
  if(t<=0||t>=1)return 0
  return profile(profiles.walk,t)*(1-run)+profile(profiles.run,t)*run
}
function mix(a,b,u){
  for(const key of fields)a[key]+=(b[key]-a[key])*u
}
const gaitChannels=['rx','ry','rz','lx','ly','lz','az','elev','edge','shield','pitch','yaw','roll','gazeX','gazeY','gazeZ','dip']
const breathe=angle=>.5-.5*cos(angle)
export function performancePose(){
  const base=pose(),layer=pose(),cycle=pose()
  return function performance(time,alert,walk,run,phase,cz,action,combo,u,weight,side,guard,parry) {
    sample('rest',breathe(time*1.49),base)
    if(alert>0)mix(base,sample('ward',breathe(time*1.76),layer),alert)
    if(walk>.001){
      // Lock the measured counter-swing to each loaded foot. A shorter
      // range on the wrists keeps the equipment under control in guard.
      sample('walk',phase,cycle)
      mix(cycle,sample('run',phase,layer),run)
      for(let i=0;i<gaitChannels.length;i++){
        const k=gaitChannels[i]
        base[k]+=cycle[k]*walk*(i<10?(1-.62*alert)*cz:1)
      }
      base.pitch-=walk*(.039+.088*run)
      base.yaw+=.043*walk
      base.dip+=walk*(.018+.017*run)
    }
    if(weight<=0)return base
    switch(action){
      case 'attack':sample(strikes[combo],u,layer);break
      case 'block':
      case 'parry': {
        // First 50 frames lift the shield. Continue through the last 32
        // frames of the same take while braced. The contact response sends
        // the boss out along the captured extension of the leading arm.
        const held=guard<1?0:breathe((guard-1)*2.91)
        sample('block',(50*min(1,guard)+32*held)/82,layer)
        if(parry>0){
          sample('ward',u,cycle)
          layer.lz+=.245*parry*(cycle.lz-.035)
          layer.lx+=.43*parry*cycle.lx
          layer.ly+=.104*parry*cycle.ly
          layer.shield+=parry*(cycle.yaw-.27)
          layer.pitch+=.18*parry*cycle.pitch
        }
        break
      }
      case 'hit':sample('flinch',u,layer);break
      case 'stun':sample('duck',u,layer);break
      case 'dodge':
        sample('retreat',u,layer)
        sample('slip',u,cycle)
        if(side>0){cycle.roll*=-1;cycle.yaw*=-1}
        mix(layer,cycle,sat(abs(side)*1.65))
        break
      case 'cast':sample('reach',u,layer);break
      case 'heal':sample('drink',u,layer);break
      case 'dead':sample('fall',u,layer);break
      default:return base
    }
    mix(base,layer,weight)
    return base
  }
}
