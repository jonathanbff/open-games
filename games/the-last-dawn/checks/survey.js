// Development-only stationary views for checking intersections, lighting and frame times.
export function survey(game,player,sound){
 let meter,samples,amplitude=0
 const output=document.createElement('output')
 Object.assign(output.style,{position:'fixed',left:'10px',top:'10px',color:'white',background:'#111a',fontFamily:'monospace',pointerEvents:'none'})
 document.body.appendChild(output)
 const points=[[0,1.65,39.27,.115,0],[0,1.65,26,.43,0],[0,1.65,0,1.56,0],[-6,1.65,8,.47,-.8],[21,13.65,1,.19,Math.PI],[1,1.65,15,.2,.41],[2,1.65,2,.12,0],[-1.5,1.65,27.3,-.14,1.72],[-30,1.65,39,0,1.57],[0,1.65,31,.19,0],
 [0,1.65,21,.18,Math.PI],[0,1.65,43,.67,0],[0,13.65,34,.28,0],[17.68,13.65,1,-.21,1.67],[-36.95,1.65,39.27,.04,1.64],[3.91,1.65,26.3,-.11,-1.78],[-8,1.65,24,.35,.63],[25,13.65,-29.18,.214,0],[8.2,1.65,-7.06,-.6,0],[.1,1.65,-16.47,.278,0]]
 let save='',fps=0,label='entry',status=''
 return {key(key){
   if(key==='k'){save=label;return true}
   if(key==='q'){game.light.resize('high');document.getElementById('quality').value='high';document.getElementById('quality').onchange({target:{value:'high'}});return true}
   if(key==='z')key='a';else if(key==='x')key='d';else if(key==='v')key='e';else if(!'0123456789abcdefghjl'.includes(key)||key==='a'||key==='d'||key==='e')return false
   const point=points[({h:17,j:18,l:19})[key]??parseInt(key,17)];if(!point)return false
   label=({0:'entry',1:'nave',2:'dome',3:'aisle',4:'south',5:'aisle',6:'apse',9:'nave',c:'gallery',e:'ramp',g:'aisle',h:'donors',j:'pavement',l:'sanctuary'})[key]||'entry'
   const [x,y,z,pitch,yaw]=point
   Object.assign(player.p,{x,y:y-1.65,z,pitch,yaw,angle:null})
   return true
 },report(f){fps=f},after(){
   const {x,y,z}=player.p
   if(!meter&&sound.master){
     meter=sound.ctx.createAnalyser();meter.fftSize=1024;samples=new Float32Array(meter.fftSize)
     sound.master.connect(meter)
   }
   if(meter){
     meter.getFloatTimeDomainData(samples)
     let sum=0;for(const v of samples)sum+=v*v
     amplitude=Math.max(amplitude*.93,Math.sqrt(sum/samples.length))
   }
   output.textContent=[x,y,z].map(a=>a.toFixed(1)).join(' / ')+' · '+fps.toFixed(1)+' fps · '+game.light.scale.toFixed(2)+' '+status+' · '+(sound.duet?'choir':'loading')+' '+Math.round(20*Math.log10(amplitude+1e-7))+' dB'
   if(save){const name=save;save='';document.querySelector('canvas').toBlob(blob=>fetch('/__capture',{method:'POST',headers:{'X-View':name},body:blob}).then(r=>{status=name+' '+r.status}),'image/jpeg',.96)}
 }}
}
