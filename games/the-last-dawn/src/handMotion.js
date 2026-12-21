// All distances in the hand asset are millimetres. Two intermediate arcs
// keep the elbow leading out of the chest and following across the body.
// Columns: seconds, pinch point XYZ, pitch, yaw, roll and degree of flexion.
const keys=[
 [0,204,-412,-397,-23,-59,14,.01],
 [.42,177,-296,-391,-17,-59,16,.13],
 [.93,119,-66,-424,-5,-57,23,.68],
 [1.35,56,101,-381,10,-48,22,.977],
 [1.78,12,146,-330,20,-44,17,1],
 [1.97,11,147,-327,20,-44,17,1],
 [2.32,23,108,-377,15,-51,14,1],
 [2.78,16,-65,-392,1,-54,17,1],
 [3.18,4,-124,-336,13,-45,30,1],
 [3.44,6,-125,-335,13,-45,31,1],
 [3.95,97,-75,-402,-6,-43,26,1],
 [4.36,182,-48,-371,0,-35,2,1],
 [4.70,209,-55,-337,4,-38,-5,1],
 [4.96,209,-56,-335,4,-38,-6,1],
 [5.31,157,-46,-409,-3,-46,12,1],
 [5.71,-8,-38,-447,9,-51,29,1],
 [6.15,-164,-49,-389,13,-35,41,1],
 [6.44,-205,-62,-354,15,-29,45,1],
 [6.67,-204,-62,-352,15,-29,46,1],
 [7.04,-148,-93,-403,8,-37,49,.85],
 [7.41,-19,-184,-432,-8,-48,49,.54],
 [7.87,127,-337,-415,-29,-49,29,.22],
 [8.27,177,-449,-409,-39,-59,22,.04]
]
export const wristKey=time=>sampleMotion(keys,time)
export function sampleMotion(keys,time){
 const k=Math.max(0,Math.min(keys.length-2,keys.findLastIndex(a=>a[0]<=time)))
 const a=keys[k],b=keys[k+1],h=b[0]-a[0],u=Math.max(0,Math.min(1,(time-a[0])/h))
 // Shape-preserving Hermite interpolation, zero velocity at contact reversals.
 function tangent(i,j){
   if(i===0||i===keys.length-1)return 0
   const p=keys[i-1],q=keys[i],r=keys[i+1]
   const x=(q[j]-p[j])/(q[0]-p[0]),y=(r[j]-q[j])/(r[0]-q[0])
   return x*y<=0?0:2*x*y/(x+y)
 }
 return a.map((v,j)=>v+(b[j]-v)*u*u*(3-2*u)+h*u*(1-u)*((1-u)*tangent(k,j)-u*tangent(k+1,j)))
}
