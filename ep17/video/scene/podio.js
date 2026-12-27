// Puntata 17 — IL PODIO del 1966 (B1–B2): Regno Unito 1°, Stati Uniti 2°, Italia 3ª per elettricità nucleare.
// B1: vicino al gradino dell'Italia, con la centralina accesa, la bandiera e i coriandoli. B2: la camera si allarga e si vede tutto il podio.
import { THREE, W, H, V, smooth, ramp, backOut, hash, std, basic, mesh, glow, gradientBg, addFade } from '/comune/base.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { fluido } from './fluido.js';
import { centralina, bandiera, ombre } from './modelli.js';
import { P, B, EV, END, T_ITALIA, T_PODIO2 } from '../tempi.js';
const numero = (n, col) => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.font = '700 210px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 26; g.strokeStyle = '#0c1c4a'; g.strokeText(n, 128, 142); g.fillStyle = col; g.fillText(n, 128, 142); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
export function creaPodio() {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, W / H, 0.1, 300); scene.add(cam); addFade(cam);
  gradientBg(scene, 0x2f7fe0, 0xffe3b0); scene.add(new THREE.HemisphereLight(0xdcecff, 0xd8a878, 1.25)); ombre(scene, V(7, 14, 12), V(0, 2, 0), 9);
  // raggi di sole che girano piano dietro il podio
  const raggi = new THREE.Group(); raggi.position.set(0, 6.5, -16); scene.add(raggi); { const m = basic(0xfff3cf, { transparent: true, opacity: 0.22, depthWrite: false }); for (let i = 0; i < 14; i++) { const s = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(-3.2, 34), new THREE.Vector2(3.2, 34)]); const q = mesh(new THREE.ShapeGeometry(s), m, raggi); q.rotation.z = i / 14 * 6.2832; } }
  const al = glow(0xfff2c0, scene, 24); al.position.set(0, 6.5, -15); al.material.opacity = 0.42;
  // prato, colline
  const prato = mesh(new THREE.SphereGeometry(60, 128, 64), std(0x6cc070, { roughness: 0.95 }), scene, V(0, -60, -8)); prato.receiveShadow = true;
  mesh(new THREE.SphereGeometry(20, 96, 48), std(0x58b060, { roughness: 0.95 }), scene, V(-14, -17.2, -24)); mesh(new THREE.SphereGeometry(20, 96, 48), std(0x4aa256, { roughness: 0.95 }), scene, V(15, -17.8, -20));
  const cl = std(0xffffff, { roughness: 1, emissive: 0xffeedd, emissiveIntensity: 0.35 }); const nuv = [[-8, 13, -22, 1.2], [8.5, 11.5, -20, 1], [0.5, 17, -26, 1.5], [-6, 8.5, -26, 0.9], [7, 17.5, -24, 1.1]].map(([x, y, z, s]) => { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.set(s, s * 0.62, s); [[0, 0, 0, 1.5], [1.6, -0.2, 0, 1.1], [-1.6, -0.25, 0, 1.15], [0.7, 0.55, -0.3, 1]].forEach(([a, b, c, r]) => mesh(new THREE.SphereGeometry(r, 20, 14), cl, g, V(a, b, c))); scene.add(g); return { g, x }; });
  // gradini: 2° a sinistra, 1° al centro, 3° a destra
  const POSTI = [['us', -2.32, 2.35, '2', '#e6edf5', 0xd8574a], ['uk', 0, 3.3, '1', '#ffd23a', 0x5a6fc0], ['it', 2.32, 1.6, '3', '#f0a060', 0x2fa45a]].map(([tipo, x, h, n, col, fascia], i) => {
    const g = new THREE.Group(); scene.add(g); g.position.set(x, 0, 0);
    const b = mesh(new RoundedBoxGeometry(2.24, h, 2.4, 4, 0.12), std(i === 1 ? 0xf6f2ea : 0xece6dc, { roughness: 0.75 }), g, V(0, h / 2 - 0.05, 0)); b.castShadow = b.receiveShadow = true;
    const f = mesh(new RoundedBoxGeometry(2.34, 0.16, 2.5, 3, 0.06), std(fascia, { roughness: 0.6 }), g, V(0, h - 0.08, 0)); f.castShadow = f.receiveShadow = true;
    const num = mesh(new THREE.PlaneGeometry(1.15, 1.15), new THREE.MeshBasicMaterial({ map: numero(n, col), transparent: true }), g, V(0, h / 2 - 0.02, 1.215));
    const c = centralina({ fascia, scala: 0.6 }); c.g.position.set(0, h + 0.04, 0.35); g.add(c.g);
    const fl = bandiera(tipo, 0.95); fl.g.position.set(-0.72, h, -0.7); g.add(fl.g); return { g, c, fl, h, i, num, tre: num.material.map };
  });
  // coriandoli
  const NC = 150, cg = new THREE.PlaneGeometry(0.13, 0.08), col = [0x2fa45a, 0xffffff, 0xd8262e, 0xffd23a, 0x58b0ff], cor = new THREE.InstancedMesh(cg, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.7 }), NC); cor.frustumCulled = false; for (let i = 0; i < NC; i++) cor.setColorAt(i, new THREE.Color(col[i % 5])); scene.add(cor); const D = new THREE.Object3D();
  const X = P('b2', 'davanti') - 0.2, CAM = fluido([[0, [2.75, 3.1, 13.3, 2.36, 1.97, 0]], [B.b1[1], [2.35, 3.1, 13.9, 2.25, 2.0, 0]], [X, [1.75, 3.4, 16.0, 1.5, 2.35, 0]], [P('b2', 'Unito'), [0.25, 4.6, 24.6, 0, 3.6, 0]], [T_ITALIA + 0.3, [-0.1, 4.7, 25.6, 0, 3.6, 0]]]);
  const ZERO = numero('0', '#ff8a6a'), K2 = fluido([[T_PODIO2 - 0.3, [2.75, 3.0, 13.6, 2.32, 1.95, 0]], [EV.zero, [2.45, 2.8, 12.4, 2.32, 1.8, 0]], [B.b16[0], [2.4, 2.8, 12.4, 2.3, 1.8, 0]], [END + 0.2, [2.1, 3.0, 14.2, 2.1, 1.95, 0]]]);
  const Q = new URLSearchParams(location.search), cover = Q.get('cover') === '1', CC = Q.get('cam') ? Q.get('cam').split(',').map(Number) : [2.75, 3.1, 12.2, 2.34, 2.75, 0];   // copertina: ?cover=1&cam=x,y,z,guardaX,guardaY,guardaZ
  function aggiorna(t) {
    const due = t > T_ITALIA + 1, giu = due ? smooth(ramp(t, EV.ripartiamo, EV.ripartiamo + 0.5)) : 0, spento = due ? smooth(ramp(t, EV.oggi, EV.oggi + 0.35)) : 0;
    const c = cover ? CC : due ? K2(t) : CAM(t); cam.position.set(c[0] + 0.05 * Math.sin(t * 0.8), c[1], c[2]); cam.lookAt(c[3], c[4], c[5]); raggi.rotation.z = t * 0.05; nuv.forEach((n, i) => { n.g.position.x = n.x + 0.25 * t * (i % 2 ? 1 : -1); });
    const su = [P('b2', 'Stati'), P('b2', 'Regno'), 0];
    POSTI.forEach((p, i) => { p.fl.update(t + i * 1.7); const e = t - su[i], sal = i < 2 ? Math.max(0, Math.sin(Math.min(1, Math.max(0, e) / 0.45) * Math.PI)) * 0.28 : 0.10 * Math.abs(Math.sin(t * 5.2)) * (1 - smooth(ramp(t, B.b1[1], B.b1[1] + 0.6))); p.c.g.position.y = p.h + 0.04 + sal; p.c.luce(i < 2 ? 0.35 + 0.65 * smooth(ramp(e, 0, 0.3)) : 1, 0.16); });
    for (let i = 0; i < NC; i++) { const v = 1.1 + hash(i) * 0.9, y = 9.5 - ((t * v + hash(i + 50) * 10) % 10); D.position.set((hash(i + 9) - 0.5) * 11 + 0.4 * Math.sin(t * 1.6 + i), y, (hash(i + 31) - 0.35) * 5); D.scale.setScalar(due ? Math.max(0.001, 1 - ramp(t, EV.oggi + 0.5 * hash(i + 77), EV.oggi + 0.35 + 0.5 * hash(i + 77))) : 1); D.rotation.set(t * 3 * (0.5 + hash(i + 3)) + i, t * 2 + i * 2, i); D.updateMatrix(); cor.setMatrixAt(i, D.matrix); } cor.instanceMatrix.needsUpdate = true;
    { const p = POSTI[2], u = due ? ramp(t, EV.zero - 0.15, EV.zero + 0.25) : 0; p.c.luce(1 - spento, 0.16); p.c.g.scale.set(0.6 * (1 - 0.6 * giu), 0.6 * (1 - giu) + 0.001, 0.6 * (1 - 0.6 * giu)); p.c.g.visible = giu < 0.99; p.num.material.map = u > 0.5 ? ZERO : p.tre; p.num.scale.set(Math.max(0.03, Math.abs(Math.cos(u * Math.PI))) * (1 + 0.25 * Math.sin(u * Math.PI)), 1 + 0.25 * Math.sin(u * Math.PI) + (u >= 1 ? 0.12 * Math.sin((t - EV.zero - 0.25) * 20) * Math.exp(-(t - EV.zero - 0.25) * 8) : 0), 1); }
  }
  return { scene, camera: cam, aggiorna };
}
