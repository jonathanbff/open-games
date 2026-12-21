import base from '../vite.config.js'
import fs from 'node:fs/promises'
export default {
 ...base,server:{...base.server,hmr:false,strictPort:true},
 plugins:[...base.plugins,{
   name:'first-light-portrait',enforce:'pre',
   async load(id){
     if(id.endsWith('/checks/film.js'))return "import './firstLight.js'"
     if(id.endsWith('/src/finish.frag?raw')){
       const src=await fs.readFile('src/finish.frag','utf8')
       const grade=`
         float lum=dot(c,vec3(.22,.69,.09));
         float blk=1.-smoothstep(0.,.51,lum);
         c=mix(vec3(lum),c,mix(.91,1.045,inside));
         c=mix(c,c*c*(3.-2.*c),mix(.24,.13,inside));
         c*=mix(vec3(.89,.986,1.09),vec3(1.034,1.01,.954),smoothstep(.098,.677,lum));
         c+=vec3(.009,.021,.04)*blk;
         c+=vec3(.023,.012,-.011)*smoothstep(.41,.91,lum);
         c*=1.-dot(d,d)*mix(.44,.31,inside);
         gl_FragColor=vec4(c+(grain-.5)*.019,1.);
       `
       return 'export default '+JSON.stringify(src.replace('gl_FragColor=vec4(c+(grain-.5)*.016,1.);',grade))
     }
   }
 }]}

