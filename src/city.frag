varying vec3 P,N;
varying vec2 U;
varying vec4 shade;
uniform vec3 sun;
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
   bump=bright*.016;
 }else if(k==52.||k==19.){
   vec2 st=coord/vec2(2.38,1.64);st.x+=floor(st.y)*.386;
   vec3 brick=textureAt(streetsMap,st,1.);
   base=mix(base*(.4+.95*brick),brick,.43);
   float band=abs(fract(P.y*.512)-.5);
   base=mix(base,base*vec3(1.26,1.57,1.64),.36*(1.-smoothstep(.038,.061,band)));
   base*=.87+.22*stains+.039*noise(vec2(coord.x*.84,coord.y*.1));
   bump=.012*brick.g;
 }else if(k==53.){
   vec3 lime=textureAt(streetsMap,coord*.214,2.);
   base*=.52+.665*lime;
   bump=lime.g*.008;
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
   base*=.625+.97*oak;
   bump=oak.r*.006;
 }else if(k==57.||k==14.){
   gloss=.84;
   base=mix(.57*base,vec3(.106,.135,.156),.68);
 }else if(k==1.||k==2.||k==5.||k==6.){
   base*=textureAt(stoneMap,coord*.361,k==1.?1.:k==2.?2.:0.)*1.18;
   gloss=.355;
 }else if(k==3.||k==4.||k==22.||k==58.){
   if(k==3.||k==4.)base*=vec3(1.,.812,.42);
   gloss=.65;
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
 float solar=shadow*(.83+1.34*altitude);
 if(k==57.){
   float glint=pow(1.-abs(dot(n,v)),2.);
   base+=vec3(.054,.081,.129)*(.48+glint)+vec3(.068)*smoothstep(.21,.937,noise(coord*.69));
 }
 vec3 color=pow(base,vec3(2.16))*(skyFill*ao+sunColor*solar*NdotL);
 if(gloss>.12){
   vec3 r=reflect(-v,surf);
   float fres=pow(1.-max(0.,dot(surf,v)),4.);
   float spec=pow(max(0.,dot(surf,normalize(v+sun))),17.+gloss*96.);
   vec3 env=panorama(r)*.434;
   color+=gloss*gloss*(.058+.46*fres)*env*ao*(.55+.45*shadow);
   color+=sunColor*spec*solar*(.055+.78*gloss*gloss);
 }
 float ridgeFade= smoothstep(85.,328.,dist);
 float f=1.-exp(-(.00078+.00146*ridgeFade)*dist*(1.+.15*max(0.,radius)));
 color=mix(color,vec3(.415,.515,.665)+vec3(.362,.196,.11)*pow(max(0.,radius),3.),f);
 if(!terrain)color=mix(color,vec3(.474,.49,.54)+vec3(.422,.204,.131)*pow(bearing,4.),smoothstep(239.,361.,dist));
 color+=sunColor*.03*pow(max(0.,radius),8.)*(1.-exp(-dist*.034));
 gl_FragColor=vec4(color*max(.36,daylight),1.);
}
