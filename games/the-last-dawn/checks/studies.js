import {details,framing} from '../src/details.js'
import {cityPlaces} from '../src/district.js'
export async function capture(game,canvas,status,blob){
 const {camera,light}=game
 const views=[...details,...cityPlaces.slice(0,9),
   ['Stalls',17,0,149,.18,3.15],['Corner',-73,0,58,.23,1.91],
   ['Houses',-75,0,10,.16,2],['Forum relief',487.34,0,570.34,.415,-2.3562,'',{lens:38}],
   ['Horse study',69,39.55,50,.22,-1.2,'',{lens:21}],
   ['Gate',0,0,39.27,.17,Math.PI],['Nave',0,0,26,.43,0],
   ['Gallery',0,12,33.4,.29,0],['Door today',0,0,39,.22,Math.PI]]
 let path
 for(const [i,item] of views.entries()){
   const [name,x,y,z,pitch,yaw]=item
   const year=i<20?1453:i<22?537:2026
   game.setMode(true,true,{p:{x,y,z,angle:null},stop(){}},year,true)
   light.resize('high',1,1120,708)
   camera.position.set(x,y+1.65+(item[7]?.lift||0),z)
   camera.rotation.set(pitch,yaw,0,'YXZ')
   camera.fov=framing(item,camera.aspect)
   camera.updateProjectionMatrix()
   for(let j=0;j<9;j++)light.city.prepare(camera)
   light.draw(5,8)
   const data=await blob(canvas,.95)
   const r=await fetch('/__frame',{method:'POST',headers:{'X-Frame':'wide-'+String(3000+i)},body:data})
   if(!r.ok)throw Error(name)
   path=await r.text()
   status.value=name+' '+path
 }
 status.value='Saved '+views.length+' in '+path
}
