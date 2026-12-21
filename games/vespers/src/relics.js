import * as THREE from 'three';

const PI = Math.PI, TAU = PI * 2;

/** Printed gold thread, woven ribs and shaded folds share a single texture. */
function makeBrocade(random) {
  const canvas = document.createElement('canvas');
  canvas.width = 384; canvas.height = 1024;
  const c = canvas.getContext('2d');
  c.fillStyle = '#741f17'; c.fillRect(0, 0, 384, 1024);
  c.translate(192, 0);
  function star(x, y, r, sides = 8, core = .38) {
    c.beginPath();
    for (let i = 0; i < 2 * sides; ++i) {
      const t = PI * i / sides, d = i % 2 ? r * core : r;
      c.lineTo(x + Math.sin(t) * d, y - Math.cos(t) * d);
    }
    c.closePath(); c.fill();
  }
  function ring(y, r, width) {
    c.lineWidth = width; c.beginPath(); c.arc(0, y, r, 0, TAU); c.stroke();
  }
  c.fillStyle = '#923620';
  for (let i = -3; i <= 3; i++)
    for (let j = 0; j < 14; j++) star(i * 58, j * 80 + (i % 2) * 40, 13, 4);
  c.fillStyle = c.strokeStyle = '#d69b4b';
  for (const side of [-1, 1]) {
    for (const [x, w] of [[181, 4], [149, 6], [140, 2]]) c.fillRect(side * x - w/2, 0, w, 1024);
    for (let y = 12; y < 1030; y += 26) star(165 * side, y, 12, 4);
  }
  for (const y of [26, 32, 968, 976]) c.fillRect(-192, y, 384, 4);
  for (let i = 0; i < 36; i++) {
    const t = TAU*i/36;
    star(Math.sin(t)*114, 365 + Math.cos(t)*114, 5.5, 4);
  }
  ring(365, 124, 4); ring(365, 104, 3);
  c.fillStyle = '#501311'; star(0, 365, 101, 16, .64);
  c.fillStyle = '#f4c979'; star(0, 365, 91, 12, .44);
  c.fillRect(-12, 170, 24, 540); c.fillRect(-103, 353, 206, 24);
  for (const [x,y,r] of [[0,170,46],[0,710,45],[99,365,30],[-99,365,30]]) star(x, y, r, 4, .58);
  c.fillStyle = '#8f251a'; star(0,365,35,8,.62);
  c.fillStyle = '#f4c979'; star(0,365,24);
  for (const y of [91, 858]) {
    star(0,y,32);
    star(-79,y,14,4); star(79,y,14,4);
  }
  const data = c.getImageData(0,0,384,1024);
  for (let y = 0; y < 1024; y++) for (let x = 0; x < 384; x++) {
    const s = x * TAU / 384;
    const shade = .85 + .13*Math.sin(s*3) + .07*Math.cos(s*7)
      - (y%3 === 0 ? .13 : 0) - (x%3 === 1 ? .06 : 0) + random()*.17;
    const a = (y*384 + x)*4;
    for (let i = a; i < a+3; i++) data.data[i] *= shade;
  }
  c.putImageData(data,0,0);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return new THREE.MeshStandardMaterial({map, side:THREE.DoubleSide, roughness:.88});
}

// A shared indexed mesh per finish per gallery. Vertices are transformed once,
// avoiding scene-graph traversal for every chain link, rivet and wax drip.
function mergeParts(parts) {
  let nv = 0, ni = 0;
  for (const [g] of parts) {
    nv += g.attributes.position.count;
    ni += g.index ? g.index.count : g.attributes.position.count;
  }
  const p = new Float32Array(3*nv), n = new Float32Array(3*nv);
  const uv = new Float32Array(2*nv);
  const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  const v = new THREE.Vector3(), nm = new THREE.Matrix3();
  let base = 0, ii = 0;
  for (const [g, m] of parts) {
    const a = g.attributes, size = a.position.count;
    nm.getNormalMatrix(m);
    for (let i = 0; i < size; ++i) {
      v.fromBufferAttribute(a.position, i).applyMatrix4(m).toArray(p, 3*(base+i));
      v.fromBufferAttribute(a.normal, i).applyNormalMatrix(nm).toArray(n, 3*(base+i));
    }
    uv.set(a.uv.array, 2*base);
    const inds = g.index?.array;
    if (inds) for (let i = 0; i < inds.length; ++i) idx[ii++] = base + inds[i];
    else for (let i = 0; i < size; ++i) idx[ii++] = base + i;
    base += size;
  }
  const mesh = new THREE.BufferGeometry();
  mesh.setAttribute('position', new THREE.BufferAttribute(p, 3));
  mesh.setAttribute('normal', new THREE.BufferAttribute(n, 3));
  mesh.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  mesh.setIndex(new THREE.BufferAttribute(idx, 1));
  mesh.computeBoundingSphere();
  return mesh;
}

// Store diffuse candle illumination in the second UV set. The shared two-texel
// light map is a black-to-amber ramp. Its coordinates are baked in world space
// so a brass rim facing a flame catches the light, even on low-power devices.
function candleBake(records) {
  const map = new THREE.DataTexture(new Uint8Array([0,0,0,255,255,105,25,255]),2,1);
  map.channel=1;
  map.magFilter=map.minFilter=THREE.LinearFilter;
  map.needsUpdate=true;
  const bins=new Map();
  const index=(x,y,z)=>Math.floor(x)*16384+Math.floor(y)*128+Math.floor(z);
  for(let j=0;j<records.length;j+=7) {
    if(records[j+4]!==0)continue;
    const key=index(records[j],records[j+1]+.032,records[j+2]);
    for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++) {
      const k=key+index(x,y,z);
      if(!bins.has(k))bins.set(k,[]);
      bins.get(k).push(j);
    }
  }
  function bake(geometry) {
    const {position,normal}=geometry.attributes;
    const p=position.array,n=normal.array,uv=new Uint16Array(position.count*2);
    for(let i=0;i<position.count;i++) {
      const k=3*i,x=p[k],y=p[k+1],z=p[k+2], list=bins.get(index(x,y,z));
      let flux=0;
      if(list) for(const j of list) {
        const dx=records[j]-x,dy=records[j+1]+.032-y,dz=records[j+2]-z;
        const d2=dx*dx+dy*dy+dz*dz;
        if(d2>=1)continue;
        const facing=Math.max(0,dx*n[k]+dy*n[k+1]+dz*n[k+2])/Math.sqrt(.0001+d2);
        flux+=.022*(.13+facing)*(1-d2)*(1-d2)/(.018+d2);
      }
      uv[i*2]=16384+32767*flux/(1+flux);
      uv[i*2+1]=32768;
    }
    geometry.setAttribute('uv1',new THREE.BufferAttribute(uv,2,true));
  }
  return {map,bake};
}

// Billboarded flames, halos and rising sparks occupy one draw call. Offsets are
// in metres so at a distance each flame recedes with its physical candle.
function addFire(scene, records) {
  const quad = new THREE.PlaneGeometry(1,1);
  const geo = new THREE.InstancedBufferGeometry();
  geo.setIndex(quad.index);
  geo.setAttribute('position', quad.attributes.position);
  geo.setAttribute('origin', new THREE.InterleavedBufferAttribute(
    new THREE.InstancedInterleavedBuffer(new Float32Array(records),7,1),3,0));
  const buf = geo.getAttribute('origin').data;
  geo.setAttribute('params', new THREE.InterleavedBufferAttribute(buf,4,3));
  geo.instanceCount = records.length / 7;
  const uniforms = {
    clock: {value:0}, ignition: {value:new THREE.Vector3(-1,-1,-1)}
  };
  const material = new THREE.ShaderMaterial({
    uniforms, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending,
    vertexShader:`
      attribute vec3 origin;
      attribute vec4 params;
      uniform float clock;
      uniform vec3 ignition;
      varying vec2 p;
      varying vec3 light;
      void main(){
        float age = params.y < .5 ? 99. :
          (params.y < 1.5 ? ignition.x : (params.y < 2.5 ? ignition.y : ignition.z));
        if (age < 0.) { gl_Position=vec4(2.,2.,2.,1.); return; }
        float seed = params.z;
        float ph = seed + clock * (6.+fract(seed)*3.);
        float flicker = .93+.12*sin(ph)+.06*sin(2.7*ph);
        float power = smoothstep(0.,.2,age)*(1.+1.24*exp(-5.*abs(age-.26)));
        vec4 eye = viewMatrix * vec4(origin,1.);
        p = position.xy * 7.;
        light = vec3(flicker*power,sin(ph*.75)*.08+.035*sin(ph*3.),params.w);
        if (params.w > 0.5) {
          float f = fract(age*(.35+.5*fract(seed))+seed);
          float opacity = min(age-f, 1.);
          light.x *= smoothstep(0.,.1,opacity) * sin(3.14159*f);
          eye.xy += vec2(.09*sin(seed*13.+f*5.)*(.2+f), .12+f*.59);
          eye.xy += p * params.x;
          eye.z += .12*sin(seed);
        } else {
          eye.xy += p * params.x * vec2(1.,flicker) * (.72+.28*power);
          eye.y += .34*params.x;
        }
        gl_Position = projectionMatrix * eye;
      }
    `,
    fragmentShader:`
      varying vec2 p;
      varying vec3 light;
      void main(){
        float r = length(p), a = 1.-smoothstep(2.4,3.5,r);
        float stem = clamp(p.y+.34,0.,1.);
        vec2 q = vec2((p.x-light.y*stem*stem)/(1.-.73*stem),p.y);
        float d = length(q*vec2(5.8,2.2));
        if(light.z > .5) d = r*2.;
        vec3 glow = vec3(1.,.31,.035)*(.29*exp(-1.3*r) + .12*exp(-.44*r));
        glow += vec3(1.,.35,.045)*1.1*exp(-1.25*d);
        glow += vec3(1.,.81,.43)*3.1*(1.-smoothstep(.45,1.06,d));
        gl_FragColor = vec4(glow*light.x,a*mix(1.,.22,smoothstep(.26,1.52,r)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
  const mesh = new THREE.Mesh(geo,material);
  mesh.name = 'Waxlight & embers';
  mesh.frustumCulled = false;
  mesh.renderOrder = 4;
  scene.add(mesh);
  const starts = [-1,-1,-1];
  return function update(time,litCount) {
    uniforms.clock.value = time;
    for (let i=0; i<3; i++) {
      if (litCount <= i) starts[i] = -1;
      else if (starts[i] < 0) starts[i] = time;
      uniforms.ignition.value.setComponent(i, starts[i] < 0 ? -1 : time-starts[i]);
    }
  };
}

