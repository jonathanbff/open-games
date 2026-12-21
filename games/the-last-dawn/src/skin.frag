varying vec3 point,base,ns;
varying vec4 info;
varying float openness;
uniform float daylight,oilLevel,time,curl;
uniform vec3 fire;
uniform vec4 movingWick;
float hash(vec3 p){
  p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);
}
float noise(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
}
float band(float x,float width,float aa){return 1.-smoothstep(width-aa,width+aa,abs(x));}
void main(){
 vec3 n=normalize(ns),v=normalize(-point),p=base;
 float variation=noise(p*.108),pores=noise(p*2.08);
 float facing=clamp(dot(n,v),0.,1.);
 vec3 albedo;
 float ao=1.,spec=.038,shine=29.,transmission=0.;
 #ifdef CLOTH
   vec2 cloth=vec2(atan(p.z,p.x)*38.,p.y);
   float h=cloth.y;
   float warp=sin(cloth.x*4.8+2.*sin(h*2.8)),weft=sin(h*5.8+.67*warp);
   float weave=.83+.095*warp+.10*weft+.14*pores;
   vec3 wool=vec3(.119,.045,.033)*(.71+.48*variation);
   float cuff=band(h+8.,20.,1.);
   albedo=mix(wool,vec3(.089,.022,.012),cuff)*weave;
   float border=max(band(abs(h+9.)-16.,1.22,.48),band(abs(h+9.)-12.8,.48,.35));
   float motif=abs(fract(cloth.x/13.)-.5)*13.+abs(h+9.)*.71;
   float stitch=band(motif-5.8,.58,.48)+.74*band(motif-2.,.73,.42);
   float gold=clamp(border+stitch,0.,1.)*(.64+.32*variation);
   albedo=mix(albedo,vec3(.56,.31,.089)*weave,gold);
   albedo*=.68+.61*pores;
   ao=.45+.55*smoothstep(-2.,6.,abs(h+32.));
   ao*=.62+.38*smoothstep(-210.,-28.,p.y);
   spec=.008+gold*.11;shine=19.;
 #else
   // A warm epidermis, faint cool veins, flexion creases and nail beds.
   vec2 q=info.xy;float joint=1.-smoothstep(9.,18.,info.w);
   float r=length(q*vec2(1.+.09*q.y,1.));
   float nail=(1.-smoothstep(.86,1.035,r))*smoothstep(2.45,4.7,info.z);
   float tip=1.-smoothstep(.84,2.31,r);
   float blush=min(1.,joint*.64+tip*.84);
   albedo=mix(vec3(.49,.258,.16),vec3(.463,.176,.112),blush);
   float vein=band(p.x+6.+.18*p.y+4.*sin(p.y*.106)+2.*variation,.32,1.66);
   albedo=mix(albedo,vec3(.18,.2,.14),.32*vein*(1.-smoothstep(55.,95.,p.y)));
   float folds=abs(sin((p.y+.63*variation+.045*p.x)*1.84));
   float crease=joint*band(folds,.13,.21);
   float fine=noise(p*.59);
   albedo*=.69+.231*variation+.22*fine+.16*pores-.22*crease;
   // Thenar crease and the two transverse folds of the palm.
   vec2 hand=p.xy;
   float palmMask=smoothstep(12.,22.,p.z)*(1.-smoothstep(89.,97.,p.y))*smoothstep(12.,26.,p.y);
   float line=abs(length((hand-vec2(31.,30.))*vec2(1.,.81))-27.);
   float upper=abs(hand.y-75.-hand.x*.27-.004*hand.x*hand.x);
   float lower=abs(hand.y-56.-hand.x*.48+.004*hand.x*hand.x);
   float groove=min(line,min(upper,lower))+.27*variation;
   albedo*=1.-.41*palmMask*(1.-smoothstep(.05,1.1,groove));
   albedo*=1.-.092*palmMask*noise(p*vec3(.37,.72,.09));
   float rim=smoothstep(.56,.96,-q.y);
   albedo=mix(albedo,mix(vec3(.706,.38,.272),vec3(.944,.746,.54),rim)*(.9+.1*fine),nail);
   albedo*=1.-.25*band(r-1.07,.054,.093)*smoothstep(2.,5.,info.z);
   // Local self-shadow where the palm closes over the folded fingers.
   float palm=smoothstep(16.,38.,p.y)*(1.-smoothstep(65.,94.,p.y))*smoothstep(8.,22.,p.z);
   ao=1.-.36*palm*curl;
   ao*=.56+.44*smoothstep(0.,24.,p.y);
   ao*=1.-.36*smoothstep(2.,8.,-p.x)*smoothstep(105.,160.,p.y)*curl;
   spec=.029+.103*nail;shine=32.+48.*nail;
   transmission=.185+.192*tip;
 #endif
 vec3 key=normalize(fire-point);
 vec3 l2=normalize(vec3(313.,-284.,-842.)-point);
 vec3 sky=normalize(vec3(-.83,.78,-.11));
 float flicker=1.+.053*sin(9.*time)+.044*cos(16.12*time);
 vec3 light=vec3(1.,.438,.153)*oilLevel*flicker;
 float front=max(0.,dot(n,key)),side=max(0.,dot(n,l2));
 vec3 col=albedo*(vec3(.164,.196,.237)*daylight*(.43+.57*max(0.,dot(n,sky)))+vec3(.046,.029,.02));
 col+=albedo*light*(.118+.72*front+.36*side);
 col+=albedo*vec3(1.,.205,.052)*transmission*(.164+.625*pow(1.-facing,2.))*oilLevel;
 col+=light*spec*(pow(max(0.,dot(n,normalize(key+v))),shine)+.72*pow(max(0.,dot(n,normalize(l2+v))),shine));
 col+=vec3(.31,.44,.67)*daylight*(.05*pow(1.-facing,3.)+.041*max(0.,dot(n,sky)))*(.84+.27*pores);
 if(movingWick.w>0.){
   vec3 toward=movingWick.xyz-point;
   float dist2=dot(toward,toward);
   vec3 l=normalize(toward);
   float contact=clamp(dot(n,l)*.82+.18,0.,1.);
   col+=light*movingWick.w*(29000./(dist2+8500.))*(albedo*contact+
       spec*pow(max(0.,dot(n,normalize(l+v))),shine)+transmission*.057);
 }
 gl_FragColor=vec4(max(vec3(0.),col*ao*openness),1.);
}
