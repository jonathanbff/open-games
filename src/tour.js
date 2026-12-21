import {narration} from './narration.js'
import vtt from '../notes/audio-guide.vtt?raw'
const $=id=>document.getElementById(id)
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
export const duration=160.32
export const chapters=[0,23.67,39.78,56.54,75.94,93.66,119.66,139.12,duration]
const cues=vtt.trim().split(/\n\n/).slice(1).map(block=>{
 const [stamp,caption]=block.split('\n')
 const [start,end]=stamp.split(' --> ').map(s=>s.split(':').reduce((t,d)=>t*60+Number(d),0))
 return {start,end,caption}
})
// [time in the recording, name, short label, optional pause-frame offset]
export const moments=[
 [[5.8,'360','First church · inferred outline'],[8.2,'404','Fire · first church',.96],[9.73,'415','Second church · inferred outline'],[12.49,'532','Nika fire · diagram',3.4]],
 [[23.96,'Piers','Four main supports'],[31.68,'Arcades','Columns and galleries']],
 [[40.04,'Square','The central square'],[43.22,'Arches','Arches and vaulting'],[50.05,'Circle','The seat of the dome']],
 [[56.84,'537','The dedication'],[61.06,'Court','Western approach'],[67.64,'Roof','First dome · inferred profile']],
 [[76.19,'557','Earthquake damage'],[79.52,'558','East collapse · diagram',1.54],[85.78,'562','Higher dome']],
 [[93.93,'989','West collapse · diagram',2.09],[98.81,'Repair','Rebuilding the western arch'],[101.87,'1204','Latin occupation'],[106.23,'1261','Byzantine return'],[109.38,'1346','East collapse · diagram',1.69],[113.28,'1453','The repaired cathedral']],
 [[119.93,'1453','The Ottoman conquest'],[125.2,'Mosque','A new direction of prayer'],[131.28,'Minarets','Ottoman additions in stages']],
 [[139.38,'1847–49','The Fossati restoration'],[143.16,'1935','Museum'],[147.03,'1985','World Heritage inscription'],[152.41,'2020','Return to mosque use'],[156.03,'Today','Continuing conservation']]
]
const clamp=t=>Math.min(1,Math.max(0,t))
function smooth(t){t=clamp(t);return t*t*(3-2*t)}
const enter=(t,a,b)=>smooth((t-a)/(b-a))
const effect=(t,a,b)=>enter(t,a,a+.88)*(1-enter(t,b-1,b))
const angles=[
 [0,-.55,.91,1],[6,-.72,.48,1.01],[17,-1.29,.46,1.07],[23,-.76,.79,1.02],
 [33,.22,.56,1.04],[42,.63,.87,1.05],[53,1.22,.67,1.1],[61,.13,.43,1.02],
 [67,-.84,.42,1.02],[76,.51,.51,1.05],[81,1.03,.71,1.19],[86,.94,.49,1.09],
 [92,-.78,.61,1.09],[97,-1.05,.66,1.12],[104,-.46,.46,1.03],[111,.98,.69,1.14],
 [119,.31,.45,1.03],[127,-.89,.5,1.01],[137,-1.83,.41,.98],[146,-2.55,.41,1.02],
 [154,-3.65,.48,1.02],[duration,-4.57,.66,1.05]
]
function illustration(t,follow){
 const b=angles.findIndex(([s])=>s>t),i=b<0?angles.length-2:b-1
 const start=angles[i],end=angles[i+1]
 const u=enter(t,start[0],end[0])
 const blend=n=>start[n]+(end[n]-start[n])*u
 return {bearing:blend(1),elevation:blend(2),scale:blend(3),follow,
   outline:t>=3.13&&t<19.01,burn:t<9.73?enter(t,8.2,9.68):enter(t,13.98,17.88),
   cut:effect(t,79.62,85.65)-effect(t,94.34,101.77)+effect(t,109.46,114.31)}
}
// Play one recording to keep the narrator and architectural transitions locked
// together across seeking, buffering and tab suspension.
export function tour(display,model){
 const voice=narration('construction.mp3',duration),seek=$('tourSeek'),toggle=$('autoplay'),sub=$('subtitle')
 const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
 let token=0,muted=false,position=0,startCue=null,current=-1,physical=-1,handle=0,enabled=true,showing=false,playing=false
 const timeLabel=()=>{$('tourClock').textContent=clock(position)+' / '+clock(duration)
   seek.value=String(position);seek.setAttribute('aria-valuetext',clock(position))}
 function resetEffects(){
   $('moment').hidden=sub.hidden=true;$('gesture').hidden=false
   model()?.illustrate()
 }
 function sync(t,active=true){
   position=Math.min(duration,Math.max(0,t))
   timeLabel()
   const which=Math.min(7,chapters.findLastIndex(x=>x<=position))
   if(which!==current){
     current=which;display(which)
   }
   // A chapter describes the change, so show its earlier state first.
   const frame=active?position<23.67?0:position<43.22?1:position<56.54?2:position<85.12?3:
    position<100.7?4:position<130.3?5:position<139.12?6:7:which
   if(frame!==physical){model().show(frame);physical=frame}
   showing=active
   if(!active){resetEffects();return}
   const item=moments[which].findLast(([s])=>s<=position+.31)
   const label=item?(item[1].match(/^\d/)?item[1]+'  ·  ':'')+item[2]:''
   const text=cues.find(c=>position>=c.start&&position<c.end)?.caption||''
   if(sub.textContent!==text)sub.textContent=text
   sub.hidden=!enabled||!text
   $('gesture').hidden=true
   if($('moment').textContent!==label||$('moment').hidden&&label){
     $('moment').textContent=label
     for(const b of document.querySelectorAll('#milestones button'))b.setAttribute('aria-pressed',b.textContent===item?.[1])
   }
   $('moment').hidden=!label
   model().illustrate(illustration(position,motion))
 }
 function pause(){
   token++;playing=false;cancelAnimationFrame(handle);voice.pause()
   toggle.textContent=position>=duration-.08?'Replay tour':showing?'Resume':'Play tour'
 }
 function go(t,active=true){
   startCue=null
   sync(t,active)
   if(playing)start(t)
   if(!playing)toggle.textContent=position>=duration-.08?'Replay tour':'Play tour'
 }
 function tick(){
   if(!playing)return
   sync(voice.position())
   if(position>=duration-.001){pause();return}
   handle=requestAnimationFrame(tick)
 }
 function play(){
   if(playing){pause();return}
   if(startCue!=null){position=startCue;startCue=null}
   if(position>=duration-.08)position=0
   sync(position)
   playing=true
   start(position)
 }
 async function start(at){
   const id=++token
   cancelAnimationFrame(handle)
   toggle.textContent='Pause'
   const ok=await voice.play(at)
   if(id!==token)return
   if(!ok){
     pause();sub.hidden=false;sub.textContent='The recording could not play. Use the timeline or chapter text to continue.'
     return
   }
   handle=requestAnimationFrame(tick)
 }
 toggle.onclick=play
 $('tourVoice').onclick=()=>{
   muted=!muted;voice.mute(muted)
   $('tourVoice').textContent=muted?'Voice off':'Voice on'
   $('tourVoice').setAttribute('aria-pressed',!muted)
 }
 $('tourCaptions').onclick=()=>{
   enabled=!enabled;$('tourCaptions').setAttribute('aria-pressed',enabled)
   sub.hidden=!enabled||!sub.textContent||!showing
 }
 seek.oninput=()=>go(Number(seek.value))
 const jump=i=>go(chapters[(i+8)%8],playing)
 function exit(){pause();resetEffects();showing=false;current=physical=-1}
 return {jump,exit,pause,play,locate:(time,offset=0)=>{
   // A stopped player previews the affected sector, then plays from the
   // beginning of that sentence rather than starting on a partial word.
   const cue=offset&&time===8.2?5.79:time
   go(playing?Math.max(0,cue-.09):time+offset)
   if(!playing)startCue=Math.max(0,cue-.09)
 }}
}
