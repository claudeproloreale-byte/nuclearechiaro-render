// Puntata 11 — DEPOSITO GEOLOGICO in Finlandia (B9–B10, 42,0–54,0): il terreno tagliato davanti come una fetta di torta.
//   In superficie: prato con chiazze di neve, abeti, bandiera finlandese, capannone con la facciata aperta (i cilindri nei
//   pozzi di raffreddamento si spengono piano), torre del pozzo. Sotto: granito rosato con le venature, il pozzo con le
//   luci, in fondo il tunnel con i fori nel pavimento (contenitori di rame avvolti dagli anelli di argilla, bentonite).
//   B9  (42,2–48,7): i cilindri si raffreddano; un contenitore di rame passa dal capannone alla gabbia del pozzo
//   B10 (49,2–53,7): la camera scende con la gabbia fino al tunnel; il contenitore scende nel foro, il tunnel si riempie di argilla
import { THREE, W, H, V, clamp01, smooth, ramp, lerp, hash, track, win, std, basic, mesh, glow, gradientBg, lights, addFade, setSeed, rnd } from '/comune/base.js';
import { creaCilindroVetro, creaContenitoreRame, creaBandiera } from './oggetti.js';

export const RAFFR = [42.3, 45.4], PASSA = [45.2, 47.4], SCENDE = [47.6, 51.9], CARRO = [51.9, 52.6], NEL_FORO = [52.6, 53.3], ARGILLA = [53.1, 54.2];
const FZ = 0.8, XL = -4.6, XR = 4.6, YB = -50;           // faccia tagliata del terreno
const SHX = 1.9, SHW = 0.95, TY = -44.5, TH = 2.0;       // pozzo e tunnel
const HOLES = [-3.4, -2.05, -0.7], HD = 1.75, HW = 0.78;  // fori nel pavimento del tunnel

function granitoTex() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#c9a9a4'; g.fillRect(0, 0, 512, 512); setSeed(4410);
  const cols = ['#e8c8c0', '#9a8a8c', '#f4e8e2', '#6a5a5e', '#d89a8c', '#b8b0b4'];
  for (let i = 0; i < 5200; i++) { g.fillStyle = cols[Math.floor(rnd() * cols.length)]; g.globalAlpha = 0.35 + 0.5 * rnd(); const r = 1 + rnd() * 3.5; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, r, r * (0.5 + rnd()), rnd() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 0.5; g.strokeStyle = '#7a6468'; g.lineWidth = 2.5;
  for (let k = 0; k < 4; k++) { g.beginPath(); let x = rnd() * 512, y = 0; g.moveTo(x, y); while (y < 512) { y += 20; x += (rnd() - 0.5) * 30; g.lineTo(x, y); } g.stroke(); }
  g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
function neveTex() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#7fb070'; g.fillRect(0, 0, 512, 512); setSeed(4420);
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(250,252,255,${0.7 + 0.3 * rnd()})`; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, 10 + rnd() * 40, 6 + rnd() * 18, rnd() * 3, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 6); return t;
}
function abete(s, neve = true) {
  const g = new THREE.Group(), leaf = std(0x2f6a44, { roughness: 0.9, flatShading: true }), snow = std(0xf6f9ff, { roughness: 0.8 });
  mesh(new THREE.CylinderGeometry(0.06 * s, 0.09 * s, 0.5 * s, 8), std(0x6a4a30), g, V(0, 0.25 * s, 0));
  [[0.55, 0.9, 0.55], [0.43, 0.75, 1.0], [0.3, 0.6, 1.4]].forEach(([r, h, y]) => { mesh(new THREE.ConeGeometry(r * s, h * s, 9), leaf, g, V(0, y * s, 0)); if (neve) mesh(new THREE.ConeGeometry(r * 0.55 * s, h * 0.35 * s, 9), snow, g, V(0, (y + h * 0.33) * s, 0)); });
  return g;
}

export function creaDeposito() {
  setSeed(1130);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, W / H, 0.05, 300); scene.add(cam); addFade(cam);
  gradientBg(scene, 0x6fa8e0, 0xdcecf8);
  lights(scene, 0.95);
  const fill = new THREE.PointLight(0xffffff, 40, 25); scene.add(fill);
  // ---------------- superficie: prato innevato, abeti, nuvole basse
  { const pr = mesh(new THREE.PlaneGeometry(90, 60), std(0xffffff, { map: neveTex(), roughness: 0.95 }), scene, V(0, 0, FZ - 30)); pr.rotation.x = -Math.PI / 2; }
  [[-4.0, -3.5, 1.1], [-3.2, -6, 1.3], [3.6, -3.2, 1.0], [4.2, -5.5, 1.4], [-6, -8, 1.5], [6.5, -9, 1.5], [-1.5, -9, 1.2], [1.5, -11, 1.4], [-8.5, -4, 1.2], [8.2, -4.5, 1.1], [-4.8, -13, 1.6], [5.2, -14, 1.7], [0, -16, 1.6], [-10, -12, 1.8], [10, -13, 1.8], [-3, -20, 2], [3.5, -22, 2]].forEach(([x, z, s]) => { const a = abete(s); a.position.set(x, 0, z); a.rotation.y = hash(x) * 3; scene.add(a); });
  const ban = creaBandiera('fi', 0.62); ban.g.position.set(-2.9, 2.66, -0.3); scene.add(ban.g);   // sul tetto del capannone
  // ---------------- faccia tagliata del terreno, con i buchi del pozzo, del tunnel e dei fori
  const gt = granitoTex();
  { const sh = new THREE.Shape(); sh.moveTo(XL, YB); sh.lineTo(XR, YB); sh.lineTo(XR, 0); sh.lineTo(XL, 0); sh.closePath();
    const hole = new THREE.Path(); // pozzo + tunnel + fori, un solo contorno
    hole.moveTo(SHX - SHW / 2, -0.02); hole.lineTo(SHX + SHW / 2, -0.02); hole.lineTo(SHX + SHW / 2, TY);
    let x = SHX + SHW / 2; hole.lineTo(x, TY);
    const fori = HOLES.slice().sort((a, b) => b - a);
    fori.forEach(hx => { hole.lineTo(hx + HW / 2, TY); hole.lineTo(hx + HW / 2, TY - HD); hole.lineTo(hx - HW / 2, TY - HD); hole.lineTo(hx - HW / 2, TY); });
    hole.lineTo(-4.1, TY); hole.lineTo(-4.1, TY + TH - 0.3); hole.quadraticCurveTo(-4.1, TY + TH, -3.8, TY + TH); hole.lineTo(SHX - SHW / 2, TY + TH); hole.lineTo(SHX - SHW / 2, -0.02);
    sh.holes.push(hole);
    const geo = new THREE.ShapeGeometry(sh, 24);
    const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 3.2, uv.getY(i) / 3.2);
    const face = mesh(geo, std(0xffffff, { map: gt, roughness: 0.85 }), scene, V(0, 0, FZ));
    // terra in cima e prato tagliato
    mesh(new THREE.PlaneGeometry(XR - XL, 0.55), std(0x7a5a3c, { roughness: 0.95 }), scene, V(0, -0.28, FZ + 0.004));
    mesh(new THREE.PlaneGeometry(XR - XL, 0.08), std(0x6aa05a), scene, V(0, -0.02, FZ + 0.006));
    // fianchi della fetta
    [XL, XR].forEach(xx => { const m = mesh(new THREE.PlaneGeometry(12, -YB), std(0xffffff, { map: gt, roughness: 0.9, color: 0xd8c8c4 }), scene, V(xx, YB / 2, FZ - 6)); m.rotation.y = xx < 0 ? -Math.PI / 2 : Math.PI / 2; });
    void face; }
  // interni scavati: fondo del pozzo, del tunnel e dei fori (più scuri), pareti laterali
  const rockIn = std(0xffffff, { map: gt, roughness: 0.9, color: 0x9a8a88 });
  mesh(new THREE.PlaneGeometry(SHW, -TY + 0.1), rockIn, scene, V(SHX, TY / 2, FZ - 0.9));
  [-1, 1].forEach(s => { const m = mesh(new THREE.PlaneGeometry(0.9, -TY), rockIn, scene, V(SHX + s * SHW / 2, TY / 2, FZ - 0.45)); m.rotation.y = -s * Math.PI / 2; });
  const tunBack = mesh(new THREE.PlaneGeometry(SHX + SHW / 2 + 4.1, TH), std(0xb8aaa8, { roughness: 0.9 }), scene, V((SHX + SHW / 2 - 4.1) / 2, TY + TH / 2, FZ - 1.2));
  { const fl = mesh(new THREE.PlaneGeometry(SHX + SHW / 2 + 4.1, 1.2), std(0x9aa0a8, { roughness: 0.9 }), scene, V((SHX + SHW / 2 - 4.1) / 2, TY + 0.002, FZ - 0.6)); fl.rotation.x = -Math.PI / 2;
    const ce = mesh(new THREE.PlaneGeometry(SHX + SHW / 2 + 4.1, 1.2), std(0xa89a98, { roughness: 0.9 }), scene, V((SHX + SHW / 2 - 4.1) / 2, TY + TH - 0.002, FZ - 0.6)); ce.rotation.x = Math.PI / 2; }
  void tunBack;
  // luci del tunnel e del pozzo
  for (let i = 0; i < 4; i++) { const x = -3.3 + i * 1.6; mesh(new THREE.BoxGeometry(0.5, 0.05, 0.12), basic(0xfff0c8), scene, V(x, TY + TH - 0.05, FZ - 0.9)); const g = glow(0xffe8b0, scene, 1.3); g.position.set(x, TY + TH - 0.2, FZ - 0.7); g.material.opacity = 0.35; }
  for (let y = -1.5; y > TY + 1; y -= 2.2) { const l = glow(0xffe6a8, scene, 0.6); l.position.set(SHX - SHW / 2 + 0.1, y, FZ - 0.5); l.material.opacity = 0.75; mesh(new THREE.BoxGeometry(0.06, 0.16, 0.06), basic(0xfff4d8), scene, V(SHX - SHW / 2 + 0.04, y, FZ - 0.5)); }
  // fori: contenitori di rame già messi (i primi due), anelli di argilla, il terzo foro aspetta
  const bentM = std(0xd8c49a, { roughness: 0.95 }), bentDark = std(0xc4ae84, { roughness: 0.95 });
  HOLES.forEach((hx, i) => {
    mesh(new THREE.PlaneGeometry(HW, HD), rockIn, scene, V(hx, TY - HD / 2, FZ - 0.9));
    for (let k = 0; k < 5; k++) mesh(new THREE.BoxGeometry(HW - 0.02, HD / 5 - 0.015, 0.02), k % 2 ? bentM : bentDark, scene, V(hx, TY - HD + (k + 0.5) * HD / 5, FZ - 0.88));
    if (i < 2) { const r = creaContenitoreRame(); r.g.position.set(hx, TY - HD + 0.2, FZ - 0.45); scene.add(r.g);
      const fr = mesh(new THREE.BoxGeometry(HW - 0.02, HD, 0.05), new THREE.MeshStandardMaterial({ color: 0xd8c49a, transparent: true, opacity: 0.45, roughness: 0.95, depthWrite: false }), scene, V(hx, TY - HD / 2, FZ - 0.05)); fr.renderOrder = 5; }
  });
  // argilla che riempie il tunnel (cresce da sinistra a destra) e tappo del terzo foro
  const fillGeo = new THREE.BoxGeometry(1, TH - 0.04, 1.1); fillGeo.translate(0.5, 0, 0);
  const tunFill = mesh(fillGeo, std(0xd8c49a, { roughness: 0.95 }), scene, V(-4.1, TY + TH / 2, FZ - 0.62)); tunFill.scale.x = 0.001;
  const holeFill = mesh(new THREE.BoxGeometry(HW - 0.02, HD, 0.05), new THREE.MeshStandardMaterial({ color: 0xd8c49a, transparent: true, opacity: 0, roughness: 0.95, depthWrite: false }), scene, V(HOLES[2], TY - HD / 2, FZ - 0.05)); holeFill.renderOrder = 5;

  // ---------------- capannone del raffreddamento (facciata aperta) e torre del pozzo
  const BX0 = -3.3, BX1 = 1.25, BZ0 = -2.6, BZ1 = 0.55, BH = 2.5;
  const wallM = std(0xd0d6de, { roughness: 0.85 }), roofM = std(0x5a6a80, { roughness: 0.6, metalness: 0.2 }), steel = std(0xb8c2d0, { metalness: 0.6, roughness: 0.32 }), dark = std(0x3a4252, { roughness: 0.5 });
  mesh(new THREE.BoxGeometry(BX1 - BX0, BH, 0.2), wallM, scene, V((BX0 + BX1) / 2, BH / 2, BZ0));
  mesh(new THREE.BoxGeometry(0.2, BH, BZ1 - BZ0), wallM, scene, V(BX0, BH / 2, (BZ0 + BZ1) / 2));   // a destra niente muro: il contenitore esce verso la torre
  mesh(new THREE.BoxGeometry(BX1 - BX0 + 0.3, 0.16, BZ1 - BZ0 + 0.3), roofM, scene, V((BX0 + BX1) / 2, BH + 0.08, (BZ0 + BZ1) / 2));
  { const fl = mesh(new THREE.PlaneGeometry(BX1 - BX0, BZ1 - BZ0), std(0xaab2bc, { roughness: 0.9 }), scene, V((BX0 + BX1) / 2, 0.01, (BZ0 + BZ1) / 2)); fl.rotation.x = -Math.PI / 2; }
  // pozzi di raffreddamento: grate nel pavimento e cilindri d'acciaio che si spengono
  const pozzi = [-2.7, -1.85, -1.0, -0.15].map((x, i) => {
    const g = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 24), dark, scene, V(x, 0.02, -1.3));
    const c = creaCilindroVetro({ pieno: true }); c.g.scale.setScalar(0.75); c.g.position.set(x, 0.02, -1.3); scene.add(c.g);
    const gl = glow(0xff9a50, scene, 1.0); gl.position.set(x, 0.55, -0.9);
    void g; return { c, gl, ph: i };
  });
  // carroponte interno
  mesh(new THREE.BoxGeometry(BX1 - BX0 - 0.2, 0.1, 0.12), std(0xffc928, { roughness: 0.45 }), scene, V((BX0 + BX1) / 2, BH - 0.25, -0.6));
  // torre del pozzo sopra il pozzo
  const TX = SHX;
  { const fr = std(0x3a64b8, { roughness: 0.5, metalness: 0.2 });
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => mesh(new THREE.BoxGeometry(0.08, 3.6, 0.08), fr, scene, V(TX + a * 0.48, 1.8, -0.2 + b * 0.48)));
    for (let y = 0.9; y < 3.6; y += 0.9) [-1, 1].forEach(b => mesh(new THREE.BoxGeometry(1.0, 0.05, 0.05), fr, scene, V(TX, y, -0.2 + b * 0.48)));
    mesh(new THREE.BoxGeometry(1.2, 0.5, 1.2), std(0xe8eef4, { roughness: 0.7 }), scene, V(TX, 3.8, -0.2));
    const ruota = mesh(new THREE.TorusGeometry(0.32, 0.04, 8, 32), dark, scene, V(TX, 4.25, 0.1)); ruota.userData.r = true; }
  const fune = mesh(new THREE.CylinderGeometry(0.015, 0.015, 1, 6), dark, scene); fune.position.set(TX, 0, FZ - 0.45);
  // gabbia dell'ascensore con il contenitore di rame
  const gabbia = new THREE.Group(); scene.add(gabbia);
  { const fr = std(0xffc928, { roughness: 0.45 });
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => mesh(new THREE.BoxGeometry(0.04, 1.7, 0.04), fr, gabbia, V(a * 0.36, 0.85, b * 0.3)));
    [0, 1.7].forEach(y => mesh(new THREE.BoxGeometry(0.78, 0.05, 0.66), fr, gabbia, V(0, y, 0))); }
  const rame = creaContenitoreRame(); rame.g.scale.setScalar(0.85); scene.add(rame.g);
  const carroM = std(0xffc928, { roughness: 0.45 });
  const carro = new THREE.Group(); scene.add(carro);
  mesh(new THREE.BoxGeometry(0.9, 0.25, 0.6), carroM, carro, V(0, 0.2, 0)); [-1, 1].forEach(s => mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.62, 16), dark, carro, V(s * 0.3, 0.1, 0)).rotation.x = Math.PI / 2);
  mesh(new THREE.BoxGeometry(0.08, 1.2, 0.08), dark, carro, V(0.38, 0.85, 0)); mesh(new THREE.BoxGeometry(0.5, 0.08, 0.08), dark, carro, V(0.15, 1.42, 0));

  // ---------------- camera: superficie, poi giù lungo il pozzo (zoom morbido), poi il tunnel
  const CAM = track([[42.0, [-1.2, 2.2, 10.5, -1.0, 1.0, -1.2]], [44.6, [-1.0, 2.6, 11.5, -1.0, 1.1, -1.2]], [46.2, [-1.1, 4.0, 19.5, -1.1, 1.5, -2.0]],
    [47.6, [0.6, 2.6, 15.0, 1.0, 0.4, -0.5]], [48.6, [1.5, 0.4, 11.0, 1.6, -0.8, 0]], [51.9, [1.4, TY + 1.6, 9.8, 1.3, TY + 0.6, 0]],
    [53.0, [0.3, TY + 1.7, 9.2, 0.0, TY + 0.2, 0]], [54.0, [-0.6, TY + 1.4, 12.0, -1.0, TY - 0.2, 0]]]);
  const gabbiaY = t => lerp(0.05, TY + 0.03, Math.pow(smooth(ramp(t, ...SCENDE)), 1.15));
  function aggiorna(tn, t) {
    // durante la discesa la camera segue la gabbia
    const gy = gabbiaY(t), w = win(t, 48.5, 52.0, 0.7), f = [1.6, gy + 1.5, 9.8, 1.55, gy + 0.6, 0];
    const c = CAM(t).map((v, i) => lerp(v, f[i], w)); cam.position.set(c[0] + Math.sin(tn * 0.21) * 0.05, c[1] + Math.sin(tn * 0.17) * 0.03, c[2]); cam.lookAt(c[3], c[4], c[5]);
    fill.position.set(c[0], c[1] + 1, c[2] - 3);
    ban.update(tn);
    // raffreddamento
    const fr = smooth(ramp(t, ...RAFFR));
    pozzi.forEach((p, i) => { const k = 1 - fr * (0.85 + 0.03 * i); p.c.colore(0.32 * k); p.gl.material.opacity = 0.4 * k * (0.9 + 0.1 * Math.sin(tn * 2 + i)); });
    // contenitore di rame: dal fondo del capannone alla gabbia, poi giù, poi sul carrello, poi nel foro
    gabbia.position.set(SHX, gy, FZ - 0.45);
    const top = 4.0; fune.scale.y = Math.max(0.01, top - (gy + 1.7)); fune.position.y = gy + 1.7 + (top - gy - 1.7) / 2;
    let rp;
    if (t < PASSA[1]) { const u = smooth(ramp(t, ...PASSA)); rp = V(lerp(-0.6, SHX, u), 0.1 + 0.9 * Math.sin(u * Math.PI) * (u < 1 ? 1 : 0), lerp(-0.6, FZ - 0.45, u)); }
    else if (t < CARRO[0]) rp = V(SHX, gy + 0.12, FZ - 0.45);
    else if (t < NEL_FORO[0]) { const u = smooth(ramp(t, ...CARRO)); rp = V(lerp(SHX, HOLES[2], u), TY + 0.3 + 0.05 * Math.sin(u * Math.PI), FZ - 0.45); }
    else { const u = smooth(ramp(t, ...NEL_FORO)); rp = V(HOLES[2], lerp(TY + 0.3, TY - HD + 0.2, u), FZ - 0.45); }
    rame.g.position.copy(rp);
    carro.visible = t > CARRO[0] - 0.4; carro.position.set(t < CARRO[0] ? SHX + 0.9 : lerp(SHX + 0.9, HOLES[2] + 0.9, smooth(ramp(t, ...CARRO))), TY, FZ - 0.45);
    // argilla
    const a = smooth(ramp(t, ...ARGILLA));
    holeFill.material.opacity = 0.45 * smooth(ramp(t, NEL_FORO[1] - 0.1, NEL_FORO[1] + 0.4));
    tunFill.scale.x = Math.max(0.001, a * (HOLES[2] + 0.7 + 4.1)); tunFill.visible = a > 0.002;
  }
  return { scene, camera: cam, aggiorna };
}
