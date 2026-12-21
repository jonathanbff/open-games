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

export function buildRelics(scene, materials) {
  let seed = 17047;
  const rand = () => ((seed = Math.imul(seed,1664525) + 1013904223 >>> 0) / 4294967296);
  const {stone,trim,dark,wood} = materials;
  const gold = materials.gold.clone();
  gold.emissive.setHex(0x291504);
  const wax = new THREE.MeshStandardMaterial({
    color:0xe9c48b, emissive:0x512b0e, roughness:.62
  });
  const bronze = new THREE.MeshStandardMaterial({
    color:0x90613b, metalness:.52, roughness:.42, emissive:0x100802
  });
  // Dappled surface of oxidized brass.
  const metal = document.createElement('canvas');
  metal.width = metal.height = 256;
  const ctx = metal.getContext('2d');
  ctx.fillStyle = '#d2bd95'; ctx.fillRect(0,0,256,256);
  for (let i=0;i<14000;i++) {
    const x=rand()*256, y=rand()*256, d = i<1000 ? 1+rand()*11 : .5+rand()*2;
    ctx.fillStyle = ['#19190d39','#f7d39445','#16464147','#37281c4d'][i%4];
    ctx.beginPath(); ctx.ellipse(x,y,d,d*.51,0,0,TAU); ctx.fill();
  }
  bronze.map = new THREE.CanvasTexture(metal);
  bronze.map.colorSpace = THREE.SRGBColorSpace;
  bronze.map.wrapS = bronze.map.wrapT = THREE.RepeatWrapping;
  const brocade = makeBrocade(rand);
  const fade = document.createElement('canvas');
  fade.width = fade.height = 128;
  const f = fade.getContext('2d');
  const grad = f.createRadialGradient(64,64,0,64,64,64);
  grad.addColorStop(0,'#fff'); grad.addColorStop(.38,'#ffffff99'); grad.addColorStop(1,'#ffffff00');
  f.fillStyle=grad; f.fillRect(0,0,128,128);
  const soft = new THREE.CanvasTexture(fade);
  const shade = new THREE.MeshBasicMaterial({map:soft,color:0x100901,transparent:true,opacity:.85,depthWrite:false});
  const warmth = new THREE.MeshBasicMaterial({map:soft,color:0xff9526,transparent:true,opacity:.18,blending:THREE.AdditiveBlending,depthWrite:false});
  const boxGeo = new THREE.BoxGeometry(), plane = new THREE.PlaneGeometry();
  const cylinder = new THREE.CylinderGeometry(1,1,1,10);
  const cylinderSmall = new THREE.CylinderGeometry(1,1,1,5);
  const cylinderWide = new THREE.CylinderGeometry(1,1,1,24);
  const bead = new THREE.SphereGeometry(1,7,5);
  const stud = new THREE.SphereGeometry(1,4,3);
  const frame = new THREE.Matrix4();
  const galleries = [new Map(),new Map(),new Map()];
  const records = [], stations = [];
  let gallery;
  function place(x,z,yaw=0) {
    gallery = galleries[x > 20 ? 2 : x > 3 ? 1 : 0];
    frame.makeRotationY(yaw).setPosition(x,0,z);
  }
  function part(g,mat,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0) {
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'YXZ'));
    m.scale(new THREE.Vector3(w,h,d)).setPosition(x,y,z).premultiply(frame);
    if (!gallery.has(mat)) gallery.set(mat,[]);
    gallery.get(mat).push([g,m]);
  }
  function box(m,x,y,z,w,h,d,rx=0,ry=0,rz=0) {
    part(boxGeo,m,x,y,z,w,h,d,rx,ry,rz);
  }
  function cyl(m,x,y,z,r,h,rx=0,rz=0) {
    const g = r < .022 ? cylinderSmall : r > .15 ? cylinderWide : cylinder;
    part(g,m,x,y,z,r,h,r,rx,0,rz);
  }
  function ball(m,x,y,z,r,h=r) {
    part(r < .027 ? stud : bead,m,x,y,z,r,h,r);
  }
  function turn(m,x,y,z,profile,n=16) {
    const geom = new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),n);
    part(geom,m,x,y,z);
  }
  function pool(m,x,y,z,w,h=w) {
    part(plane,m,x,y,z,w,h,1,-PI/2);
  }
  function candle(x,y,z,h,r=.03,id=0) {
    cyl(wax,x,y+h/2,z,r,h);
    cyl(dark,x,y+h+.009,z,r*.116,.026);
    if (r>.038 || id) {
      const drops = id ? 14 : 4;
      for (let i=0;i<drops;i++) {
        const a = rand()*TAU, l=h*(.035+.36*rand());
        const u=x+Math.sin(a)*r, v=z+Math.cos(a)*r;
        cyl(wax,u,y+h-l/2,v,.115*r,l);
        ball(wax,u,y+h-l,v,.126*r);
      }
    }
    const p = new THREE.Vector3(x,y+h+.014,z).applyMatrix4(frame);
    records.push(p.x,p.y,p.z,id ? .154 : .057+r*.78,id,rand()*100,0);
    if (id) {
      stations.push(p.clone());
      for (let i=0;i<15;i++) records.push(p.x,p.y,p.z,.004+.008*rand(),id,rand()*19,1);
    }
  }
  function cluster(x,y,z,count=5,radius=.19) {
    for(let i=0;i<count;i++) {
      const a=i*2.399, d=radius*Math.sqrt(i/count);
      const h=.068+rand()*.19+(i===0 ? .14 : 0), r=.022+rand()*.025;
      const u=x+Math.cos(a)*d, v=z+Math.sin(a)*d;
      cyl(bronze,u,y+.009,v,r+.015,.018);
      candle(u,y+.018,v,h,r);
    }
    pool(warmth,x,y+.008,z,radius*5.4);
    if (!y) pool(shade,x,.005,z,radius*3.7);
  }
  const torus = new THREE.TorusGeometry(1,.055,5,32);
  const link = new THREE.TorusGeometry(.029,.008,3,7);
  function chain(x0,y0,z0,x1,y1,z1) {
    const a=new THREE.Vector3(x0,y0,z0), b=new THREE.Vector3(x1,y1,z1);
    const delta=b.clone().sub(a);
    const steps=Math.ceil(delta.length()/.095);
    const rot=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
    for (let i=0;i<steps;i++) {
      const e=new THREE.Euler().setFromQuaternion(rot.clone().multiply(
        new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),i%2?PI/2:0)
      ),'YXZ');
      const at=a.clone().lerp(b,(i+.5)/steps);
      part(link,bronze,at.x,at.y,at.z,1,1.75,1,e.x,e.y,e.z);
    }
  }
  function chandelier(x,z) {
    place(x,z);
    chain(0,5.23,0,0,7.55,0);
    turn(bronze,0,5.15,0,[[0,-.15],[.032,-.12],[.054,-.065],[.096,-.03],
      [.121,0],[.121,.024],[.068,.061],[.047,.14],[0,.15]]);
    cyl(gold,0,5.19,0,.11,.022);
    turn(bronze,0,3.7,0,[[.736,.069],[.736,-.069],[.82,-.069],[.82,.069],[.736,.069]],48);
    for(const y of [3.625,3.775]) {
      turn(gold,0,y,0,[[.729,.014],[.729,-.014],[.822,-.014],[.836,0],[.822,.014],[.729,.014]],48);
    }
    for(let i=0;i<12;i++) {
      const angle=TAU*i/12, u=Math.sin(angle), v=Math.cos(angle);
      const x=.78*u,z=.78*v;
      if (i%4===0) {
        chain(x,3.79,z,0,5.16,0);
        cyl(gold,x,3.81,z,.055,.055);
      } else {
        cyl(bronze,x,3.814,z,.085,.041);
        cyl(gold,x,3.842,z,.055,.024);
        candle(x,3.855,z,.13+.087*rand(),.033);
      }
      box(gold,.826*u,3.7,.826*v,.076,.076,.012,0,angle,PI/4);
      for(const dir of [-1,1])ball(gold,.821*Math.sin(angle+dir*.16),3.7,.821*Math.cos(angle+dir*.16),.019);
      ball(bronze,x,3.59,z,.035,.048);
      ball(gold,x,3.546,z,.018,.027);
    }
  }
  function cross(x,y,z,h,mat) {
    const w=h*.115;
    box(mat,x,y-.1*h,z,w,h,w*.7);
    box(mat,x,y+.056*h,z,h*.66,w,w*.7);
    for (const [a,b] of [[0,.39],[0,-.59],[.319,.056],[-.319,.056]]) {
      box(mat,x+h*a,y+h*b,z,w*1.35,w*1.35,w*.81,0,0,PI/4);
      ball(gold,x+h*a,y+h*b,z+w*.38,w*.32);
    }
    ball(gold,x,y+.056*h,z+w*.32,w*.64);
  }
  function medallion(x,z,yaw=0) {
    place(x,z,yaw);
    const y=6.94;
    cyl(bronze,0,y,.247,.292,.09,PI/2);
    cyl(dark,0,y,.295,.25,.018,PI/2);
    part(torus,gold,0,y,.299,.274,.274,.27);
    part(torus,gold,0,y,.309,.202,.202,.2);
    for(let i=0;i<16;i++)ball(gold,.236*Math.sin(i*PI/8),y+.236*Math.cos(i*PI/8),.306,.013);
    cross(0,y+.024,.327,.316,gold);
  }
  // Shape the lower hem and build real corrugations to pick up the window light.
  function cloth(x,y,z,w,h,depth,point) {
    const g=new THREE.PlaneGeometry(w,h,26,10), {position:p,uv}=g.attributes;
    for(let i=0;i<p.count;i++) {
      const u=uv.getX(i), v=uv.getY(i);
      const phase=Math.sin(TAU*u*3+1.1*(1-v));
      p.setY(i,p.getY(i)-point*Math.sin(PI*u)*(1-v));
      p.setZ(i,depth*(phase+.2*Math.sin(TAU*u*7)+.44*(1-v)));
    }
    g.computeVertexNormals();
    part(g,brocade,x,y-h*.5,z);
  }
  function banner(x,z,yaw) {
    place(x,z,yaw);
    const y=4.32;
    cyl(bronze,0,y,0,.028,1.23,0,PI/2);
    for(const i of [-1,1]) {
      ball(gold,i*.615,y,0,.056);
      cyl(bronze,i*.402,y,-.259,.034,.52,PI/2);
      cyl(gold,i*.402,y,-.4,.069,.058,PI/2);
    }
    cloth(0,y-.011,0,.91,2.06,.032,.285);
    for(let j=-1;j<2;j++) {
      const dy=y-2.08-(j===0?.285:.094);
      cyl(gold,j*.35,dy-.031,.012,.012,.08);
      ball(gold,j*.35,dy-.092,.012,.023,.042);
    }
  }
  function urn(x,z,yaw,s=1) {
    place(x,z,yaw);
    pool(shade,0,.006,0,.95*s);
    const profile=[[.001,0],[.194,0],[.201,.037],[.17,.064],[.126,.079],[.114,.141],
      [.188,.217],[.246,.289],[.275,.383],[.279,.494],[.267,.582],[.246,.642],
      [.197,.687],[.13,.72],[.116,.768],[.125,.824],[.162,.851],[.165,.882],
      [.154,.895],[.12,.892],[.1,.84],[.084,.765],[.083,.733]];
    turn(bronze,0,0,0,profile.map(([r,y])=>[s*r,s*y]),32);
    for(const [r,y,w] of [[.19,.061,.011],[.13,.116,.017],[.24,.282,.019],[.259,.622,.02],[.193,.694,.014],[.137,.838,.014],[.163,.875,.008]]) {
      cyl(gold,0,y*s,0,(r+.004)*s,w*s);
    }
    cyl(dark,0,.886*s,0,.118*s,.004);
    for(const side of [-1,1]) {
      part(torus,bronze,side*.271*s,.656*s,0,.092*s,.147*s,.41*s);
      ball(gold,side*.246*s,.584*s,0,.039*s);
    }
    for(let i=0;i<18;i++) {
      const a=i*TAU/18;
      box(bronze,.279*s*Math.sin(a),.476*s,.279*s*Math.cos(a),.071*s,.071*s,.014*s,0,a,PI/4);
      ball(gold,.284*s*Math.sin(a),.476*s,.284*s*Math.cos(a),.017*s);
    }
  }
  function codex(x,y,z,a,scroll=false) {
    if (scroll) {
      cyl(wax,x,y+.035,z,.035,.32,0,PI/2);
      cyl(bronze,x,y+.035,z,.039,.023,0,PI/2);
      cyl(wood,x,y+.035,z,.014,.364,0,PI/2);
      for(const side of [-1,1])ball(gold,x+.188*side,y+.035,z,.017);
      return;
    }
    box(wax,x,y+.036,z,.215,.054,.28,0,a);
    for(const k of [.006,.069])box(wood,x,y+k,z,.231,.011,.292,0,a);
    box(wood,x-.11*Math.cos(a),y+.037,z+.11*Math.sin(a),.018,.074,.292,0,a);
    box(gold,x,y+.076,z,.018,.006,.169,0,a);
    box(gold,x-.029*Math.sin(a),y+.076,z-.029*Math.cos(a),.099,.006,.019,0,a);
    for(const i of [-1,1]) for(const j of [-1,1])
      box(bronze,x+.096*i*Math.cos(a)+.127*j*Math.sin(a),y+.077,z+.127*j*Math.cos(a)-.096*i*Math.sin(a),.033,.006,.032,0,a);
  }
  function bench(x,z,yaw,book) {
    place(x,z,yaw);
    pool(shade,0,.005,0,3.15,1.22);
    for(let i=0;i<3;i++)box(wood,0,.464,(i-1)*.156,2.31,.083,.152);
    box(wood,0,.694,-.207,2.26,.44,.049,-.105);
    box(wood,0,.927,-.23,2.31,.068,.104);
    box(wood,0,.965,-.23,2.31,.024,.115);
    box(wood,0,.239,-.024,2.21,.118,.061);
    for (const j of [-1,1]) {
      const u=j*1.108;
      box(wood,u,.35,0,.104,.7,.49);
      box(wood,u,.68,0,.125,.08,.523);
      box(wood,u,.054,0,.129,.108,.563);
      box(wood,u,.64,-.215,.121,.712,.116);
      ball(wood,u,1.048,-.215,.068,.098);
      cyl(bronze,u,1,-.215,.072,.028);
      for(const y of [.12,.58])ball(bronze,u+j*.057,y,.14,.023);
    }
    for(let i=-3;i<=3;i++) {
      box(wood,i*.293,.694,-.177,.032,.392,.033,-.105);
      box(wood,i*.293,.776,-.171,.15,.033,.037,-.105);
    }
    if (book) codex(.491,.506,-.004,-.237);
  }
  function stand(x,z,yaw,h) {
    place(x,z,yaw);
    pool(shade,0,.005,0,.957);
    turn(bronze,0,0,0,[[.234,0],[.234,.058],[.2,.09],[.19,.14],[.076,.196],[.044,.29],
      [.046,h-.238],[.098,h-.141],[.224,h-.087],[.237,h-.037],[.245,h],[0,h]],18);
    for (const [y,r] of [[.062,.228],[.184,.095],[.278,.073],[h-.268,.071],[h-.119,.189],[h-.015,.253]])cyl(gold,0,y,0,r,.025);
    ball(bronze,0,(h-.13)*.5,0,.079,.151);
    cluster(0,h,0,6,.167);
  }
  function sunburst(y,z,r) {
    part(torus,gold,0,y,z,r,r,r*.72);
    part(torus,bronze,0,y,z,r*.86,r*.86,r*.6);
    for (let i=0;i<32;i++) {
      const angle=i*TAU/32, dx=Math.sin(angle),dy=Math.cos(angle);
      const l=r*(i%4===0?.53:(i%2===0?.32:.19));
      box(gold,dx*(r+l*.48),y+dy*(r+l*.48),z,r*.052,l,r*.04,0,0,-angle);
      if(i%2===0)ball(gold,r*dx,y+r*dy,z+.01,.022);
    }
  }
  function altar(x,z,yaw,id) {
    place(x,z,yaw);
    const final=id===3, w=final ? 2.96 : 1.61, raise=final ? .17 : 0;
    if(final) {
      pool(shade,0,.005,0,6,3.3);
      box(stone,0,.045,-.215,4.28,.09,2.3);
      box(trim,0,.096,-.215,4.3,.012,2.32);
      box(stone,0,.135,-.245,3.93,.07,1.88);
      pool(shade,0,.175,0,4,1.7);
    } else pool(shade,0,.005,0,2.45,1.24);
    box(dark,0,.445+raise,0,w-.25,.828,.551);
    for(const [width,h,y,d,m] of [
      [.02,.092,.046,.788,stone],[-.011,.051,.117,.731,trim],
      [-.1,.068,.173,.662,stone],[-.08,.07,.766,.693,stone],
      [.017,.059,.82,.749,trim],[.085,.093,.892,.814,stone],
      [.094,.014,.945,.829,gold]
    ])box(m,0,y+raise,0,w+width,h,d);
    for(const j of [-1,1]) {
      const u=j*(w*.5-.17);
      for(const side of [-1,1]) {
        const v=.236*side;
        turn(trim,u,raise,v,[[.102,.194],[.104,.245],[.067,.28],[.058,.648],
          [.077,.67],[.074,.687],[.099,.719],[.103,.752]],10);
        for(const y of [.263,.662])cyl(gold,u,raise+y,v,.079,.013);
      }
      const dx=final ? .799 : .433;
      box(wood,dx*j,.469+raise,.284,final ? .739 : .266,.493,.047);
      cross(j*dx,.49+raise,.32,.26,gold);
    }
    cloth(0,.942+raise,.428,final ? .591 : .393,.656,.009,.042);
    // The active taper sits within a sunburst, distinct from the votives.
    turn(bronze,0,.952+raise,0,[[.236,0],[.236,.029],[.19,.049],[.107,.06],
      [.073,.091],[.118,.131],[.194,.154],[.189,.174],[.001,.174]],24);
    cyl(gold,0,1.121+raise,0,.199,.026);
    candle(0,1.134+raise,0,.322,.078,id);
    for(const j of [-1,1]) {
      const u=j*(final?1.166:.525);
      const h=final ? .53 : .057;
      turn(bronze,u,.952+raise,-.119,[[.162,0],[.158,.035],[.065,.047],
        [.046,h*.47],[.088,h*.84],[.149,h+.035],[.001,h+.035]],14);
      cyl(gold,u,1+raise+h,-.119,.157,.028);
      if (final) {
        candle(u,1.014+raise+h,-.119,.399,.052);
        ball(gold,u,1.228+raise,-.119,.078,.092);
        cluster(j*.73,1.122,-.176,4,.167);
        cluster(j*1.724,.17,.183,6,.18);
        cluster(j*1.494,.102,.816,5,.147);
      } else {
        candle(u,1.014+raise+h,-.119,.123,.029);
        cluster(j*.945,0,.146,5,.17);
      }
    }
    if (final) {
      codex(-.589,1.122,.161,.24);
      codex(-.564,1.201,.16,-.06);
      codex(.592,1.122,.167,0,true);
      box(wood,0,1.332,-.314,.327,.418,.171);
      box(gold,0,1.542,-.314,.398,.038,.225);
      cyl(bronze,0,1.807,-.314,.088,.538);
      sunburst(2.427,-.384,.41);
      cross(0,2.36,-.26,1.289,gold);
      cross(0,2.364,-.193,1.145,bronze);
      ball(gold,0,2.429,-.101,.091);
    } else {
      sunburst(1.475,-.216,.229);
      for (const side of [-1,1])cyl(bronze,side*.118,1.118,-.216,.017,.345);
      codex(id===1?.537:-.537,.953,.204,.16,id===1);
    }
  }
  function shrine(x,z,yaw) {
    place(x,z,yaw);
    pool(shade,0,.006,0,1.916,1.244);
    box(wood,0,.416,-.072,1.095,.823,.39);
    box(bronze,0,.068,-.072,1.233,.136,.473);
    box(wood,0,.838,0,1.341,.098,.647);
    box(wood,0,1.31,-.207,1.067,.867,.128);
    for(const j of [-1,1]) {
      box(wood,.266*j,1.892,-.212,.678,.119,.219,0,0,-j*.563);
      box(gold,.266*j,1.903,-.102,.678,.02,.012,0,0,-j*.563);
      box(wood,.501*j,1.257,-.117,.108,.841,.187);
      cyl(gold,.501*j,1.247,-.027,.032,.756);
      ball(gold,.542*j,1.804,-.182,.057);
    }
    part(torus,gold,0,1.482,-.123,.212,.212,.205);
    cross(0,1.427,-.089,.652,gold);
    for(const j of [-1,1])cluster(.404*j,.887,.06,4,.143);
    codex(0,.889,.104,-.18);
  }

  // Each handcrafted grouping is placed outside the playable lane.
  const left=PI*.5, right=-PI*.5;
  for(const [x,z] of [[0,-3],[0,-15],[0,-27],[15,-27],[24,-33],[24,-43]])chandelier(x,z);
  for(const [x,z,yaw] of [[0,-6,0],[0,-18,0],[12,-27,right],[24,-36,0]])medallion(x,z,yaw);
  altar(2.23,-15,right,1);
  altar(9,-29.23,0,2);
  altar(24,-46.1,0,3);

  banner(-2.52,-1.018,left);
  banner(2.52,-4.949,right);
  urn(-2.154,-1.047,left-.282,1.32);
  urn(-2.41,-1.732,left+.29,.716);
  place(-1.983,-1.71,left); cluster(0,0,0,6,.184);
  stand(2.155,-1.07,right,1.054);
  place(2.233,-1.64,right); cluster(0,0,0,5,.227);
  bench(2.383,-3.323,right,true);
  stand(-2.17,-4.827,left,1.125);
  place(2.113,-5.013,right); cluster(0,0,0,7,.24);
  place(-2.229,-5.024,left); cluster(.24,0,.04,3,.132);
  bench(-2.375,-8.93,left,true);
  shrine(2.429,-10.818,right);
  banner(-2.52,-10.823,left);
  urn(-2.23,-13.025,left,.963);
  stand(-2.16,-16.843,left,.81);
  banner(2.52,-16.888,right);
  bench(2.373,-21.15,right,false);
  bench(-2.376,-21.299,left,true);
  stand(2.029,-19.156,right,1.012);
  place(-2.117,-22.993,left); cluster(0,0,0,6,.176);
  banner(-2.52,-25.08,left);
  shrine(.035,-29.299,0);
  urn(-2.195,-27.989,.752,1.241);
  place(1.382,-29.07); cluster(0,0,0,7,.22);

  bench(5.8,-24.664,PI,true);
  stand(4.21,-29.09,0,1.179);
  banner(7.006,-29.52,0);
  urn(10.747,-24.765,PI-.36,1.121);
  place(10.146,-24.79,PI); cluster(0,0,0,5,.192);
  bench(15.78,-29.32,0,false);
  banner(16.943,-24.48,PI);
  stand(17.033,-24.91,PI,.86);
  urn(20.09,-29.23,0,.9);
  place(23.91,-24.706,PI); cluster(0,0,0,7,.227);
  stand(26.055,-27.944,right,.986);

  banner(21.48,-31.027,left);
  banner(26.52,-34.943,right);
  bench(21.663,-32.979,left,false);
  urn(26.175,-31.451,right,1.187);
  stand(26.104,-34.583,right,.882);
  place(21.958,-34.941,left); cluster(0,0,0,6,.196);
  bench(21.681,-39.195,left,true);
  bench(26.317,-39.294,right,false);
  stand(21.912,-41.011,left,1.24);
  stand(26.072,-41.137,right,1.174);
  banner(21.48,-43.08,left);
  banner(26.52,-43.08,right);
  place(21.807,-44.888,left); cluster(0,0,0,7,.232);
  place(26.193,-44.888,right); cluster(0,0,0,6,.211);

  const local = new Map(), illumination = candleBake(records);
  const groups = galleries.map((_,i)=>{
    const group = new THREE.Group();
    group.name = ['Nave furnishings', 'Transept furnishings', 'Choir furnishings'][i];
    scene.add(group);
    return group;
  });
  for (const [i,batches] of galleries.entries()) for (const [material,parts] of batches) {
    if (!local.has(material)) {
      const own = material.isMeshStandardMaterial ? material.clone() : material;
      own.vertexColors = false;
      if (own.isMeshStandardMaterial) {
        own.lightMap=illumination.map;
        own.lightMapIntensity=5.6;
      }
      local.set(material,own);
    }
    const mesh = new THREE.Mesh(mergeParts(parts),local.get(material));
    if(mesh.material.isMeshStandardMaterial)illumination.bake(mesh.geometry);
    mesh.name = 'Abbey furnishings';
    mesh.receiveShadow = !material.transparent;
    mesh.castShadow = material===stone || material===trim || material===wood || material===brocade || material===bronze;
    if (material===shade) mesh.renderOrder=-2;
    if (material===warmth) mesh.renderOrder=-1;
    mesh.matrixAutoUpdate=false;
    groups[i].add(mesh);
  }
  const fire = addFire(scene,records);
  for (const batches of galleries) batches.clear();
  records.length=0;
  function update(time,litCount,camera) {
    fire(time,litCount);
    if(!camera) return;
    // At this distance the opposite gallery is completely hidden around
    // two corners of the route, including through the transept doorway.
    const {x,z} = camera.position;
    groups[0].visible = !(x>21 && x<27 && z < -34.5);
    groups[2].visible = !(x>-3 && x<3 && z > -19.8);
  }
  return {stations,update};
}
