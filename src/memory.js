import * as T from 'three'

// The predecessors have no recorded plans. A fading line drawing indicates
// a timber-roofed basilica without inventing a surviving measured elevation.
export function earlierChurch(scene){
 const paths=[]
 const line=(...p)=>{for(let i=1;i<p.length;i++)paths.push(...p[i-1],...p[i])}
 for(const s of [-1,1]){
   for(const x of [-45,27]){
     line([x,0,s*23],[x,10,s*23],[x,15,s*11],[x,21,s*11],[x,26,0])
     line([x,0,s*11],[x,15,s*11])
   }
   for(const [z,y] of [[23,0],[23,10],[11,15],[11,21],[0,26]])line([-45,y,z*s],[27,y,z*s])
   for(let i=0;i<=12;i++){
     const x=-45+i*6
     line([x,0,s*23],[x,10,s*23],[x,15,s*11],[x,21,s*11],[x,26,0])
     line([x,0,s*11],[x,12,s*11])
     if(i<12)for(let j=0;j<12;j++){
       const pt=n=>[x+3-3*Math.cos(n*Math.PI/12),12+3*Math.sin(n*Math.PI/12),11*s]
       line(pt(j),pt(j+1))
     }
   }
   for(let i=0;i<26;i++){
     const pt=(j,y)=>[27+9*Math.sin(j*Math.PI/52),y,9*s*Math.cos(j*Math.PI/52)]
     line(pt(i,14),pt(i+1,14))
     if(i%5===0)line(pt(i,0),pt(i,14))
   }
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(paths,3))
 const fade={value:0}
 const mat=new T.ShaderMaterial({
   uniforms:{fade},transparent:true,depthWrite:false,
   vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 p;uniform float fade;
   void main(){
     float f=fade*1.3-.16*sin(p.x*.21)-.063*sin(p.z*.86)-.88+p.y*.017;
     float glow=smoothstep(-.32,.05,f);
     vec3 col=mix(vec3(.35,.18,.06),vec3(1.,.099,.007),glow);
     gl_FragColor=vec4(col,.91*(1.-smoothstep(.0,.24,f)));
   }`
 })
 const lines=new T.LineSegments(geom,mat);lines.visible=false;scene.add(lines)
 return (enabled,burn)=>{lines.visible=enabled;fade.value=burn}
}
