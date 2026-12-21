import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
for(const filename of process.argv.slice(2)){
  const data=fs.readFileSync(filename)
  const header=data.indexOf(10)
  const meta=JSON.parse(data.subarray(0,header))
  const size=meta.bytes.reduce((a,b)=>a+b,0)
  assert.equal(header+1+size+meta.pcm,data.length)
  assert.equal(meta.pcm,meta.frames*48000/meta.fps*8)
  assert.equal(meta.frames,meta.bytes.length)
  const file='dist/movie/'+path.basename(filename,'.vrec')
  if(meta.codec.startsWith('avc')){
    fs.writeFileSync(file+'.h264',data.subarray(header+1,header+1+size))
  } else {
    throw Error('Expected an AVC recording')
  }
  fs.writeFileSync(file+'.pcm',data.subarray(header+1+size))
  delete meta.bytes
  fs.writeFileSync(file+'.json',JSON.stringify(meta,null,2))
  console.log(meta)
}
