// Puntata 10 — PRIMO PIANO (icone sopra il mondo, camera fissa). Stile delle icone del canale: dischi bianchi con bordo blu.
//   B5  (26,1–29,4)  bilancia: sul piatto di sinistra tre sassolini (la radioattività naturale), su quello di destra cade un peso
//                    di ghisa enorme («1000 millisievert»): il giogo crolla da quella parte
//   B7  (36,3–43,4)  asta delle dosi tipo termometro: verde in basso, arancione, rossa in alto; segni dei 100 e dei 1000;
//                    a sinistra banana, aeroplanino e roccia nel verde; su «piccolo rischio» il verde si vela di arancione
//   B9  (53,2–55,4)  tre scudi: acqua, cemento, acciaio; le onde arrivano da sinistra e si spengono contro lo scudo
//   B11 (63,3–70,6)  bilancia: TAC su un piatto, centrale in miniatura sull'altro; oscilla senza fermarsi (la risposta non si vede)
//   B12 (71,9–75,2)  fusto giallo con tre frecce verdi che girano (riciclo)
import { THREE, V, clamp01, smooth, ramp, lerp, hash, pop, win, std, basic, mesh, glow, setSeed, rnd } from '/comune/base.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { creaFusto } from './oggetti.js';
import { creaElemento } from './piscina.js';

const edgeM = std(0x2f5fb0, { roughness: 0.5 }), gold = std(0xffc93a, { roughness: 0.4, metalness: 0.2 });

// bilancia a due piatti (unità del modellino: icona di raggio 0,42): base a gradini, colonna con gli anelli, giogo con i
// pomelli, perno dorato, piatti appesi a tre fili. → { g, set(angolo), pans: [sinistra, destra] } (gli oggetti vanno nei pans)
function makeBilancia(parent) {
  const g = new THREE.Group(); parent.add(g);
  mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.04, 40), edgeM, g, V(0, -0.29, 0));
  mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.04, 40), edgeM, g, V(0, -0.25, 0));
  mesh(new THREE.CylinderGeometry(0.02, 0.026, 0.42, 16), edgeM, g, V(0, -0.02, 0));
  [-0.12, 0.05].forEach(y => mesh(new THREE.TorusGeometry(0.03, 0.009, 8, 20), gold, g, V(0, y, 0)).rotation.x = Math.PI / 2);
  const beam = new THREE.Group(); beam.position.set(0, 0.2, 0); g.add(beam);
  mesh(new THREE.BoxGeometry(0.58, 0.026, 0.035), edgeM, beam);
  mesh(new THREE.ConeGeometry(0.018, 0.08, 10), gold, beam, V(0, 0.05, 0));   // ago
  [-1, 1].forEach(sd => mesh(new THREE.SphereGeometry(0.024, 14, 10), gold, beam, V(sd * 0.29, 0, 0)));
  mesh(new THREE.SphereGeometry(0.04, 18, 14), gold, g, V(0, 0.2, 0.02));
  const L = 0.2;
  const pans = [-1, 1].map(sd => {
    const p = new THREE.Group(); g.add(p);
    for (let k = 0; k < 3; k++) { const a = k * 2 * Math.PI / 3 + 0.3, x = Math.cos(a) * 0.085, z = Math.sin(a) * 0.085 * 0.6; const len = Math.hypot(L, 0.085); const s = mesh(new THREE.CylinderGeometry(0.004, 0.004, len, 5), edgeM, p, V(x / 2, -L / 2, z / 2)); s.lookAt(p.localToWorld(V(x, -L, z))); s.rotation.x += Math.PI / 2; s.quaternion.setFromUnitVectors(V(0, 1, 0), V(-x, L, -z).normalize()); }
    const prof = [[0.001, -0.02], [0.08, -0.02], [0.12, 0.0], [0.125, 0.012], [0.115, 0.012], [0.075, -0.008], [0.001, -0.008]].map(([r, y]) => new THREE.Vector2(r, y));
    mesh(new THREE.LatheGeometry(prof, 40), gold, p, V(0, -L, 0));
    const load = new THREE.Group(); load.position.y = -L + 0.004; p.add(load);
    return { p, sd, load };
  });
  const set = a => { beam.rotation.z = a; pans.forEach(({ p, sd }) => p.position.set(0.29 * sd * Math.cos(a), 0.2 + 0.29 * sd * Math.sin(a), 0)); };
  set(0);
  return { g, set, pans: pans.map(p => p.load) };
}
const rockM = std(0x9aa3ad, { roughness: 0.85, flatShading: true });
function sasso(r, k) { const g = new THREE.DodecahedronGeometry(r, 1), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const v = V(P.getX(i), P.getY(i), P.getZ(i)); v.multiplyScalar(1 + 0.15 * Math.sin(v.x * 60 + k) * Math.sin(v.z * 50 + 2 * k)); v.y *= 0.7; P.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return new THREE.Mesh(g, rockM); }
// peso di ghisa: tronco di cono con i bordi smussati, fascia in rilievo, anello in cima
function peso() {
  const g = new THREE.Group(), iron = std(0x3a3f4a, { roughness: 0.45, metalness: 0.55 });
  const prof = [[0.001, 0], [0.14, 0], [0.15, 0.01], [0.13, 0.15], [0.12, 0.165], [0.001, 0.165]].map(([r, y]) => new THREE.Vector2(r, y));
  mesh(new THREE.LatheGeometry(prof, 48), iron, g);
  mesh(new THREE.TorusGeometry(0.142, 0.008, 8, 48), std(0x5a606c, { roughness: 0.4, metalness: 0.6 }), g, V(0, 0.05, 0)).rotation.x = Math.PI / 2;
  mesh(new THREE.TorusGeometry(0.045, 0.016, 12, 32), iron, g, V(0, 0.2, 0));
  mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.02, 20), iron, g, V(0, 0.17, 0));
  return g;
}
function banana() { const g = new THREE.Group(), pts = []; for (let i = 0; i <= 12; i++) { const a = -0.9 + i / 12 * 1.8; pts.push(V(Math.sin(a) * 0.17, -Math.cos(a) * 0.12 + 0.1, 0)); }
  const c = new THREE.CatmullRomCurve3(pts), geo = new THREE.TubeGeometry(c, 40, 0.035, 10), P = geo.attributes.position;
  for (let i = 0; i < P.count; i++) { const v = V(P.getX(i), P.getY(i), P.getZ(i)); const u = clamp01((v.x + 0.17) / 0.34), k = 0.35 + 0.65 * Math.sin(u * Math.PI); const q = c.getPointAt(u); v.sub(q).multiplyScalar(k).add(q); P.setXYZ(i, v.x, v.y, v.z); }
  geo.computeVertexNormals(); mesh(geo, std(0xffd23a, { roughness: 0.5 }), g);
  [pts[0], pts[12]].forEach(p => mesh(new THREE.SphereGeometry(0.014, 8, 6), std(0x5a3a1a), g, p)); return g; }
function aereo() { const g = new THREE.Group(), w = std(0xf4f7fc, { roughness: 0.4 }), b = std(0x2f7df0, { roughness: 0.4 });
  const f = mesh(new THREE.CapsuleGeometry(0.04, 0.26, 8, 16), w, g); f.rotation.z = Math.PI / 2;
  mesh(new THREE.BoxGeometry(0.06, 0.01, 0.36), w, g, V(0.01, 0, 0)).rotation.y = 0.0;
  mesh(new THREE.BoxGeometry(0.05, 0.08, 0.01), b, g, V(-0.15, 0.05, 0));
  mesh(new THREE.BoxGeometry(0.04, 0.008, 0.12), w, g, V(-0.15, 0.01, 0));
  for (let i = 0; i < 5; i++) mesh(new THREE.SphereGeometry(0.008, 8, 6), b, g, V(0.09 - i * 0.04, 0.022, 0.032));
  g.rotation.set(0.5, -0.5, 0.15); return g; }
// TAC: anello del tomografo (guscio bianco tornito con la fascia azzurra), lettino che lo attraversa, piedistallo
function tac() { const g = new THREE.Group(), w = std(0xf4f7fc, { roughness: 0.35 }), b = std(0x4f9df0, { roughness: 0.4 }), d = std(0x8a96a8, { roughness: 0.5 });
  const prof = [[0.055, -0.035], [0.11, -0.04], [0.125, -0.02], [0.125, 0.02], [0.11, 0.04], [0.055, 0.035]].map(([r, y]) => new THREE.Vector2(r, y));
  const ring = mesh(new THREE.LatheGeometry(prof, 48), w, g, V(0, 0.13, 0)); ring.rotation.x = Math.PI / 2;
  const st = mesh(new THREE.TorusGeometry(0.085, 0.008, 8, 40), b, g, V(0, 0.13, 0.042));
  mesh(new THREE.BoxGeometry(0.16, 0.04, 0.07), w, g, V(0, 0.02, 0));
  mesh(new RoundedBoxGeometry(0.3, 0.025, 0.06, 2, 0.008), w, g, V(0.07, 0.11, 0)).rotation.y = Math.PI / 2;
  mesh(new RoundedBoxGeometry(0.22, 0.012, 0.05, 2, 0.005), b, g, V(0.07, 0.128, 0)).rotation.y = Math.PI / 2;
  mesh(new THREE.BoxGeometry(0.03, 0.09, 0.04), d, g, V(0, 0.05, 0.16));
  g.rotation.y = -0.5; return g; }
function centralina() { const g = new THREE.Group(), w = std(0xf2f4f8, { roughness: 0.6 }), bl = std(0x3f8fe0), rd = std(0xe8604a);
  mesh(new RoundedBoxGeometry(0.26, 0.02, 0.14, 2, 0.006), std(0x6cc070, { roughness: 0.9 }), g, V(0, 0.01, 0));
  mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 32), w, g, V(0.05, 0.05, 0)); mesh(new THREE.SphereGeometry(0.05, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), w, g, V(0.05, 0.08, 0));
  mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.012, 32), bl, g, V(0.05, 0.075, 0));
  const prof = []; for (let i = 0; i <= 16; i++) { const y = i / 16 * 0.14; prof.push(new THREE.Vector2(0.03 * Math.sqrt(1 + ((y - 0.1) / 0.05) ** 2), y)); }
  mesh(new THREE.LatheGeometry(prof, 32), w, g, V(-0.06, 0.02, -0.01)); mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.01, 32, 1, true), rd, g, V(-0.06, 0.15, -0.01));
  g.rotation.y = 0.4; return g; }
// goccia (v5, nota dell'autore: «il primo non mi piace»): vera forma a lacrima (punta in alto, fondo tondo), blu lucido con
// il riflesso allungato e un puntino di luce, sotto un velo d'acqua con due cerchi che si allargano
function goccia() { const g = new THREE.Group(), RR = 0.135, prof = [];
  for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI; prof.push(new THREE.Vector2(Math.max(0.0005, RR * 0.95 * Math.sin(a) * Math.sin(a / 2) ** 1.15), RR * 1.25 * Math.cos(a))); }
  prof.reverse();
  const acqua = new THREE.MeshPhysicalMaterial({ color: 0x3f9cff, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.05, emissive: 0x1450c8, emissiveIntensity: 0.22, sheen: 0.4, sheenColor: new THREE.Color(0x9fdcff) });
  const d = mesh(new THREE.LatheGeometry(prof, 56), acqua, g, V(0, 0.06, 0));
  const hl = mesh(new THREE.SphereGeometry(1, 16, 12), basic(0xffffff, { transparent: true, opacity: 0.9 }), g, V(-0.052, 0.035, 0.1)); hl.scale.set(0.017, 0.048, 0.006); hl.rotation.z = -0.35;
  mesh(new THREE.SphereGeometry(0.012, 10, 8), basic(0xffffff, { transparent: true, opacity: 0.9 }), g, V(-0.03, -0.035, 0.115));
  const pozza = mesh(new THREE.CircleGeometry(0.17, 48), new THREE.MeshPhysicalMaterial({ color: 0x8fd0ff, roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.85 }), g, V(0, -0.11, 0)); pozza.rotation.x = -Math.PI / 2 + 0.35; pozza.scale.set(1, 1, 1);
  [0.1, 0.15].forEach((r, i) => { const c = mesh(new THREE.TorusGeometry(r, 0.006, 6, 48), basic(0xffffff, { transparent: true, opacity: 0.8 - i * 0.3 }), g, V(0, -0.105, 0)); c.rotation.x = -Math.PI / 2 + 0.35; });
  g.position.y = 0.01; g.rotation.y = 0; return g; }
// muro di mattoni (nota dell'autore sulla v2: «per il cemento disegna un muro fatto di mattoni»): file sfalsate di mattoni smussati
// rosso mattone su uno strato di malta chiara
function blocco() { const g = new THREE.Group(), malta = std(0xe6dccb, { roughness: 0.95 });
  const BW = 0.1, BH = 0.045, GAP = 0.008, NR = 6, NC = 3, W0 = NC * (BW + GAP), H0 = NR * (BH + GAP);
  mesh(new THREE.BoxGeometry(W0 + 0.02, H0, 0.05), malta, g, V(0, 0, -0.005));
  const cols = [0xc0553a, 0xb24a32, 0xcc6244, 0xa9452f];
  for (let r = 0; r < NR; r++) { const off = r % 2 ? (BW + GAP) / 2 : 0;
    for (let c = -1; c <= NC; c++) { let x0 = -W0 / 2 + c * (BW + GAP) + off, x1 = x0 + BW; x0 = Math.max(x0, -W0 / 2); x1 = Math.min(x1, W0 / 2); if (x1 - x0 < 0.02) continue;
      mesh(new RoundedBoxGeometry(x1 - x0, BH, 0.06, 2, 0.008), std(cols[(r * 3 + c + 4) % 4], { roughness: 0.85 }), g, V((x0 + x1) / 2, -H0 / 2 + (BH + GAP) * (r + 0.5), 0.01)); } }
  g.rotation.y = -0.3; g.scale.setScalar(1.15); return g; }
// piastra d'acciaio spessa, vista quasi di fronte: bordo smussato, otto bulloni esagonali, due riflessi in diagonale
function lastra() { const g = new THREE.Group(), st = std(0xc9d3df, { roughness: 0.28, metalness: 0.35 }), dark = std(0x7f8b9a, { roughness: 0.35, metalness: 0.5 });
  mesh(new RoundedBoxGeometry(0.3, 0.32, 0.07, 3, 0.018), st, g);
  mesh(new RoundedBoxGeometry(0.31, 0.33, 0.04, 2, 0.012), dark, g, V(0, 0, -0.02));
  [[-0.12, 0.13], [0, 0.13], [0.12, 0.13], [-0.12, -0.13], [0, -0.13], [0.12, -0.13], [-0.12, 0], [0.12, 0]].forEach(([x, y]) => { const b = mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.012, 6), dark, g, V(x, y, 0.038)); b.rotation.x = Math.PI / 2; });
  [[-0.04, 0.03], [0.05, 0.012]].forEach(([x, w]) => { const h = mesh(new THREE.PlaneGeometry(w, 0.34), basic(0xffffff, { transparent: true, opacity: 0.55 }), g, V(x, 0, 0.0362)); h.rotation.z = -0.5; h.scale.y = 0.8; });
  g.rotation.y = -0.35; g.scale.setScalar(1.05); return g; }
// freccia curva verde (riciclo): arco di toro con la punta a cono
function freccia(a0) { const g = new THREE.Group(), m = std(0x3fc25a, { roughness: 0.4, emissive: 0x1a6a2a, emissiveIntensity: 0.2 });
  const arc = mesh(new THREE.TorusGeometry(0.3, 0.028, 10, 40, 1.45), m, g); arc.rotation.z = a0;
  const e = a0 + 1.45, tip = mesh(new THREE.ConeGeometry(0.06, 0.12, 16), m, g, V(Math.cos(e) * 0.3, Math.sin(e) * 0.3, 0)); tip.rotation.z = e; return g; }

// etichetta di testo (Poppins grassetto, come i numeri del contatore): piano alto h, largo quanto il testo.
// o: { col, bordo (contorno), fondo (pillola colorata dietro), allinea: 'c' | 's' (bordo sinistro sul punto) }
function etichetta(txt, h, o = {}) {
  // v7: più righe separate da \n (la prima riga resta centrata sul punto)
  const PX = 128, c = document.createElement('canvas'), k = c.getContext('2d'); k.font = `700 ${PX}px Poppins`;
  const righe = txt.split('\n'), LH = PX * 1.1;
  const pad = o.fondo ? PX * 0.45 : PX * 0.12, w = Math.ceil(Math.max(...righe.map(r => k.measureText(r).width)) + 2 * pad); c.width = w; c.height = Math.round(PX * 1.45 + LH * (righe.length - 1));
  k.font = `700 ${PX}px Poppins`; k.textBaseline = 'middle'; k.textAlign = 'center';
  if (o.fondo) { const r = PX * 0.72; k.fillStyle = o.fondo; k.beginPath(); k.roundRect(0, 0, w, c.height, r); k.fill(); }
  righe.forEach((r, i) => { const y = PX * 0.725 + i * LH + PX * 0.04;
    if (o.bordo) { k.lineWidth = PX * 0.16; k.strokeStyle = o.bordo; k.lineJoin = 'round'; k.strokeText(r, w / 2, y); }
    k.fillStyle = o.col || '#ffffff'; k.fillText(r, w / 2, y); });
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const H0 = h * c.height / PX, W0 = H0 * w / c.height, geo = new THREE.PlaneGeometry(W0, H0); if (o.allinea === 's') geo.translate(W0 / 2, 0, 0); geo.translate(0, -(H0 - h * 1.45) / 2, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })); m.renderOrder = 5; return m;
}

// contatore di radiazioni con la lancetta (B10, nota dell'autore sulla v2): dalla puntata 9 (creaContatore), con il quadrante numerato
// in scala logaritmica 1 · 10 · 100 · 1000 (verde → giallo → rosso). Numeri sul quadrante chiesti dall'autore. → { g, ago(v) } v da 0 a 1
function creaContatore() {
  const g = new THREE.Group(), cassaM = std(0xe0662a, { roughness: 0.45 }), neroM = std(0x23262e, { roughness: 0.5 }), metM = std(0xc8d0da, { metalness: 0.7, roughness: 0.3 });
  mesh(new RoundedBoxGeometry(1.0, 0.82, 0.3, 5, 0.08), cassaM, g, V(0, 0, 0));
  mesh(new RoundedBoxGeometry(0.88, 0.62, 0.04, 4, 0.03), neroM, g, V(0, 0.06, 0.145));
  const man = new THREE.CatmullRomCurve3([V(-0.34, 0.41, 0), V(-0.3, 0.58, 0), V(0, 0.64, 0), V(0.3, 0.58, 0), V(0.34, 0.41, 0)]);
  mesh(new THREE.TubeGeometry(man, 40, 0.035, 12), neroM, g);
  [-0.34, 0.34].forEach(x => mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.05, 16), neroM, g, V(x, 0.42, 0)));
  const c = document.createElement('canvas'); c.width = 800; c.height = 560; const k = c.getContext('2d');
  k.fillStyle = '#f7f5ee'; k.fillRect(0, 0, 800, 560);
  const CX = 400, CY = 500, R = 300, A0 = Math.PI * (1 + 0.2), A1 = Math.PI * (2 - 0.2);
  [['#3fbf5a', 0, 1 / 3], ['#f2c230', 1 / 3, 2 / 3], ['#e2483a', 2 / 3, 1]].forEach(([col, a, b]) => { k.strokeStyle = col; k.lineWidth = 46; k.beginPath(); k.arc(CX, CY, R, A0 + (A1 - A0) * a, A0 + (A1 - A0) * b); k.stroke(); });
  k.strokeStyle = '#23262e'; k.lineWidth = 4; k.beginPath(); k.arc(CX, CY, R - 30, A0, A1); k.stroke();
  for (let i = 0; i <= 30; i++) { const a = A0 + (A1 - A0) * i / 30, l = i % 10 ? (i % 5 ? 16 : 24) : 38; k.lineWidth = i % 10 ? 3 : 7;
    k.beginPath(); k.moveTo(CX + Math.cos(a) * (R - 30), CY + Math.sin(a) * (R - 30)); k.lineTo(CX + Math.cos(a) * (R - 30 - l), CY + Math.sin(a) * (R - 30 - l)); k.stroke(); }
  k.fillStyle = '#23262e'; k.font = '700 66px Poppins'; k.textAlign = 'center'; k.textBaseline = 'middle';
  [['1', 0], ['10', 1 / 3], ['100', 2 / 3], ['1000', 1]].forEach(([s, v]) => { const a = A0 + (A1 - A0) * v, r = R + 66; k.save(); k.translate(CX + Math.cos(a) * r, CY + Math.sin(a) * r); k.rotate(a + Math.PI / 2); k.fillText(s, 0, 0); k.restore(); });   // fuori dall'arco, lungo la curva
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  mesh(new THREE.PlaneGeometry(0.8, 0.56), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.6 }), g, V(0, 0.06, 0.168));
  const PY = 0.06 - 0.28 + (560 - 500) / 560 * 0.56, perno = new THREE.Group(); perno.position.set(0, PY, 0.18); g.add(perno);
  mesh(new THREE.BoxGeometry(0.014, 0.27, 0.006), std(0xd0302a, { roughness: 0.4 }), perno, V(0, 0.135, 0));
  mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 20), neroM, perno, V(0, 0, 0.005)).rotation.x = Math.PI / 2;
  const vetro = mesh(new THREE.PlaneGeometry(0.8, 0.56), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, roughness: 0.05, clearcoat: 1, depthWrite: false }), g, V(0, 0.06, 0.2)); vetro.renderOrder = 3;
  [-0.3, 0.3].forEach(x => { const m = mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.05, 24), neroM, g, V(x, -0.32, 0.16)); m.rotation.x = Math.PI / 2; mesh(new THREE.BoxGeometry(0.012, 0.07, 0.01), metM, g, V(x, -0.32, 0.19)); });
  const spia = new THREE.MeshStandardMaterial({ color: 0xff5a4a, emissive: 0xe0302a, emissiveIntensity: 0.8 }); mesh(new THREE.SphereGeometry(0.03, 16, 12), spia, g, V(0, -0.32, 0.16));
  const ANG = Math.PI * 0.6;
  return { g, ago: v => { perno.rotation.z = ANG / 2 - ANG * v; }, spia };
}

export function creaPrimoPiano10(I, hud) {
  // ---------------- B10: contatore (sale in alto al centro; la lancetta parte da 1000 e scende fino a 1)
  const cont = creaContatore(); cont.g.position.set(0, 1.95, 0.4); hud.add(cont.g);
  // ---------------- B5: bilancia con il peso
  const ic5 = I.icon(0.66, 1.72, 0.82), bil5 = makeBilancia(ic5.c);
  [[-0.05, 0, 0.03, 1], [0.04, 0.01, -0.02, 2], [0.0, 0.0, 0.05, 3]].forEach(([x, y, z, k]) => { const s = sasso(0.045, k); s.position.set(x * 1.3, 0.022, z); bil5.pans[0].add(s); });
  const pesoG = peso(); pesoG.scale.setScalar(0.85); bil5.pans[1].add(pesoG);
  const T_PESO = 26.75;
  // ---------------- B7: asta delle dosi
  const asta = new THREE.Group(); asta.position.set(0.33, 0.95, 0.3)   /* v8: più a destra, per le icone sfalsate */; hud.add(asta);
  const AH = 3.2, AW = 0.42,   /* v13: di nuovo 3,2 e più in alto, perché la banana e la sua scritta finivano sotto i sottotitoli */ fracY = f => -AH / 2 + f * AH;
  // v5 (nota dell'autore: «non si capisce a cosa equivalgono 100 mSv»): scala logaritmica numerata da 0,0001 a 10.000 mSv
  // (8 decadi), con banana, volo e un anno di natura al loro posto vero e il 100 tradotto in «≈ 40 anni di natura»
  const LOG0 = -4, NDEC = 8, fOf = v => (Math.log10(v) - LOG0) / NDEC;
  mesh(new RoundedBoxGeometry(AW + 0.16, AH + 0.16, 0.06, 4, 0.08), basic(0x2f7df0), asta, V(0, 0, -0.05));
  mesh(new RoundedBoxGeometry(AW + 0.08, AH + 0.08, 0.06, 4, 0.06), basic(0xffffff), asta, V(0, 0, -0.02));
  const gradTex = (() => { const c = document.createElement('canvas'); c.width = 8; c.height = 512; const k = c.getContext('2d'), gr = k.createLinearGradient(0, 512, 0, 0);
    gr.addColorStop(0, '#3fc25a'); gr.addColorStop(0.73, '#5ad06a'); gr.addColorStop(0.77, '#ffb43c'); gr.addColorStop(0.86, '#ff8a3a'); gr.addColorStop(0.89, '#f0463a'); gr.addColorStop(1, '#c8203a');
    k.fillStyle = gr; k.fillRect(0, 0, 8, 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const fillGeo = new RoundedBoxGeometry(AW - 0.06, AH - 0.06, 0.04, 4, 0.08); fillGeo.translate(0, (AH - 0.06) / 2, 0);
  mesh(fillGeo, std(0xffffff, { map: gradTex, roughness: 0.5, emissive: 0xffffff, emissiveMap: gradTex, emissiveIntensity: 0.25 }), asta, V(0, -(AH - 0.06) / 2, 0.01));
  const coverGeo = new THREE.BoxGeometry(AW - 0.04, AH - 0.04, 0.05); coverGeo.translate(0, -(AH - 0.04) / 2, 0);
  const cover = mesh(coverGeo, basic(0xffffff), asta, V(0, (AH - 0.04) / 2, 0.025));   // si accorcia dall'alto: il colore sale
  // velo arancione a strisce sul verde («per prudenza, un piccolo rischio»)
  const stripeTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const k = c.getContext('2d'); k.strokeStyle = '#ff9a3a'; k.lineWidth = 16; for (let i = -128; i < 256; i += 40) { k.beginPath(); k.moveTo(i, 128); k.lineTo(i + 128, 0); k.stroke(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 4); return t; })();
  const veloM = basic(0xffffff, { map: stripeTex, transparent: true, opacity: 0, depthWrite: false });
  mesh(new THREE.PlaneGeometry(AW - 0.08, AH * 0.75 - 0.06), veloM, asta, V(0, fracY(0.375), 0.04));
  // tacche, segno dei 100 (bianco) e dei 1000 (rosso scuro), con le frecce a destra
  for (let i = 1; i < NDEC; i++) mesh(new THREE.BoxGeometry(0.12, 0.014, 0.01), edgeM, asta, V(-AW / 2 + 0.06, fracY(i / NDEC), 0.045));
  // numeri delle decadi a destra (100 e 1000 più grandi, accanto alle frecce) e l'unità in cima
  const NUM = ['0,001', '0,01', '0,1', '1', '10'].map((s, i) => { const m = etichetta(s, 0.14, { col: '#2f5fb0', bordo: '#ffffff' }); m.position.set(AW / 2 + 0.1, fracY((i + 1) / NDEC), 0.06); m.geometry.translate(m.geometry.parameters.width / 2, 0, 0); asta.add(m); return m; });
  { const u = etichetta('mSv', 0.15, { col: '#2f5fb0', bordo: '#ffffff' }); u.position.set(0, AH / 2 + 0.2, 0.06); asta.add(u); }
  const marks = [[fOf(100), 0xffffff, '100'], [fOf(1000), 0x8a1020, '1000']].map(([f, c, txt]) => { const g = new THREE.Group(); g.position.set(0, fracY(f), 0.05); asta.add(g);
    mesh(new RoundedBoxGeometry(AW + 0.04, 0.05, 0.03, 2, 0.012), std(c, { roughness: 0.4, emissive: c, emissiveIntensity: 0.2 }), g);
    const tri = mesh(new THREE.ConeGeometry(0.07, 0.12, 3), std(c === 0xffffff ? 0x2f7df0 : 0x8a1020), g, V(AW / 2 + 0.16, 0, 0)); tri.rotation.z = Math.PI / 2;
    const hl = glow(c === 0xffffff ? 0xffffff : 0xff5060, g, 0.9); hl.material.opacity = 0;
    const n = etichetta(txt, 0.2, { col: c === 0xffffff ? '#2f7df0' : '#8a1020', bordo: '#ffffff', allinea: 's' }); n.position.set(AW / 2 + 0.25, 0, 0.02); g.add(n);
    return { g, hl }; });
  // v6 (nota dell'autore): tolta la pillola «≈ 40 anni»; al livello dei 1000 il cerchio con l'elemento di combustibile appena
  // uscito dal reattore (barrette rosse roventi, quello della piscina della B8)
  const hotRodM = new THREE.MeshStandardMaterial({ color: 0xd06050, metalness: 0.3, roughness: 0.4, emissive: 0xff2a14, emissiveIntensity: 0.9 });
  // icone a sinistra, nel verde: banana (dose minuscola), aeroplanino (un volo), roccia (un anno di natura)
  // v3: icone e disegnini più grandi (nota dell'autore: «difficili da vedere»)
  // v4: cerchi come nella v2, solo i disegni più grandi (soprattutto banana e roccia)
  // v8 (nota dell'autore): cinque icone sfalsate su due colonne (esterna −1,25, interna −0,7), asta spostata a destra; didascalie
  // «mangiare una banana», «volo Roma–New York», «1 anno di radioattività naturale», «scorie dopo 40 anni» (barre spente) e
  // «scorie fresche». Le scorie sono la dose presa in pochi secondi a 1 m (circa 10.000 mSv appena uscite, mille volte meno
  // dopo 40 anni, come dice la B10): i dettagli vanno nella descrizione. A destra il teschietto della dose letale (circa 5000 mSv).
  const coldRodM = new THREE.MeshStandardMaterial({ color: 0x9aa6b4, metalness: 0.5, roughness: 0.4 });
  const elementi = (m, glowOn) => () => { const g = new THREE.Group(); [-1, 0, 1].forEach(i => { const e = creaElemento(m); e.scale.setScalar(0.3); e.position.set(i * 0.16, 0, -Math.abs(i) * 0.04); e.rotation.set(0.18, 0.5, 0); g.add(e); }); if (glowOn) { const h = glow(0xff4a2a, g, 0.75); h.material.opacity = 0.4; h.position.z = -0.15; } return g; };
  const XO = -0.98, XI = -0.4,   /* v9: colonne più vicine all asta (nota) */ AX = asta.position.x - AW / 2 - 0.04;
  const sideIcons = [
    [fOf(0.0001), XI, 'mangiare\nuna banana', () => { const b = banana(); b.scale.setScalar(1.7); return b; }],
    [fOf(0.04), XO, 'volo Roma–\nNew York', () => { const a = aereo(); a.scale.setScalar(1.6); return a; }],
    [fOf(2.4), XI, '1 anno di\nradioattività\nnaturale', () => { const g = new THREE.Group(); const s = sasso(0.13, 9); g.add(s); const s2 = sasso(0.08, 4); s2.position.set(0.12, -0.03, 0.05); g.add(s2); g.scale.setScalar(1.6); g.position.x = -0.04; return g; }],
    [fOf(10), XO, 'scorie dopo\n40 anni', elementi(coldRodM, false)],
    [fOf(10000), XI, 'scorie\nfresche', elementi(hotRodM, true)],
  ].map(([f, x, txt, mk]) => {
    const y = asta.position.y + fracY(f), ic = I.icon(x, y, 0.23); ic.c.add(mk());
    const len = AX - (x + 0.23), line = mesh(new THREE.BoxGeometry(len, 0.014, 0.01), edgeM, hud, V(x + 0.23 + len / 2, y, 0.2));
    const cap = etichetta(txt, 0.11, { col: '#2f5fb0', bordo: '#ffffff' }); cap.position.set(0, -0.23 - 0.1, -0.25); ic.g.add(cap);
    return { ic, line, f }; });
  // teschietto della dose letale, a destra dell'asta sopra il 1000
  function teschio() { const g = new THREE.Group(), osso = std(0xf4efe4, { roughness: 0.55 }), buio = std(0x2a2630, { roughness: 0.6 });
    mesh(new THREE.SphereGeometry(0.15, 32, 24), osso, g, V(0, 0.04, 0)).scale.set(1, 0.95, 0.9);
    mesh(new RoundedBoxGeometry(0.16, 0.08, 0.12, 3, 0.03), osso, g, V(0, -0.1, 0.01));
    [-1, 1].forEach(s => mesh(new THREE.SphereGeometry(0.042, 16, 12), buio, g, V(s * 0.055, 0.02, 0.118)).scale.set(1, 1.15, 0.5));
    const naso = mesh(new THREE.ConeGeometry(0.02, 0.035, 3), buio, g, V(0, -0.045, 0.13)); naso.rotation.z = Math.PI;
    for (let i = -1; i <= 1; i++) mesh(new THREE.BoxGeometry(0.008, 0.04, 0.01), buio, g, V(i * 0.035, -0.115, 0.072));
    g.rotation.y = -0.2; return g; }
  const letale = new THREE.Group(); letale.position.set(0, fracY(fOf(5000)), 0.06); asta.add(letale);
  mesh(new RoundedBoxGeometry(AW + 0.04, 0.03, 0.03, 2, 0.01), std(0x2a2630, { roughness: 0.5 }), letale);
  { const tk = teschio(); tk.scale.setScalar(0.62); tk.position.set(AW / 2 + 0.17, 0, 0.05); letale.add(tk);
    const cap = etichetta('dose letale', 0.11, { col: '#8a1020', bordo: '#ffffff', allinea: 's' }); cap.position.set(AW / 2 + 0.3, 0, 0.02); letale.add(cap); }
  // ---------------- B9: tre scudi
  // v3: in fila orizzontale (nota dell'autore), sopra l'acqua, sotto la ringhiera dove passa l'omino
  const scudi = [[-1.02, goccia], [0, blocco], [1.02, lastra]].map(([x, mk], i) => {
    const ic = I.icon(x, 0.75, 0.44), m = mk(); m.position.x = 0.06; m.scale.multiplyScalar(1.25); ic.c.add(m);
    const onde = Array.from({ length: 3 }, () => mesh(new THREE.TorusGeometry(0.16, 0.012, 6, 24, 1.3), new THREE.MeshBasicMaterial({ color: 0xffb020, transparent: true, opacity: 0, depthWrite: false }), ic.c));
    onde.forEach(o => { o.rotation.z = -0.65; });
    return { ic, onde, i }; });
  // ---------------- B11: bilancia con TAC e centrale
  const ic11 = I.icon(0, 0.85, 1.12), bil11 = makeBilancia(ic11.c);
  const tacG = tac(); tacG.scale.setScalar(0.85); bil11.pans[0].add(tacG);
  const cenG = centralina(); cenG.scale.setScalar(1.0); bil11.pans[1].add(cenG);
  // ---------------- B12: fusto con le frecce del riciclo
  const ic12 = I.icon(0, 1.45, 0.82), fu = creaFusto(); fu.g.scale.setScalar(0.42); fu.g.position.set(0, -0.2, 0); fu.g.rotation.set(0.12, -0.25, 0); ic12.c.add(fu.g);
  const giro = new THREE.Group(); giro.position.y = 0.0; ic12.c.add(giro); [0.3, 0.3 + 2.094, 0.3 + 4.189].forEach(a => giro.add(freccia(a)));
  const ALL = [ic5, ic11, ic12, ...sideIcons.map(s => s.ic), ...scudi.map(s => s.ic)];

  function aggiorna(t, tn) {
    // B5
    I.showIcon(ic5, pop(t, 26.1, 29.35));
    const caduta = smooth(ramp(t, T_PESO - 0.35, T_PESO));
    pesoG.position.y = 0.3 * (1 - caduta); pesoG.visible = t > T_PESO - 0.4; pesoG.scale.setScalar(0.85 * smooth(ramp(t, T_PESO - 0.4, T_PESO - 0.25)) + 0.001);
    const slam = ramp(t, T_PESO, T_PESO + 0.5);
    bil5.set(t < T_PESO ? 0.03 * Math.sin(tn * 2) : -0.42 * (1 - Math.exp(-slam * 6) * Math.cos(slam * 14)));
    // B7
    const sa = pop(t, 36.25, 43.45, 0.45, 0.35); asta.visible = sa > 0.001; asta.scale.setScalar(Math.max(0.001, sa));
    cover.scale.y = Math.max(0.001, 1 - smooth(ramp(t, 36.5, 37.6)));
    marks[0].hl.material.opacity = 0.9 * win(t, 37.1, 38.3, 0.25) * (0.7 + 0.3 * Math.sin(tn * 8));
    marks[1].hl.material.opacity = 0.6 * win(t, 37.5, 38.5, 0.25);
    veloM.opacity = 0.38 * smooth(ramp(t, 40.7, 41.5)) * (0.8 + 0.2 * Math.sin(tn * 3)) * (1 - ramp(t, 43.1, 43.45));
    sideIcons.forEach((s, i) => { const a = pop(t, 37.6 + i * 0.35, 43.45); /* v8: dal basso in alto, l'ultima (scorie fresche) a 39,0 */ I.showIcon(s.ic, a); s.line.visible = a > 0.3; s.line.scale.set(a, 1, 1); });
    { const a = pop(t, 39.5, 43.45, 0.3, 0.25); letale.visible = a > 0.001; letale.scale.setScalar(Math.max(0.001, a)); }
    // B9
    scudi.forEach(s => { const a = pop(t, 53.2 + s.i * 0.6, 55.45); I.showIcon(s.ic, a);
      s.onde.forEach((o, j) => { const ph = ((tn * 0.9 + j / 3) % 1), x = -0.34 + ph * 0.36; o.position.set(x, 0, 0.05); o.material.opacity = a > 0.5 ? Math.min(1, ph * 5) * (1 - smooth(ramp(ph, 0.72, 0.95))) : 0; }); });
    // B11
    I.showIcon(ic11, pop(t, 63.3, 69.7, 0.45, 0.35));
    bil11.set(0.2 * Math.sin(tn * 2.1) + 0.06 * Math.sin(tn * 3.3 + 1));
    // B12
    I.showIcon(ic12, 0);   // v3: la B12 non annuncia più la puntata 11
    giro.rotation.z = -tn * 1.2;
    // B10: contatore
    { const su = pop(t, 56.0, 63.0, 0.5, 0.35); cont.g.visible = su > 0.001; cont.g.scale.setScalar(1.45 * Math.max(0.001, su)); cont.g.rotation.y = 0.06 * Math.sin(tn * 0.8);
      const lg = 3 * (1 - smooth(ramp(t, 57.0, 62.2)));   // log10 della lettura: da 1000 a 1
      cont.ago(lg / 3 + 0.01 * Math.sin(tn * 13)); cont.spia.emissiveIntensity = 0.3 + 0.7 * (lg / 3) * (0.5 + 0.5 * Math.sin(tn * 12)); }
    I.centerIcons(ALL);
  }
  return { aggiorna, lampo: () => 0 };
}
