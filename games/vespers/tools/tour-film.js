import {openWorld,lands} from '../src/lands/world.js'
import {atmosphere} from '../src/lands/sound.js'
import {soundtrack} from './film-audio.js'
import {MathUtils} from 'three'
const {smoothstep}=MathUtils
const $=id=>document.getElementById(id)
const canvas=$('view')
const query=new URLSearchParams(location.search)
const preview=query.has('preview')
const portrait=query.has('vertical')
const single=lands.findIndex(x=>query.has(x.id))
const chapters=single===-1?[0,1,2]:[single]
const label='Vespers-'+(single===-1?'Journeys':lands[single].id)+(portrait?'-Portrait':'')
const fps=30,duration=portrait?10:30,count=30*fps
// Advance every simulation step in each scene, encoding only the chosen shots
// for the vertical film. Distances and the cloth phase remain continuous.
const shots=[[[42,147],[326,386],[706,841]],[[57,162],[414,474],[702,837]],[[75,180],[368,428],[705,840]]]
const width=portrait?1080:1920,height=portrait?1920:1080
const report=message=>{$('status').textContent=message}
const yieldFrame=()=>new Promise(resolve=>setTimeout(resolve,1))
const titleCanvas=document.createElement('canvas')
titleCanvas.width=width;titleCanvas.height=height
const c=titleCanvas.getContext('2d',{alpha:false})
function title(index,s){
  if(s>(portrait?3.4:4.65)&&s<duration-.73)return canvas
  c.drawImage(canvas,0,0)
  c.save()
  const a=smoothstep(s,.32,1.28)*(1-smoothstep(s,portrait?2.47:3.32,portrait?3.4:4.65))
  if(a>0){
    c.globalAlpha=a
    const x=portrait?width*.5:width*.064,y=height*.861+(1-a)*12
    const g=c.createLinearGradient(0,height*.54,0,height)
    g.addColorStop(0,'rgba(20,14,9,0)')
    g.addColorStop(.75,'rgba(13,8,5,.54)')
    g.addColorStop(1,'rgba(10,8,6,.82)')
    c.fillStyle=g;c.fillRect(0,0,width,height)
    c.textAlign=portrait?'center':'left';c.textBaseline='middle'
    c.shadowColor='#070502';c.shadowBlur=10
    c.fillStyle='#f2d297';c.font='24px Cinzel';c.letterSpacing='7px'
    c.fillText('VESPERS    /    '+['I','II','III'][index],x+2,y-67)
    c.fillStyle='#fff3de';c.font=(portrait?'57':'65')+'px Cinzel';c.letterSpacing='5.6px'
    c.fillText(lands[index].name.toUpperCase(),x,y)
    if(!portrait){
      c.fillStyle='#e6bc7b'
      c.fillRect(x+2,y+61,133,2)
      c.translate(x+149,y+62);c.rotate(Math.PI/4);c.fillRect(-4,-4,8,8)
    }
  }
  c.restore()
  c.save()
  c.fillStyle='#080705'
  c.globalAlpha=1-smoothstep(s,-.035,.58)+smoothstep(s,duration-.73,duration-.03)
  c.fillRect(0,0,width,height)
  c.restore()
  return titleCanvas
}
const bits=[],lights=[],tracks=[]
let error,encoder,out=0
const config={width,height,framerate:fps,bitrate:30000000,latencyMode:'realtime',codec:'avc1.64002a',avc:{format:'annexb'}}
record().catch(e=>{report('Render failed · '+e.message);console.error(e)})
