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
