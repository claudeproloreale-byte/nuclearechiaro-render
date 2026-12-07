// Puntata 11 — MODELLINI riusati in più scene.
//   creaFusto(o)           fusto da 200 litri della puntata 9/10 (cerchi di rinforzo, tappi, etichetta col simbolo)
//   creaElemento(rodM)     elemento di combustibile 6×6 della piscina (puntate 9–10), alto 1,8, largo 0,42
//   pastigliaGeo(r, h)     pastiglia di combustibile tornita, bordi smussati, incavi leggeri sulle facce
//   creaCilindroVetro(o)   contenitore d'acciaio inox dei rifiuti vetrificati (corpo, spalla, collo, coperchio);
//                          o.taglio: metà davanti trasparente, si vede il vetro dentro → { g, fill(u), colore(u), lid, shell }
//   creaContenitoreRame()  contenitore di rame del deposito finlandese (cilindro con coperchio saldato)
//   bandieraTex(tipo)      tessuto delle bandiere: 'it', 'fr', 'fi', 'uk'
//   creaBandiera(tipo, s)  asta con la bandiera che sventola → { g, update(tn) }
//   freccia(a0, r, m)      freccia curva verde del riciclo (arco di toro con la punta)
import { THREE, V, std, basic, mesh, glow } from '/comune/base.js';

const DRUM_R = 0.34, DRUM_H = 1;
function drumProfile() {
  const p = [], R = DRUM_R, H = DRUM_H, push = (r, y) => p.push(new THREE.Vector2(r, y));
  push(0.001, 0.012); push(R - 0.03, 0.012); push(R - 0.012, 0.0); push(R + 0.008, 0.012); push(R + 0.012, 0.03); push(R, 0.045);
  const hoop = y => { push(R, y - 0.035); push(R + 0.018, y - 0.02); push(R + 0.022, y); push(R + 0.018, y + 0.02); push(R, y + 0.035); };
  hoop(H * 0.33); hoop(H * 0.67);
  push(R, H - 0.045); push(R + 0.012, H - 0.03); push(R + 0.008, H - 0.012); push(R - 0.012, H);
  push(R - 0.03, H - 0.012); push(0.001, H - 0.012);
  return p;
}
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
export function creaFusto(o = {}) {
  const { colore = 0xffc928, simbolo = true, segni = 48 } = o;
  const g = new THREE.Group(), corpo = new THREE.Group(); g.add(corpo);
  const bodyM = std(colore, { roughness: 0.42, metalness: 0.25 }), steelM = std(0xb8c0cc, { roughness: 0.35, metalness: 0.6 });
  mesh(new THREE.LatheGeometry(drumProfile(), segni), bodyM, corpo);
  const lid = new THREE.Group(); lid.position.y = DRUM_H - 0.012; corpo.add(lid);
  mesh(new THREE.TorusGeometry(DRUM_R - 0.06, 0.008, 6, 48), bodyM, lid).rotation.x = Math.PI / 2;
  [[0.17, 0.04, 0.055], [-0.19, -0.05, 0.035]].forEach(([x, z, r]) => {
    mesh(new THREE.CylinderGeometry(r * 1.3, r * 1.3, 0.012, 24), bodyM, lid, V(x, 0.006, z));
    mesh(new THREE.CylinderGeometry(r, r, 0.03, 6), steelM, lid, V(x, 0.02, z)).rotation.y = 0.3;
  });
  if (simbolo) {
    const w = 0.62;
    mesh(new THREE.CylinderGeometry(DRUM_R + 0.004, DRUM_R + 0.004, 0.24, 32, 1, true, -w / 2, w), new THREE.MeshStandardMaterial({ map: etichettaTex(), roughness: 0.55, transparent: true, alphaTest: 0.5 }), corpo, V(0, 0.5, 0));
  }
  return { g, corpo, mats: { bodyM, steelM } };
}

// ---------------- elemento di combustibile (piscina delle puntate 9–10)
export function creaElemento(rodM, L = 1.8) {
  const g = new THREE.Group(), steel = std(0xc8d2de, { metalness: 0.6, roughness: 0.3 }), S = 0.42;
  const rods = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.024, 0.024, L - 0.24, 10), rodM, 36); g.add(rods);
  { const m = new THREE.Matrix4(); let k = 0; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { m.makeTranslation(-0.175 + i * 0.07, 0, -0.175 + j * 0.07); rods.setMatrixAt(k++, m); } }
  const ys = L > 1 ? [-0.6, -0.2, 0.2, 0.6].map(y => y * L / 1.8) : [0];
  ys.forEach(y => { [-1, 1].forEach(s => { mesh(new THREE.BoxGeometry(S, 0.06, 0.012), steel, g, V(0, y, s * S / 2)); mesh(new THREE.BoxGeometry(0.012, 0.06, S), steel, g, V(s * S / 2, y, 0)); }); });
  if (L > 1) {
    mesh(new THREE.BoxGeometry(S + 0.02, 0.1, S + 0.02), steel, g, V(0, L / 2 - 0.08, 0));
    [-1, 1].forEach(s => mesh(new THREE.BoxGeometry(0.04, 0.12, S), steel, g, V(s * 0.17, L / 2 + 0.02, 0)));
    mesh(new THREE.BoxGeometry(S + 0.02, 0.1, S + 0.02), steel, g, V(0, -L / 2 + 0.08, 0));
    [-1, 1].forEach(a => [-1, 1].forEach(b => mesh(new THREE.BoxGeometry(0.05, 0.08, 0.05), steel, g, V(a * 0.17, -L / 2 - 0.02, b * 0.17))));
  }
  return g;
}

// ---------------- pastiglia: cilindro con lo smusso e le facce appena incavate (tornita, niente scalini)
export function pastigliaGeo(r = 0.36, h = 0.4) {
  const p = [], c = 0.04 * r / 0.36 * 2, d = 0.02 * r / 0.36;
  p.push(new THREE.Vector2(0.001, h / 2 - d));
  for (let i = 1; i <= 6; i++) { const u = i / 6; p.push(new THREE.Vector2((r - c) * u, h / 2 - d * (1 - u * u))); }
  for (let i = 1; i <= 5; i++) { const a = i / 5 * Math.PI / 2; p.push(new THREE.Vector2(r - c + c * Math.sin(a), h / 2 - c + c * Math.cos(a))); }
  for (let i = 1; i <= 5; i++) { const a = i / 5 * Math.PI / 2; p.push(new THREE.Vector2(r - c + c * Math.cos(a), -h / 2 + c - c * Math.sin(a))); }
  for (let i = 5; i >= 0; i--) { const u = i / 6; p.push(new THREE.Vector2(Math.max(0.001, (r - c) * u), -h / 2 + d * (1 - u * u))); }
  return new THREE.LatheGeometry(p, 48);
}

// ---------------- contenitore dei rifiuti vetrificati: corpo cilindrico, spalla, collo, coperchio saldato
//   unità: raggio 0,32, alto 1,25 (come il contenitore di La Hague, 1,3 m × 0,43 m, in scala libera)
export function creaCilindroVetro(o = {}) {
  const R = 0.32, Hb = 1.0, g = new THREE.Group();
  const prof = [[0.001, 0], [R - 0.03, 0], [R, 0.03], [R, Hb], [R - 0.02, Hb + 0.04], [0.17, Hb + 0.14], [0.13, Hb + 0.17], [0.13, Hb + 0.25], [0.001, Hb + 0.25]].map(([r, y]) => new THREE.Vector2(r, y));
  const steelO = { color: 0xd6dde6, metalness: 0.65, roughness: 0.28 };
  const shell = o.taglio
    ? new THREE.MeshStandardMaterial({ ...steelO, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide })
    : new THREE.MeshStandardMaterial(steelO);
  const body = mesh(new THREE.LatheGeometry(prof, 48), shell, g); body.renderOrder = 5;
  // riflesso verticale
  mesh(new THREE.PlaneGeometry(0.05, Hb * 0.9), basic(0xffffff, { transparent: true, opacity: o.taglio ? 0.25 : 0.4, depthWrite: false }), g, V(-0.12, Hb * 0.5, R * 0.95)).rotation.y = -0.38;
  // fasce di rinforzo in basso e sotto la spalla
  [0.06, Hb - 0.05].forEach(y => mesh(new THREE.TorusGeometry(R + 0.004, 0.012, 8, 48), std(0xbac4d0, { metalness: 0.7, roughness: 0.3 }), g, V(0, y, 0)).rotation.x = Math.PI / 2);
  // vetro dentro (cresce con fill(u)): incandescente arancione → bruno-verde lucido quando si raffredda
  const glassM = new THREE.MeshStandardMaterial({ color: 0x2c3a30, roughness: 0.15, metalness: 0.1, emissive: 0xff7a20, emissiveIntensity: 0 });
  const geo = new THREE.CylinderGeometry(R - 0.025, R - 0.025, 1, 40); geo.translate(0, 0.5, 0);
  const vetro = mesh(geo, glassM, g, V(0, 0.02, 0)); vetro.scale.y = 0.001; vetro.visible = !!o.taglio || !!o.pieno;
  if (o.pieno) vetro.scale.y = Hb * 0.88;
  const lid = mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.06, 32), std(0xc8d0da, { metalness: 0.7, roughness: 0.3 }), g, V(0, Hb + 0.28, 0));
  const HOT = new THREE.Color(0xffa050), COLD = new THREE.Color(0x2c3a30);
  return {
    g, shell, lid, vetro, R, H: Hb + 0.25,
    fill(u) { vetro.scale.y = Math.max(0.001, u * Hb * 0.88); vetro.visible = u > 0.002; },
    colore(caldo) { glassM.emissiveIntensity = 1.3 * caldo; glassM.color.copy(COLD).lerp(HOT, caldo * 0.7); },
  };
}

// ---------------- contenitore di rame (deposito finlandese): cilindro con i bordi arrotondati e il coperchio
export function creaContenitoreRame() {
  const g = new THREE.Group(), R = 0.26, H = 1.3;
  const cu = std(0xc8743a, { metalness: 0.75, roughness: 0.32 });
  const prof = [[0.001, 0], [R - 0.04, 0], [R, 0.04], [R, H - 0.04], [R - 0.04, H], [0.001, H]].map(([r, y]) => new THREE.Vector2(r, y));
  mesh(new THREE.LatheGeometry(prof, 40), cu, g);
  mesh(new THREE.TorusGeometry(R - 0.005, 0.012, 8, 40), std(0xa85a28, { metalness: 0.7, roughness: 0.35 }), g, V(0, H - 0.14, 0)).rotation.x = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.06, 24), cu, g, V(0, H + 0.03, 0));
  mesh(new THREE.PlaneGeometry(0.04, H * 0.85), basic(0xffd8b0, { transparent: true, opacity: 0.35, depthWrite: false }), g, V(-0.09, H / 2, R * 0.96)).rotation.y = -0.35;
  return { g, R, H };
}

// ---------------- bandiere (tessuto su canvas)
const _flagTex = {};
export function bandieraTex(tipo) {
  if (_flagTex[tipo]) return _flagTex[tipo];
  const c = document.createElement('canvas'); c.width = 300; c.height = 200; const k = c.getContext('2d');
  if (tipo === 'it' || tipo === 'fr') {
    const col = tipo === 'it' ? ['#1f9a4a', '#ffffff', '#d8262e'] : ['#1f3f9a', '#ffffff', '#e0262e'];
    col.forEach((cc, i) => { k.fillStyle = cc; k.fillRect(i * 100, 0, 100, 200); });
  } else if (tipo === 'fi') {
    k.fillStyle = '#ffffff'; k.fillRect(0, 0, 300, 200); k.fillStyle = '#1f4f9a'; k.fillRect(82, 0, 52, 200); k.fillRect(0, 74, 300, 52);
  } else if (tipo === 'uk') {
    k.fillStyle = '#1f3f8a'; k.fillRect(0, 0, 300, 200);
    k.lineCap = 'butt';
    k.strokeStyle = '#ffffff'; k.lineWidth = 40; k.beginPath(); k.moveTo(0, 0); k.lineTo(300, 200); k.moveTo(300, 0); k.lineTo(0, 200); k.stroke();
    k.strokeStyle = '#d8262e'; k.lineWidth = 13; k.beginPath(); k.moveTo(0, 0); k.lineTo(300, 200); k.moveTo(300, 0); k.lineTo(0, 200); k.stroke();
    k.fillStyle = '#ffffff'; k.fillRect(125, 0, 50, 200); k.fillRect(0, 75, 300, 50);
    k.fillStyle = '#d8262e'; k.fillRect(135, 0, 30, 200); k.fillRect(0, 85, 300, 30);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; _flagTex[tipo] = t; return t;
}
export function creaBandiera(tipo, s = 1, palo = true, amp = 1) {   // amp: quanto sventola (1 = come prima)
  const g = new THREE.Group();
  if (palo) { mesh(new THREE.CylinderGeometry(0.03 * s, 0.035 * s, 2.2 * s, 10), std(0xdfe4ea, { metalness: 0.5, roughness: 0.3 }), g, V(0, 1.1 * s, 0)); mesh(new THREE.SphereGeometry(0.05 * s, 12, 10), std(0xffc93a, { metalness: 0.4 }), g, V(0, 2.22 * s, 0)); }
  const FW = 0.9 * s, FH = 0.6 * s, geo = new THREE.PlaneGeometry(FW, FH, 18, 8); geo.translate(FW / 2, 0, 0);
  const f = mesh(geo, new THREE.MeshStandardMaterial({ map: bandieraTex(tipo), side: THREE.DoubleSide, roughness: 0.75 }), g, V(0.03 * s, palo ? 1.85 * s : 0, 0));
  const base = geo.attributes.position.array.slice();
  return { g, update(tn) { const P = geo.attributes.position.array; for (let i = 0; i < P.length; i += 3) { const x = base[i]; P[i + 2] = Math.sin(x / s * 5 - tn * 4.2) * 0.07 * amp * s * (x / FW); P[i + 1] = base[i + 1] - 0.02 * amp * s * (x / FW) * Math.sin(tn * 3 + x); } geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); } };
}

// ---------------- freccia curva verde del riciclo: arco di toro con la punta a cono
export function freccia(a0, r = 0.3, m = std(0x3fc25a, { roughness: 0.4, emissive: 0x1a6a2a, emissiveIntensity: 0.3 }), spessore = 0.028, arco = 1.45) {
  const g = new THREE.Group();
  const arc = mesh(new THREE.TorusGeometry(r, spessore, 10, 40, arco), m, g); arc.rotation.z = a0;
  const e = a0 + arco, tip = mesh(new THREE.ConeGeometry(spessore * 2.2, spessore * 4.3, 16), m, g, V(Math.cos(e) * r, Math.sin(e) * r, 0)); tip.rotation.z = e; return g;
}
