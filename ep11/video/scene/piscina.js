// Puntata 11 — PISCINA DEL COMBUSTIBILE (B4, 13,0–19,5): la stessa delle puntate 9–10 (in sezione, come una casa delle
// bambole), calma: elementi usati nella rastrelliera con il bagliore azzurro, bolle, superficie che si increspa.
// Fa da sfondo alla torta della pastiglia usata (primo piano). Niente elemento caldo né onde di radiazione.
import { THREE, W, H, V, hash, track, std, basic, mesh, bar, glow, gradientBg, lights, addFade, setSeed, rnd } from '/comune/base.js';
import { creaElemento } from './oggetti.js';

const PW = 5.2, PD = 2.6, PH = 5.0;
const CELL = 0.62, RACK_H = 1.25, NX = 7, NZ = 3;

function grigliaTex(base, linea, nx, ny, w = 512, h = 512, rumore = 0) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  if (rumore) { setSeed(55); for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(0,0,0,${0.025 * rnd()})`; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 6, 2 + rnd() * 6); } }
  g.strokeStyle = linea; g.lineWidth = 3;
  for (let i = 0; i <= nx; i++) { g.beginPath(); g.moveTo(i * w / nx, 0); g.lineTo(i * w / nx, h); g.stroke(); }
  for (let j = 0; j <= ny; j++) { g.beginPath(); g.moveTo(0, j * h / ny); g.lineTo(w, j * h / ny); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export function creaPiscina() {
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, W / H, 0.05, 200); scene.add(cam); addFade(cam);
  gradientBg(scene, 0x3a4a66, 0x1a2234);
  lights(scene, 0.9);
  { const p = new THREE.PointLight(0xffffff, 45); p.position.set(0, 4, 8); scene.add(p); }
  const concrete = std(0xffffff, { map: grigliaTex('#cfd4dc', 'rgba(120,130,145,0.55)', 4, 3, 512, 512, 1), roughness: 0.92 });
  const concreteCut = std(0xa9b0bc, { roughness: 0.95 });
  const liner = std(0xffffff, { map: grigliaTex('#b9c7d6', 'rgba(90,110,135,0.5)', 10, 10), roughness: 0.4, metalness: 0.3 });
  const yellowM = std(0xffc928, { roughness: 0.5 }), railM = std(0xffc928, { roughness: 0.45, metalness: 0.2 }), steel = std(0xa8b4c4, { metalness: 0.55, roughness: 0.35 });
  const FL = 0.35;
  const floor = (x0, x1, z0, z1) => { mesh(new THREE.BoxGeometry(x1 - x0, FL, z1 - z0), concrete, scene, V((x0 + x1) / 2, -FL / 2, (z0 + z1) / 2)); };
  const ZF = PD / 2 + 0.6;
  floor(-PW / 2 - 2.6, -PW / 2, -PD / 2 - 2.4, ZF); floor(PW / 2, PW / 2 + 2.6, -PD / 2 - 2.4, ZF);
  floor(-PW / 2, PW / 2, -PD / 2 - 2.4, -PD / 2);
  mesh(new THREE.BoxGeometry(PW + 0.24, 0.012, 0.1), yellowM, scene, V(0, 0.006, -PD / 2 - 0.12));
  [-1, 1].forEach(s => mesh(new THREE.BoxGeometry(0.1, 0.012, ZF + PD / 2 + 0.12), yellowM, scene, V(s * (PW / 2 + 0.12), 0.006, (ZF - PD / 2 - 0.12) / 2)));
  mesh(new THREE.BoxGeometry(PW + 1.2, 0.6, ZF + PD / 2 + 0.6), concrete, scene, V(0, -PH - 0.3 - 0.05, (ZF - PD / 2 - 0.6) / 2));
  mesh(new THREE.BoxGeometry(PW + 1.2, PH, 0.6), concrete, scene, V(0, -PH / 2, -PD / 2 - 0.3));
  [-1, 1].forEach(s => mesh(new THREE.BoxGeometry(0.6, PH, PD + 1.2), concrete, scene, V(s * (PW / 2 + 0.3), -PH / 2, 0)));
  [-1, 1].forEach(s => mesh(new THREE.PlaneGeometry(0.6, PH + 0.35), concreteCut, scene, V(s * (PW / 2 + 0.3), -PH / 2, PD / 2 + 0.6 + 0.001)));
  mesh(new THREE.PlaneGeometry(PW + 1.2, 0.6), concreteCut, scene, V(0, -PH - 0.35, PD / 2 + 0.6 + 0.002));
  mesh(new THREE.PlaneGeometry(PW, PH), liner, scene, V(0, -PH / 2, -PD / 2 + 0.002));
  [-1, 1].forEach(s => { const m = mesh(new THREE.PlaneGeometry(PD + 1.2, PH), liner, scene, V(s * (PW / 2 - 0.002), -PH / 2, 0.6)); m.rotation.y = -s * Math.PI / 2; });
  { const m = mesh(new THREE.PlaneGeometry(PW, PD + 1.2), liner, scene, V(0, -PH + 0.002, 0.6)); m.rotation.x = -Math.PI / 2; }
  const WALL_H = 4.6;
  mesh(new THREE.BoxGeometry(PW + 5.4, WALL_H, 0.3), concrete, scene, V(0, WALL_H / 2, -PD / 2 - 2.4 - 0.15));
  for (let i = 0; i < 5; i++) mesh(new THREE.BoxGeometry(0.32, WALL_H, 0.25), std(0xbcc3cd, { roughness: 0.9 }), scene, V(-PW / 2 - 2.2 + i * (PW + 4.4) / 4, WALL_H / 2, -PD / 2 - 2.25));
  for (let i = 0; i < 3; i++) { mesh(new THREE.BoxGeometry(1.1, 0.06, 0.25), basic(0xe8e2d0), scene, V(-2.2 + i * 2.2, WALL_H - 0.3, -1.2)); const gl = glow(0xfff2c8, scene, 1.2); gl.position.set(-2.2 + i * 2.2, WALL_H - 0.35, -1.1); gl.material.opacity = 0.12; }
  const rail = (a, b) => { const d = b.clone().sub(a), n = Math.max(2, Math.round(d.length() / 0.7));
    for (let i = 0; i <= n; i++) bar(a.clone().lerp(b, i / n), a.clone().lerp(b, i / n).add(V(0, 0.55, 0)), 0.02, railM, scene);
    bar(a.clone().add(V(0, 0.55, 0)), b.clone().add(V(0, 0.55, 0)), 0.025, railM, scene); bar(a.clone().add(V(0, 0.28, 0)), b.clone().add(V(0, 0.28, 0)), 0.016, railM, scene); };
  rail(V(-PW / 2 - 0.25, 0, -PD / 2 - 0.25), V(PW / 2 + 0.25, 0, -PD / 2 - 0.25));
  [-1, 1].forEach(s => rail(V(s * (PW / 2 + 0.25), 0, -PD / 2 - 0.25), V(s * (PW / 2 + 0.25), 0, PD / 2 + 0.6)));
  const rackM = std(0x8f9cb0, { metalness: 0.5, roughness: 0.4 });
  const RX0 = -PW / 2 + 0.75, RZ0 = -PD / 2 + 0.55, RY = -PH + RACK_H / 2 + 0.1, EY = -PH + 0.1 + 0.9 + 0.06;
  const cells = [];
  for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) cells.push(V(RX0 + i * CELL, RY, RZ0 + j * CELL * 1.05));
  for (let i = 0; i <= NX; i++) mesh(new THREE.BoxGeometry(0.03, RACK_H, NZ * CELL * 1.05), rackM, scene, V(RX0 - CELL / 2 + i * CELL, RY, RZ0 - CELL / 2 + NZ * CELL * 1.05 / 2));
  for (let j = 0; j <= NZ; j++) mesh(new THREE.BoxGeometry(NX * CELL, RACK_H, 0.03), rackM, scene, V(RX0 - CELL / 2 + NX * CELL / 2, RY, RZ0 - CELL / 2 + j * CELL * 1.05));
  mesh(new THREE.BoxGeometry(NX * CELL + 0.1, 0.1, NZ * CELL * 1.05 + 0.1), rackM, scene, V(RX0 - CELL / 2 + NX * CELL / 2, -PH + 0.05, RZ0 - CELL / 2 + NZ * CELL * 1.05 / 2));
  const rodM = new THREE.MeshStandardMaterial({ color: 0xb9c4d2, metalness: 0.5, roughness: 0.35, emissive: 0x3a9cff, emissiveIntensity: 0.9 });
  const pieni = cells.filter(c => hash(c.x * 7 + c.z * 3) < 0.86);
  pieni.forEach(c => { const e = creaElemento(rodM); e.position.set(c.x, EY, c.z); scene.add(e); });
  const cher = pieni.map(c => { const s = glow(0x5ab4ff, scene, 1.4); s.position.set(c.x, EY + 0.6, c.z + 0.25); s.renderOrder = 10; return s; });
  const cherBig = glow(0x3a9cff, scene, 9); cherBig.position.set(0, -PH + 1.6, 0.6); cherBig.renderOrder = 10;
  setSeed(1111);
  const bolle = Array.from({ length: 30 }, () => { const m = mesh(new THREE.SphereGeometry(0.025 + 0.025 * rnd(), 10, 8), basic(0xe6f6ff, { transparent: true, opacity: 0.7, depthWrite: false }), scene); m.userData = { x: RX0 + rnd() * (NX - 1) * CELL, z: RZ0 + rnd() * 1.6, ph: rnd(), v: 0.35 + 0.3 * rnd() }; return m; });
  const waterM = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { top: { value: new THREE.Color(0x5ab8ff) }, bottom: { value: new THREE.Color(0x0a3a9a) }, k: { value: 0.14 } },
    vertexShader: 'varying float vY; void main(){ vY = (modelMatrix * vec4(position, 1.0)).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 top; uniform vec3 bottom; uniform float k; varying float vY; void main(){ float u = clamp(-vY / ${PH.toFixed(1)}, 0.0, 1.0); gl_FragColor = vec4(mix(top, bottom, u), k + 0.2 * u); }`,
  });
  const water = mesh(new THREE.BoxGeometry(PW - 0.01, PH - 0.08, PD + 1.19), waterM, scene, V(0, -(PH - 0.08) / 2 - 0.08, 0.6)); water.renderOrder = 6;
  const surfGeo = new THREE.PlaneGeometry(PW, PD + 1.2, 40, 20); surfGeo.rotateX(-Math.PI / 2);
  const surf = mesh(surfGeo, new THREE.MeshStandardMaterial({ color: 0x9fdcff, transparent: true, opacity: 0.35, roughness: 0.1, metalness: 0.1, depthWrite: false, emissive: 0x2a7fe0, emissiveIntensity: 0.25 }), scene, V(0, -0.08, 0.6)); surf.renderOrder = 7;
  const surfBase = surfGeo.attributes.position.array.slice();
  const CAM = track([[13.0, [0.2, 0.2, 17.5, 0.0, -3.4, 0]], [19.5, [-0.2, -0.3, 15.2, -0.1, -3.5, 0]]]);
  function aggiorna(tn, t) {
    const c = CAM(t); cam.position.set(c[0] + Math.sin(tn * 0.21) * 0.06, c[1] + Math.sin(tn * 0.17) * 0.04, c[2]); cam.lookAt(c[3], c[4], c[5]);
    cher.forEach((s, i) => { s.material.opacity = 0.75 + 0.15 * Math.sin(tn * 2.3 + i); });
    cherBig.material.opacity = 0.45 + 0.05 * Math.sin(tn * 1.3);
    bolle.forEach(b => { const d = b.userData, ph = (tn * d.v * 0.3 + d.ph) % 1, y = EY + 0.9 + ph * (-0.1 - (EY + 0.9)); b.position.set(d.x + 0.04 * Math.sin(tn * 2 + d.ph * 9), y, d.z); b.material.opacity = 0.7 * Math.min(1, ph * 6) * (1 - ph); });
    { const P = surfGeo.attributes.position.array; for (let i = 0; i < P.length; i += 3) { const x = surfBase[i], z = surfBase[i + 2]; P[i + 1] = 0.025 * Math.sin(x * 2.1 + tn * 1.6) + 0.018 * Math.sin(z * 3.1 - tn * 1.2 + x); } surfGeo.attributes.position.needsUpdate = true; surfGeo.computeVertexNormals(); }
  }
  return { scene, camera: cam, aggiorna };
}
