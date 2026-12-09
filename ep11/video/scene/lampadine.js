// Puntata 11 — LAMPADINE (B1–B3, 0–13,0): fondo blu sera, lampadine giocattolo appese al filo (bulbo di vetro tornito,
// attacco a vite, portalampada nero, stelo di vetro con i due fili).
//   B1 (0–2,7): GANCIO, già nel primo fotogramma: una lampadina grande e accesa; al posto del filamento, fra i due fili,
//               brilla una pastiglia di combustibile arancione
//   (v5) da 3,9 sale dal basso una grande bandiera francese su un'asta, che sventola nella parte bassa dell'inquadratura
//  B2 (3,2–7,7): zoom indietro: è una di dieci lampadine appese a altezze diverse; le altre hanno il filamento a spirale.
//                 Su «riciclate» tre frecce verdi del riciclo girano intorno a quella con la pastiglia
//   B3 (8,2–12,7): le lampadine si abbassano di luce (sopra ci sono le icone del primo piano)
import { THREE, W, H, V, smooth, ramp, lerp, hash, track, std, basic, mesh, glow, gradientBg, addFade, setSeed, rnd } from '/comune/base.js';
import { pastigliaGeo, freccia, creaBandiera } from './oggetti.js';

export const ZOOM = [3.35, 6.2], FRECCE = 6.4, DIM = [8.2, 9.4], BANDIERA = [3.9, 4.9];
const GC = -1.15;   // centro del bulbo sotto l'attacco

function bulboGeo() {
  const p = [[0.4, 0.02], [0.41, -0.1], [0.425, -0.22]];
  for (let i = 0; i <= 24; i++) { const th = (30 + i * 150 / 24) * Math.PI / 180; p.push([Math.max(0.001, 0.95 * Math.sin(th)), GC + 0.95 * Math.cos(th)]); }
  return new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), 64);
}
function creaLampadina(eroe) {
  const g = new THREE.Group();
  const glassM = new THREE.MeshStandardMaterial({ color: 0xfff6e6, roughness: 0.08, metalness: 0.0, transparent: true, opacity: eroe ? 0.1 : 0.16, emissive: eroe ? 0xffa050 : 0xffd9a0, emissiveIntensity: 0.06, depthWrite: false, side: THREE.DoubleSide });
  const glass = mesh(bulboGeo(), glassM, g); glass.renderOrder = 4;
  // attacco a vite (ottone chiaro), anello isolante, portalampada nero e filo
  const brass = std(0xd8c49a, { metalness: 0.75, roughness: 0.3 });
  mesh(new THREE.CylinderGeometry(0.4, 0.38, 0.5, 40), brass, g, V(0, 0.27, 0));
  for (let i = 0; i < 5; i++) mesh(new THREE.TorusGeometry(0.405, 0.022, 8, 40), brass, g, V(0, 0.07 + i * 0.095, 0)).rotation.x = Math.PI / 2;
  const blk = std(0x22252e, { roughness: 0.45 });
  mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.08, 40), blk, g, V(0, 0.56, 0));
  mesh(new THREE.CylinderGeometry(0.36, 0.46, 0.42, 40), blk, g, V(0, 0.8, 0));
  mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.2, 20), blk, g, V(0, 1.1, 0));
  mesh(new THREE.CylinderGeometry(0.03, 0.03, 16, 8), blk, g, V(0, 9.1, 0));
  // stelo di vetro e fili
  mesh(new THREE.CylinderGeometry(0.05, 0.11, 0.7, 20), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, roughness: 0.1, depthWrite: false }), g, V(0, -0.38, 0)).renderOrder = 3;
  const wireM = std(0xb8c0cc, { metalness: 0.8, roughness: 0.3 });
  const tipX = eroe ? 0.2 : 0.3;
  [-1, 1].forEach(s => { const a = V(s * 0.04, -0.7, 0), b = V(s * tipX, GC - 0.02, 0), d = b.clone().sub(a);
    const w = mesh(new THREE.CylinderGeometry(0.012, 0.012, d.length(), 6), wireM, g, a.clone().add(b).multiplyScalar(0.5)); w.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); });
  let hotM;
  if (eroe) {
    // la pastiglia al posto del filamento, con l'asse orizzontale fra i due fili
    hotM = new THREE.MeshStandardMaterial({ color: 0x9a6a48, roughness: 0.45, emissive: 0xff6a10, emissiveIntensity: 0.28 });
    const pel = mesh(pastigliaGeo(0.19, 0.4), hotM, g, V(0, GC - 0.02, 0)); pel.rotation.set(0.35, 0.5, Math.PI / 2);
  } else {
    hotM = new THREE.MeshStandardMaterial({ color: 0xffe2a0, emissive: 0xffc860, emissiveIntensity: 1.6 });
    const pts = []; for (let i = 0; i <= 120; i++) { const u = i / 120, a = u * Math.PI * 2 * 9; pts.push(V(lerp(-0.28, 0.28, u), GC + 0.035 * Math.sin(a) - 0.02, 0.035 * Math.cos(a))); }
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, 0.009, 6), hotM, g);
  }
  const core = glow(eroe ? 0xff9a40 : 0xffd890, g, eroe ? 1.25 : 0.6); core.position.set(0, GC, eroe ? -0.45 : 0.1);
  const halo = glow(eroe ? 0xffb060 : 0xffd27a, g, eroe ? 3.2 : 2.6); halo.position.set(0, GC, -0.4);
  return { g, glassM, hotM, core, halo, eroe };
}

export function creaLampadine() {
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, W / H, 0.05, 200); scene.add(cam); addFade(cam);
  gradientBg(scene, 0x121a40, 0x2a3c78);
  scene.add(new THREE.HemisphereLight(0xcfe0ff, 0x2a2a40, 0.9));
  { const s = new THREE.DirectionalLight(0xfff0dc, 1.2); s.position.set(4, 6, 10); scene.add(s); }
  const warm = new THREE.PointLight(0xffb060, 1.2, 7); warm.position.set(0, GC + 0.6, 2.4); scene.add(warm);
  const key = new THREE.PointLight(0xffe0c0, 0.8, 4); key.position.set(0.8, -0.1, 2.8); scene.add(key);
  // bokeh sullo sfondo
  setSeed(1101);
  const bokeh = Array.from({ length: 26 }, (_, i) => { const s = glow(rnd() < 0.6 ? 0xffc880 : 0x7fb0ff, scene, 0.8 + rnd() * 1.6); s.position.set(lerp(-9, 9, rnd()), lerp(-10, 9, rnd()), -14 - rnd() * 6); s.userData = { o: 0.08 + 0.12 * rnd(), ph: rnd() * 6 }; return s; });
  // v5 (nota dell'autore): bandiera francese che sventola, su un'asta, nella parte bassa; sale dal basso su «in Francia»
  const flag = creaBandiera('fr', 2.6, true, 3.6); flag.g.position.set(-0.3, -7.55, 0.6); flag.g.rotation.y = -0.38; scene.add(flag.g);   // v7: sventola di più (amp 3,6) ed è un po' girata, così le onde si vedono
  flag.g.traverse(o => { if (o.material && o.material.map) { o.material.emissive = new THREE.Color(0xffffff); o.material.emissiveMap = o.material.map; o.material.emissiveIntensity = 0.4; } });   // colori vivi anche nella luce di sera
  // le dieci lampadine: [x, y del centro del bulbo, z]; la prima è quella con la pastiglia
  const POS = [[0, -0.6, 1.2], [-2.7, 4.0, -1.5], [-0.9, 4.15, -1.5], [0.9, 4.0, -1.5], [2.7, 4.15, -1.5], [-1.35, 1.75, -1.0], [1.35, 1.75, -1.0], [-2.65, -0.35, -1.2], [2.65, -0.6, -1.2], [-1.6, -2.8, -1.2]];
  const L = POS.map(([x, y, z], i) => { const b = creaLampadina(i === 0), k = i ? 0.72 : 1; b.g.scale.setScalar(k); b.g.position.set(x, y - GC * k, z); b.g.rotation.y = hash(i) * 0.6 - 0.3; b.ph = hash(i + 4) * 6; scene.add(b.g); return b; });
  const eroe = L[0];
  // frecce del riciclo intorno alla lampadina con la pastiglia
  const giro = new THREE.Group(); giro.position.set(0, -0.6, 1.25); scene.add(giro);
  const fm = new THREE.MeshStandardMaterial({ color: 0x3fd25a, roughness: 0.4, emissive: 0x2aa040, emissiveIntensity: 0.55 });
  [0.3, 0.3 + 2.094, 0.3 + 4.189].forEach(a => giro.add(freccia(a, 1.32, fm, 0.075, 1.5)));
  const giroGlow = glow(0x5aff7a, giro, 3.6); giroGlow.position.z = -0.4;

  const CAM = track([[0, [0, -0.2, 11.6, 0, -0.42, 1.2]], [ZOOM[0], [0, -0.22, 10.9, 0, -0.42, 1.2]], [ZOOM[1], [0, -0.3, 24.5, 0, -0.45, 0]], [13.0, [0.3, -0.2, 23.6, 0.1, -0.4, 0]]]);
  function aggiorna(tn, t) {
    const c = CAM(t); cam.position.set(c[0] + Math.sin(tn * 0.21) * 0.05, c[1] + Math.sin(tn * 0.17) * 0.03, c[2]); cam.lookAt(c[3], c[4], c[5]);
    const dim = 1 - 0.55 * smooth(ramp(t, ...DIM));
    L.forEach((b, i) => {
      const fl = 1 + 0.03 * Math.sin(tn * 7 + b.ph) + (b.eroe ? 0.06 * Math.sin(tn * 2.3) : 0);
      b.g.rotation.z = 0.025 * Math.sin(tn * 0.8 + b.ph);
      b.hotM.emissiveIntensity = (b.eroe ? 0.42 : 1.5) * dim * fl;
      b.core.material.opacity = (b.eroe ? 0.6 : 0.75) * dim * fl;
      b.halo.material.opacity = (b.eroe ? 0.38 : 0.24) * dim * fl;
      b.glassM.emissiveIntensity = (b.eroe ? 0.12 : 0.06) * dim;
    });
    warm.intensity = 1.2 * dim;
    const fb = smooth(ramp(t, ...BANDIERA)); flag.g.visible = fb > 0.001; flag.g.position.y = -7.55 - 3.2 * (1 - fb); if (flag.g.visible) flag.update(tn);
    const fa = smooth(ramp(t, FRECCE, FRECCE + 0.6));
    giro.visible = fa > 0.001; giro.scale.setScalar(Math.max(0.001, 0.7 + 0.3 * fa)); giro.rotation.z = tn * 1.1;   // v4: stesso verso delle punte delle frecce (antiorario)
    giro.children.forEach(ch => { if (ch !== giroGlow) ch.traverse(o => { if (o.material) o.material.opacity = 1; }); });
    giroGlow.material.opacity = 0.35 * fa * dim;
    fm.emissiveIntensity = 0.55 * (0.6 + 0.4 * dim);
    bokeh.forEach(s => { s.material.opacity = s.userData.o * (0.7 + 0.3 * Math.sin(tn * 0.7 + s.userData.ph)) * (0.6 + 0.4 * dim); });
  }
  return { scene, camera: cam, aggiorna };
}
