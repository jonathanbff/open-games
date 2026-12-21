uniform sampler2D residentMap;
uniform mat4 residentSpace;
uniform float hasResidents;
uniform vec3 feet[12];
varying vec3 P,N;
varying vec2 U;
varying vec4 shade;
uniform vec3 sun,lanterns[3];
uniform float time,epoch,daylight,inside;
uniform sampler2D shadowMapCity,shadeNear,streetsMap,skyMap,foliageMap,contact,stoneMap;
uniform mat4 citySpace,closeSpace;
uniform vec2 contactCenter;
uniform float floorAltitude;
uniform sampler2D roadMap;
float h(vec2 p){
 vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);
}
float noise(vec2 p){
 vec2 c=floor(p),q=fract(p);q*=q*(3.-2.*q);
 return mix(mix(h(c),h(c+vec2(1,0)),q.x),mix(h(c+vec2(0,1)),h(c+1.),q.x),q.y);
}
vec3 panorama(vec3 r){
 float yaw=atan(r.x,r.z)-atan(sun.x,sun.z);
 vec2 uv=vec2(.5972+yaw*.159155,.5+asin(clamp(r.y,-1.,1.))*.31831);
 vec3 b=texture2D(skyMap,uv).rgb;
 return b*b*b*10.;
}
vec3 textureAt(sampler2D tex,vec2 uv,float i){
 vec2 f=abs(fract(.5*uv)*2.-1.);
 vec2 st=(vec2(mod(i,2.),1.-floor(.5*i))+.012+.976*f)*.5;
 return textureGrad(tex,st,.488*dFdx(uv),.488*dFdy(uv)).rgb;
}
float pcf(sampler2D shadow,vec3 p,float size){
 vec2 xy=p.xy*size-.5;
 vec2 f=fract(xy),r=(floor(xy)+.5)/size;
 vec2 d=vec2(1./size,0.);
 vec4 depths=vec4(texture2D(shadow,r).r,texture2D(shadow,r+d.xy).r,texture2D(shadow,r+d.yx).r,texture2D(shadow,r+d.xx).r);
 vec4 w=smoothstep(vec4(-.000045),vec4(.00006),depths-p.z);
 return mix(mix(w.x,w.y,f.x),mix(w.z,w.w,f.x),f.y);
}
float illumination(vec3 p,vec3 n){
 vec3 c=(closeSpace*vec4(p+.039*n,1.)).xyz*.5+.5;
 vec3 b=(citySpace*vec4(p+.125*n,1.)).xyz*.5+.5;
 c.z-=.000058;b.z-=.000127;
 float edge=max(abs(c.x-.5),abs(c.y-.5));
 float broad=mix(pcf(shadowMapCity,b,4096.),.8,smoothstep(.446,.493,max(abs(b.x-.5),abs(b.y-.5))));
 if(edge>.496)return broad;
 float nearby=.5*pcf(shadeNear,c,2048.);
 nearby+=.25*pcf(shadeNear,c+vec3(.00027,.00031,0.),2048.);
 nearby+=.25*pcf(shadeNear,c-vec3(.00027,.00031,0.),2048.);
 return mix(nearby,broad,smoothstep(.38,.484,edge));
}
void main(){
 vec3 ray=P-cameraPosition;
 float dist=length(ray);
 vec3 v=-ray/dist;
 if(inside>.5){
   if(P.z<44.726)discard;
   vec3 portal=cameraPosition+ray*((44.73-cameraPosition.z)/ray.z);
   if(abs(portal.x)>2.055||portal.y>5.395||portal.y<-.03)discard;
 }
 float k=floor(shade.a+.3);
 if(k==72.){
   // Warm translucent cloth over an upper-room opening. The dark edge
   // belongs to the reveal. Only a minority of windows are lit.
   float wick=.064*sin(12.69*time+P.z)+.041*cos(P.x+time*5.);
   float r=length((U-vec2(.55,.18))*vec2(1.,.81));
   vec2 edge=min(U,1.-U);
   float occl=smoothstep(0.,.171,min(edge.x,edge.y));
   float glow=exp(-r*3.3)*(.33+.12*occl+wick);
   vec3 warm=vec3(1.,.439,.16)*(glow+.034)*(.52+.48*occl);
   gl_FragColor=vec4(warm*(.86+.25*noise(U*vec2(42.,8.)))+vec3(.012,.013,.019),1.);
   return;
 }
 if(k==15.){
   float glow=1.+.053*sin(time*16.+P.z)+.063*cos(time*7.+P.x);
   gl_FragColor=vec4(vec3(3.9,1.59,.297)*glow,1.);
   return;
 }
 bool leaf=k==66.;
 float height=P.y-floorAltitude;
 float bearing=clamp(dot(-v,sun),0.,1.);
 if(k==71.){
    vec2 q=P.xz;
    float drift=time*.39;
    float swell=noise(q*.041+vec2(drift*.14,-.064*time));
    vec2 st=vec2(q.x*.75-q.y*.455,q.y*.751+q.x*.453);
    vec2 chop=st*vec2(.96,3.2)+vec2(drift,-drift)*.93+3.36*swell;
    float atten=1.-smoothstep(.7,4.,fwidth(chop.x)+fwidth(chop.y));
    float r=(noise(chop*.24+drift)-.5)*.124+atten*.125*(noise(chop)-.5);
    vec3 normal=normalize(vec3(r+.056*sin(q.x*.65+drift),1.,.178*(swell-.5)+.079*atten*(noise(chop*1.8)-.5)));
    vec3 reflected=reflect(-v,normal);
    float shininess=clamp(dot(reflected,sun),0.,1.);
    float fresnel=.12+.88*pow(1.-max(0.,dot(normal,v)),4.);
    vec3 env=panorama(reflected);
    vec3 bay=mix(vec3(.018,.101,.11),vec3(.025,.16,.19),swell);
    vec3 sea=mix(bay,env*.254,fresnel*.8)+vec3(1.,.69,.328)*(1.9*pow(shininess,165.)+19.*pow(shininess,1510.));
    sea=mix(sea,vec3(.478,.492,.54)+vec3(.47,.26,.1)*pow(bearing,7.),smoothstep(119.,578.,dist));
    gl_FragColor=vec4(sea*max(.36,daylight),1.);
    return;
 }
 bool terrain=k==68.;
 float paths=0.,gardens=0.;
 if(terrain){
    vec2 area=vec2(.551937*P.x+.833886*P.z,.833886*P.x-.551937*P.z);
    paths=texture2D(roadMap,(area+vec2(600.,3000.))/5400.).r;
    float rural=smoothstep(872.,2331.,area.x);
    float width=max(max(abs(P.x-16.)-187.,abs(P.z-43.)-177.),0.);
    float margin=min(length(P.xz-vec2(493.,576.))-105.,max(abs(P.x-447.)-225.,abs(P.z-205.)-72.));
    margin=min(margin,max(abs(area.x-2180.)-270.,abs(area.y-1000.)-100.));
    float wild=smoothstep(.0,64.,min(width,margin));
    gardens=wild*(1.-smoothstep(.07,.69,paths))*(epoch>1.5?.16:epoch>.5?.68:.38)*(.56+.62*rural);
    k=67.;
 }
 vec3 n=normalize(N);
 if(dot(n,v)<0.)n=-n;
 vec3 axis=abs(n);
 vec2 coord=axis.y>.59?P.xz:vec2(axis.x>axis.z?P.z:P.x,P.y);
 vec3 base=shade.rgb;
 float gloss=.1,bump=0.,hue=noise(coord*.137);
 float grain=noise(coord*2.47);
 float stains=.43*hue+.34*grain+.23*noise(coord*9.31);
 float wet=0.;
 float copper=0.,oxidation=0.;
 float tattered=0.;
 if(k==69.||k==70.){
   // Mortar, timbers, shutters and recessed glass in local bay coordinates.
   vec2 local=vec2(U.x,U.y);
   vec2 f=abs(fract(local)-.5);
   float fade=1.-smoothstep(.06,.37,fwidth(local.x)+fwidth(local.y));
   float wallHash=h(floor(local)+floor(P.xz*.021));
   float plaster=textureAt(streetsMap,coord*.314,2.).g;
   base*=.58+.61*plaster+.09*noise(coord*.47);
   float post=smoothstep(.455,.496,f.x);
   float beam=smoothstep(.443,.462,f.y);
   float blind=step(.54,wallHash);
   // Late antique round heads and weathering just below each sill.
   float upper=max(0.,fract(local.y)-.584);
   float arch=mix(f.x,length(vec2(f.x,1.09*upper)),1.-step(.5,epoch));
   float rain=(1.-smoothstep(.19,.32,f.x))*smoothstep(.17,.39,f.y);
   base*=1.-.19*rain*grain;
   if(epoch<.5)base*=1.-.29*smoothstep(.422,.482,f.y)*fade;
   if(epoch>.5&&epoch<1.5){
     base*=1.-.31*fade*max(beam,post);
     base*=.965+.035*sin(coord.y*40.);
   }
   if(epoch>1.5)base*=1.-.093*fade*beam;
   float frame=(1.-smoothstep(.197,.211,arch))*(1.-smoothstep(.251,.27,f.y));
   float pane=(1.-smoothstep(.166,.179,arch))*(1.-smoothstep(.21,.228,f.y));
   float bar=1.-smoothstep(.008,.027,min(f.x,abs(f.y-.015)));
   float rail=(1.-smoothstep(.21,.25,f.x))*(1.-smoothstep(.013,.026,abs(f.y-.264)));
   float win=step(.0,U.y);
   vec3 timber=epoch>1.5?vec3(.754,.748,.72):vec3(.36,.24,.17);
   vec3 inner=mix(vec3(.143,.106,.082),vec3(.264,.313,.346),wallHash);
   inner+=vec3(.038,.076,.11)*smoothstep(-.74,.68,reflect(-v,n).y);
   vec3 glass=mix(inner,timber,.83*bar*fade);
   if(epoch<1.5){
     float lattice=step(.435,abs(fract(U.x*16.+.3)-.5))*fade;
     vec3 closed=timber*(.62+.23*noise(coord*3.)+.21*step(.5,fract(15.*local.x)));
     glass=mix(glass*.673+vec3(.018,.002,.0),timber*.88,lattice);
     glass=mix(glass,closed,blind*.83);
     if(epoch<.5)timber=mix(timber,vec3(.819,.663,.49),.81);
   }
   base=mix(base,mix(timber,glass,pane),frame*win);
   base*=1.+.29*fade*rail-.43*(1.-smoothstep(.0,.35,height));
   if(k==70.&&U.y>=0.&&U.y<.84){
     float opening=(1.-smoothstep(.347,.37,f.x))*smoothstep(.14,.17,U.y);
     base=mix(base,vec3(.24,.17,.114)+.054*noise(coord*1.75),opening*.89);
   }
   gloss=.11+mix(.17,.46,step(1.5,epoch))*win*pane*(1.-.76*blind);
   bump=.006*plaster;
 }else if(leaf){
   vec4 s=texture2D(foliageMap,U);
   if(s.a<.34)discard;
   base*=s.rgb*(.98+.16*stains);
 }else if(k==67.||k==63.||k==64.||k==50.||k==51.||k==0.||k==34.||k==44.){
   bool road=k==67.;
   vec2 plane=coord;
   float farStreet=max(max(-P.x-67.,P.x-(epoch>1.5?212.:131.)),max(-P.z-75.,P.z-140.));
   bool large=k==50.||k==63.||road;
   float w=large?3.18:k==51.?1.61:2.37;
   vec2 st=plane/w;
   st.x+=.287*floor(st.y);
   vec3 tile=textureAt(streetsMap,st,0.);
   float bright=dot(tile,vec3(.33));
   vec3 marble=textureAt(stoneMap,plane*.32,0.);
   base*=mix(tile*1.14,mix(marble,vec3(.915),.66),k==0.||k==34.?.81:k==50.?.44:.22);
   if(road){
     base=mix(base,base*vec3(.88,.815,.78),smoothstep(.1,.7,hue)*.5);
     if(epoch>1.5){
       base=mix(base,vec3(.47,.48,.51)*(1.+.24*(stains-.5)),.35);
       if(abs(P.x)<205.&&abs(P.z)<216.&&farStreet>3.&&(
         abs(abs(P.x+98.)-22.)<3.2||abs(P.x-174.)<3.2||
         abs(P.z-148.)<3.31||abs(P.z+84.)<3.28||abs(P.z-183.)<3.25))
         base=mix(base,vec3(.257,.255,.247)*(.87+.27*grain),.87);
     }else if(epoch>.5){
       float dirt=smoothstep(.56,.81,stains+.16*noise(plane*.62)+.1*smoothstep(0.,9.,farStreet));
       base=mix(base,vec3(.446,.335,.24)*(.8+.36*grain),dirt);
     }
     if(terrain){
       float speckle=noise(P.xz*13.7);
       float cover=.54*noise(P.xz*.5)+.26*noise(P.xz*.087)+.2*speckle;
       vec3 green=mix(vec3(.215,.236,.107),vec3(.578,.52,.28),smoothstep(.19,.82,cover));
       green*=.789+.44*speckle;
       base=mix(base,green,smoothstep(.128,.59,gardens+.62*(cover-.5))*smoothstep(.01,.24,gardens));
       if(epoch>1.5&&distance(P.xz,vec2(447.,205.))>221.&&length(P.xz-vec2(493.,576.))>103.){
          base=mix(base,vec3(.275,.271,.261)*(.77+.45*speckle+.09*grain),smoothstep(.6,.94,paths)*.93);
       }
     }
     wet=smoothstep(.53,.72,noise(plane*.58)+.078*(stains-.5))*smoothstep(.34,.62,bright);
     gloss=.18+.46*wet;
   }
   if(epoch<1.5&&k==63.){
     vec2 via=vec2(dot(P.xz-vec2(145.,228.),vec2(.707107)),dot(P.xz-vec2(145.,228.),vec2(.707107,-.707107)));
     float wheel=abs(abs(abs(via.y)-2.35)-.72+.061*sin(via.x*.16)+.026*(grain-.5));
     float tracks=(1.-smoothstep(.02,.154,wheel))*(1.-smoothstep(.006,.05,height));
     if(via.x>6.&&via.x<1390.&&abs(via.y)<7.&&length(P.xz-vec2(493.,576.))>105.){
       float soil=smoothstep(.036,.85,stains)*smoothstep(5.,6.9,abs(via.y));
       base*=1.-.38*tracks-.33*soil;
       base=mix(base,vec3(.406,.318,.248)*(.83+.29*grain),.25*stains);
     }
   }
   if(epoch>.5&&epoch<1.5&&axis.y<.41&&(k==0.||k==34.)){
     float weathering=noise(vec2(coord.x*4.3,coord.y*.65)+grain*.17);
     base*=.89+.16*weathering+.065*grain;
   }
   bump=bright*.016;
 }else if(k==52.||k==19.){
   vec2 st=coord/vec2(2.38,1.64);st.x+=floor(st.y)*.386;
   vec3 brick=textureAt(streetsMap,st,1.);
   base=mix(base*(.4+.95*brick),brick,.43);
   float band=abs(fract(P.y*.512)-.5);
   base=mix(base,base*vec3(1.26,1.57,1.64),.36*(1.-smoothstep(.038,.061,band)));
   base*=.87+.22*stains+.039*noise(vec2(coord.x*.84,coord.y*.1));
   float mortar=smoothstep(.28,.77,brick.g+.13*stains);
   base*=.84+.13*mortar+.08*grain+.12*noise(coord*vec2(1.9,.25));
   bump=.011*brick.g+.004*mortar;
 }else if(k==73.){
   vec2 gritUV=coord*vec2(162.,137.);
   float edge=1.-smoothstep(.32,1.42,fwidth(gritUV.x)+fwidth(gritUV.y));
   float crystal=mix(.46,noise(gritUV),edge);
   float inclusion=noise(coord*34.+vec2(stains,grain));
   base=mix(base,vec3(.298,.188,.16),.27*stains);
   base*=.76+.34*inclusion+.19*grain-.36*smoothstep(.65,.87,inclusion)*edge;
   base+=.21*(crystal-.45);
   bump=.0027*inclusion+.0011*crystal;
   gloss=.31;
 }else if(k==53.){
   vec3 lime=textureAt(streetsMap,coord*.214,2.);
   float runoff=noise(coord*vec2(3.8,.29)+.16*grain);
   float wear=smoothstep(.49,.69,stains*.7+.36*runoff+.22/(1.+max(height,0.)));
   base*=(.53+.65*lime)*mix(vec3(1.),vec3(.74,.668,.6),wear);
   bump=lime.g*.01-.003*wear;
   if(epoch>.5&&epoch<1.5&&axis.y<.45){
     float damage=stains*.62+runoff*.21+noise(coord*15.)*.12+.075*grain;
     float plasterLoss=smoothstep(.637,.651,damage);
     vec3 brick=textureAt(streetsMap,coord/vec2(2.38,1.64),1.);
     base=mix(base,brick*vec3(.841,.783,.719),plasterLoss*.84);
     base*=1.-.23*smoothstep(.61,.647,damage)*(1.-plasterLoss);
     bump-=plasterLoss*.012;
   }
 }else if(k==54.||k==55.){
   vec2 pos=vec2((axis.x>axis.z?P.z:P.x),P.y*1.92+(axis.x>axis.z?P.x:P.z)*.184);
   bool clay=k==54.;
   if(k==55.&&axis.y>.94)pos=P.xz;
   vec2 cell=pos*(clay?vec2(5.8,2.76):vec2(1.24,.57));
   vec2 d=fract(cell);
   float t=clay?.68+.316*sin(3.14159*d.x):.77+.16*smoothstep(.44,.49,abs(d.x-.5));
   float fade=1.-smoothstep(.24,.89,fwidth(cell.x));
   base*=mix(.854,t*(.8+.34*h(floor(cell)))*(.59+.41*smoothstep(0.,.109,d.y)),fade);
   bump=t*fade*.014;
   if(!clay)gloss=.46;
 }else if(k==56.||k==7.||k==18.){
   vec3 oak=textureAt(streetsMap,coord*vec2(.725,.337),3.);
   vec2 woodUV=coord*vec2(11.,.93);
   float vein=noise(woodUV+noise(coord*1.23)*.62);
   float split=1.-smoothstep(.005,.04,abs(vein-.48));
   float grainFade=1.-smoothstep(.15,.6,fwidth(woodUV.x));
   base*=(.63+1.08*oak)*(.83+.295*vein-.11*split*grainFade+.16*grain);
   bump=oak.r*.008+.0012*(vein-split)*grainFade;
   gloss=.145;
 }else if(k==57.||k==14.){
   gloss=.84;
   base=mix(.57*base,vec3(.106,.135,.156),.68);
 }else if(k==1.||k==2.||k==5.||k==6.){
   base*=textureAt(stoneMap,coord*.361,k==1.?1.:k==2.?2.:0.)*1.18;
   if(k==2.&&epoch>.5&&epoch<1.5){
     float flake=noise(coord*76.);
     float pores=noise(coord*vec2(46.,69.)+vec2(grain,hue));
     float speckle=1.-smoothstep(.15,1.236,fwidth(coord.y)*61.);
     base=mix(base,vec3(.894,.793,.711),smoothstep(.75,.9,pores)*speckle*.69);
     base*=.83+.16*grain+.15*flake;
     bump=.0019*flake+.002*pores;
   }
   gloss=.355;
 }else if(k==3.||k==4.||k==22.||k==58.){
   if(k==3.||k==4.)base*=vec3(1.,.812,.42);
   gloss=.65;
   if(k==22.||k==58.){
     // Rain collects on upward planes. Warm worn ridges interrupt the blue
     // carbonate deposits. Sample the cast in world space across all seams.
     vec2 bronze=vec2(P.x+.47*P.z-.23*P.y,P.y+.36*P.z);
     float pools=noise(bronze*1.93+noise(bronze*3.07)*.43);
     float grit=noise(bronze*34.7);
     float granules=noise(bronze*8.87+vec2(.52*grit,.21*grain));
     float water=noise(bronze*vec2(9.5,.67)+granules*.32);
     float pitting=.42*pools+.28*granules+.19*water+.11*grit;
     float verdigris=smoothstep(.462,.684,pitting+.066*n.y);
     float gilt=smoothstep(.54,.88,base.r);
     copper=k==22.?1.:.24;
     oxidation=verdigris*(1.-.86*gilt)*copper;
     vec3 aged=base*vec3(.745,.674,.53);
     aged=mix(aged,vec3(.134,.313,.281)*(.86+.36*grit),oxidation*.9);
     base=mix(base,aged,copper*(1.-gilt*.93))*(.75+.34*granules+.21*water);
     gloss=mix(.42,.205,verdigris)+.18*gilt;
     float pits=noise(bronze*74.);
     base*=(.857+.203*pits+.089*grit);
     bump=.006*granules+.0011*grit+.004*oxidation+.0008*pits;
   }
 }else if(k==59.){
   // Vegetable dyes on a woven ground. Fine thread relief must disappear
   // at a distance before it can shimmer against neighbouring pixels.
   vec2 loom=coord+vec2(.31*P.z,.21*P.x);
   vec2 lines=loom*vec2(142.,113.);
   vec2 aa=1.-smoothstep(vec2(.091),vec2(.69),fwidth(lines));
   vec2 yarn=cos(6.2831853*lines+.79*noise(loom*15.))*aa;
   float weave=dot(yarn,vec2(.5))+.275*yarn.x*yarn.y;
   float fold=noise(loom*vec2(21.,1.46)+noise(loom*1.58));
   float seam=abs(fract(loom.x*1.52+.01*grain)-.5);
   float hem=(1.-smoothstep(.003,.012,seam))*(1.-smoothstep(.01,.08,fwidth(seam)));
   float fray=noise(loom*54.);
   tattered=.49*fold+.34*grain+.17*fray;
   base*=(.72+.36*tattered+.093*weave-.16*hem+.095*fray)*vec3(.994,.946,.886);
   bump=.00062*weave+.002*hem+.0026*fold;
   gloss=.04;
 }else if(k==60.||k==62.){
   float blade=noise(coord*97.);
   base=mix(vec3(.183,.212,.091),vec3(.42,.454,.224),stains)*(.62+.69*blade);
   base+=.065*noise(coord*21.8);
   bump=blade*.004;
 }else if(k==61.){
   gloss=.975;
   base=mix(base,vec3(.154,.413,.406),.61);
   n=normalize(n+vec3(.067*sin(P.x*13.+P.z*4.+time*2.7),0.,.062*cos(14.*P.z+time*2.5+P.x*3.)));
 }
 vec3 px=dFdx(P),py=dFdy(P);
 vec3 a=cross(py,n),b=cross(n,px);
 float det=dot(px,a);
 vec3 pert=sign(det)*(dFdx(bump)*a+dFdy(bump)*b);
 vec3 surf=normalize(max(abs(det),.00000001)*n-pert);
 surf=normalize(mix(n,surf,.72*(1.-smoothstep(7.,51.,dist))));
 float shadow=illumination(P,n);
 float altitude=smoothstep(.01,.36,sun.y);
 vec3 sunColor=mix(vec3(1.45,.567,.252),vec3(1.14,.951,.747),altitude);
 float NdotL=max(0.,dot(surf,sun));
 float fall=1.-smoothstep(.12,1.85,height);
 float weather=1.+(.237*(stains-.5)+.097*(hue-.5))*(epoch<.5?.69:1.);
 base=clamp(base*weather*(1.-.18*fall*grain*(1.-axis.y)),.007,1.);
 vec2 map=(P.xz-contactCenter)/192.+.5;
 float nearAO=1.-smoothstep(.381,.49,max(abs(map.x-.5),abs(map.y-.5)));
 float ao=1.-.77*nearAO*texture2D(contact,map).r*max(terrain?1.:fall,.17*(1.-axis.y));
 ao*=.77+.23*smoothstep(.16,3.7,height)+.11*axis.y;
 float roof=step(abs(P.x),33.6)*(1.-smoothstep(48.5,50.83,P.z))*step(44.72,P.z)*step(P.y,10.);
 float door=1.-smoothstep(1.,4.4,abs(P.x));
 ao*=1.-roof*(.84-.39*door);
 vec3 skyFill=mix(vec3(.181,.153,.136),vec3(.366,.487,.709),.5+.5*surf.y);
 skyFill+=vec3(.204,.119,.062)*max(0.,-dot(n,sun));
 float radius=dot(-v,sun);
 if(leaf){
   skyFill=vec3(.507,.581,.65);
   NdotL=.32+.56*abs(dot(n,sun))+.571*pow(max(0.,radius),6.);
 }
 if(hasResidents>.5&&dist<39.){
   vec3 w=(residentSpace*vec4(P+.016*n,1.)).xyz*.5+.5;
   float edge=max(abs(w.x-.5),abs(w.y-.5));
   if(edge<.495){
      w.z-=.00029;
      float penumbra=pcf(residentMap,w,1024.);
      shadow*=mix(.085+.915*penumbra,1.,smoothstep(.392,.495,edge));
   }
   if(dist<16.&&axis.y>.63){
     float r=1.;
     for(int j=0;j<12;j++){
       vec3 d=P-feet[j];
       r=min(r,dot(d.xz,d.xz)+d.y*d.y*3.6);
     }
     ao*=1.-.45*exp(-6.9*r)-.48*exp(-44.*r);
   }
 }
 float solar=shadow*(.83+1.34*altitude);
 if(k==57.){
   float glint=pow(1.-abs(dot(n,v)),2.);
   base+=vec3(.054,.081,.129)*(.48+glint)+vec3(.068)*smoothstep(.21,.937,noise(coord*.69));
 }
 // Occluded stone and timber retain indirect blue light from the upper sky.
 skyFill*=vec3(.94,.986,1.056)*(.87+.175*max(surf.y,0.));
 if(k==59.){
    float backlit=pow(max(0.,radius),3.)*(1.-NdotL);
    skyFill+=vec3(.43,.32,.21)*backlit*(.71+.39*tattered);
 }
 vec3 color=pow(base,vec3(2.16))*(skyFill*ao+sunColor*solar*NdotL);
 if(gloss>.12){
   vec3 r=reflect(-v,surf);
   float fres=pow(1.-max(0.,dot(surf,v)),4.);
   float spec=pow(max(0.,dot(surf,normalize(v+sun))),17.+gloss*96.);
   vec3 env=panorama(r)*.434;
   if(copper>0.){
     vec3 reflection=mix(vec3(.081,.048,.032),vec3(.39,.52,.669),smoothstep(-.41,.72,r.y));
     float edge=1.-clamp(dot(surf,v),0.,1.);
     float worn=(1.-.88*oxidation)*copper;
     color+=reflection*(base*.28+.34*edge*edge)*worn*ao;
     env*=.48;
     spec*=.34+.51*worn;
   }
   color+=gloss*gloss*(.058+.46*fres)*env*ao*(.55+.45*shadow);
   color+=sunColor*spec*solar*(.055+.78*gloss*gloss);
 }
 if(dist<19.&&height<4.5&&height>-.4){
   for(int i=0;i<3;i++){
     vec3 l=lanterns[i]-P;
     float d=dot(l,l);
     if(d<4.){
       float flicker=1.+.053*sin(time*16.+lanterns[i].z)+.063*cos(time*7.+lanterns[i].x);
       float lambert=max(0.,dot(normalize(l),surf));
       float light=flicker*(1.-smoothstep(.38,4.,d))*(1.-smoothstep(11.,19.,dist))/(.089+d);
       color+=vec3(.39,.151,.035)*light*(.34+.66*lambert)*base;
     }
   }
 }
 float ridgeFade=smoothstep(91.,339.,dist);
 float f=1.-exp(-(.00054+.0011*ridgeFade)*dist*(1.+.25*bearing));
 vec3 haze=vec3(.287,.371,.49)+vec3(.37,.187,.088)*pow(bearing,3.);
 color=mix(color,haze,f);
 // Retain silhouettes in the middle distance, even along the sun axis.
 if(!terrain)color=mix(color,haze*(.93+.07*surf.y),smoothstep(242.,439.,dist)*.88);
 color+=sunColor*.03*pow(max(0.,radius),8.)*(1.-exp(-dist*.034));
 gl_FragColor=vec4(color*max(.36,daylight),1.);
}
