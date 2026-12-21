// Compress linear radiance to a cubic transfer curve for the shader.
import * as T from 'three'
import {HDRLoader} from 'three/examples/jsm/loaders/HDRLoader.js'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const img=new HDRLoader().setDataType(T.FloatType).parse(fs.readFileSync(process.argv[2]).buffer)
const {width:w,height:h,data:d}=img
const raw=Buffer.alloc(w*h*3)
for(let i=0;i<w*h;i++)for(let k=0;k<3;k++)raw[3*i+k]=Math.min(255,Math.round(255*Math.cbrt(d[4*i+k]/10)))
execFileSync('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',w+'x'+h,'-i','pipe:','-q:v','1','public/art/sky.jpg'],{input:raw})
