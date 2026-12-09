// Puntata 10 — PRATO (B5 seconda metà, B7): collina di sola natura, senza centrale (la malattia da dose altissima non va
// associata alla centrale). Alberi a più chiome, cespugli, rocce, fiori, ciuffi d'erba, colline lontane, nuvole, sole.
//   B5 (25,9–29,4): l'omino (maglietta arancione) si siede per terra stanco e impallidisce; nel primo piano la bilancia.
//   B7 (36,0–43,6): stesso prato senza omino, camera un po' più larga; nel primo piano l'asta delle dosi.
import { THREE, W, H, V, smooth, ramp, lerp, hash, track, std, basic, mesh, glow, gradientBg, lights, addFade, setSeed, rnd } from '/comune/base.js';
import { creaOmino } from './oggetti.js';

export const SIEDE = [27.3, 28.6];

export function creaPrato() {
  setSeed(6060);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, W / H, 0.05, 500); scene.add(cam); addFade(cam);
  gradientBg(scene, 0x2f86e6, 0xc6ebff);
  lights(scene);
  const sun = glow(0xfff0b0, scene, 30); sun.position.set(-14, 26, -90); sun.material.opacity = 0.95;
  const HC = V(0, -60, -8), HR = 60;
  const groundY = (x, z) => HC.y + Math.sqrt(HR * HR - x * x - (z - HC.z) ** 2);
  mesh(new THREE.SphereGeometry(HR, 200, 100), std(0x6cc070, { roughness: 0.95 }), scene, HC);
  // colline lontane
  [[-30, -46, -95, 40, 0x58b060], [34, -50, -110, 46, 0x4aa256], [0, -64, -140, 70, 0x63b86a]].forEach(([x, y, z, r, c]) => mesh(new THREE.SphereGeometry(r, 96, 48), std(c, { roughness: 0.95 }), scene, V(x, y, z)));
  // sentiero di terra battuta che sale verso il fondo
  { const pts = []; for (let i = 0; i <= 30; i++) { const z = 4 - i * 1.6, x = 1.8 + Math.sin(i * 0.35) * 1.4; pts.push(V(x, groundY(x, z) + 0.02, z)); }
    const c = new THREE.CatmullRomCurve3(pts), shape = []; const g = new THREE.BufferGeometry(), P = [], I = [];
    for (let i = 0; i <= 120; i++) { const u = i / 120, p = c.getPointAt(u), tg = c.getTangentAt(u), side = V(-tg.z, 0, tg.x).normalize(), w = 0.55 * (1 - u * 0.6);
      [-1, 1].forEach(sd => { const q = p.clone().addScaledVector(side, sd * w); q.y = groundY(q.x, q.z) + 0.025; P.push(q.x, q.y, q.z); }); if (i) { const a = (i - 1) * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); mesh(g, std(0xd8c08a, { roughness: 1, side: THREE.DoubleSide }), scene); }
  // alberi: tronco affusolato con due rami, chioma a più sfere di due verdi
  const trunkM = std(0x7a5236, { roughness: 0.9 }), leafA = std(0x3f9a50, { roughness: 0.9 }), leafB = std(0x55b060, { roughness: 0.9 }), leafC = std(0x2f8a44, { roughness: 0.9 });
  function albero(x, z, s) {
    const g = new THREE.Group(); g.position.set(x, groundY(x, z) - 0.05, z); g.scale.setScalar(s); scene.add(g);
    mesh(new THREE.CylinderGeometry(0.13, 0.22, 1.7, 12), trunkM, g, V(0, 0.85, 0));
    [-1, 1].forEach(sd => { const b = mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.8, 8), trunkM, g, V(sd * 0.25, 1.55, 0)); b.rotation.z = -sd * 0.7; });
    [[0, 2.35, 0, 0.95, leafA], [0.6, 2.0, 0.2, 0.7, leafB], [-0.62, 2.05, -0.1, 0.72, leafB], [0.15, 2.85, -0.2, 0.68, leafC], [-0.3, 2.55, 0.45, 0.6, leafA], [0.45, 2.6, -0.45, 0.6, leafC]].forEach(([a, b, c, r, m]) => mesh(new THREE.SphereGeometry(r, 24, 18), m, g, V(a, b, c)));
  }
  [[-4.6, -9, 1.25], [-7.5, -16, 1.1], [5.6, -12, 1.2], [8.5, -20, 1.0], [-2.5, -24, 0.9], [3.5, -28, 0.85], [-10, -26, 0.9]].forEach(([x, z, s]) => albero(x, z, s));
  // cespugli
  [[-3.0, -4, 0.8], [3.6, -6, 0.7], [-6.2, -5, 0.9], [6.5, -8, 0.75], [2.4, -15, 0.6]].forEach(([x, z, s]) => { const y = groundY(x, z);
    [[0, 0.3, 0, 0.5], [0.45, 0.22, 0.1, 0.38], [-0.42, 0.22, -0.05, 0.4], [0.1, 0.5, -0.1, 0.36]].forEach(([a, b, c, r], i) => mesh(new THREE.SphereGeometry(r * s, 18, 14), i % 2 ? leafB : leafC, scene, V(x + a * s, y + b * s, z + c * s))); });
  // rocce: dodecaedri deformati, in gruppi
  const rockM = std(0x9aa3ad, { roughness: 0.85, flatShading: true }), rockM2 = std(0x7f8893, { roughness: 0.85, flatShading: true });
  function roccia(x, z, s, k) { const g = new THREE.DodecahedronGeometry(0.4, 1), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const v = V(P.getX(i), P.getY(i), P.getZ(i)); v.multiplyScalar(1 + 0.18 * Math.sin(v.x * 9 + k) * Math.sin(v.z * 7 + k * 2)); v.y *= 0.65; P.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals();
    mesh(g, k % 2 ? rockM : rockM2, scene, V(x, groundY(x, z) + 0.1 * s, z)).scale.setScalar(s); }
  [[2.7, -2.2, 0.9, 1], [3.3, -2.6, 0.6, 2], [2.4, -2.9, 0.5, 3], [-5.0, -12, 1.2, 4], [-4.3, -12.4, 0.7, 5], [6.2, -3.5, 0.6, 6]].forEach(a => roccia(...a));
  // fiori: stelo, cinque petali, centro giallo
  const stemM = std(0x3f9a50), petals = [0xffffff, 0xff8fb0, 0xffd24a, 0xb48cff, 0xff7a5a].map(c => std(c, { roughness: 0.6 })), ctrM = std(0xffc020);
  for (let i = 0; i < 46; i++) { const x = (rnd() - 0.5) * 12, z = -1 - rnd() * 12; if (Math.abs(x - 1.8 - Math.sin((4 - z) / 1.6 * 0.35) * 1.4) < 0.7) continue;
    const y = groundY(x, z), g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(0.8 + rnd() * 0.5); scene.add(g);
    mesh(new THREE.CylinderGeometry(0.012, 0.015, 0.3, 6), stemM, g, V(0, 0.15, 0));
    const pm = petals[Math.floor(rnd() * petals.length)];
    for (let p = 0; p < 5; p++) { const a = p / 5 * Math.PI * 2, pe = mesh(new THREE.SphereGeometry(0.05, 10, 8), pm, g, V(Math.cos(a) * 0.055, 0.31, Math.sin(a) * 0.055)); pe.scale.set(1, 0.35, 1); }
    mesh(new THREE.SphereGeometry(0.03, 10, 8), ctrM, g, V(0, 0.32, 0)); }
  // ciuffi d'erba (coni sottili istanziati)
  { const n = 700, gi = new THREE.InstancedMesh(new THREE.ConeGeometry(0.03, 0.28, 4), std(0x4aa256, { roughness: 0.9 }), n), m = new THREE.Matrix4(), q = new THREE.Quaternion();
    for (let i = 0; i < n; i++) { const x = (rnd() - 0.5) * 16, z = 2 - rnd() * 20, y = groundY(x, z); q.setFromEuler(new THREE.Euler((rnd() - 0.5) * 0.5, rnd() * 6, (rnd() - 0.5) * 0.5)); m.compose(V(x, y + 0.1, z), q, V(1, 0.6 + rnd() * 0.8, 1)); gi.setMatrixAt(i, m); }
    scene.add(gi); }
  // nuvole
  const cloudM = std(0xffffff, { roughness: 1, emissive: 0xdde8f5, emissiveIntensity: 0.3 });
  const clouds = [[-7, 13, -60, 1.3], [9, 16, -70, 1.5], [1, 19, -80, 1.1], [-14, 17, -75, 1.4]].map(([x, y, z, s]) => {
    const g = new THREE.Group(); g.position.set(x, y, z); g.scale.set(s, s * 0.62, s); g.userData.x = x; scene.add(g);
    [[0, 0, 0, 1.5], [1.6, -0.2, 0, 1.1], [-1.6, -0.25, 0, 1.15], [0.7, 0.55, -0.3, 1.0], [-0.8, 0.4, 0.2, 0.9]].forEach(([a, b, c, r]) => mesh(new THREE.SphereGeometry(r, 20, 14), cloudM, g, V(a, b, c)));
    return g; });
  // omino
  const OX = -0.9, OZ = -1.5;
  const om = creaOmino(); om.g.scale.setScalar(0.85); om.g.position.set(OX, groundY(OX, OZ) - 0.02, OZ); om.g.rotation.y = 0.35; scene.add(om.g);
  const ombra = mesh(new THREE.CircleGeometry(0.42, 24), basic(0x2a4a2a, { transparent: true, opacity: 0.25, depthWrite: false }), scene, V(OX, groundY(OX, OZ) + 0.02, OZ)); ombra.rotation.x = -Math.PI / 2;

  const CAM = track([[25.9, [0.2, 2.2, 11.5, -0.3, 0.9, -2]], [29.5, [0.0, 2.0, 10.5, -0.5, 0.85, -2]], [36.0, [0.6, 2.8, 13.5, 0.2, 1.6, -4]], [43.6, [0.3, 2.6, 12.6, 0.1, 1.5, -4]]]);
  function aggiorna(tn, t) {
    const c = CAM(t); cam.position.set(c[0] + Math.sin(tn * 0.21) * 0.06, c[1] + Math.sin(tn * 0.17) * 0.03, c[2]); cam.lookAt(c[3], c[4], c[5]);
    clouds.forEach((cl, i) => { cl.position.x = cl.userData.x + Math.sin(tn * 0.05 + i) * 0.8 + tn * 0.02; });
    om.g.visible = ombra.visible = t < 33;
    const u = smooth(ramp(t, ...SIEDE));
    om.siedi(u); om.pallido(smooth(ramp(t, SIEDE[0] + 0.3, SIEDE[1] + 0.4)));
    // prima di sedersi barcolla un poco
    om.body.rotation.z = 0.06 * Math.sin(tn * 2.2) * ramp(t, 26.4, 27.0) * (1 - u);
    om.head.rotation.y = -0.2 * (1 - u);
  }
  return { scene, camera: cam, aggiorna };
}
