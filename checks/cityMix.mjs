// Hand-timed field effects. Local, deterministic and independent of playback speed.
// To mix a clean 44.1k mono guide with matching chapter silences, run
// node checks/cityMix.mjs clean.mp3 output.mp3 (requires ffmpeg).
import {cityEvents} from '../src/cityHistory.js'
import {createCityVoice} from '../src/cityVoice.js'
import {execFileSync} from 'node:child_process'
globalThis.Audio=class{addEventListener(){}}
const [input,output]=process.argv.slice(2)
if(!input||!output||input===output)throw Error('Expected separate input and output files')
const guide=createCityVoice()
const R=44100,PI=Math.PI
const bytes=execFileSync('ffmpeg',['-v','error','-i',input,'-f','f32le','-ar',String(R),'-ac','1','-'],{maxBuffer:60000000})
const audio=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4)
let seed=330,clock=0
const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
for(const [i,event] of cityEvents.entries()){
 const duration=guide.duration(i),bed=new Float32Array(Math.round(R*duration))
 const {kind}=event
 function burst(start,length,hz,volume,grain=0,slope=0,attack=.006){
   const from=Math.round(R*start)
   let low=0,phase=6.28*random()
   for(let j=0;j<length*R&&from+j<bed.length;j++){
     const t=j/R,amp=Math.min(t/attack,1)*Math.exp(-4.7*t/length)
     phase+=2*PI*(hz+t*slope)/R
     low+=grain*((random()-.5)*2-low)
     bed[from+j]+=volume*amp*(Math.sin(phase)+low*3)
   }
 }
 if(['trade','water','settlement','today'].includes(kind)){
   // Quayside wash or reverberating drops in the underground cistern.
   let air=0,swell=0,foam=0
   for(let j=0;j<bed.length;j++){
     const t=j/R,n=random()*2-1
     air+=.047*(n-air);swell+=.008*(air-swell);foam+=.27*(n-foam)
     bed[j]+=(.032+.018*Math.sin(2.98*t)+.008*Math.cos(5.43*t))*(air+1.8*swell+foam*.18)
   }
   if(kind==='water')for(let t=.61;t<duration;t+=random()*2+.7){
     const f=380+random()*465
     for(const offset of [0,.18,.27,.49,.79])burst(t+offset,.14,f,.026*Math.exp(-4*offset),.002,f*4)
   }
 }else if(['fire','sack','collapse','conquest'].includes(kind)){
   // The visual model releases masonry between 1.4 and 4.2 seconds.
   if(kind==='collapse'){
     for(let j=0;j<17;j++)burst(1.32+random()**2*1.74,1.3+random()*2,41+random()*61,.035,.029,-9)
     for(let j=0;j<72;j++)burst(1.41+random()*2.9,.14+random()*.15,116+random()*531,.02,.23,-95)
   }else{
     for(let j=0;j<290;j++)burst(.11+random()*duration,.006+random()**4*.09,130+random()*730,random()**3*.026,.76,-260,.0007)
     for(let j=0;j<10;j++)burst(random()*duration,3,37+random()*36,.015,.035,-4,.29)
   }
 }else if(['construction','rebuild','walls','restore','church','palace','mosque','foundation'].includes(kind)){
   for(let t=.53;t<duration-.93;t+=random()*.38+.49+(random()>.8?1.32:0)){
     const f=201+random()*63,v=.016+random()*.027
     for(const delay of [0,.09,.146,.29]){
       const a=v*Math.exp(-10*delay)
       burst(t+delay,.13,f,a,.38,-235,.001)
       burst(t+delay,.48,f*2.93,a*.4,.002,-13,.002)
       burst(t+delay,.38,f*5.67,a*.18,.018,-8,.002)
     }
   }
 }else if(kind==='arena'){
   for(let t=2;t<duration-1;t+=.389){
     for(const dt of [0,.078,.158])burst(t+dt,.14,102+random()*31,.038*Math.sin(PI*t/duration),.14,-160)
   }
 }
 const dark=['fire','sack','collapse','conquest'].includes(kind)
 // A quiet harmonic bed ties the narration together, with space for seeking.
 for(const harmonic of dark?[1,1.491]:[1,1.503,2,3.004]){
   burst(.02,duration*2.3,harmonic*(dark?73.42:98),.013,.001,0,1.15)
 }
 for(let j=0;j<bed.length;j++){
   const k=Math.round(clock*R)+j
   if(k>=audio.length)break
   const envelope=Math.min(1,j/(.42*R),(bed.length-j)/(.77*R))
   audio[k]+=bed[j]*envelope
 }
 clock+=duration
}
if(Math.abs(clock-audio.length/R)>.01)throw Error('Chapter cuts do not match the recording')
execFileSync('ffmpeg',['-v','error','-n','-f','f32le','-ar',String(R),'-ac','1','-i','-','-af','alimiter=limit=0.87:level=false:latency=true','-b:a','128k','-write_xing','1','-metadata','title=Constantinople · The city and Hagia Sophia',output],{input:bytes})
