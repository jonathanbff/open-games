uniform sampler2D zBuffer,shadowMapSun,streetShadow;
uniform mat4 streetSpace;
uniform mat4 viewInv,sunSpace;
uniform vec3 eye,sun;
uniform float steps,time,inside,epoch;
varying vec2 uv0;
float rnd(vec2 p){return fract(52.982*fract(.06711056*p.x+.00583715*p.y));}
vec3 positionAt(vec2 uv){
  vec4 p=viewInv*vec4(uv*2.-1.,texture2D(zBuffer,uv).r*2.-1.,1.);
  return p.xyz/p.w;
}
// Short screen-space hemisphere gathers under ledges, folds and small objects.
float ambient(vec3 p,float range){
  vec3 normal=normalize(cross(dFdx(p),dFdy(p)));
  if(range>40.||steps<30.)return 1.;
  if(dot(normal,eye-p)<0.)normal=-normal;
  float occlusion=0.;
  vec2 px=1./vec2(textureSize(zBuffer,0));
  float angle=rnd(gl_FragCoord.xy)*6.28;
  float reach=clamp(138./range,5.,56.);
  for(int i=0;i<10;i++){
    float f=(float(i)+1.)*.1;
    vec2 offset=vec2(sin(angle),cos(angle))*(1.+reach*f*f);
    vec3 d=positionAt(clamp(uv0+offset*px,.001,.999))-p;
    float len=length(d);
    occlusion+=max(0.,dot(d,normal)/(len+.0001)-.14)*(1.-smoothstep(.05,.54,len));
    angle+=2.39996;
  }
  return max(.43,1.-occlusion*.219);
}
void main(){
  float depth=texture2D(zBuffer,uv0).x;
  vec4 end=viewInv*vec4(uv0*2.-1.,depth*2.-1.,1.);
  vec3 delta=end.xyz/end.w-eye;
  float distanceEye=min(length(delta),98.);
  if(inside<.5){
    // A short forward-scattering path through airborne dust. Backlit
    // canopies, the city gates and the market eaves interrupt the beam.
    vec3 ray=normalize(delta);
    float forward=max(0.,dot(ray,sun)),shaft=0.;
    if(forward>.55&&steps>26.){
      float d=min(distanceEye,27.),jitter=rnd(gl_FragCoord.xy);
      vec3 begin=(streetSpace*vec4(eye,1.)).xyz*.5+.5;
      vec3 along=(streetSpace*vec4(ray*d,0.)).xyz*.5;
      for(int i=0;i<14;i++){
        float u=(float(i)+jitter)/14.;
        vec3 q=begin+along*u;
        float clear=step(q.z,texture2D(streetShadow,q.xy).r);
        shaft+=clear*(1.-u*.54);
      }
      shaft*=d*.000188*pow(forward,9.);
    }
    gl_FragColor=vec4(shaft,0.,ambient(eye+delta,distanceEye),1.);
    return;
  }
  vec3 ray=normalize(delta);
  vec3 raySun=(sunSpace*vec4(ray,0.)).xyz*.5;
  vec3 start=(sunSpace*vec4(eye,1.)).xyz*.5+.5;
  float sum=0.,jitter=rnd(gl_FragCoord.xy);
  for(int i=0;i<48;i++){
    if(float(i)>=steps)break;
    float s=(float(i)+jitter)*distanceEye/steps;
    vec3 pt=start+s*raySun;
    float d=texture2D(shadowMapSun,pt.xy).r;
    // Large, slow eddies of dust break up the beam without screen-space sprites.
    vec3 w=eye+s*ray;
    float wisps=.79+.21*sin(.67*w.y+.29*w.z+sin(w.x*.48+time*.098)+.6*sin(w.y*2.14-time*.19));
    sum+=step(pt.z,d)*exp(-s*.014)*wisps;
  }
  float phase=pow(max(0.,dot(ray,sun)),6.);
  gl_FragColor=vec4(sum*distanceEye/steps*(.024+phase*.086)*(epoch<.5?1.36:epoch>1.5?1.23:1.)*smoothstep(.005,.104,sun.y),distanceEye,ambient(eye+delta,distanceEye),1.);
}
