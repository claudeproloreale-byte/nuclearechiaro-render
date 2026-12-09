// Puntata 11 — IMPIANTO DI RICICLO in sezione (B5–B8, 19,5–42,0), come una casa delle bambole: capannone aperto davanti,
// da sinistra a destra.
//   B5 (19,7–24,7) cella della cesoia: il carroponte cala un elemento usato; la cesoia lo taglia in 4 pezzi che cadono nel
//                  cestello della vasca di acido (verde-giallo, bolle); le pastiglie si sciolgono e restano i gusci.
//                  Il tubo della soluzione va all'armadio della separazione: tre colonne di vetro, azzurra (uranio),
//                  verde (plutonio), arancione (frammenti)
//   B6 (25,2–29,7) tubi azzurro e verde → pressa: pastiglie nuove (grigie con riflessi verdi) sul nastro, dentro una
//                  barretta nuova lucida
//   B7 (30,2–34,7) tubo arancione (in alto, contro il muro di fondo) → crogiolo con le perline di vetro che cadono dalla
//                  tramoggia; il vetro fuso cola nel contenitore d'acciaio (metà davanti trasparente); il contenitore scorre
//                  sotto la testa di saldatura: coperchio e scintille
//   B8 (35,2–41,7) il vetro si raffredda e si scurisce (sopra, nel primo piano, i righelli del tempo)
import { THREE, W, H, V, clamp01, smooth, ramp, lerp, hash, track, std, basic, mesh, glow, gradientBg, lights, addFade, setSeed, rnd } from '/comune/base.js';
import { pastigliaGeo, creaCilindroVetro, bandieraTex } from './oggetti.js';
import { fwarp } from '../tempi.js';

// ---------------- tempi degli eventi (scaletta)
export const SCENDE = [19.5, 20.6], TAGLI = [20.8, 21.2, 21.6, 22.0], SCIOGLIE = [22.2, 23.4];
export const P0 = [23.0, 23.6], COLONNE = [23.5, 24.4], PBV = [24.3, 25.3], PRESSA = 25.7, PELLET_DT = 0.36, N_PEL = 10;
export const PARANCIO = [29.4, 30.8], PERLINE = [30.6, 33.3], FUSO = [30.8, 31.6], COLATA = [31.6, 33.3], SCORRE = [33.35, 33.85];
export const COPERCHIO = [33.8, 34.05], SALDA = [34.05, 34.75], RAFFREDDA = [33.4, 40.5];

const LS = 0.32, NSEG = 4, CUT_Y = 2.7, SX = -6.0;   // pezzi dell'elemento, piano di taglio, asse della cella

// percorso a spigoli arrotondati (tubi): tratti dritti e curve di raggio rc
function percorso(pts, rc = 0.14) {
  const path = new THREE.CurvePath();
  let prev = pts[0].clone();
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], c = pts[i + 1];
    if (!c) { path.add(new THREE.LineCurve3(prev, b.clone())); break; }
    const d1 = b.clone().sub(a).normalize(), d2 = c.clone().sub(b).normalize();
    const r = Math.min(rc, a.distanceTo(b) / 2, b.distanceTo(c) / 2);
    const p1 = b.clone().addScaledVector(d1, -r), p2 = b.clone().addScaledVector(d2, r);
    path.add(new THREE.LineCurve3(prev, p1)); path.add(new THREE.QuadraticBezierCurve3(p1, b.clone(), p2)); prev = p2;
  }
  return path;
}
function cementoTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#cdd2da'; g.fillRect(0, 0, 256, 256); setSeed(71);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '0,0,0' : '255,255,255'},${0.05 * rnd()})`; g.fillRect(rnd() * 256, rnd() * 256, 2 + rnd() * 5, 2 + rnd() * 5); }
  g.strokeStyle = 'rgba(110,120,135,0.45)'; g.lineWidth = 3; g.strokeRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

export function creaImpianto() {
  setSeed(1120);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, W / H, 0.05, 200); scene.add(cam); addFade(cam);
  gradientBg(scene, 0x3a4a66, 0x1a2234);
  lights(scene, 0.85);
  { const p = new THREE.PointLight(0xffffff, 60, 30); p.position.set(-2, 6, 7); scene.add(p); const q = new THREE.PointLight(0xffffff, 40, 30); q.position.set(5, 5, 6); scene.add(q); }
  const ctex = cementoTex();
  const concrete = std(0xffffff, { map: ctex, roughness: 0.92 }), cut = std(0xa9b0bc, { roughness: 0.95 });
  const steel = std(0xb8c2d0, { metalness: 0.6, roughness: 0.32 }), dark = std(0x3a4252, { metalness: 0.4, roughness: 0.45 });
  const yellow = std(0xffc928, { roughness: 0.45 }), blue = std(0x3a64b8, { roughness: 0.5 });
  // ---------------- capannone: pavimento con il bordo tagliato, muro di fondo con le lesene, strisce gialle
  { const fl = mesh(new THREE.BoxGeometry(17.5, 0.4, 4.0), std(0xffffff, { map: (() => { const t = ctex.clone(); t.repeat.set(8, 2); t.needsUpdate = true; return t; })(), roughness: 0.9 }), scene, V(-0.6, -0.2, -0.2));
    mesh(new THREE.PlaneGeometry(17.5, 0.4), cut, scene, V(-0.6, -0.2, 1.801));
    const wt = ctex.clone(); wt.repeat.set(7, 3); wt.needsUpdate = true;
    mesh(new THREE.BoxGeometry(17.5, 6.4, 0.3), std(0xffffff, { map: wt, roughness: 0.92 }), scene, V(-0.6, 3.2, -2.35));
    for (let i = 0; i < 8; i++) mesh(new THREE.BoxGeometry(0.3, 6.4, 0.22), std(0xbcc3cd, { roughness: 0.9 }), scene, V(-8.6 + i * 2.3, 3.2, -2.15));
    mesh(new THREE.BoxGeometry(17.5, 0.012, 0.1), yellow, scene, V(-0.6, 0.006, 1.45));
    for (let i = 0; i < 5; i++) { mesh(new THREE.BoxGeometry(1.2, 0.06, 0.25), basic(0xe8e2d0), scene, V(-7 + i * 3.3, 6.0, -1.9)); const gl = glow(0xfff2c8, scene, 1.3); gl.position.set(-7 + i * 3.3, 5.95, -1.8); gl.material.opacity = 0.14; } }
  // bandiera francese dipinta sul muro di fondo, fra la cella e l'armadio (v5: davanti alla lesena, che prima copriva la parte blu)
  { const b = mesh(new THREE.PlaneGeometry(1.5, 1.0), new THREE.MeshStandardMaterial({ map: bandieraTex('fr'), roughness: 0.8 }), scene, V(-1.0, 4.4, -2.0));
    mesh(new THREE.PlaneGeometry(1.6, 1.1), std(0x6f7c93, { roughness: 0.6 }), scene, V(-1.0, 4.4, -2.005)); }

  // ================= cella della cesoia (B5)
  { [-1, 1].forEach(s => { mesh(new THREE.BoxGeometry(0.4, 5.8, 3.0), concrete, scene, V(SX + s * 1.75, 2.9, -0.7)); mesh(new THREE.PlaneGeometry(0.4, 5.8), cut, scene, V(SX + s * 1.75, 2.9, 0.801)); });
    mesh(new THREE.BoxGeometry(3.9, 0.4, 3.0), concrete, scene, V(SX, 6.0, -0.7)); mesh(new THREE.PlaneGeometry(3.9, 0.4), cut, scene, V(SX, 6.0, 0.802)); }
  // carroponte: trave, carrello, fune
  mesh(new THREE.BoxGeometry(3.1, 0.16, 0.18), yellow, scene, V(SX, 5.45, -0.2));
  mesh(new THREE.BoxGeometry(0.5, 0.28, 0.4), std(0xe8604a, { roughness: 0.5 }), scene, V(SX, 5.25, -0.2));
  const fune = mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 8), dark, scene); fune.position.set(SX, 0, -0.2);
  // cesoia: due blocchi d'acciaio con la fessura, lama gialla e nera spinta da un pistone
  mesh(new THREE.BoxGeometry(0.55, 0.5, 0.9), steel, scene, V(SX - 0.5, CUT_Y + 0.25, -0.2));
  mesh(new THREE.BoxGeometry(0.55, 0.5, 0.9), steel, scene, V(SX + 0.5, CUT_Y + 0.25, -0.2));
  mesh(new THREE.BoxGeometry(1.6, 0.08, 0.95), dark, scene, V(SX, CUT_Y + 0.54, -0.2));
  const lamaT = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 32; const k = c.getContext('2d'); k.fillStyle = '#ffc928'; k.fillRect(0, 0, 128, 32); k.fillStyle = '#20242c'; for (let x = -32; x < 160; x += 32) { k.beginPath(); k.moveTo(x, 32); k.lineTo(x + 16, 32); k.lineTo(x + 32, 0); k.lineTo(x + 16, 0); k.closePath(); k.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const lama = new THREE.Group(); scene.add(lama);
  mesh(new THREE.BoxGeometry(0.55, 0.14, 0.7), std(0xffffff, { map: lamaT, metalness: 0.3, roughness: 0.4 }), lama);
  mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 12), steel, lama, V(0.7, 0, 0)).rotation.z = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.6, 20), blue, scene, V(SX + 1.25, CUT_Y + 0.07, -0.2)).rotation.z = Math.PI / 2;
  const scintille = Array.from({ length: 10 }, () => { const s = glow(0xfff0b0, scene, 0.18); s.userData = { a: rnd() * 6.28, v: 0.6 + rnd() }; return s; });
  // elemento usato: 4 pezzi uguali (36 barrette con guaina e pastiglie dentro) + testa che resta appesa
  const cladM = std(0xc8d2de, { metalness: 0.55, roughness: 0.3 });
  const pelM = new THREE.MeshStandardMaterial({ color: 0x4a4048, roughness: 0.7, emissive: 0x2a6aff, emissiveIntensity: 0.25 });
  const hullGeo = new THREE.CylinderGeometry(0.026, 0.026, LS - 0.01, 10, 1, true), pelGeo = new THREE.CylinderGeometry(0.021, 0.021, LS - 0.012, 8);
  const seg = [];
  for (let k = 0; k < NSEG; k++) {
    const g = new THREE.Group(); scene.add(g);
    const hulls = new THREE.InstancedMesh(hullGeo, new THREE.MeshStandardMaterial({ color: 0xc8d2de, metalness: 0.55, roughness: 0.3, side: THREE.DoubleSide }), 36), pels = new THREE.InstancedMesh(pelGeo, pelM, 36);
    const m4 = new THREE.Matrix4(); let n = 0;
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { m4.makeTranslation(-0.175 + i * 0.07, LS / 2, -0.175 + j * 0.07); hulls.setMatrixAt(n, m4); pels.setMatrixAt(n++, m4); }
    g.add(hulls, pels);
    [-1, 1].forEach(s => { mesh(new THREE.BoxGeometry(0.42, 0.05, 0.012), cladM, g, V(0, LS / 2, s * 0.21)); mesh(new THREE.BoxGeometry(0.012, 0.05, 0.42), cladM, g, V(s * 0.21, LS / 2, 0)); });
    const fin = V(SX + (hash(k * 3.1) - 0.5) * 0.7, 0.42 + (k % 2) * 0.08, -0.2 + (hash(k * 5.7) - 0.5) * 0.5);
    seg.push({ g, pels, k, fin, rz: (hash(k * 9.1) - 0.5) * 1.4, rx: (hash(k * 2.3) - 0.5) * 0.8, cut: TAGLI[k], scale: 1 });
  }
  const testa = new THREE.Group(); scene.add(testa);
  mesh(new THREE.BoxGeometry(0.44, 0.1, 0.44), cladM, testa, V(0, 0.05, 0)); [-1, 1].forEach(s => mesh(new THREE.BoxGeometry(0.04, 0.14, 0.42), cladM, testa, V(s * 0.17, 0.16, 0)));
  mesh(new THREE.BoxGeometry(0.3, 0.06, 0.3), dark, testa, V(0, 0.26, 0));
  // vasca dell'acido sotto la cesoia: vetro, liquido verde-giallo, cestello, gambe, bolle
  const TANK = { y0: 0.15, y1: 1.65, r: 0.95 };
  const tank = mesh(new THREE.CylinderGeometry(TANK.r, TANK.r, TANK.y1 - TANK.y0, 48, 1, true), new THREE.MeshStandardMaterial({ color: 0xdfe8f2, metalness: 0.3, roughness: 0.15, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }), scene, V(SX, (TANK.y0 + TANK.y1) / 2, -0.2)); tank.renderOrder = 8;
  [TANK.y0, TANK.y1].forEach(y => mesh(new THREE.TorusGeometry(TANK.r, 0.035, 8, 48), steel, scene, V(SX, y, -0.2)).rotation.x = Math.PI / 2);
  mesh(new THREE.CylinderGeometry(TANK.r, TANK.r, 0.06, 48), steel, scene, V(SX, TANK.y0, -0.2));
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => mesh(new THREE.BoxGeometry(0.08, 0.15, 0.08), dark, scene, V(SX + a * 0.6, 0.075, -0.2 + b * 0.6)));
  const ACID = new THREE.Color(0xd8f070), ACID2 = new THREE.Color(0xe8d040);
  const liqM = new THREE.MeshStandardMaterial({ color: 0xd8f070, roughness: 0.2, transparent: true, opacity: 0.5, emissive: 0x9ad020, emissiveIntensity: 0.25, depthWrite: false });
  const LIQ_TOP = 1.4;
  const liq = mesh(new THREE.CylinderGeometry(TANK.r - 0.04, TANK.r - 0.04, LIQ_TOP - TANK.y0 - 0.05, 48), liqM, scene, V(SX, (LIQ_TOP + TANK.y0 + 0.05) / 2, -0.2)); liq.renderOrder = 7;
  const cestM = std(0x9aa6b6, { metalness: 0.6, roughness: 0.35 });
  [0.32, 0.9].forEach(y => mesh(new THREE.TorusGeometry(0.62, 0.014, 6, 40), cestM, scene, V(SX, y, -0.2)).rotation.x = Math.PI / 2);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.6, 6), cestM, scene, V(SX + Math.cos(a) * 0.62, 0.61, -0.2 + Math.sin(a) * 0.62)); }
  const bolle = Array.from({ length: 40 }, () => { const m = mesh(new THREE.SphereGeometry(0.025 + 0.03 * rnd(), 10, 8), basic(0xf6ffe0, { transparent: true, opacity: 0, depthWrite: false }), scene); m.userData = { x: SX + (rnd() - 0.5) * 1.5, z: -0.2 + (rnd() - 0.5) * 1.2, ph: rnd(), v: 0.5 + 0.5 * rnd() }; m.renderOrder = 9; return m; });
  const vapori = Array.from({ length: 6 }, (_, i) => { const s = glow(0xf0ffe0, scene, 0.9); s.userData = { ph: i / 6, x: SX + (hash(i) - 0.5) * 1.2 }; return s; });
  const splash = TAGLI.map(() => glow(0xf6ffd0, scene, 1.4));

  // ================= tubi: vetro trasparente con il liquido che avanza dentro (drawRange) e gocce di flusso
  const tubi = [];
  function tubo(pts, col, fill, r = 0.07) {
    const path = percorso(pts), seg = Math.max(40, Math.round(path.getLength() * 30));
    mesh(new THREE.TubeGeometry(path, seg, r, 12), new THREE.MeshStandardMaterial({ color: 0xe6eef8, metalness: 0.2, roughness: 0.1, transparent: true, opacity: 0.28, depthWrite: false }), scene).renderOrder = 6;
    const lg = new THREE.TubeGeometry(path, seg, r * 0.7, 10);
    const lm = new THREE.MeshStandardMaterial({ color: col, roughness: 0.3, emissive: col, emissiveIntensity: 0.45 });
    mesh(lg, lm, scene);
    // flange ai capi
    [0, 1].forEach(u => { const p = path.getPointAt(u), tg = path.getTangentAt(u); const f = mesh(new THREE.CylinderGeometry(r * 1.45, r * 1.45, 0.05, 20), steel, scene, p); f.quaternion.setFromUnitVectors(V(0, 1, 0), tg); });
    const dots = Array.from({ length: Math.max(3, Math.round(path.getLength() * 2.2)) }, () => glow(new THREE.Color(col).lerp(new THREE.Color(0xffffff), 0.5), scene, 0.2));
    const T = { path, lg, seg, fill, dots, idx: lg.index.count / seg };
    tubi.push(T); return T;
  }
  const C_U = 0x4fa8ff, C_PU = 0x3fd25a, C_FR = 0xff8a30, C_SOL = 0xd8e050;
  const tSol = tubo([V(SX + 0.95, 0.9, -0.2), V(-3.75, 0.9, -0.2)], C_SOL, P0);
  // armadio della separazione: telaio, tre colonne di vetro con il liquido che sale
  const AX = -3.0;
  { const fr = std(0x6f7c93, { metalness: 0.5, roughness: 0.4 });
    [[-0.72, 0], [0.72, 0]].forEach(([dx]) => [-0.42, 0.42].forEach(dz => mesh(new THREE.BoxGeometry(0.07, 2.7, 0.07), fr, scene, V(AX + dx, 1.35, -0.2 + dz))));
    [0.06, 2.66].forEach(y => mesh(new THREE.BoxGeometry(1.5, 0.08, 0.9), fr, scene, V(AX, y, -0.2)));
    mesh(new THREE.BoxGeometry(1.5, 2.7, 0.04), std(0x4a5468, { roughness: 0.6 }), scene, V(AX, 1.35, -0.64)); }
  const colonne = [[-0.4, C_U], [0, C_PU], [0.4, C_FR]].map(([dx, c]) => {
    const x = AX + dx;
    mesh(new THREE.CylinderGeometry(0.16, 0.16, 2.3, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0xe6eef8, transparent: true, opacity: 0.3, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide }), scene, V(x, 1.35, -0.2)).renderOrder = 6;
    [0.2, 2.5].forEach(y => mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.1, 32), steel, scene, V(x, y, -0.2)));
    const geo = new THREE.CylinderGeometry(0.13, 0.13, 1, 28); geo.translate(0, 0.5, 0);
    const l = mesh(geo, new THREE.MeshStandardMaterial({ color: c, roughness: 0.25, emissive: c, emissiveIntensity: 0.4 }), scene, V(x, 0.26, -0.2));
    const h = glow(c, scene, 0.9); h.position.set(x, 1.3, 0.05);
    return { l, h, x };
  });
  const tBlu = tubo([V(AX + 0.75, 1.9, 0.0), V(0.15, 1.9, 0.0), V(0.15, 1.62, 0.0)], C_U, PBV);
  const tVerde = tubo([V(AX + 0.75, 1.4, 0.0), V(-0.12, 1.4, 0.0)], C_PU, [PBV[0] + 0.15, PBV[1]]);
  const tArancio = tubo([V(AX + 0.4, 2.7, -0.2), V(AX + 0.4, 3.15, -0.2), V(AX + 0.4, 3.15, -1.5), V(3.95, 3.15, -1.5), V(3.95, 3.15, -0.15), V(3.95, 2.42, -0.15)], C_FR, PARANCIO);

  // ================= pressa e barretta nuova (B6)
  const PX = 0.4;
  mesh(new THREE.BoxGeometry(1.0, 1.6, 0.9), blue, scene, V(PX, 0.8, 0.0));
  mesh(new THREE.BoxGeometry(1.04, 0.08, 0.94), dark, scene, V(PX, 1.6, 0.0));
  mesh(new THREE.BoxGeometry(0.5, 0.3, 0.02), std(0xffffff, { roughness: 0.3, emissive: 0x9fd0ff, emissiveIntensity: 0.3 }), scene, V(PX - 0.15, 1.05, 0.46));   // spia
  const pistone = mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.7, 16), steel, scene, V(PX + 0.2, 1.95, 0.0));
  mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.25, 20), dark, scene, V(PX + 0.2, 1.72, 0.0));
  // nastro trasportatore
  const NX0 = PX + 0.5, NX1 = 2.45, NY = 0.5;
  mesh(new THREE.BoxGeometry(NX1 - NX0 + 0.1, 0.06, 0.32), std(0x2a2f3a, { roughness: 0.8 }), scene, V((NX0 + NX1) / 2, NY - 0.04, 0.0));
  [NX0, NX1].forEach(x => mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.34, 16), steel, scene, V(x, NY - 0.04, 0.0)).rotation.x = Math.PI / 2);
  [NX0 + 0.2, NX1 - 0.2].forEach(x => mesh(new THREE.BoxGeometry(0.06, NY - 0.07, 0.06), dark, scene, V(x, (NY - 0.07) / 2, 0.0)));
  // barretta nuova: guaina lucida trasparente, tappi, appoggi a V
  const RX0 = 2.5, RX1 = 3.75, RY = 0.55;
  const guaina = mesh(new THREE.CylinderGeometry(0.095, 0.095, RX1 - RX0, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0xe8eef6, metalness: 0.6, roughness: 0.15, transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide }), scene, V((RX0 + RX1) / 2, RY, 0.0)); guaina.rotation.z = Math.PI / 2; guaina.renderOrder = 6;
  mesh(new THREE.PlaneGeometry(RX1 - RX0, 0.025), basic(0xffffff, { transparent: true, opacity: 0.5, depthWrite: false }), scene, V((RX0 + RX1) / 2, RY + 0.06, 0.09)).renderOrder = 7;
  mesh(new THREE.SphereGeometry(0.1, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), steel, scene, V(RX1, RY, 0)).rotation.z = -Math.PI / 2;
  [RX0 + 0.2, RX1 - 0.2].forEach(x => { mesh(new THREE.BoxGeometry(0.05, RY - 0.08, 0.05), dark, scene, V(x, (RY - 0.08) / 2, 0)); mesh(new THREE.BoxGeometry(0.06, 0.04, 0.22), dark, scene, V(x, RY - 0.1, 0)); });
  const rodGlow = glow(0x5aff7a, scene, 1); rodGlow.scale.set(1.8, 0.5, 1); rodGlow.position.set((RX0 + RX1) / 2, RY, 0.1);
  const moxM = new THREE.MeshStandardMaterial({ color: 0x5c6068, roughness: 0.55, metalness: 0.1, emissive: 0x2aa040, emissiveIntensity: 0.18 });
  const moxGeo = pastigliaGeo(0.075, 0.115);
  // v8: il nastro va a velocità costante nel tempo del video (prima seguiva i tempi della scaletta e accelerava di colpo a 0:28)
  const K = 1.9, T0V = fwarp(PRESSA);
  const pellets = Array.from({ length: N_PEL }, (_, i) => { const m = mesh(moxGeo, moxM, scene); m.rotation.z = Math.PI / 2; m.visible = false; return { m, te: T0V + i * PELLET_DT * K, slot: RX1 - 0.09 - i * 0.12 }; });
  function pelPos(p, t) {
    const a = t - p.te; if (a < 0) return null;
    const v = 0.85 / K, s = a * v;
    if (s < 0.12) return V(NX0 - 0.1 + s, NY + 0.07, 0);
    const x = Math.min(NX0 + 0.02 + (s - 0.12), p.slot);
    const y = x < NX1 ? NY + 0.07 : lerp(NY + 0.07, RY, clamp01((x - NX1) / 0.08));
    return V(x, y, 0);
  }

  // ================= vetrificazione (B7)
  const VX = 4.3, VZ = -0.15;
  // crogiolo con la metà davanti aperta, anelli riscaldanti, vetro fuso dentro
  const potProf = [[0.001, 1.74], [0.36, 1.74], [0.46, 1.84], [0.48, 2.3], [0.52, 2.36], [0.52, 2.42], [0.44, 2.42], [0.42, 2.32], [0.4, 1.86], [0.001, 1.84]].map(([r, y]) => new THREE.Vector2(r, y));
  mesh(new THREE.LatheGeometry(potProf, 40, Math.PI / 2, Math.PI), std(0x8a94a4, { metalness: 0.6, roughness: 0.35, side: THREE.DoubleSide }), scene, V(VX, 0, VZ));
  const coilM = new THREE.MeshStandardMaterial({ color: 0xff8a40, emissive: 0xff5a10, emissiveIntensity: 0.2, metalness: 0.3, roughness: 0.4 });
  [1.92, 2.06, 2.2].forEach(y => mesh(new THREE.TorusGeometry(0.53, 0.025, 8, 40, Math.PI), coilM, scene, V(VX, y, VZ)).rotation.set(Math.PI / 2, 0, 0));
  const meltM = new THREE.MeshStandardMaterial({ color: 0xffa040, emissive: 0xff7a20, emissiveIntensity: 0, roughness: 0.2 });
  const melt = mesh(new THREE.CylinderGeometry(0.39, 0.37, 0.3, 40, 1, false, Math.PI / 2, Math.PI), meltM, scene, V(VX, 2.0, VZ));
  mesh(new THREE.CircleGeometry(0.39, 40, 0, Math.PI), meltM, scene, V(VX, 2.0, VZ)).rotation.y = Math.PI / 2;   // taglio del fuso, verso di noi
  const meltGlow = glow(0xff9a40, scene, 1.6); meltGlow.position.set(VX, 2.05, VZ + 0.4);
  mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.18, 16), std(0x6a7484, { metalness: 0.6 }), scene, V(VX, 1.66, VZ));   // ugello
  // sostegni del crogiolo
  [[-1, -1], [1, -1]].forEach(([a, b]) => mesh(new THREE.BoxGeometry(0.06, 2.4, 0.06), dark, scene, V(VX + a * 0.62, 1.2, VZ + b * 0.4)));
  mesh(new THREE.BoxGeometry(1.4, 0.06, 0.12), dark, scene, V(VX, 1.78, VZ - 0.4));
  // tramoggia delle perline di vetro
  const HX = 4.95;
  { const prof = [[0.08, 2.7], [0.36, 3.05], [0.38, 3.4], [0.4, 3.42]].map(([r, y]) => new THREE.Vector2(r, y));
    mesh(new THREE.LatheGeometry(prof, 32), std(0xd0d8e2, { metalness: 0.5, roughness: 0.3, side: THREE.DoubleSide }), scene, V(HX, 0, VZ));
    const ch = mesh(new THREE.BoxGeometry(0.6, 0.04, 0.16), steel, scene, V(HX - 0.3, 2.6, VZ)); ch.rotation.z = 0.35;
    mesh(new THREE.BoxGeometry(0.05, 0.9, 0.05), dark, scene, V(HX + 0.3, 2.95, VZ - 0.3)); }
  const beadM = new THREE.MeshStandardMaterial({ color: 0xeef8ff, roughness: 0.05, transparent: true, opacity: 0.85, emissive: 0xbfe0ff, emissiveIntensity: 0.15 });
  const perline = Array.from({ length: 22 }, (_, i) => { const m = mesh(new THREE.SphereGeometry(0.03, 10, 8), beadM, scene); m.userData = { ph: i / 22, dz: (hash(i) - 0.5) * 0.12 }; return m; });
  // binario e contenitore
  [-0.22, 0.22].forEach(dz => mesh(new THREE.BoxGeometry(2.6, 0.03, 0.04), steel, scene, V(VX + 0.6, 0.015, VZ + dz)));
  const carrello = mesh(new THREE.BoxGeometry(0.8, 0.07, 0.7), dark, scene, V(VX, 0.06, VZ));
  const cil = creaCilindroVetro({ taglio: true }); cil.g.position.set(VX, 0.1, VZ); scene.add(cil.g);
  const colata = mesh(new THREE.CylinderGeometry(0.035, 0.025, 1, 12), new THREE.MeshStandardMaterial({ color: 0xffb060, emissive: 0xff7a20, emissiveIntensity: 1.4 }), scene); colata.visible = false;
  const colGlow = glow(0xffa050, scene, 1.2);
  const fillGlow = glow(0xff9a40, scene, 1.6);
  // testa di saldatura sopra la seconda posizione del contenitore
  const SX2 = VX + 1.1;
  mesh(new THREE.BoxGeometry(0.06, 3.0, 0.06), dark, scene, V(SX2 + 0.55, 1.5, VZ - 0.35));
  mesh(new THREE.BoxGeometry(0.7, 0.06, 0.06), dark, scene, V(SX2 + 0.22, 2.95, VZ - 0.35));
  const testaS = new THREE.Group(); scene.add(testaS);
  mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.12, 24), std(0xe8604a, { roughness: 0.5 }), testaS, V(0, 0.2, 0));
  mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.4, 8), steel, testaS, V(0, 0.95, 0));
  [-1, 1].forEach(s => mesh(new THREE.BoxGeometry(0.04, 0.22, 0.04), steel, testaS, V(s * 0.2, 0.05, 0)));
  const fiamma = glow(0xfff0c0, scene, 0.7);
  const sparks = Array.from({ length: 16 }, (_, i) => { const s = glow(0xffe080, scene, 0.12); s.userData = { a: hash(i) * 6.28, v: 0.8 + hash(i + 7) * 0.9, ph: hash(i + 3) }; return s; });

  // ---------------- camera
  const CAM = track([
    [19.5, [SX, 3.0, 12.8, SX, 2.5, 0]], [21.8, [SX, 2.4, 11.0, SX, 1.8, 0]], [22.8, [SX + 0.1, 2.0, 10.2, SX, 1.3, 0]],
    [23.6, [-4.7, 2.1, 11.6, -4.5, 1.4, 0]], [24.9, [-2.8, 2.1, 11.8, -2.6, 1.35, 0]], [26.3, [0.3, 1.9, 10.8, 0.6, 1.15, 0]],
    [28.4, [2.45, 1.6, 9.6, 2.55, 0.85, 0]], [29.7, [2.9, 1.9, 10.4, 3.0, 1.15, 0]], [31.0, [4.5, 2.4, 11.2, 4.6, 1.7, 0]],
    [33.4, [4.7, 2.2, 10.6, 4.8, 1.45, 0]], [34.3, [5.2, 2.0, 9.8, 5.25, 1.25, 0]], [35.6, [5.4, 2.0, 11.0, 5.4, 1.45, 0]], [42.0, [5.3, 1.9, 10.0, 5.3, 1.35, 0]]]);
  // fondo della pila (pezzi non ancora tagliati): scende fino a mettere il primo pezzo sotto la cesoia, poi di un pezzo dopo ogni taglio
  const stackBottom = t => {
    let y = lerp(CUT_Y + 0.9, CUT_Y - LS, smooth(ramp(t, ...SCENDE)));
    TAGLI.forEach((tc, k) => { if (k < NSEG - 1) y -= LS * smooth(ramp(t, tc + 0.12, tc + 0.36)); });
    return y;
  };
  const T_ACQUA = Math.sqrt((CUT_Y - LS - LIQ_TOP) / 9);
  function aggiorna(tn, t) {
    const c = CAM(t); cam.position.set(c[0] + Math.sin(tn * 0.21) * 0.05, c[1] + Math.sin(tn * 0.17) * 0.03, c[2]); cam.lookAt(c[3], c[4], c[5]);
    // copertina: inquadratura su misura con ?cam=x,y,z,lx,ly,lz
    { const qc = new URLSearchParams(location.search).get('cam'); if (qc) { const k = qc.split(',').map(Number); cam.position.set(k[0], k[1], k[2]); cam.lookAt(k[3], k[4], k[5]); } }
    // ---- elemento, tagli, caduta nel cestello
    const yb = stackBottom(t);
    seg.forEach(s => {
      if (t < s.cut + 0.08) { s.g.position.set(SX, yb + s.k * LS, -0.2); s.g.rotation.set(0, 0, 0); return; }
      const a = t - s.cut - 0.08, y0 = CUT_Y - LS, fall = y0 - 9 * a * a, tLand = Math.sqrt((y0 - s.fin.y) / 9);
      if (a < tLand) { s.g.position.set(SX, fall, -0.2); s.g.rotation.set(0, 0, 0); }
      else { const u = smooth(clamp01((a - tLand) / 0.35)); s.g.position.set(lerp(SX, s.fin.x, u), s.fin.y, lerp(-0.2, s.fin.z, u)); s.g.rotation.set(s.rx * u, 0, s.rz * u); }
    });
    // testa dell'elemento sopra la pila; dopo l'ultimo taglio risale
    const headY = yb + NSEG * LS + 0.9 * smooth(ramp(t, TAGLI[3] + 0.3, TAGLI[3] + 1.3));
    testa.position.set(SX, headY, -0.2);
    const funeTop = 5.1, funeLen = funeTop - (headY + 0.3); fune.scale.y = Math.max(0.01, funeLen); fune.position.y = headY + 0.3 + funeLen / 2;
    // lama: chiude a ogni taglio, scintille
    let lx = 0.62; TAGLI.forEach(tc => { lx -= 0.62 * Math.max(0, Math.min(ramp(t, tc - 0.05, tc + 0.07), 1 - ramp(t, tc + 0.14, tc + 0.32))); });
    lama.position.set(SX + lx, CUT_Y + 0.07, -0.2);
    const tcc = TAGLI.find(tc => t > tc - 0.02 && t < tc + 0.3), sa = tcc === undefined ? -1 : t - tcc;
    scintille.forEach((s, i) => { const d = s.userData; s.visible = sa >= 0; if (sa < 0) return; s.position.set(SX + Math.cos(d.a) * sa * 1.4 * d.v, CUT_Y + 0.1 + Math.sin(d.a) * sa * 0.8 * d.v - sa * sa * 3, 0.3); s.material.opacity = 0.95 * (1 - sa / 0.3); });
    // ---- vasca: bolle, schizzi, scioglimento
    const sci = smooth(ramp(t, ...SCIOGLIE)), boil = 0.35 + 0.65 * clamp01((t - SCIOGLIE[0] + 0.6) / 0.6) * (1 - 0.6 * smooth(ramp(t, 26, 28)));
    seg.forEach(s => { const u = t > s.cut ? sci : 0; s.pels.scale.set(Math.max(0.001, 1 - u), 1 - 0.3 * u, Math.max(0.001, 1 - u)); s.pels.visible = u < 0.98; });
    liqM.color.copy(ACID).lerp(ACID2, sci); liqM.emissiveIntensity = 0.25 + 0.25 * sci;
    bolle.forEach(b => { const d = b.userData, ph = (tn * d.v * 0.6 + d.ph) % 1; b.position.set(d.x + 0.03 * Math.sin(tn * 3 + d.ph * 9), lerp(0.3, LIQ_TOP - 0.03, ph), d.z); b.material.opacity = 0.75 * boil * Math.min(1, ph * 5) * (1 - ph); });
    vapori.forEach(s => { const d = s.userData, ph = (tn * 0.35 + d.ph) % 1; s.position.set(d.x + 0.2 * Math.sin(ph * 4 + d.ph * 7), LIQ_TOP + 0.1 + ph * 0.9, 0.1); s.material.opacity = 0.18 * boil * Math.sin(ph * Math.PI); s.scale.setScalar(0.6 + ph * 0.8); });
    splash.forEach((s, k) => { const tl = TAGLI[k] + 0.08 + T_ACQUA; const f = clamp01(1 - Math.abs(t - tl) / 0.3); s.position.set(SX, LIQ_TOP + 0.05, 0.3); s.material.opacity = 0.7 * f; });
    // ---- tubi e colonne
    tubi.forEach(T => { const u = smooth(ramp(t, ...T.fill)); const n = Math.floor(u * T.seg); T.lg.setDrawRange(0, n * T.idx); T.lg.index && (T.lg.drawRange.count = n * T.idx);
      const on = u > 0.02; T.dots.forEach((d, i) => { const ph = (tn * 0.25 + i / T.dots.length) % 1; d.visible = on && ph < u; if (d.visible) { d.position.copy(T.path.getPointAt(ph)); d.material.opacity = 0.9; } }); });
    const cu = smooth(ramp(t, ...COLONNE));
    colonne.forEach((cc, i) => { const u = clamp01(cu * 1.15 - i * 0.07); cc.l.scale.y = Math.max(0.001, u * 2.15); cc.l.visible = u > 0.01; cc.h.material.opacity = 0.35 * u; });
    // ---- pressa e pastiglie
    const pr = tn > T0V - 0.2 * K && tn < T0V + N_PEL * PELLET_DT * K ? 1 : 0;
    pistone.position.y = 1.95 - 0.18 * pr * Math.max(0, Math.sin(((tn - T0V) / (PELLET_DT * K)) * Math.PI * 2 + 1.2));
    pellets.forEach(p => { const q = pelPos(p, tn); p.m.visible = !!q; if (q) p.m.position.copy(q); });
    rodGlow.material.opacity = 0.45 * smooth(ramp(t, PRESSA + (N_PEL - 1) * PELLET_DT + 1.6, PRESSA + (N_PEL - 1) * PELLET_DT + 2.3)) * (1 - smooth(ramp(t, 31, 32)));
    // ---- vetrificazione
    const fuso = smooth(ramp(t, ...FUSO));
    meltM.emissiveIntensity = 1.6 * fuso; coilM.emissiveIntensity = 0.2 + 1.2 * fuso; meltGlow.material.opacity = 0.55 * fuso * (0.9 + 0.1 * Math.sin(tn * 5));
    perline.forEach(b => { const d = b.userData, ph = (tn * 0.9 + d.ph) % 1, on = t > PERLINE[0] && t < PERLINE[1];
      b.visible = on; if (on) b.position.set(lerp(HX - 0.08, HX - 0.55, ph), lerp(2.75, 2.12, ph * ph), VZ + d.dz + 0.05); });
    const fill = smooth(ramp(t, ...COLATA)), pour = t > COLATA[0] && t < COLATA[1] + 0.05;
    const mv = smooth(ramp(t, ...SCORRE)), cx = lerp(VX, SX2, mv);
    cil.g.position.x = cx; carrello.position.x = cx;
    cil.fill(fill);
    const caldo = t < COLATA[0] ? 0 : 1 - smooth(ramp(t, ...RAFFREDDA)) * 0.92 - 0.08 * smooth(ramp(t, 40.5, 42));
    cil.colore(caldo);
    const lvl = 0.12 + fill * 0.88;
    colata.visible = pour; if (pour) { const top = 1.58, bot = 0.1 + lvl; colata.scale.y = top - bot; colata.position.set(VX, (top + bot) / 2, VZ); }
    colGlow.position.set(VX, 1.2, VZ + 0.4); colGlow.material.opacity = pour ? 0.55 : 0;
    fillGlow.position.set(cx, 0.1 + lvl * 0.6, VZ + 0.45); fillGlow.material.opacity = 0.5 * caldo * (fill > 0.02 ? 1 : 0); fillGlow.scale.set(1.2, 1.2 + fill, 1);
    // coperchio: scende con la testa di saldatura, poi resta
    const cp = smooth(ramp(t, ...COPERCHIO)), up = smooth(ramp(t, SALDA[1], SALDA[1] + 0.5));
    // v7: il coperchio è sempre appeso sotto la testa di saldatura (prima compariva dal nulla e saltava); resta sul contenitore quando la testa risale
    const headS = lerp(1.9, 1.27, cp) + 0.63 * up;
    testaS.position.set(SX2, headS, VZ);
    cil.lid.visible = true;
    if (t < SALDA[1]) cil.lid.position.set(SX2 - cx, headS + 0.01, 0); else cil.lid.position.set(0, 1.28, 0);
    const wsp = t > SALDA[0] && t < SALDA[1] ? 1 : 0;
    fiamma.position.set(SX2 + 0.15 * Math.cos(tn * 9), 1.38, VZ + 0.2 + 0.15 * Math.sin(tn * 9)); fiamma.material.opacity = 0.9 * wsp;
    sparks.forEach(s => { const d = s.userData, ph = (tn * 2.2 + d.ph) % 1; s.position.set(SX2 + Math.cos(d.a) * ph * 0.5 * d.v, 1.38 + ph * 0.25 - ph * ph * 0.9, VZ + 0.25 + Math.sin(d.a) * ph * 0.3); s.material.opacity = wsp * 0.95 * (1 - ph); });
  }
  return { scene, camera: cam, aggiorna };
}
