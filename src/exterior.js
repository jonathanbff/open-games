import * as T from 'three'
import fragmentShader from './city.frag?raw'
import {skin} from './shell.js'
import {district,cityIndex,outdoor} from './district.js'
import {rng} from './model.js'
const u=value=>({value})
const vertexShader=`
attribute vec4 tint;
varying vec3 P,N;varying vec2 U;varying vec4 shade;
uniform float epoch,time;
void main(){
  shade=tint;U=uv;N=normal;P=position;
  if(tint.a==66.)P.x+=.048*sin(.7*P.x+.6*P.z+time*1.32)*sin(.48*P.y);
  if(tint.a==65.&&epoch>1.5&&length(P.xz-vec2(103.,34.))<11.&&P.y>.8)
   P+=vec3(.064*sin(time*4.+P.z),.085*sin(time*7.+P.x+P.y),.04*cos(time*6.+P.y));
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
function shadowTarget(n){
 return new T.WebGLRenderTarget(n,n,{depthTexture:new T.DepthTexture(n,n,T.UnsignedIntType),format:T.RedFormat})
}
