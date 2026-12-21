import * as T from 'three'
const {sin,cos,max,min,PI}=Math

// Long crossing ripples break up the reflection of the low sunlight.
export function strait(scene){
  const clock={value:0},haze={value:new T.Color(0xe1caa6)},near={value:3000},far={value:7900}
  const sea=new T.Mesh(new T.PlaneGeometry(40000,40000),new T.ShaderMaterial({
    uniforms:{clock,haze,near,far},
    vertexShader:`varying vec3 p;void main(){
      p=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,
    fragmentShader:`
      varying vec3 p;
      uniform float clock,near,far;
      uniform vec3 haze;
      float wave(vec2 st){
        return sin(st.x+clock*.76)+cos(st.y-clock)*.52+
          .21*cos(st.y*3.5+st.x*1.27-clock*2.)+.11*sin(st.y*6.8-st.x+clock);
      }
      void main(){
        vec2 uv=mat2(.033,-.042,.013,.022)*p.xz;
        vec3 view=normalize(cameraPosition-p);
        vec3 light=normalize(vec3(-.92,.53,-.48));
        float low=wave(uv*.51);
        float high=wave(uv*1.4+low*.7);
        float fade=1.-smoothstep(.27,1.95,fwidth(uv.x)+fwidth(uv.y));
        vec3 normal=normalize(vec3(.045*low+.073*high*fade,1.,.021*high+.075*low));
        float fres=pow(1.-max(0.,dot(view,normal)),3.);
        float gloss=pow(max(0.,dot(reflect(-view,normal),light)),56.);
        float tint=(.5+.5*sin(uv.x*.071+cos(uv.y*.044)))*.6+.2+.08*low+.06*high*fade;
        vec3 color=mix(vec3(.009,.074,.103),vec3(.033,.218,.25),tint);
        color=mix(color,vec3(.69,.79,.74),fres*.84)+vec3(1.5,1.04,.49)*gloss;
        gl_FragColor=vec4(mix(color,haze,smoothstep(near,far,distance(cameraPosition,p))),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  }))
  sea.rotation.x=-PI*.5
  scene.add(sea)
  return (time,fog)=>{clock.value=time;near.value=fog.near;far.value=fog.far;haze.value.copy(fog.color)}
}


