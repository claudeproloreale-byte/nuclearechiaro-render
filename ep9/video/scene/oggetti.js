// Puntata 9 — MODELLINI riusati in più scene (stile giocattolo, ma con i dettagli: l'autore ha chiesto geometrie non troppo semplici).
//   trifoglio(R, spessore)           simbolo della radioattività «morbido» (pale arrotondate, come la copertina 7)
//   creaFusto(o)                     fusto da 200 litri: corpo tornito con i bordi arrotolati, due cerchi di rinforzo, coperchio con i tappi,
//                                    simbolo sul fianco; o = { colore, ammaccato, simbolo }  → { g, corpo, mats }
//   pastigliaGeo(r, h)               pastiglia di combustibile con smussi e incavi alle facce
//   creaOmino(o)                     l'omino della puntata 7 (adulto giocattolo, maglietta arancione); o.casco: casco giallo da cantiere
//   guanto(), tuta(), filtro(), rottame(k)   rifiuti di basso e medio livello (B17)
import { THREE, V, std, basic, mesh, hash, glow, setSeed, rnd, smooth, clamp01 } from '/comune/base.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function trifoglio(R = 0.2, depth = 0.05, morbido = true) {
  const shapes = [], disc = new THREE.Shape(); disc.absarc(0, 0, R, 0, Math.PI * 2, false); shapes.push(disc);
  const r1 = 1.5 * R, r2 = 5 * R, half = Math.PI / 6;
  for (let k = 0; k < 3; k++) {
    const c = -Math.PI / 2 + k * 2 * Math.PI / 3, a0 = c - half, a1 = c + half, s = new THREE.Shape();
    if (!morbido) {
      s.moveTo(Math.cos(a0) * r1, Math.sin(a0) * r1); s.absarc(0, 0, r2, a0, a1, false); s.lineTo(Math.cos(a1) * r1, Math.sin(a1) * r1); s.absarc(0, 0, r1, a1, a0, true);
    } else {
      // pala con gli spigoli arrotondati: archi interno ed esterno raccordati da piccoli archi
      const rr = 0.32 * R, e0 = a0 + rr / r2, e1 = a1 - rr / r2, i0 = a0 + rr / r1, i1 = a1 - rr / r1;
      s.moveTo(Math.cos(i0) * (r1 + rr), Math.sin(i0) * (r1 + rr));
      s.lineTo(Math.cos(a0 + 0.02) * (r2 - rr), Math.sin(a0 + 0.02) * (r2 - rr));
      s.quadraticCurveTo(Math.cos(a0) * r2, Math.sin(a0) * r2, Math.cos(e0) * r2, Math.sin(e0) * r2);
      s.absarc(0, 0, r2, e0, e1, false);
      s.quadraticCurveTo(Math.cos(a1) * r2, Math.sin(a1) * r2, Math.cos(a1 - 0.02) * (r2 - rr), Math.sin(a1 - 0.02) * (r2 - rr));
      s.lineTo(Math.cos(i1) * (r1 + rr), Math.sin(i1) * (r1 + rr));
      s.quadraticCurveTo(Math.cos(a1) * r1, Math.sin(a1) * r1, Math.cos(i1) * r1, Math.sin(i1) * r1);
      s.absarc(0, 0, r1, i1, i0, true);
      s.quadraticCurveTo(Math.cos(a0) * r1, Math.sin(a0) * r1, Math.cos(i0) * (r1 + rr), Math.sin(i0) * (r1 + rr));
    }
    shapes.push(s);
  }
  const bev = depth * 0.35;
  const g = new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 4, curveSegments: 40 });
  g.translate(0, 0, -depth / 2); return g;
}

// ---------------- fusto: altezza 1, raggio 0,34 (in unità del modellino)
const DRUM_R = 0.34, DRUM_H = 1;
function drumProfile(aperto = false) {
  const p = [], R = DRUM_R, H = DRUM_H, push = (r, y) => p.push(new THREE.Vector2(r, y));
  push(0.001, 0.012); push(R - 0.03, 0.012); push(R - 0.012, 0.0); push(R + 0.008, 0.012); push(R + 0.012, 0.03); push(R, 0.045);   // bordo arrotolato in basso
  const hoop = (y) => { push(R, y - 0.035); push(R + 0.018, y - 0.02); push(R + 0.022, y); push(R + 0.018, y + 0.02); push(R, y + 0.035); };
  hoop(H * 0.33); hoop(H * 0.67);                                                                                                     // cerchi di rinforzo
  push(R, H - 0.045); push(R + 0.012, H - 0.03); push(R + 0.008, H - 0.012); push(R - 0.012, H);   // bordo in alto
  if (aperto) { push(R - 0.025, H - 0.006); }   // senza coperchio: la parete interna è un pezzo a parte
  else { push(R - 0.03, H - 0.012); push(0.001, H - 0.012); }
  return p;
}
// etichetta curva sul fianco: quadrato giallo con il bordo nero e il simbolo della radioattività (canvas)
let _labTex = null;
function etichettaTex() {
  if (_labTex) return _labTex;
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#ffd21f'; g.strokeStyle = '#1c1c22'; g.lineWidth = 14;
  const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  rr(10, 10, 236, 236, 22); g.fill(); g.stroke();
  g.fillStyle = '#1c1c22'; g.strokeStyle = '#1c1c22'; g.lineJoin = 'round'; g.lineWidth = 8;
  const cx = 128, cy = 132, R = 16;
  g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill();
  for (let k = 0; k < 3; k++) { const c0 = -Math.PI / 2 + k * 2 * Math.PI / 3, a0 = c0 - Math.PI / 6 + 0.06, a1 = c0 + Math.PI / 6 - 0.06;
    g.beginPath(); g.arc(cx, cy, 5 * R - 4, a0, a1); g.arc(cx, cy, 1.5 * R + 4, a1, a0, true); g.closePath(); g.fill(); g.stroke(); }
  _labTex = new THREE.CanvasTexture(c); _labTex.colorSpace = THREE.SRGBColorSpace; _labTex.anisotropy = 4; return _labTex;
}
// ruggine e graffi (canvas): bianco dove il fusto è pulito, si moltiplica per il giallo
let _rustTex = null;
function ruggineTex() {
  if (_rustTex) return _rustTex;
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1024, 512);
  setSeed(7311);
  for (let i = 0; i < 26; i++) {   // colature di ruggine che scendono dai bordi e dai cerchi
    const x = rnd() * 1024, y0 = [6, 170, 338][i % 3] + rnd() * 10, L = 30 + rnd() * 120, w = 3 + rnd() * 9;
    const gr = g.createLinearGradient(0, y0, 0, y0 + L); gr.addColorStop(0, 'rgba(130,62,22,0.75)'); gr.addColorStop(1, 'rgba(130,62,22,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(x - w, y0); g.quadraticCurveTo(x - w * 0.3, y0 + L * 0.6, x, y0 + L); g.quadraticCurveTo(x + w * 0.3, y0 + L * 0.6, x + w, y0); g.fill();
  }
  for (let i = 0; i < 40; i++) {   // macchie
    const x = rnd() * 1024, y = rnd() < 0.5 ? 470 + rnd() * 40 : rnd() * 512, r = 4 + rnd() * 18;
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(110,52,20,0.7)'); gr.addColorStop(1, 'rgba(110,52,20,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  g.strokeStyle = 'rgba(70,60,50,0.45)'; g.lineWidth = 1.5;   // graffi
  for (let i = 0; i < 60; i++) { const x = rnd() * 1024, y = rnd() * 512, a = (rnd() - 0.5) * 0.8, l = 8 + rnd() * 40; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  _rustTex = new THREE.CanvasTexture(c); _rustTex.colorSpace = THREE.SRGBColorSpace; _rustTex.anisotropy = 4; return _rustTex;
}
export function creaFusto(o = {}) {
  const { colore = 0xffc928, ammaccato = 0, simbolo = true, segni = 48, aperto = false, rovinato = false } = o;
  const g = new THREE.Group(), corpo = new THREE.Group(); g.add(corpo);
  const bodyM = std(colore, { roughness: rovinato ? 0.6 : 0.42, metalness: 0.25, ...(rovinato ? { map: ruggineTex() } : {}) }), darkM = std(0x2a2f3a, { roughness: 0.5 }), steelM = std(0xb8c0cc, { roughness: 0.35, metalness: 0.6 });
  const geo = new THREE.LatheGeometry(drumProfile(aperto), segni);
  if (ammaccato) {   // ammaccature: qualche avvallamento morbido sul fianco (il coperchio resta dritto)
    const P = geo.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(z, x), r = Math.hypot(x, z);
      if (r < 0.05 || y > 0.93 || y < 0.06) continue;
      let d = 0;
      [[0.3, 0.42, 0.05], [2.6, 0.22, 0.045], [-1.0, 0.8, 0.04]].forEach(([ac, yc, k]) => { const da = Math.atan2(Math.sin(a - ac), Math.cos(a - ac)); d += k * Math.exp(-(da * da) / 0.09 - ((y - yc) ** 2) / 0.012); });
      const s = 1 - ammaccato * d / r;
      P.setX(i, x * s); P.setZ(i, z * s);
    }
    geo.computeVertexNormals();
  }
  mesh(geo, bodyM, corpo);
  // coperchio: anello e due tappi filettati (uno grande, uno piccolo); se il fusto è aperto, l'interno è in ombra
  if (aperto) {
    mesh(new THREE.CylinderGeometry(DRUM_R - 0.025, DRUM_R - 0.025, DRUM_H - 0.07, segni, 1, true), std(0xc89a1e, { roughness: 0.6, side: THREE.BackSide }), corpo, V(0, 0.06 + (DRUM_H - 0.07) / 2, 0));
    mesh(new THREE.CircleGeometry(DRUM_R - 0.03, segni), std(0x5a4a1a, { roughness: 0.9 }), corpo, V(0, 0.07, 0)).rotation.x = -Math.PI / 2;
  }
  const lid = new THREE.Group(); lid.position.y = DRUM_H - 0.012; lid.visible = !aperto; corpo.add(lid);
  mesh(new THREE.TorusGeometry(DRUM_R - 0.06, 0.008, 6, 48), bodyM, lid).rotation.x = Math.PI / 2;
  [[0.17, 0.04, 0.055], [-0.19, -0.05, 0.035]].forEach(([x, z, r]) => {
    mesh(new THREE.CylinderGeometry(r * 1.3, r * 1.3, 0.012, 24), bodyM, lid, V(x, 0.006, z));
    const c = mesh(new THREE.CylinderGeometry(r, r, 0.03, 6), steelM, lid, V(x, 0.02, z)); c.rotation.y = 0.3;
  });
  // etichetta curva sul fianco, fra i due cerchi (davanti, verso +z)
  if (simbolo) {
    const w = 0.62, lab = mesh(new THREE.CylinderGeometry(DRUM_R + 0.004, DRUM_R + 0.004, 0.24, 32, 1, true, -w / 2, w), new THREE.MeshStandardMaterial({ map: etichettaTex(), roughness: 0.55, transparent: true, alphaTest: 0.5 }), corpo, V(0, 0.5, 0));
    lab.userData.etichetta = true;
  }
  g.userData.R = DRUM_R; g.userData.H = DRUM_H;
  return { g, corpo, mats: { bodyM, darkM, steelM } };
}

// ---------------- liquido verde che cola (B1): materiale lucido, colate affusolate aderenti al fianco con la goccia in fondo
//   che si allunga, si stacca e cade nella pozza; pozza dal bordo irregolare con le bolle; colata che trabocca dal bordo
export function creaColata(fusto, seed = 1) {
  const R = DRUM_R + 0.024, g = new THREE.Group(); fusto.corpo.add(g);
  const M = new THREE.MeshPhysicalMaterial({ color: 0x7cff3a, emissive: 0x2fb410, emissiveIntensity: 0.55, roughness: 0.08, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04 });
  setSeed(seed * 101);
  // pozza: forma irregolare estrusa con un bordo morbido
  const pz = new THREE.Shape(); { const N = 40; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, r = 0.42 + 0.08 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 5 + 2) + 0.03 * Math.sin(a * 9); const x = Math.cos(a) * r * 1.25, y = Math.sin(a) * r; i ? pz.lineTo(x, y) : pz.moveTo(x, y); } }
  const pozza = mesh(new THREE.ExtrudeGeometry(pz, { depth: 0.004, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.05, bevelSegments: 5, curveSegments: 40 }), M, g, V(0.05, 0.012, 0.38)); pozza.rotation.x = -Math.PI / 2; pozza.scale.set(1, 1, 0.8);
  const bolle = Array.from({ length: 6 }, (_, k) => { const m = mesh(new THREE.SphereGeometry(0.03, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), M, g, V(-0.25 + rnd() * 0.6, 0.02, 0.3 + rnd() * 0.35)); m.userData.ph = rnd(); return m; });
  const anelli = [];
  // colate: angoli sul davanti/lati (l'etichetta è a 0 = +z: le colate la evitano un po')
  const col = [[-0.62, 0.62], [0.5, 0.48], [1.05, 0.34], [-1.25, 0.4], [2.2, 0.55], [-2.3, 0.3]].map(([a, L], i) => {
    const h = new THREE.Group(); h.rotation.y = a; g.add(h);
    // colata che trabocca dal bordo: goccia schiacciata sul labbro del coperchio
    const lip = mesh(new THREE.SphereGeometry(0.045, 20, 12), M, h, V(0, 0.995, R - 0.02)); lip.scale.set(1.1, 0.35, 0.8);   // v6: gocce più piccole
    // filo affusolato (profilo tornito: largo in alto, sottile in mezzo), schiacciato contro il fianco
    const prof = [[0.001, 0], [0.032, -0.01], [0.026, -0.3], [0.02, -0.7], [0.017, -1], [0.001, -1.0]].map(([r, y]) => new THREE.Vector2(r, y));
    const filo = mesh(new THREE.LatheGeometry(prof, 16), M, h, V(0, 0.99, R)); filo.scale.set(0.8, L, 0.55);
    const goccia = mesh(new THREE.SphereGeometry(0.012, 16, 12), M, h); goccia.scale.set(1, 1.25, 0.85);
    const cade = mesh(new THREE.SphereGeometry(0.008, 12, 10), M, h); cade.scale.set(1, 1.4, 1);
    return { h, filo, goccia, cade, L, ph: rnd(), per: 13 + rnd() * 5, a };   // v10: molto più lente (liquido denso)
  });
  const glowG = glow(0x6cff40, g, 1.4); glowG.position.set(0, 0.25, 0.5);
  function aggiorna(tn, s = 1) {
    col.forEach(c => {
      // v12: la colata ha lunghezza fissa (prima ricresceva e a ogni ciclo si accorciava di colpo); la goccia in punta nasce
      //      piccola, si gonfia piano, si allunga, si stacca (u 0,86) e cade; poi rinasce da zero (niente goccia che ricompare grande)
      const u = ((tn / c.per) + c.ph) % 1, L = c.L; c.filo.scale.y = L;
      const sw = u < 0.86 ? 0.35 + 0.65 * smooth(u / 0.86) : u > 0.92 ? 0.35 * (u - 0.92) / 0.08 : 0;
      const al = u < 0.86 ? 1.15 + 0.5 * smooth(clamp01((u - 0.6) / 0.26)) : 1.15;
      c.goccia.position.set(0, 0.99 - L - 0.006 * al, R); c.goccia.scale.set(Math.max(0.01, sw), Math.max(0.01, sw * al), Math.max(0.01, sw * 0.85));
      c.goccia.visible = sw > 0.02;
      const f = clamp01((u - 0.86) / 0.06);
      c.cade.visible = u > 0.86 && u < 0.92; c.cade.position.set(0, (0.99 - L - 0.03) * (1 - f * f), R + 0.04 + f * 0.08);
    });
    bolle.forEach(b => { const q = (tn * 0.08 + b.userData.ph) % 1; b.scale.setScalar(Math.max(0.01, Math.sin(q * Math.PI) * (q < 0.92 ? 1 : 0)) * (0.6 + b.userData.ph)); });
    pozza.scale.set(1 + 0.015 * Math.sin(tn * 0.35), 1 + 0.015 * Math.sin(tn * 0.3 + 1), 0.8);
    M.emissiveIntensity = 0.55 * (0.94 + 0.06 * Math.sin(tn * 1.5)); glowG.material.opacity = 0.22 * s;
  }
  return { g, aggiorna };
}

// ---------------- pastiglia di combustibile: cilindro con gli spigoli smussati e un incavo leggero sulle due facce
export function pastigliaGeo(r = 0.5, h = 0.6, seg = 64) {
  // v5: profilo più semplice (incavo morbido + smusso), senza il gradino fra incavo e bordo che faceva una riga scura sulla faccia
  const c = r * 0.09, dish = r * 0.05, p = [], push = (x, y) => p.push(new THREE.Vector2(x, y));
  push(0.0005, h / 2 - dish); push(r * 0.4, h / 2 - dish * 0.75); push(r * 0.7, h / 2 - dish * 0.2); push(r - c, h / 2);
  push(r - c * 0.3, h / 2 - c * 0.3); push(r, h / 2 - c);
  push(r, -h / 2 + c); push(r - c * 0.3, -h / 2 + c * 0.3); push(r - c, -h / 2);
  push(r * 0.7, -h / 2 + dish * 0.2); push(r * 0.4, -h / 2 + dish * 0.75); push(0.0005, -h / 2 + dish);
  return new THREE.LatheGeometry(p, seg);
}

// ---------------- omino della puntata 7 (adulto giocattolo), con il casco giallo facoltativo
export function creaOmino(o = {}) {
  // o: { casco, costume (bagnante a torso nudo, costume a righe, scalzo), cuffia (cuffia da piscina), baffi, stupito }
  const skin = std(0xf6c9a2, { roughness: 0.7 }), shirt = o.costume ? skin : std(o.maglia ?? 0xff9a3c, { roughness: 0.7 }), pants = o.costume ? skin : std(0x3a5fa8, { roughness: 0.8 });
  const shoe = o.costume ? skin : std(0xe8504a, { roughness: 0.6 }), sole = std(0xf4f4f4, { roughness: 0.6 });
  const hairM = std(0x6b4226, { roughness: 0.8 }), dark = std(0x241c28, { roughness: 0.4 }), white = new THREE.MeshBasicMaterial({ color: 0xffffff });
  let trunks = null;
  if (o.costume) {   // costume a righe orizzontali bianche e blu
    const c = document.createElement('canvas'); c.width = 64; c.height = 64; const k = c.getContext('2d');
    for (let i = 0; i < 8; i++) { k.fillStyle = i % 2 ? '#ffffff' : '#2a55c8'; k.fillRect(0, i * 8, 64, 8); }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; trunks = std(0xffffff, { map: tx, roughness: 0.6 });
  }
  const man = new THREE.Group();
  const body = new THREE.Group(); man.add(body);
  const legs = [-1, 1].map(sd => { const p = new THREE.Group(); p.position.set(sd * 0.14, 1.0, 0); body.add(p);
    mesh(new THREE.CapsuleGeometry(0.11, 0.7, 6, 16), pants, p, V(0, -0.46, 0));
    const f = mesh(new THREE.SphereGeometry(0.13, 16, 12), shoe, p, V(0, -0.9, 0.07)); f.scale.set(0.95, 0.6, 1.5);
    if (!o.costume) { const s2 = mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.03, 16), sole, p, V(0, -0.97, 0.07)); s2.scale.set(0.95, 1, 1.5); }
    if (o.costume) mesh(new THREE.CylinderGeometry(0.135, 0.13, 0.2, 20), trunks, p, V(0, -0.06, 0));   // gamba del costume
    return p; });
  mesh(new THREE.CapsuleGeometry(0.29, 0.58, 8, 24), shirt, body, V(0, 1.47, 0));
  if (!o.costume) {
    mesh(new THREE.CylinderGeometry(0.27, 0.29, 0.18, 24), pants, body, V(0, 1.06, 0));
    mesh(new THREE.TorusGeometry(0.275, 0.018, 8, 32), std(0x2b3a66), body, V(0, 1.12, 0)).rotation.x = Math.PI / 2;   // cintura
    mesh(new THREE.TorusGeometry(0.13, 0.03, 8, 24), shirt, body, V(0, 1.98, 0)).rotation.x = Math.PI / 2;   // colletto
  } else {
    mesh(new THREE.CylinderGeometry(0.3, 0.29, 0.26, 28), trunks, body, V(0, 1.06, 0));
    const pancia = mesh(new THREE.SphereGeometry(0.27, 24, 16), skin, body, V(0, 1.3, 0.07)); pancia.scale.set(1, 0.9, 0.9);
    [-1, 1].forEach(sd => mesh(new THREE.SphereGeometry(0.02, 8, 6), std(0xd89a80), body, V(sd * 0.12, 1.62, 0.27)));
  }
  mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.2, 16), skin, body, V(0, 2.07, 0));
  const arms = [-1, 1].map(sd => { const p = new THREE.Group(); p.position.set(sd * 0.35, 1.86, 0); p.rotation.z = sd * 0.1; body.add(p);
    mesh(new THREE.CapsuleGeometry(0.085, 0.62, 6, 16), shirt, p, V(0, -0.38, 0));
    mesh(new THREE.SphereGeometry(0.09, 16, 12), skin, p, V(0, -0.8, 0)); return p; });
  const head = new THREE.Group(); head.position.set(0, 2.36, 0); head.scale.setScalar(0.66); body.add(head);
  mesh(new THREE.SphereGeometry(0.46, 40, 30), skin, head);
  if (o.cuffia) {   // cuffia da piscina rossa e lucida, con una riga bianca
    const capM = std(0xe8403a, { roughness: 0.18, metalness: 0.05 }), c = mesh(new THREE.SphereGeometry(0.49, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.52), capM, head); c.rotation.x = -0.25;
    const r = mesh(new THREE.TorusGeometry(0.49, 0.012, 6, 48, Math.PI), std(0xffffff, { roughness: 0.3 }), head); r.rotation.y = Math.PI / 2; r.rotation.x = -0.25;
  } else if (!o.casco) { const h = mesh(new THREE.SphereGeometry(0.485, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.42), hairM, head); h.rotation.x = -0.32;
    [-0.2, 0, 0.2].forEach(x => { const c = mesh(new THREE.SphereGeometry(0.12, 14, 10), hairM, head, V(x, 0.36 - Math.abs(x) * 0.3, 0.3)); c.scale.set(1.2, 0.6, 0.8); }); }
  else {
    // casco giallo da cantiere: calotta con la cresta in mezzo, tesa tutto intorno un po' più lunga davanti
    const yel = std(0xffc928, { roughness: 0.35, metalness: 0.1 }), c = new THREE.Group(); c.position.y = 0.12; c.rotation.x = -0.12; head.add(c);
    mesh(new THREE.SphereGeometry(0.52, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.5), yel, c);
    const cr = mesh(new THREE.CapsuleGeometry(0.06, 0.62, 6, 16), yel, c, V(0, 0.38, 0)); cr.rotation.x = Math.PI / 2; cr.scale.set(1, 1, 0.9);
    const brim = mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.035, 40), yel, c, V(0, 0.0, 0.07)); brim.scale.set(1, 1, 1.12);
    mesh(new THREE.TorusGeometry(0.505, 0.022, 8, 40), std(0xe0a810, { roughness: 0.4 }), c, V(0, 0.02, 0)).rotation.x = Math.PI / 2;
  }
  [-1, 1].forEach(sd => mesh(new THREE.SphereGeometry(0.09, 12, 10), skin, head, V(sd * 0.45, 0, 0)));
  const eyes = [-1, 1].map(sd => { const e = new THREE.Group(); e.position.set(sd * 0.16, 0.02, 0.42); head.add(e);
    const b = mesh(new THREE.SphereGeometry(0.05, 16, 12), dark, e); b.scale.set(1, 1.15, 0.5);
    mesh(new THREE.SphereGeometry(0.018, 8, 6), white, e, V(0.02, 0.03, 0.03)); return e; });
  const brows = [-1, 1].map(sd => { const b = mesh(new THREE.CapsuleGeometry(0.016, 0.08, 4, 8), hairM, head, V(sd * 0.16, 0.15, 0.43)); b.rotation.z = Math.PI / 2 - sd * 0.12; return b; });
  const smile = mesh(new THREE.TorusGeometry(0.07, 0.016, 8, 20, Math.PI), dark, head, V(0, -0.13, 0.43)); smile.rotation.z = Math.PI;
  if (o.baffi) [-1, 1].forEach(sd => { const b = mesh(new THREE.CapsuleGeometry(0.03, 0.12, 6, 12), hairM, head, V(sd * 0.075, -0.06, 0.44)); b.rotation.z = Math.PI / 2 + sd * 0.35; const t = mesh(new THREE.SphereGeometry(0.03, 10, 8), hairM, head, V(sd * 0.15, -0.03, 0.42)); });
  if (o.stupito) {   // bocca a "O", sopracciglia alte, occhi grandi, mani sulle guance
    smile.visible = false;
    const oh = mesh(new THREE.TorusGeometry(0.05, 0.016, 8, 24), dark, head, V(0, -0.17, 0.425)); oh.scale.set(0.85, 1.15, 1);
    mesh(new THREE.CircleGeometry(0.045, 20), std(0x7a2a30), head, V(0, -0.17, 0.42)).scale.set(0.85, 1.15, 1);
    eyes.forEach(e => e.scale.setScalar(1.35)); brows.forEach((b, i) => { b.position.y = 0.23; b.rotation.z = Math.PI / 2 + (i ? -0.3 : 0.3); });
    arms.forEach((a, i) => { const sd = i ? 1 : -1; a.rotation.set(-2.35, 0, -sd * 0.55); });
  }
  [-1, 1].forEach(sd => { const c = glow(0xff7f98, head, 0.2); c.position.set(sd * 0.26, -0.08, 0.44); c.material.opacity = 0.2; });
  // passo: fase ph (radianti), walking 0..1
  function passo(ph, walking) {
    const sw = 0.55 * walking * Math.sin(ph);
    legs[0].rotation.x = sw; legs[1].rotation.x = -sw; arms[0].rotation.x = -sw * 0.8; arms[1].rotation.x = sw * 0.8;
    head.rotation.z = 0.06 * walking * Math.sin(ph); body.position.y = 0.05 * walking * Math.abs(Math.sin(ph));
  }
  return { g: man, body, head, arms, legs, eyes, brows, smile, passo };
}

// ---------------- rifiuti di basso e medio livello (B17), alti circa 0,3–0,5
const metalM = std(0xa9b4c2, { roughness: 0.35, metalness: 0.65 }), rustM = std(0x9a6a4a, { roughness: 0.8, metalness: 0.2 });
// stropicciature: sposta i vertici lungo la normale con un rumore a onde (tessuti e gomma)
function stropiccia(geo, k = 0.01, f = 30, seed = 1) {
  geo.computeVertexNormals(); const P = geo.attributes.position, N = geo.attributes.normal;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i);
    const d = k * (Math.sin(x * f + seed) * Math.sin(y * f * 0.7 + 2 * seed) + 0.6 * Math.sin((x + z) * f * 1.7 + y * 9 + seed));
    P.setXYZ(i, x + N.getX(i) * d, y + N.getY(i) * d, z + N.getZ(i) * d); }
  geo.computeVertexNormals(); return geo;
}
// guanto di nitrile blu: palmo schiacciato, quattro dita affusolate un po' piegate e aperte a ventaglio, pollice di lato, polsino arrotolato
const nitrile = new THREE.MeshPhysicalMaterial({ color: 0x4a86e8, roughness: 0.45, clearcoat: 0.4, clearcoatRoughness: 0.5 });
export function guanto(seed = 1) {
  const g = new THREE.Group();
  const palm = mesh(stropiccia(new THREE.SphereGeometry(0.1, 28, 20), 0.003, 60, seed), nitrile, g, V(0, 0.06, 0)); palm.scale.set(1.0, 1.15, 0.42);
  [[-0.066, 0.1, 0.16], [-0.022, 0.12, 0.05], [0.022, 0.115, -0.05], [0.064, 0.09, -0.16]].forEach(([x, L, a], i) => {
    const f = new THREE.Group(); f.position.set(x, 0.16, 0); f.rotation.z = -a * 0.9; f.rotation.x = 0.25 + 0.12 * Math.sin(seed + i); g.add(f);
    const ph = mesh(new THREE.CapsuleGeometry(0.023, L * 0.55, 6, 14), nitrile, f, V(0, L * 0.3, 0)); ph.scale.set(1, 1, 0.85);
    const tip = new THREE.Group(); tip.position.set(0, L * 0.6, 0); tip.rotation.x = 0.35; f.add(tip);
    mesh(new THREE.CapsuleGeometry(0.021, L * 0.35, 6, 14), nitrile, tip, V(0, L * 0.2, 0)).scale.set(1, 1, 0.85);
  });
  const th = new THREE.Group(); th.position.set(-0.09, 0.03, 0.01); th.rotation.z = 0.95; g.add(th);
  mesh(new THREE.CapsuleGeometry(0.026, 0.08, 6, 14), nitrile, th, V(0, 0.05, 0)).scale.set(1, 1, 0.85);
  mesh(new THREE.CylinderGeometry(0.085, 0.072, 0.12, 28, 1, true), new THREE.MeshPhysicalMaterial({ color: 0x4a86e8, roughness: 0.45, side: THREE.DoubleSide }), g, V(0, -0.1, 0)).scale.set(1, 1, 0.6);
  const roll = mesh(new THREE.TorusGeometry(0.086, 0.011, 8, 28), nitrile, g, V(0, -0.16, 0)); roll.rotation.x = Math.PI / 2; roll.scale.set(1, 0.6, 1);
  return g;
}
// tuta protettiva bianca (tipo Tyvek) vuota e afflosciata: busto, cappuccio con l'apertura del viso e l'elastico, braccia e gambe
// in due pezzi piegati ai gomiti e alle ginocchia, polsini e caviglie con l'elastico grigio, cerniera; tutto stropicciato. Alta circa 0,8
const tyvek = new THREE.MeshStandardMaterial({ color: 0xf6f8fc, roughness: 0.82 }), elast = std(0x8a96a8, { roughness: 0.7 }), zipM = std(0xb8c0cc, { roughness: 0.4, metalness: 0.4 });
export function tuta(seed = 1) {
  const g = new THREE.Group(), cap = (r, l, k = 1) => stropiccia(new THREE.CapsuleGeometry(r, l, 8, 20), 0.006 * k, 38, seed + l * 10);
  const busto = mesh(cap(0.12, 0.24, 1.2), tyvek, g, V(0, 0.38, 0)); busto.scale.set(1.15, 1, 0.62);
  // pieghe orizzontali sulla pancia
  [0.27, 0.33].forEach((y, i) => { const f = mesh(new THREE.TorusGeometry(0.128, 0.008, 6, 24, Math.PI), tyvek, g, V(0, y, 0.0)); f.scale.set(1.12, 0.62, 0.62); f.rotation.set(0, 0, i * 0.08); });
  // cappuccio afflosciato all'indietro
  const hood = new THREE.Group(); hood.position.set(0, 0.6, -0.02); hood.rotation.x = -0.35; g.add(hood);
  mesh(stropiccia(new THREE.SphereGeometry(0.09, 24, 18), 0.006, 40, seed), tyvek, hood).scale.set(1, 1.08, 0.85);
  const face = mesh(new THREE.CircleGeometry(0.045, 24), std(0x4a505c, { roughness: 0.9 }), hood, V(0, 0.0, 0.074)); face.scale.set(0.9, 1.2, 1);
  mesh(new THREE.TorusGeometry(0.048, 0.008, 6, 24), elast, hood, V(0, 0.0, 0.072)).scale.set(0.9, 1.2, 1);
  mesh(new THREE.BoxGeometry(0.012, 0.26, 0.006), zipM, g, V(0, 0.4, 0.078));
  mesh(new THREE.BoxGeometry(0.02, 0.03, 0.01), zipM, g, V(0, 0.52, 0.08));
  // arto in due pezzi: [spalla/anca, direzione, piega, lunghezze, raggio, polsino]
  const arto = (pos, rx, rz, piega, L1, L2, r, polso) => {
    const a = new THREE.Group(); a.position.copy(pos); a.rotation.set(rx, 0, rz); g.add(a);
    mesh(cap(r, L1), tyvek, a, V(0, -L1 / 2 - r * 0.6, 0));
    const b = new THREE.Group(); b.position.set(0, -L1 - r * 0.8, 0); b.rotation.x = piega; a.add(b);
    mesh(cap(r * 0.92, L2), tyvek, b, V(0, -L2 / 2 - r * 0.4, 0));
    const c = mesh(new THREE.TorusGeometry(r * 0.85, 0.009, 6, 18), elast, b, V(0, -L2 - r * 0.7, 0)); c.rotation.x = Math.PI / 2;
    if (polso) mesh(new THREE.CircleGeometry(r * 0.75, 16), std(0x4a505c), b, V(0, -L2 - r * 0.72, 0)).rotation.x = Math.PI / 2;
  };
  arto(V(-0.15, 0.5, 0), 0.3, -0.7, -0.9, 0.13, 0.12, 0.042, true);
  arto(V(0.15, 0.5, 0), -0.2, 0.9, 0.6, 0.13, 0.12, 0.042, true);
  arto(V(-0.065, 0.2, 0), 0.25, -0.12, 0.5, 0.17, 0.16, 0.055, false);
  arto(V(0.065, 0.2, 0), -0.4, 0.25, 0.9, 0.17, 0.16, 0.055, false);
  return g;
}
export function filtro() {
  const g = new THREE.Group(), frame = std(0x8a96a8, { roughness: 0.45, metalness: 0.5 }), media = std(0xe9e2c8, { roughness: 0.9 });
  mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.025, 32), frame, g, V(0, 0.16, 0)); mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.025, 32), frame, g, V(0, -0.16, 0));
  for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, f = mesh(new THREE.BoxGeometry(0.008, 0.3, 0.05), media, g, V(Math.cos(a) * 0.1, 0, Math.sin(a) * 0.1)); f.rotation.y = -a; }   // pieghe
  mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 20), std(0x2a2f3a), g, V(0, 0.175, 0));
  return g;
}
export function rottame(k = 0) {
  const g = new THREE.Group();
  if (k % 3 === 0) {   // gomito di tubo con le flange
    mesh(new THREE.TorusGeometry(0.13, 0.04, 14, 24, Math.PI / 2), metalM, g);
    [[0.13, 0, Math.PI / 2], [0, 0.13, 0]].forEach(([x, y, r]) => { const f = mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.02, 20), metalM, g, V(x, y, 0)); f.rotation.z = r;
      for (let b = 0; b < 6; b++) { const a = b / 6 * Math.PI * 2, bolt = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.03, 6), std(0x5a6270), f, V(Math.cos(a) * 0.052, 0, Math.sin(a) * 0.052)); } });
  } else if (k % 3 === 1) {   // spezzone di trave a doppia T
    const s = new THREE.Shape(), w = 0.07, h = 0.09, t = 0.016;
    s.moveTo(-w, -h); s.lineTo(w, -h); s.lineTo(w, -h + t); s.lineTo(t / 2, -h + t); s.lineTo(t / 2, h - t); s.lineTo(w, h - t); s.lineTo(w, h); s.lineTo(-w, h); s.lineTo(-w, h - t); s.lineTo(-t / 2, h - t); s.lineTo(-t / 2, -h + t); s.lineTo(-w, -h + t); s.closePath();
    const b = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.34, bevelEnabled: false }), rustM, g); b.position.z = -0.17; b.rotation.y = 0.4;
  } else {   // valvola a saracinesca con il volantino
    mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.26, 20), metalM, g).rotation.z = Math.PI / 2;
    mesh(new THREE.SphereGeometry(0.075, 20, 14), metalM, g);
    mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.16, 8), metalM, g, V(0, 0.1, 0));
    const wh = mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 24), std(0xd8403a, { roughness: 0.5 }), g, V(0, 0.18, 0)); wh.rotation.x = Math.PI / 2;
    [0, 1].forEach(i => { const sp = mesh(new THREE.BoxGeometry(0.12, 0.01, 0.01), std(0xd8403a), g, V(0, 0.18, 0)); sp.rotation.y = i * Math.PI / 2; });
  }
  return g;
}

// v6: zoom unico e continuo (nota sulla v5): un solo movimento lungo una curva morbida che passa per i punti dati, con velocità costante
//     (lunghezza d'arco) e solo la partenza addolcita; arriva al lampo ancora in movimento
export function zoomUnico(t0, t1, keys) {
  const P = new THREE.CatmullRomCurve3(keys.map(k => V(k[0], k[1], k[2]))), G = new THREE.CatmullRomCurve3(keys.map(k => V(k[3], k[4], k[5]))), a = 0.35;
  const e = u => u < a ? u * u / (2 * a * (1 - a / 2)) : (u - a / 2) / (1 - a / 2);
  return t => { const u = e(Math.min(1, Math.max(0, (t - t0) / (t1 - t0)))), p = P.getPointAt(u), g = G.getPointAt(u); return [p.x, p.y, p.z, g.x, g.y, g.z]; };
}

// ---------------- v10: contatore di radiazioni analogico (B9), largo circa 1: cassa gialla e nera con la maniglia, quadrante bianco
//   con l'arco diviso in tre fasce LOW (verde), MEDIUM (gialla), HIGH (rossa), tacche, lancetta con il perno, vetro, due manopole.
//   Scritte LOW / MEDIUM / HIGH chieste dall'autore. → { g, ago(v) } con v da 0 (inizio scala) a 1 (fondo scala)
export function creaContatore() {
  const g = new THREE.Group(), cassaM = std(0xe0662a, { roughness: 0.45 })   /* v11: arancione (non giallo né verde) */, neroM = std(0x23262e, { roughness: 0.5 }), metM = std(0xc8d0da, { metalness: 0.7, roughness: 0.3 });
  mesh(new RoundedBoxGeometry(1.0, 0.82, 0.3, 5, 0.08), cassaM, g, V(0, 0, 0));
  mesh(new RoundedBoxGeometry(0.88, 0.62, 0.04, 4, 0.03), neroM, g, V(0, 0.06, 0.145));   // cornice del quadrante
  // maniglia: tubo ad arco con i due attacchi
  const man = new THREE.CatmullRomCurve3([V(-0.34, 0.41, 0), V(-0.3, 0.58, 0), V(0, 0.64, 0), V(0.3, 0.58, 0), V(0.34, 0.41, 0)]);
  mesh(new THREE.TubeGeometry(man, 40, 0.035, 12), neroM, g);
  [-0.34, 0.34].forEach(x => mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.05, 16), neroM, g, V(x, 0.42, 0)));
  // quadrante (canvas): arco a tre fasce, tacche, scritte
  const c = document.createElement('canvas'); c.width = 800; c.height = 560; const k = c.getContext('2d');
  k.fillStyle = '#f7f5ee'; k.fillRect(0, 0, 800, 560);
  const CX = 400, CY = 500, R = 300, A0 = Math.PI * (1 + 0.2), A1 = Math.PI * (2 - 0.2);   // arco da sinistra a destra
  [['#3fbf5a', 0, 1 / 3], ['#f2c230', 1 / 3, 2 / 3], ['#e2483a', 2 / 3, 1]].forEach(([col, a, b]) => { k.strokeStyle = col; k.lineWidth = 46; k.beginPath(); k.arc(CX, CY, R, A0 + (A1 - A0) * a, A0 + (A1 - A0) * b); k.stroke(); });
  k.strokeStyle = '#23262e'; k.lineWidth = 4; k.beginPath(); k.arc(CX, CY, R - 30, A0, A1); k.stroke();
  for (let i = 0; i <= 30; i++) { const a = A0 + (A1 - A0) * i / 30, l = i % 5 ? 18 : 34; k.lineWidth = i % 5 ? 3 : 6;
    k.beginPath(); k.moveTo(CX + Math.cos(a) * (R - 30), CY + Math.sin(a) * (R - 30)); k.lineTo(CX + Math.cos(a) * (R - 30 - l), CY + Math.sin(a) * (R - 30 - l)); k.stroke(); }
  // scritte fuori dall'arco, lungo la curva (dentro si accavallavano con le tacche)
  k.fillStyle = '#23262e'; k.font = '700 54px Poppins'; k.textAlign = 'center'; k.textBaseline = 'middle';
  [['LOW', 1 / 6], ['MEDIUM', 1 / 2], ['HIGH', 5 / 6]].forEach(([s, v]) => { const a = A0 + (A1 - A0) * v, r = R + 62; k.save(); k.translate(CX + Math.cos(a) * r, CY + Math.sin(a) * r); k.rotate(a + Math.PI / 2); k.fillText(s, 0, 0); k.restore(); });
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  mesh(new THREE.PlaneGeometry(0.8, 0.56), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.6 }), g, V(0, 0.06, 0.168));
  // lancetta: perno al centro dell'arco (in basso nel quadrante), lunga quasi fino alle fasce
  const PY = 0.06 - 0.28 + (560 - 500) / 560 * 0.56, perno = new THREE.Group(); perno.position.set(0, PY, 0.18); g.add(perno);
  const ago = mesh(new THREE.BoxGeometry(0.014, 0.27, 0.006), std(0xd0302a, { roughness: 0.4 }), perno, V(0, 0.135, 0));
  mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 20), neroM, perno, V(0, 0, 0.005)).rotation.x = Math.PI / 2;
  // vetro
  const vetro = mesh(new THREE.PlaneGeometry(0.8, 0.56), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, roughness: 0.05, clearcoat: 1, depthWrite: false }), g, V(0, 0.06, 0.2)); vetro.renderOrder = 3;
  // fascia sotto il quadrante con due manopole e una spia
  [-0.3, 0.3].forEach(x => { const m = mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.05, 24), neroM, g, V(x, -0.32, 0.16)); m.rotation.x = Math.PI / 2;
    mesh(new THREE.BoxGeometry(0.012, 0.07, 0.01), metM, g, V(x, -0.32, 0.19)); });
  mesh(new THREE.SphereGeometry(0.03, 16, 12), new THREE.MeshStandardMaterial({ color: 0xff5a4a, emissive: 0xe0302a, emissiveIntensity: 0.8 }), g, V(0, -0.32, 0.16));
  const ANG = (Math.PI * 0.6);   // l'arco va da −54° a +54° rispetto alla verticale
  function setAgo(v) { perno.rotation.z = ANG / 2 - ANG * v; }
  setAgo(0);
  return { g, ago: setAgo };
}
