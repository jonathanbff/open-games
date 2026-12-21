import {createCityAnimation} from '../src/cityAnimation.js'
import {cityEvents} from '../src/cityHistory.js'
import {createCityVoice} from '../src/cityVoice.js'
import {plates,picture,object,photo,cutaway} from '../src/exhibits.js'
import {coins} from '../src/coins.js'

// These are still exhibits. Only the spatial model has camera motion.
async function prepareExhibits(pen,w,h){
  const photos=new Map()
  await Promise.all([...plates,...coins].flatMap(e=>[e.image,e.reverse]).filter(Boolean).map(async path=>{
    const image=new Image()
    image.src=photo(path)
    await image.decode()
    photos.set(path,image)
  }))
  return (year,t,length)=>{
    const art=picture(year),coin=object(year),opacity=cutaway(year,t,length)
    pen.save()
    pen.imageSmoothingQuality='high'
    if(opacity){
      pen.globalAlpha=opacity
      pen.drawImage(photos.get(art.image),0,0,w,h)
      const label='AI illustration   ·   '+art.date
      pen.font='23px Georgia';pen.textAlign='right'
      const span=pen.measureText(label).width+44
      pen.fillStyle='#080f12ba'
      pen.fillRect(w-span-70,52,span,54)
      pen.fillStyle='#fff0d7'
      pen.fillText(label,w-92,87)
    }
    if(coin){
      const end=year===330?5.62:art?length*.54:length-.64
      const alpha=Math.min(1,(t-end+4.35)/.38,(end-t)/.38)
      if(alpha>0){
        pen.globalAlpha=alpha
        const x=w-610,y=52
        pen.fillStyle='#101315ee'
        pen.fillRect(x,y,540,386)
        pen.strokeStyle='#e1c48f99';pen.lineWidth=1
        pen.strokeRect(x+.5,y+.5,539,385)
        pen.drawImage(photos.get(coin.image),x+20,y+20,246,246)
        pen.drawImage(photos.get(coin.reverse),x+274,y+20,246,246)
        pen.textAlign='left'
        pen.font='27px Georgia';pen.fillStyle='#fff1dc'
        pen.fillText(coin.title,x+22,y+304,490)
        pen.font='21px Georgia';pen.fillStyle='#f4d397'
        pen.fillText(coin.date+'   ·   '+coin.material,x+22,y+334,490)
        pen.font='18px Georgia';pen.fillStyle='#ddd4c9'
        pen.fillText(coin.credit,x+22,y+364,490)
      }
    }
    pen.restore()
  }
}

// Exact narration clock, motion and landmarks from the interactive map.
// A separate canvas renders the title-safe strip for a 16:9 player.
export async function cityFilm(status,firesOnly=false){
  const holder=document.createElement('div'),scene=document.createElement('canvas')
  holder.style.cssText='position:fixed;left:-1500px;top:0;width:1280px;height:720px'
  holder.append(scene)
  scene.style.cssText='width:1280px;height:720px'
  document.body.append(holder)
  status.value='Preparing map and illustrations'
  const voice=createCityVoice(),city=await createCityAnimation(scene,()=>{},1.5)
  const output=document.createElement('canvas'),pen=output.getContext('2d',{alpha:false})
  const w=output.width=1920,h=output.height=1080
  const exhibit=await prepareExhibits(pen,w,h)
  const shade=pen.createLinearGradient(0,h-278,0,h)
  shade.addColorStop(0,'#07101900');shade.addColorStop(.62,'#071019ce');shade.addColorStop(1,'#070e10f9')
  const fps=24,times=[0]
  for(let j=0;j<cityEvents.length;j++)times.push(times.at(-1)+voice.duration(j))
  const total=Math.ceil(times.at(-1)*fps)
  let current=-1,folder
  try{
    for(let i=0;i<total;i++){
      const time=i/fps,index=times.findLastIndex(x=>time>=x)
      const event=cityEvents[index],local=time-times[index]
      const fire=event.year>=330&&event.year<=532||['conquest','sack'].includes(event.kind)
      // The last frame before a pickup establishes the approaching camera.
      // All tour views reach a deterministic endpoint after 4.4 seconds.
      if(firesOnly&&!fire&&!(i+1<total&&(i+1)/fps>=times[index+1]))continue
      if(index!==current){
        city.sky([404,532,558,989,1204,1346,1453,1617,2020].includes(event.year)?2:
          [203,373,533,867,1478,1849,1935].includes(event.year)?1:0)
        city.show(event,cityEvents[current]);current=index
      }
      city.seek(local)
      city.render(time*1000+1)
      if(firesOnly&&!fire)continue
      pen.drawImage(scene,0,0,w,h)
      pen.drawImage(scene.nextElementSibling,0,0,w,h)
      exhibit(event.year,local,voice.duration(index))
      pen.fillStyle=shade
      pen.fillRect(0,h-278,w,278)
      pen.textAlign='left';pen.textBaseline='alphabetic'
      pen.shadowColor='#0b0e13';pen.shadowBlur=6
      pen.globalAlpha=Math.min(1,local/.23,(times[index+1]-time)/.23)
      pen.fillStyle='#ffdc9a'
      pen.font='bold 26px Georgia';pen.letterSpacing='3px'
      pen.fillText(event.date.toUpperCase(),80,h-121)
      pen.fillStyle='#fff4e3';pen.letterSpacing='0px'
      pen.font='53px Georgia';pen.fillText(event.title,77,h-56,1200)
      pen.globalAlpha=1
      pen.textAlign='right';pen.font='24px Georgia';pen.letterSpacing='4px'
      pen.fillStyle='#f7e2bb';pen.fillText('THE LAST DAWN',w-82,h-92)
      pen.font='21px Georgia';pen.letterSpacing='1px'
      pen.fillStyle='#ddd2c2';pen.fillText('Illustrated city history   ·   '+String(index+1).padStart(2,'0')+' / 27',w-85,h-55)
      pen.letterSpacing='0px';pen.shadowBlur=0
      pen.fillStyle='#cfa567';pen.fillRect(0,h-5,w*i/(total-1),5)
      const fade=Math.min(1,time/.52,(times.at(-1)-time)/.78)
      if(fade<1){
        pen.fillStyle='rgba(8,11,12,'+(1-fade)+')';pen.fillRect(0,0,w,h)
      }
      const base=output.toDataURL('image/jpeg',.92).split(',')[1]
      const raw=Uint8Array.fromBase64?Uint8Array.fromBase64(base):new Uint8Array([...atob(base)].map(s=>s.charCodeAt(0)))
      const file=new Blob([raw],{type:'image/jpeg'})
      const saved=await fetch('/__frame',{method:'POST',headers:{'X-Frame':'wide-'+String(i).padStart(4,'0')},body:file})
      if(!saved.ok)throw Error('Writing frame '+i)
      if(!folder)folder=await saved.text()
      else await saved.text()
      if(i%24===0)status.value=folder+' '+i+'/'+total
    }
    status.value=folder+(firesOnly?' Fire scenes complete':' '+total+'/'+total)
  }finally{
    voice.dispose();city.dispose();holder.remove()
  }
}
