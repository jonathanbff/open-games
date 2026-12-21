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




