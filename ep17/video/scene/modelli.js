// Puntata 17 — MODELLINI: centralina giocattolo (cupola con fascia, sala con finestre, camino, luce che si accende),
// la stessa in versione «ologramma» (le centrali del piano, mai costruite) e le bandiere.
//   centralina({ fascia, scala }) → { g, luce(k) }      luce 0 = spenta, 1 = accesa
//   ologramma(scala) → { g, set(opacità, colore) }      bandiera(tipo, s) → { g, update(t) }     tipo: it, us, uk, fr
import { THREE, V, clamp01, std, basic, mesh, glowTex } from '/comune/base.js';
const BIANCO = std(0xf4f6fa, { roughness: 0.55 }), GRIGIO = std(0xc9d2de, { roughness: 0.8 }), TETTO = std(0x4a6fa8, { roughness: 0.7 }), ROSSO = std(0xe8604a, { roughness: 0.7 });
const G = { base: new THREE.CylinderGeometry(1.62, 1.7, 0.14, 40), corpo: new THREE.CylinderGeometry(0.72, 0.72, 1.0, 36), cupola: new THREE.SphereGeometry(0.72, 36, 18, 0, 6.2832, 0, Math.PI / 2), fascia: new THREE.CylinderGeometry(0.745, 0.745, 0.15, 36),
  sala: new THREE.BoxGeometry(1.35, 0.78, 0.95), tetto: new THREE.BoxGeometry(1.45, 0.1, 1.05), fin: new THREE.BoxGeometry(0.17, 0.26, 0.04), camino: new THREE.CylinderGeometry(0.075, 0.1, 2.1, 16), anello: new THREE.CylinderGeometry(0.09, 0.094, 0.22, 16) };
const POS = { corpo: V(-0.62, 0.55, 0), cupola: V(-0.62, 1.05, 0), fascia: V(-0.62, 0.98, 0), sala: V(0.78, 0.46, 0.05), tetto: V(0.78, 0.9, 0.05), camino: V(0.2, 1.1, -0.62), anello: V(0.2, 1.85, -0.62) };
// luce morbida appoggiata a terra: un disco orizzontale, così il terreno non la taglia (un alone verticale lasciava una riga netta)
const GP = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
export function pozza(col, padre, d, y) { const m = mesh(GP, new THREE.MeshBasicMaterial({ map: glowTex, color: col, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), padre, V(0, y, 0)); m.scale.set(d, 1, d); m.renderOrder = 3; return m; }
export function centralina({ fascia = 0x3f8fe0, scala = 1, base = 0xb9c3cf } = {}) {
  const g = new THREE.Group(); g.scale.setScalar(scala);
  const finM = new THREE.MeshStandardMaterial({ color: 0xfff0b0, emissive: 0xffc540, emissiveIntensity: 1, roughness: 0.5 }), fasciaM = std(fascia, { roughness: 0.5, emissive: fascia, emissiveIntensity: 0.15 }), coro = BIANCO.clone(); coro.emissive = new THREE.Color(0xffb050);
  mesh(G.base, std(base, { roughness: 0.9 }), g, V(0, 0.0, 0)); mesh(G.corpo, coro, g, POS.corpo); mesh(G.cupola, coro, g, POS.cupola); mesh(G.fascia, fasciaM, g, POS.fascia);
  mesh(G.sala, GRIGIO, g, POS.sala); mesh(G.tetto, TETTO, g, POS.tetto); mesh(G.camino, BIANCO, g, POS.camino); mesh(G.anello, ROSSO, g, POS.anello);
  for (let i = 0; i < 4; i++) mesh(G.fin, finM, g, V(0.33 + i * 0.3, 0.5, 0.535));
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const al = pozza(0xffbe58, g, 6.4, 0.085); al.position.z = 0.35;
  const luce = (k, alone = 0.55) => { const u = clamp01(k); finM.emissiveIntensity = 1.25 * u; finM.color.set(0x39465c).lerp(ACC, u); coro.emissiveIntensity = 0.10 * u; al.material.opacity = alone * u; };
  luce(1); return { g, luce };
}
export function ologramma(scala = 1) {
  const g = new THREE.Group(); g.scale.setScalar(scala); const col = new THREE.Color(0x8fe6ff);
  const al = pozza(0x7fe0ff, g, 6.4, 0.05); const m = basic(col, { transparent: true, opacity: 0.3, depthWrite: false }), l = new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.9, depthWrite: false });
  for (const k of ['corpo', 'cupola', 'sala', 'camino']) { mesh(G[k], m, g, POS[k]); const e = new THREE.LineSegments(new THREE.EdgesGeometry(G[k], 28), l); e.position.copy(POS[k]); g.add(e); }
  const an = [0.35, 0.72].map(r => { const o = mesh(new THREE.TorusGeometry(r === 0.35 ? 0.725 : 0.62, 0.018, 6, 40).rotateX(Math.PI / 2), basic(col, { transparent: true, opacity: 0.8, depthWrite: false }), g, V(-0.62, r === 0.35 ? 1.05 : 1.42, 0)); return o; });
  const base = mesh(new THREE.TorusGeometry(1.7, 0.05, 6, 48).rotateX(Math.PI / 2), basic(col, { transparent: true, opacity: 0.8, depthWrite: false }), g, V(0, 0.03, 0));
  return { g, set(o, c) { g.visible = o > 0.01; m.opacity = 0.42 * o; al.material.opacity = 0.5 * o; l.opacity = 0.95 * o; an.forEach(a => { a.material.opacity = 0.85 * o; }); base.material.opacity = 0.8 * o; if (c) [m, l, base.material, ...an.map(a => a.material)].forEach(q => q.color.set(c)); } };
}
const ACC = new THREE.Color(0xfff0b0), _t = {};
function texBandiera(tipo) {
  if (_t[tipo]) return _t[tipo]; const c = document.createElement('canvas'); c.width = 300; c.height = 200; const k = c.getContext('2d');
  if (tipo === 'it' || tipo === 'fr') (tipo === 'it' ? ['#1f9a4a', '#ffffff', '#d8262e'] : ['#1f3f9a', '#ffffff', '#e0262e']).forEach((q, i) => { k.fillStyle = q; k.fillRect(i * 100, 0, 100, 200); });
  else if (tipo === 'uk') { k.fillStyle = '#1f3f8a'; k.fillRect(0, 0, 300, 200); const x = () => { k.beginPath(); k.moveTo(0, 0); k.lineTo(300, 200); k.moveTo(300, 0); k.lineTo(0, 200); k.stroke(); }; k.strokeStyle = '#ffffff'; k.lineWidth = 40; x(); k.strokeStyle = '#d8262e'; k.lineWidth = 13; x();
    k.fillStyle = '#ffffff'; k.fillRect(118, 0, 64, 200); k.fillRect(0, 68, 300, 64); k.fillStyle = '#d8262e'; k.fillRect(131, 0, 38, 200); k.fillRect(0, 81, 300, 38); }
  else { for (let i = 0; i < 13; i++) { k.fillStyle = i % 2 ? '#ffffff' : '#c8283a'; k.fillRect(0, i * 200 / 13, 300, 200 / 13 + 1); } k.fillStyle = '#2a3f7c'; k.fillRect(0, 0, 124, 200 * 7 / 13); k.fillStyle = '#ffffff'; for (let r = 0; r < 5; r++) for (let q = 0; q < 6; q++) { const x = 14 + q * 19 + (r % 2 ? 5 : 0), y = 13 + r * 20.5; k.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, R = i % 2 ? 3 : 7; k.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); } k.fill(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return _t[tipo] = t;
}
export function bandiera(tipo, s = 1) {
  const g = new THREE.Group(); mesh(new THREE.CylinderGeometry(0.035 * s, 0.045 * s, 2.2 * s, 12), std(0xe6eaf0, { metalness: 0.4, roughness: 0.35 }), g, V(0, 1.1 * s, 0)); mesh(new THREE.SphereGeometry(0.075 * s, 16, 12), std(0xffc93a, { roughness: 0.3 }), g, V(0, 2.24 * s, 0));
  const FW = 1.2 * s, geo = new THREE.PlaneGeometry(FW, 0.8 * s, 24, 8); geo.translate(FW / 2, 0, 0); const tx = texBandiera(tipo);
  mesh(geo, new THREE.MeshStandardMaterial({ map: tx, side: THREE.DoubleSide, roughness: 0.8, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: 0.18 }), g, V(0.03 * s, 1.75 * s, 0)).frustumCulled = false;
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); const b = geo.attributes.position.array.slice();
  return { g, update(t) { const p = geo.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const u = b[i] / FW; p[i + 2] = Math.sin(u * 6 - t * 5) * 0.11 * s * u; p[i + 1] = b[i + 1] - 0.05 * s * u * u + 0.03 * s * u * Math.sin(t * 3.1 + u * 3); } geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); } };
}
export function ombre(scene, pos, target, r, k = 2.6, col = 0xfff0d8, size = 1536) {
  const s = new THREE.DirectionalLight(col, k); s.position.copy(pos); s.target.position.copy(target); s.castShadow = true; s.shadow.mapSize.set(size, size); s.shadow.radius = 5; s.shadow.bias = -0.0006; s.shadow.normalBias = 0.03;
  const c = s.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.near = 0.5; c.far = pos.distanceTo(target) + r * 2.2; scene.add(s, s.target); return s;
}
