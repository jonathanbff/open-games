uniform sampler2D picture,shafts,glare,halo,zBuffer;
uniform float exposure,daylight,epoch,inside;
uniform vec3 sun;
varying vec2 uv0;
vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){
  vec2 uv=uv0,px=1./vec2(textureSize(picture,0)),stepS=1./vec2(textureSize(shafts,0));
  float lengthRay=texture2D(shafts,uv).g;
  vec3 c=texture2D(picture,uv).rgb;
  float fog=1.-exp(-.00445*lengthRay);
  vec3 mist=vec3(.061,.102,.157)*(.16+.84*daylight);
  if(inside>.5&&abs(epoch-1.)>.5)mist*=vec3(.68,.72,.79);
  vec3 atm=vec3(0.);
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
    vec3 sampleAir=texture2D(shafts,uv+vec2(i,j)*stepS*1.1).rgb;
    float w=1./(1.+abs(sampleAir.g-lengthRay));
    atm+=vec3(sampleAir.r,1.,sampleAir.b)*w;
  }
  c=c*(atm.z/atm.y)*(1.-fog)+mist*fog*min(1.,lengthRay*.023)+daylight*mix(vec3(1.07,.72,.43),vec3(.71,.86,1.),smoothstep(.022,.265,sun.y))*atm.x/atm.y;
  if(inside<.5)c+=daylight*vec3(.63,.184,.04)*atm.x/atm.y;
  c+=texture2D(glare,uv).rgb*.088+texture2D(halo,uv).rgb*.12;
  if(inside>.5&&abs(epoch-1.)>.5){
    vec3 balance=epoch<.5?vec3(1.049,1.,.963):vec3(1.016,1.,1.035);
    c*=balance;
  }
  vec2 d=uv-.5;
  c*=exposure*(1.-.9*dot(d,d));
  c=pow(film(c),vec3(.465));
  if(inside<.5){
    float y=dot(c,vec3(.24,.67,.09));
    c=mix(vec3(y),c,.876);
    c=mix(c,c*c*(3.-2.*c),.259);
    c+=vec3(.002,.023,.033)*(1.-smoothstep(.0,.49,y));
    c*=mix(vec3(.98,1.,1.038),vec3(1.056,1.012,.958),smoothstep(.195,.808,y));
  }
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  gl_FragColor=vec4(c+(grain-.5)*.016,1.);
}
