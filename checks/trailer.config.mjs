// npm run dev -- --config checks/trailer.config.mjs --port 5198
import base from '../vite.config.js'
import fs from 'node:fs/promises'
// Restrict the capture tools to the local movie workstation. Vite's
// production and standard development entry points are unchanged.
export default {
 ...base,server:{...base.server,hmr:false,strictPort:true},
 plugins:[...base.plugins,{
   name:'cinema',enforce:'pre',
   async load(id){
     if(id.endsWith('/checks/film.js'))return "import './trailer.js'"
     if(id.endsWith('/src/finish.frag?raw')){
       const src=await fs.readFile('src/finish.frag','utf8')
       const replacement=`
        float lu=dot(c,vec3(.24,.67,.09));
        float core=smoothstep(.32,.93,lu);
        c=mix(vec3(lu),c,mix(.86,1.04,inside));
        c=mix(c,c*c*(3.-2.*c),mix(.32,.105,inside));
        vec3 low=vec3(.004,.024,.037);
        c+=low*(1.-smoothstep(.0,.61,lu));
        c+=vec3(.059,.021,-.02)*core;
        c*=mix(vec3(.978,1.,1.069),vec3(1.,.99,.958),smoothstep(.12,.67,lu));
        c*=1.-dot(d,d)*mix(.52,.33,inside);
        gl_FragColor=vec4(c+(grain-.5)*.023,1.);
       `
       return 'export default '+JSON.stringify(src.replace('gl_FragColor=vec4(c+(grain-.5)*.016,1.);',replacement))
     }
   }
 }]}

