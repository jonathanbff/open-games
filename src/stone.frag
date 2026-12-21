precision highp sampler3D;
uniform sampler3D transport;
uniform samplerCube hallMap;
uniform sampler2D portableMap,linensMap,omphalosMap,donorsMap,inlayMap;
uniform sampler2D stoneMap,fineryMap,iconsMap,saintsMap,facesMap,deesisMap,reflectionMap,shadowMapSun,contactMap;
uniform mat4 sunSpace,mirrorSpace;
uniform vec3 sun,wick;
uniform vec2 solarA;
uniform vec4 solarB;
uniform vec4 nearby[6],offering;
uniform float inside,epoch,time,power,mirror,deck,daylight,oilLevel,study;
varying vec3 P,N;
varying vec4 shade;
varying vec2 U;
const vec3 flame=vec3(1.,.335,.073);
float hash(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
  vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);
}
vec2 tile(vec2 coord,float cell){
  return (vec2(mod(cell,2.),1.-floor(cell/2.))+.009+.982*coord)*.5;
}
vec2 repeatTile(vec2 p){return 1.-abs(fract(p*.5)*2.-1.);}
float shadow(vec3 pos){
  vec3 uv=(sunSpace*vec4(pos,1.)).xyz*.5+.5;
  float s=0.;
  for(int i=0;i<4;i++){
    float a=float(i)*1.570796+.42;
    s+=smoothstep(-.00016,.00016,texture2D(shadowMapSun,uv.xy+vec2(cos(a),sin(a))*.00024).r+.00014-uv.z);
  }
  return s*.25;
}
vec3 fresnel(vec3 f0,float x){return f0+(1.-f0)*pow(1.-clamp(x,0.,1.),5.);}
vec3 ggx(vec3 n,vec3 l,vec3 v,vec3 f0,float rough){
  vec3 h=normalize(l+v);
  float nv=max(.001,dot(n,v)),nl=max(.001,dot(n,l)),nh=max(.001,dot(n,h));
  float a2=rough*rough;a2*=a2;
  float b=nh*nh*(a2-1.)+1.;
  float k=(rough+1.)*(rough+1.)*.125;
  return fresnel(f0,dot(h,v))*a2/max(.000001,4.*b*b*mix(nv,1.,k)*mix(nl,1.,k));
}
void main(){
  if(mirror<0.&&P.y<deck-.01)discard;
  vec3 v=normalize(cameraPosition-P);
  float lowSun=1.-smoothstep(.025,.43,sun.y);
  vec3 n=normalize(N);
  if(dot(n,v)<0.)n=-n;
  if(inside<.5){
    vec3 d=P-cameraPosition;
    vec3 p=cameraPosition+d*((44.73-cameraPosition.z)/d.z);
    if(P.z>44.732||abs(p.x)>2.055||p.y>5.39||p.y<-.015)discard;
  }
  float kind=floor(shade.a+.1);
  vec3 a=shade.rgb;
  float rough=.58,metal=0.,ao=1.,glint=0.;
  float dist=distance(cameraPosition,P);
  vec3 absN=abs(n);
  vec2 xy=absN.y>.68?P.xz:vec2(absN.x>absN.z?P.z:P.x,P.y);
  vec2 micro=xy*81.;
  float small=hash(floor(micro));
  float stains=noise(xy*.72)*.54+noise(xy*3.6)*.31+noise(xy*13.)*.15;
  vec2 stone=repeatTile(xy*vec2(.265,.327)+.14);
  bool early=epoch<.5,modern=epoch>1.5;
  bool inlay=max(abs(P.x-8.2),abs(P.z+10.44))<2.825;
  bool carpet=kind==37.||(modern&&kind==13.&&P.z<34.78&&!inlay);
  bool floorMat=kind==13.||kind==21.;
  bool silver=kind==22.&&shade.b>shade.r+.15;
  bool gilded=(kind>=23.&&kind<=25.)||kind==4.||kind==6.||(kind>=8.&&kind<=12.);
  if(kind==36.){
    float rim=.38+.62*pow(abs(dot(n,v)),.7);
    gl_FragColor=vec4(vec3(4.42,2.02,.53)*rim*oilLevel,1.);return;
  }
  if(kind==14.){
    float s=clamp(.14+P.y*.028,.36,1.6)*(.81-.34*P.x/33.);
    // Irregular hand-cast glass set in strips. Use metric coordinates to
    // keep the pane size constant up to the curved head of each window.
    vec2 grid=vec2(U.x*(P.y>39.?5.:7.),P.y*3.);
    vec2 f=fract(grid);
    float lead=smoothstep(.01,.028+fwidth(grid.y)*.34,min(min(f.x,1.-f.x),min(f.y,1.-f.y)));
    vec2 pane=floor(grid);
    float glass=hash(pane)*.7+.52;
    float rim=smoothstep(0.,.19,min(min(U.x,1.-U.x),min(U.y,1.-U.y)));
    s*=(.48+.52*rim)*glass;
    float glow=pow(max(0.,dot(-v,sun)),110.);
    gl_FragColor=vec4(daylight*(vec3(1.93,2.95,4.65)*s+vec3(14.,9.,4.)*glow)*(.45+.55*lead)*(.52+.98*stains)*mix(vec3(.75,.95,1.),vec3(1.1,.92,.71),.46*hash(pane+33.)),1.);
    return;
  }
  if(kind==15.){gl_FragColor=vec4(vec3(8.,2.6,.4)*oilLevel,1.);return;}
  if(carpet){
    vec2 weft=vec2(.8819*P.x+.4715*P.z,-.4715*P.x+.8819*P.z);
    float line=abs(fract(weft.y/1.24)-.5);
    vec3 tufts=texture2D(portableMap,tile(repeatTile(weft*.94),3.)).rgb;
    float braid=1.-smoothstep(.008,.013+fwidth(line)*.45,line);
    float thread=1.-smoothstep(.001,.003+fwidth(line)*.45,abs(line-.016));
    a=vec3(.132,.502,.54)*(.83+.21*stains+.102*small)*(vec3(.83)+.54*tufts)
      *(.94+.123*noise(weft*vec2(.64,3.2)));
    a=mix(a,vec3(.157,.411,.42),.8*braid+.65*thread);
    rough=.98;
    n=normalize(n+.043*vec3(small-.5,0.,noise(weft*126.)-.5));
  }else if(kind==34.){
    vec3 veins=texture2D(stoneMap,tile(stone,0.)).rgb;
    a*=mix(vec3(.95,.92,.856),veins,.28)*(.87+.2*stains);
    rough=.4;
  }else if(kind==35.){
    a*=texture2D(portableMap,tile(vec2(fract(U.x),U.y),0.)).rgb;
    rough=.245+.19*stains;
  }else if(kind==38.||kind==39.){
    float cell=kind==39.?8.:floor(U.x);
    vec2 q=vec2(fract(U.x),U.y);
    vec2 atlas=(vec2(mod(cell,3.),2.-floor(cell/3.))+.0025+.995*q)/3.;
    float leaf=texture2D(saintsMap,atlas).r;
    float r=length(q-.5);
    if(kind==39.)leaf=max(leaf,smoothstep(.474,.478,r)*(1.-smoothstep(.488,.493,r)));
    a=mix(vec3(.063,.115,.104),vec3(.99,.764,.372),leaf)*(.78+.3*stains+.11*small);
    rough=.86-.48*leaf;metal=leaf*.58;
  }else if(kind==42.){
    float fold=.93+.07*cos(U.x*69.115);
    a*=mix(vec3(.97),texture2D(linensMap,tile(repeatTile(U*3.),0.)).rgb,.23)*fold;
    rough=.91;
  }else if(kind==45.){
    a=texture2D(portableMap,tile(U,2.)).rgb;rough=.44;
  }else if((kind==4.||kind==40.||kind==41.)&&modern&&P.y>16.85){
    vec3 coat=texture2D(portableMap,tile(repeatTile(xy*.173),1.)).rgb;
    a*=mix(vec3(.93,.76,.46),coat,.42);
    rough=.84;
    if(kind==40.||kind==41.){
      float rib=kind==40.?U.x:fract(U.x*14.);
      float rail=abs(rib-.5);
      vec2 painting=vec2(rib,fract(U.y*(kind==40.?4.:3.)));
      vec3 detail=texture2D(portableMap,tile(painting,2.)).rgb;
      a=mix(a,detail,.88*(1.-smoothstep(.34,.485,rail)));
      float edge=1.-smoothstep(.009,.024,abs(rail-.43));
      a*=1.-.55*edge;
    }else{
      vec2 zone=repeatTile(xy*.18);
      float edge=length(zone-.5);
      a=mix(a,texture2D(portableMap,tile(zone,2.)).rgb,.61*(1.-smoothstep(.27,.438,edge)));
    }
  }else if(kind==43.||kind==40.||kind==41.){
    gilded=true;
    a*=texture2D(fineryMap,tile(repeatTile(xy*.69),0.)).rgb*(early?1.13:.95);
    if(kind==43.){
      vec2 b=abs(U-.5);
      float edge=min(max(b.y-.04-.052*b.x,b.x-.367),max(b.x-.04-.052*b.y,b.y-.367));
      float trim=abs(length(b)-.407);
      float outer=min(edge-.021,trim-.009);
      a=mix(a,vec3(.12,.147,.246),1.-smoothstep(-.003,.003,outer));
      a=mix(a,vec3(.944,.659,.277),1.-smoothstep(-.003,.003,edge));
      float gem=min(length(vec2(mod(b.x+.041,.082)-.041,b.y)),length(vec2(b.x,mod(b.y+.041,.082)-.041)));
      if(max(b.x,b.y)<.35)a=mix(a,vec3(.45,.055,.038),1.-smoothstep(.014,.019,gem));
    }
    metal=.37;rough=.32+.16*small;
    if(early){
      // A slightly tilted bedding of gold glass scatters clerestory light.
      vec2 tileID=floor(xy*53.);
      vec3 facet=normalize(n*3.9+vec3(hash(tileID),hash(tileID+92.),small)-.5);
      vec3 opening=normalize(vec3(-.68,-.55,-.42));
      glint=pow(max(dot(facet,normalize(v+opening)),0.),43.)*smoothstep(.17,.6,a.r-a.b);
      n=normalize(mix(n,facet,.54-.31*smoothstep(9.,47.,dist)));
    }
  }else if(floorMat){
    vec2 slab=P.xz/vec2(1.76,2.75)+vec2(.5,0.);
    vec2 uv=fract(slab),cell=floor(slab);
    vec2 edge=min(uv,1.-uv)*vec2(1.76,2.75);
    float d=min(edge.x,edge.y);
    float cut=stains*.008+small*.003;
    float groove=smoothstep(.001,.006+fwidth(d)*.62,d-cut*.45);
    float polish=1.-smoothstep(.5,6.,abs(P.x));
    vec2 st=repeatTile((uv+cell*.77)*vec2(.67,.78)+hash(cell)*1.4);
    vec3 vein=texture2D(stoneMap,tile(st,0.)).rgb;
    vec3 bed=texture2D(inlayMap,tile(repeatTile((P.zx+hash(cell)*12.)*vec2(.254,.48)),3.)).rgb;
    a*=mix(vein,bed,.22)*(.82+.2*hash(cell))*(.78+.43*stains);
    if(kind==13.){
      vec2 pos=P.xz-vec2(8.2,-10.44);
      if(!early&&inlay){
        vec3 k=texture2D(omphalosMap,pos/5.65+.5).rgb;
        vec3 red=texture2D(stoneMap,tile(st,2.)).rgb*1.54;
        vec3 green=texture2D(stoneMap,tile(st,1.)).rgb*1.69;
        vec3 granite=vec3(.58,.49,.447)*(.62+noise(P.xz*93.)*.66+.2*stains);
        a=red*k.r+green*k.g+granite*k.b;
        a=mix(a,texture2D(inlayMap,tile(st,1.)).rgb,clamp(min(k.r,k.g)-k.b,0.,.74));
        a=mix(a,bed,clamp(min(k.b,min(k.r,k.g))*1.17,0.,1.));
        groove=1.;
      }else if(abs(P.x)<15.86){
        // Four transverse green marble bands, diminishing at the worn edges.
        float river=min(min(abs(P.z-27.6),abs(P.z-14.2)),min(abs(P.z+1.9),abs(P.z+17.5)));
        if(river<.27){
          float stripe=1.-smoothstep(.132,.143,river);
          stripe+=1.-smoothstep(.018,.024,abs(river-.212));
          a=mix(a,texture2D(stoneMap,tile(repeatTile(P.xz*.42),1.)).rgb*1.64,stripe);
          groove=1.;
        }
      }
    }
    ao*=.37+.63*groove;
    if(early)a*=1.13;
    rough=(early?.257:.331)+.16*stains-.082*polish+.27*(1.-groove);
    vec2 fleck=texture2D(stoneMap,tile(repeatTile(xy*.98),3.)).gr-.34;
    n=normalize(n+vec3(fleck.x,0.,fleck.y)*.052+vec3(sin(80.*stains),0.,cos(33.*stains))*.005);
  }else if(kind<=3.||kind==22.){
    if(kind==3.||kind==22.){
      a*=texture2D(stoneMap,tile(repeatTile(xy*.91),3.)).rgb*vec3(1.21,1.,.81);
      metal=.84;rough=.21+.37*stains;
      if(silver){a=vec3(.867,.888,.919)*(.94+.07*stains);metal=.93;rough=.17+.19*stains;}
      else if(kind==22.)a*=.24;
    }else{
      vec2 p=stone;
      if(kind>0.&&absN.y<.7)p=repeatTile(vec2(U.x*2.,P.y*.395)+P.xz*.032);
      a*=texture2D(stoneMap,tile(p,kind)).rgb;
      rough=.23+.21*stains;
      if(kind!=0.)a*=1.25;
      vec2 flute=texture2D(stoneMap,tile(repeatTile(xy*.73),3.)).rg-.34;
      n=normalize(n+.058*vec3(flute,flute.x));
    }
  }else if(gilded){
    vec3 gold=texture2D(fineryMap,tile(repeatTile(xy*.8),0.)).rgb;
    if(kind==4.){
      a*=gold*(.78+.39*noise(xy*.38)+.14*noise(xy*2.1));
      float soot=1.-smoothstep(0.,1.8,abs(P.y-28.5));
      a*=1.-.19*soot;
    }
    else if(kind>=24.)a*=texture2D(donorsMap,vec2(.002+.996*U.x,(26.-kind+.009+.979*U.y)/3.)).rgb;
    else if(kind==11.)a*=texture2D(donorsMap,vec2(.004+.992*U.x,(.006+.986*U.y)/3.)).rgb;
    else if(kind==6.){
      a*=texture2D(fineryMap,tile(vec2(fract(U.x),U.y*.33),2.)).rgb;
    }else if(kind==23.)a*=texture2D(saintsMap,U).rgb;
    else if(kind==12.)a*=texture2D(deesisMap,U).rgb;
    else{
      vec3 icon=texture2D(iconsMap,tile(clamp(U,.004,.996),kind-8.)).rgb;
      // Blend the outer field of the curved apse into irregular gold. The
      // last column of the figure's atlas must not streak around the conch.
      if(kind==8.&&P.z< -33.&&P.y>17.)icon=mix(icon,gold,max(smoothstep(.36,.497,abs(U.x-.5)),smoothstep(.986,1.045,U.y)));
      a*=icon;
    }
    float isGold=smoothstep(.22,.72,a.r-a.b);
    float r=hash(floor(xy*54.)),s=hash(floor(xy*54.)+131.);
    float fade=1.-smoothstep(9.,56.,dist);
    vec2 grout=abs(fract((xy+.00091*stains)*54.)-.5);
    float joint=smoothstep(.424,.5,max(grout.x,grout.y));
    a*=1.-.24*joint*(1.-smoothstep(2.,10.,dist));
    vec3 facet=normalize(vec3(r-.5,s-.5,small-.5)+n*3.);
    rough=mix(.52,.23+.17*r,isGold);
    metal=.4*isGold;
    glint=pow(max(0.,dot(facet,normalize(v+normalize(vec3(-.66,-.6,-.3))))),56.)*isGold;
    n=normalize(mix(n,facet,.25+.75*fade));
  }else if(kind==32.){
    // Tempera, laid over a gilded wooden board with subtly uneven bole.
    a*=texture2D(portableMap,tile(vec2(fract(U.x),U.y),floor(U.x))).rgb;
    float leaf=smoothstep(.23,.54,a.r-a.b);
    metal=.42*leaf;rough=.55-leaf*.217+.14*(stains-.5);
    n=normalize(n+.023*vec3(small-.5,noise(P.xy*110.)-.5,0.));
  }else if(kind==30.){
    a*=texture2D(linensMap,tile(U,3.)).rgb;
    rough=.55;
  }else if(kind==31.){
    a*=texture2D(linensMap,tile(vec2(.02+.108*U.y,fract(U.x*4.)),2.)).rgb;
    rough=.69;
  }else if(kind==33.){
    a*=vec3(.98,.88,.81)*(.89+.19*stains);rough=.68;
  }else if(kind>=26.){
    vec2 q=kind==28.?repeatTile(xy*1.1):U;
    a*=texture2D(inlayMap,tile(q,kind-26.)).rgb;
    rough=kind==28.?.62:.274+.159*stains;
  }else if(kind==5.){
    vec2 q=U.x>1.?vec2(fract(U.x),U.y):repeatTile(xy*1.12);
    a*=mix(texture2D(fineryMap,tile(q,1.)).rgb,texture2D(inlayMap,tile(repeatTile(xy*.812),2.)).rgb,.54);
  }else if(kind==7.){
    a*=texture2D(fineryMap,tile(U,3.)).rgb;
    rough=.32+.13*stains;metal=.56;
  }else if(kind==16.){
    vec2 q=repeatTile(U*vec2(2.1,1.07));
    bool pale=a.r>.58;
    vec3 threads=texture2D(linensMap,tile(q,pale?0.:1.)).rgb;
    a*=mix(vec3(1.),threads*(pale?1.24:2.33),.86);
    a*=.98+.075*noise(xy*vec2(62.,16.));rough=.96;
  }else if(kind==17.){
    a*=texture2D(facesMap,tile(vec2(fract(U.x),U.y),floor(U.x))).rgb;
  }else if(kind==19.){
    a*=vec3(.27,.152,.088)*(.6+.56*noise(xy*vec2(59.,3.)));
  }else if(kind==20.){
    a*=texture2D(stoneMap,tile(repeatTile(xy*1.3),0.)).rgb*1.54;
    vec2 q=xy*vec2(2.,4.);q.x+=mod(floor(q.y),2.)*.51;
    a*=vec3(.55,.45,.35)*(.48+stains*.7)*(.6+.4*hash(floor(q)));
    a*=.48+.52*smoothstep(0.,.06,min(fract(q.x),fract(q.y)));
  }
  float atFloor=min(abs(P.y),abs(P.y-12.));
  if(!floorMat)ao*=.58+.42*smoothstep(.0,.63,atFloor);
  vec4 contact=vec4(0.);
  if(floorMat||((early||modern)&&P.y<3.5))
    contact=texture2D(contactMap,(P.xz+vec2(45.,46.))/vec2(84.,92.));
  if(floorMat||kind==37.){
    ao*=1.-(kind==13.?contact.r:contact.g)*.94;
  }
  a=pow(max(vec3(0.),a),vec3(2.12))*(.82+.34*stains);
  vec3 f0=mix(vec3(.036),a,metal);
  vec3 probe=(P+vec3(45.,2.,46.)+n*.57)/vec3(84.,60.,92.);
  // Interpolate bounced sunlight between six separately traced sun positions.
  probe.z=.5*clamp(probe.z,.005435,.994565);
  vec4 base=texture(transport,probe),later=texture(transport,probe+vec3(0.,0.,.5));
  vec2 energy=base.rg*base.rg*1.285;
  float rebound=(dot(base.ba*base.ba,solarA)+dot(later*later,solarB))*1.285/.65;
  rebound*=daylight*smoothstep(.008,.113,sun.y);
  float sky=energy.x/.65*daylight*(.79+.21*smoothstep(.01,.18,sun.y));
  float oil=energy.y*.049*oilLevel;
  float flicker=modern?1.:1.+.045*sin(time*6.3+P.x*2.)+.04*cos(time*10.4-P.z);
  vec3 diffuse=vec3(.353,.474,.63)*sky+vec3(.018,.018,.021);
  diffuse+=mix(vec3(.5,.57,.64),vec3(.73,.46,.209),lowSun)*rebound;
  diffuse+=flame*oil*1.26*flicker;
  diffuse+=study*vec3(.049,.057,.073)*(.72+.3*n.y);
  if(early||modern){
    vec3 lamp=modern?vec3(1.,.581,.239):vec3(1.,.361,.094);
    float incident=.23+.77*max(0.,n.y);
    float pool=contact.b*oilLevel*(1.-smoothstep(.1,3.5,P.y));
    diffuse+=lamp*incident*pool*flicker*(modern?.49:.243);
    // Modulate the cooler light in shade by traced sky visibility.
    diffuse+=vec3(.055,.097,.163)*min(.93,sky*1.6)*(.68+.32*n.y);
    diffuse+=lamp*(modern?.55:.242)*oil*flicker;
    diffuse+=vec3(.18,.109,.049)*rebound;
  }
  vec3 radiance=diffuse*a*(1.-metal*.32);
  float lit=shadow(P+n*.025)*daylight*smoothstep(.008,.113,sun.y);
  float nl=max(0.,dot(n,sun));
  radiance+=mix(vec3(2.69,2.8,3.),vec3(3.12,2.02,1.05),lowSun)*nl*lit*(a+ggx(n,sun,v,f0,rough));
  // Broad reflected light from the clerestory and the upper tiers.
  vec3 ref=reflect(-v,n);
  float spec=pow(.5+.5*dot(ref,normalize(vec3(-.6,.45,-.5))),12.)+.09;
  radiance+=fresnel(f0,dot(n,v))*spec*sky*vec3(.43,.65,1.);
  if(!floorMat&&rough<.62&&kind!=17.&&kind!=18.&&kind!=33.&&P.x> -33.){
    // Correct parallax inside the main volume to keep the brightest features
    // of the clerestory moving over bronze and marble as the viewer turns.
    vec3 roomP=clamp(P,vec3(-32.9,.1,-42.),vec3(32.9,55.,43.9));
    vec3 farFace=mix(vec3(-33.,0.,-43.),vec3(33.,55.6,44.),step(vec3(0.),ref));
    vec3 travel=(farFace-roomP)/(ref+vec3(.00001));
    vec3 sampleRay=roomP+ref*min(travel.x,min(travel.y,travel.z))-vec3(0.,8.9,0.);
    vec3 bounce=textureLod(hallMap,sampleRay,clamp(rough*8.-.26,.4,5.)).rgb;
    float access=mix(.24,1.,smoothstep(.022,.29,sky+oil));
    radiance+=mix(.26,1.,daylight)*min(bounce,vec3(4.))*fresnel(f0,dot(n,v))*access*(gilded?.86:.68);
  }
  // Soft return from the inward-facing narthex. The light volume is
  // sparse against the outside wall and misses the deep door recess.
  if((early||modern)&&P.z>41.5&&P.y<7.9&&abs(P.x)<5.5){
    float field=smoothstep(41.5,43.6,P.z)*(1.-smoothstep(2.3,5.5,abs(P.x)))*(1.-smoothstep(4.,7.9,P.y));
    vec3 fill=vec3(.114,.117,.156)*daylight+vec3(.126,.067,.023)*oilLevel;
    radiance+=a*fill*field*(.78+.42*max(0.,-n.z))*(.51+.64*metal);
  }
  if(kind==38.||kind==39.)radiance+=a*(.4+.23*sky);
  if(kind==42.||silver)radiance+=a*(early?.027+.18*sky+.092*oil:.217);
  if(carpet){
    // Soft forward scatter from the wool pile at shallow viewing angles.
    float fuzz=pow(1.-clamp(dot(n,v),0.,1.),4.);
    radiance+=sqrt(a)*fuzz*(.079*diffuse+lit*nl*.24);
  }
  if(gilded)radiance+=a*((kind==4.?.46:.66)*sky+.091+.97*glint*(.38+sky+oil));
  if(kind==5.||(kind>=26.&&kind<=29.))radiance+=a*vec3(.062,.053,.043)*(.66+.34*stains);
  if(kind==24.||kind==25.)radiance+=a*.21;
  if(gilded)radiance*=.54+.46*min(1.,daylight+.42*oil);
  for(int i=0;i<8;i++){
    vec4 source=i==7?offering:i==6?vec4(wick,power):nearby[i];
    vec3 l=source.xyz-P;
    float d=dot(l,l);
    if(d<30.&&source.w>0.){
      l*=inversesqrt(max(d,.001));
      float light=source.w*oilLevel/(d+.038)*(1.-smoothstep(12.,30.,d))*flicker;
      if(kind==18.)light*=.184;
      if(kind==33.)light*=.65;
      float incidence=dot(n,l);
      float wrap=(kind==17.||kind==18.||kind==30.||kind==33.)?.42:.12;
      radiance+=(modern?vec3(1.,.594,.23):flame)*light*(max(0.,(incidence+wrap)/(1.+wrap))*a+max(0.,incidence)*ggx(n,l,v,f0,max(rough,.255)));
    }
  }
  if(!carpet&&floorMat&&mirror>.5&&abs(P.y-deck)<.18){
    vec4 p=mirrorSpace*vec4(P,1.);
    vec2 uv=p.xy/p.w*.5+.5;
    float fres=pow(1.-abs(n.y*v.y),3.);
    vec2 distort=n.xz*vec2(.135,.34)+vec2(0.,(stains-.5)*.01+(.5-noise(P.xz*vec2(2.,10.)))*.003);
    vec3 refl=textureLod(reflectionMap,clamp(uv+distort,.004,.996),clamp(rough*7.7-.47+.66*stains,1.,4.)).rgb;
    radiance+=refl*(early?.069+.224*fres:.048+.189*fres)*(.47+.76*stains);
  }
  if(kind==11.)radiance+=a*.14;
  if((kind>=30.&&kind<=33.)||(kind>=16.&&kind<=18.))radiance+=a*(vec3(.067,.068,.076)+vec3(.26,.2,.14)*sky);
  if(kind==22.)radiance+=vec3(.04,.035,.03)*min(1.,sky*1.6);
  if(kind==17.||kind==33.){
    // Broad, warm skin response in shade and a soft grazing highlight.
    vec3 wrap=normalize(vec3(-.47,.44,-.18)+.58*v);
    float edge=pow(1.-clamp(dot(n,v),0.,1.),3.);
    float soft=.52+.41*dot(wrap,n)+.22*edge;
    radiance+=vec3(.132,.11,.094)*a*soft*(.35+min(1.,sky+oil));
    radiance+=vec3(.0055,.0031,.0018)*edge*sky;
  }
  if(kind==32.)radiance+=a*vec3(.18,.12,.07);
  if(kind==12.)radiance+=a*.22;
  if(kind==23.&&P.y<5.)radiance+=a*.24;
  if(kind==8.&&P.y>17.&&P.z< -33.)radiance+=a*.23;
  radiance*=ao;
  gl_FragColor=vec4(max(radiance,vec3(0.)),1.);
}
