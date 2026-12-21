import base from '../vite.config.js'
import fs from 'node:fs/promises'
export default {
 ...base,server:{...base.server,hmr:false,strictPort:true},
 plugins:[...base.plugins,{
   name:'features-portrait',enforce:'pre',
   async load(id){
     if(id.endsWith('/checks/film.js'))return "import './featureReel.js'"
     // Map the film clock to sixty frames per second on the building study.
     if(id.endsWith('/checks/epicType.js')){
       const src=await fs.readFile('checks/epicType.js','utf8')
       return src.replace(/const arcs=\[\[12\.25[\s\S]*?\]\]\n /,
         'const arcs=[[16.25,.15,.35,0,.16],[18.25,.14,-.49,.06,.09],[20.25,.147,.52,.05,.08],[21.75,.176,0,0,.25],[26.25,.18,0,.13,.29],[32.25,.164,-.42,0,-.13],[35.85,.15,1,0,.12],[37.9,.175,.46,0,.09]]\n ')
         .replace('if(t>23.98&&t<24.74)','if(false)').replace('36.25)/.37','37.9)/.37')
     }
     if(id.endsWith('/src/evolution.js')){
       const src=await fs.readFile('src/evolution.js','utf8')
       return src.replace('prev+1000/30','prev+1000/60').replace('Object.assign(state,{a,b,k})','Object.assign(state,{a,b,k,x:18,y:0})').replace('vec3(.060,.057,.053),vec3(.249,.218,.183)','vec3(.019,.032,.056),vec3(.24,.198,.162)')
     }
     if(id.endsWith('/src/city.frag?raw')){
       // A local reflection proxy for the boat at Horn (19,79). Trace
       // wave-distorted rays against its curved hull and the sail plane.
       const src=await fs.readFile('src/city.frag','utf8')
       const water=`
       vec2 disp=P.xz-vec2(-344.66214,1068.76956);
       if(dot(disp,disp)<74.*74.){
         mat2 axis=mat2(-.670354,.742042,-.742042,-.670354);
         vec2 local=axis*disp;
         vec2 b=st*vec2(3.51,11.6)+swell*5.;
         float ripple=(noise(b+vec2(-drift,drift*1.41))-.5)*atten;
         vec3 wave=normalize(normal+vec3(.075*ripple,0.,.112*ripple));
         vec3 rr=reflect(-v,wave);
         vec2 rayDir=axis*rr.xz;
         vec2 s=local/vec2(10.91,2.93),d=rayDir/vec2(10.91,2.93);
         float t=max(0.,-dot(s,d)/max(.0001,dot(d,d)));
         float miss=length(s+t*d);
         float height=rr.y*max(.1,t-sqrt(max(0.,1.-miss*miss))/max(.005,length(d)));
         float shade=(1.-smoothstep(.856,1.07,miss))*(1.-smoothstep(1.02,1.42,height))*smoothstep(-.03,.015,rr.y);
         float shore=abs(local.y)-2.83*(1.-pow(abs(local.x)/10.97,2.));
         float wake=shore+1.18*ripple+3.7*r;
         float sparkle=pow(max(0.,dot(sun,rr)),915.);
         sea=sea*vec3(.69,.81,.88)+sparkle*vec3(4.,2.2,.9);
         float span=-local.y*sign(rayDir.y)/max(.012,abs(rayDir.y));
         vec2 sail=vec2(local.x+span*rayDir.x,span*rr.y);
         float mask=smoothstep(.01,1.,span)*smoothstep(1.,3.,sail.y)*(1.-smoothstep(-.5,1.,abs(sail.x)-10.+sail.y*.49))*(1.-smoothstep(12.,15.,sail.y));
         sea=mix(sea,vec3(.216,.151,.077),.58*mask);
         sea=mix(sea,vec3(.023,.024,.035)+vec3(.033,.018,.007)*ripple,shade*.9);
         sea*=1.-.65*(1.-smoothstep(-.1,1.75,wake));
         sea+=vec3(.36,.42,.38)*smoothstep(.03,.29,ripple)*(1.-smoothstep(.0,.92,abs(wake-.34)));
       }
       gl_FragColor=vec4(sea*max(.36,daylight),1.);
       `
       return 'export default '+JSON.stringify(src.replace('gl_FragColor=vec4(sea*max(.36,daylight),1.);',water))
     }
     if(id.endsWith('/src/finish.frag?raw')){
       const src=await fs.readFile('src/finish.frag','utf8')
       const grade=`
         float lum=dot(c,vec3(.22,.69,.09));
         float blk=1.-smoothstep(0.,.51,lum);
         c=mix(vec3(lum),c,mix(.99,1.07,inside));
         c=mix(c,c*c*(3.-2.*c),mix(.251,.227,inside));
         c*=mix(vec3(.88,.99,1.11),vec3(1.034,1.01,.954),smoothstep(.098,.677,lum));
         c+=vec3(.006,.013,.026)*blk;
         c+=vec3(.023,.012,-.011)*smoothstep(.41,.91,lum);
         c*=1.-dot(d,d)*mix(.48,.33,inside);
         gl_FragColor=vec4(c+(grain-.5)*.019,1.);
       `
       return 'export default '+JSON.stringify(src.replace('gl_FragColor=vec4(c+(grain-.5)*.016,1.);',grade))
     }
   }
 }]}



