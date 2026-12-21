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
  function dispose(){pause();volume?.disconnect();volume=data=null}
  return {position,play,pause,mute,dispose}
}
