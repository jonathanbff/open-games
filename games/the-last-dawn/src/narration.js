// Seek in decoded PCM, even on hosts that only serve entire files. A
// chapter boundary is a change in the illustration, never a media seek.
let context
export function narration(filename,length){
  let data,source,volume,request=0,cursor=0,startedAt=0,silent=false
  const position=()=>Math.min(length,cursor+(source?Math.max(0,context.currentTime-startedAt):0))
  function pause(){
    ++request
    if(!source)return
    cursor=position()
    source.onended=null
    source.stop()
    source.disconnect()
    source=null
  }
  function mute(value){
    silent=value
    if(volume)volume.gain.setTargetAtTime(value?0:1,context.currentTime,.012)
  }
  async function load(){
    const uri=window.dawnFiles?.[filename]??'./'+filename
    const response=await fetch(uri)
    if(!response.ok)throw Error('Missing audio guide')
    const decoded=await context.decodeAudioData(await response.arrayBuffer())
    if(Math.abs(decoded.duration-length)>.4)throw Error('Incomplete audio guide')
    return decoded
  }
  async function play(offset){
    pause()
    const token=request
    cursor=Math.max(0,Math.min(offset,length))
    try{
      context??=new AudioContext()
      const ready=context.resume()
      data??=load().catch(e=>{data=null;throw e})
      const [buffer]=await Promise.all([data,ready])
      if(token!==request)return false
      if(!volume){
        volume=context.createGain()
        volume.gain.value=silent?0:1
        volume.connect(context.destination)
      }
      const node=context.createBufferSource()
      node.buffer=buffer
      node.connect(volume)
      node.onended=()=>{
        if(node!==source)return
        cursor=length
        node.disconnect()
        source=null
      }
      startedAt=context.currentTime
      node.start(startedAt,cursor)
      source=node
      return true
    }catch{return false}
  }
  function dispose(){pause();volume?.disconnect();volume=data=null}
  return {position,play,pause,mute,dispose}
}
