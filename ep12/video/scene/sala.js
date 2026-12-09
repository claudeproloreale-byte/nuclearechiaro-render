// Puntata 12 — SALA CONTROLLO del blocco 4 (3,9–5,1: orologio 1:20; 36,05–37,9: orologio 1:23; 43,1–46,0: il pulsante).
// v3 (nota dell'autore: «rendi il quadro di comando più realistico»). Misure in metri. Parete a pannelli su tre lati spezzati
// (centro e due ali inclinate), alta 2,6 m, color grigio-verde; ogni pannello disegnato su canvas: schema sinottico con le
// linee colorate e le lampadine, strumenti a profilo con l'indice rosso, quadranti tondi, registratori a carta, file di
// chiavi. Al centro il quadro delle barre di controllo: quadranti tondi disposti come la pianta del nocciolo (le lancette
// seguono le barre). Sopra, l'orologio digitale. Davanti, il banco inclinato con le chiavi nere, le lampade e, sotto il
// coperchio trasparente, il pulsante rotondo di emergenza. Soffitto con le plafoniere, pavimento di linoleum, sedie.
import { THREE, W, H, V, clamp01, smooth, ramp, lerp, hash, track, setSeed, std, basic, mesh, glow, gradientBg, addFade } from '/comune/base.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { ambiente } from './materiali.js';
import { inserimento } from './curve.js';
import { rt } from '../tempi.js';

export const T_PREME = 44.35;
const VERDINO = '#b7c3b4';

// pannello disegnato su canvas (larghezza 0,8 m, altezza 2,6 m: 256 × 832 px); tipo: 0 sinottico, 1 strumenti, 2 registratori
function texPannello(tipo, seed) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 832; const g = c.getContext('2d'), R = k => hash(seed * 13.1 + k);
  g.fillStyle = VERDINO; g.fillRect(0, 0, 256, 832);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, 0, 3, 832); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(253, 0, 3, 832);
  g.fillStyle = '#5c665c'; g.fillRect(0, 0, 256, 40); for (let i = 0; i < 4; i++) { g.fillStyle = '#e8e4d4'; g.fillRect(12 + i * 60, 12, 48, 16); }
  let y = 52;
  if (tipo === 0) {   // schema sinottico: linee colorate con le lampadine quadrate
    const cols = ['#c43a2a', '#2a6ac4', '#2a8a4a', '#d0a020'];
    for (let k = 0; k < 7; k++) { g.strokeStyle = cols[k % 4]; g.lineWidth = 5; g.beginPath(); const x0 = 20 + R(k) * 60, yy = y + 20 + k * 44; g.moveTo(x0, yy); g.lineTo(140 + R(k + 9) * 90, yy); g.lineTo(140 + R(k + 9) * 90, yy + 30 * (R(k + 3) - 0.3)); g.stroke();
      for (let q = 0; q < 3; q++) { const lx = x0 + 30 + q * 50; g.fillStyle = R(k * 7 + q) < 0.3 ? '#f4f0c8' : '#3c443c'; g.fillRect(lx - 7, yy - 7, 14, 14); g.strokeStyle = '#222'; g.lineWidth = 1.5; g.strokeRect(lx - 7, yy - 7, 14, 14); } }
    y += 330;
  } else {             // strumenti a profilo con la scala e l'indice rosso, poi quadranti tondi
    for (let k = 0; k < 4; k++) { const x = 18 + k * 58; g.fillStyle = '#2a2e2a'; g.fillRect(x - 3, y - 3, 46, 156); g.fillStyle = '#f2efe4'; g.fillRect(x, y, 40, 150);
      g.fillStyle = '#111'; for (let s = 0; s <= 10; s++) g.fillRect(x + 4, y + 10 + s * 13, s % 5 ? 8 : 14, 1.5); g.fillStyle = '#d02a1a'; g.fillRect(x + 4, y + 20 + R(k) * 110, 30, 3); }
    y += 175;
    for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++) { const cx = 46 + k * 82, cy = y + 40 + r * 88; g.fillStyle = '#2a2e2a'; g.beginPath(); g.arc(cx, cy, 36, 0, 6.29); g.fill(); g.fillStyle = '#f2efe4'; g.beginPath(); g.arc(cx, cy, 31, 0, 6.29); g.fill();
      g.strokeStyle = '#111'; g.lineWidth = 1.5; for (let s = 0; s <= 8; s++) { const a = Math.PI * (0.8 + s * 0.175); g.beginPath(); g.moveTo(cx + Math.cos(a) * 24, cy + Math.sin(a) * 24); g.lineTo(cx + Math.cos(a) * 30, cy + Math.sin(a) * 30); g.stroke(); }
      const a = Math.PI * (0.8 + R(r * 5 + k) * 1.4); g.lineWidth = 2.5; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 26, cy + Math.sin(a) * 26); g.stroke(); }
    y += 190;
  }
  if (tipo === 2 || tipo === 0) {   // registratori a carta
    for (let k = 0; k < 2; k++) { const x = 16 + k * 116; g.fillStyle = '#2a2e2a'; g.fillRect(x - 4, y - 4, 108, 128); g.fillStyle = '#f6f2e2'; g.fillRect(x, y, 100, 120);
      g.strokeStyle = 'rgba(200,80,80,0.35)'; g.lineWidth = 1; for (let s = 0; s < 10; s++) { g.beginPath(); g.moveTo(x + s * 10, y); g.lineTo(x + s * 10, y + 120); g.stroke(); g.beginPath(); g.moveTo(x, y + s * 12); g.lineTo(x + 100, y + s * 12); g.stroke(); }
      ['#c02020', '#2040c0', '#208030'].forEach((col, q) => { g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); let px = x + 20 + q * 25; for (let s = 0; s <= 24; s++) { px += (R(k * 50 + q * 7 + s) - 0.5) * 8; px = Math.min(x + 95, Math.max(x + 5, px)); s ? g.lineTo(px, y + s * 5) : g.moveTo(px, y); } g.stroke(); }); }
    y += 140;
  } else y += 10;
  while (y < 760) { for (let k = 0; k < 6; k++) { const x = 24 + k * 40; g.fillStyle = '#1c1c1c'; g.beginPath(); g.ellipse(x, y + 14, 9, 13, 0, 0, 6.29); g.fill(); g.fillStyle = R(y + k) < 0.25 ? '#f0e8b0' : R(y + k * 3) < 0.15 ? '#e05040' : '#4a524a'; g.fillRect(x - 6, y - 10, 12, 8); } y += 46; }
  g.fillStyle = '#7d877c'; g.fillRect(0, 780, 256, 52);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// piano del banco (v7, nota dell'autore: «cerchi neri e rettangoli bianchi messi a caso»): moduli in fila, ognuno con la
// targhetta, una fila di spie e due file di chiavi rotanti uguali; texture in scala (400 px per metro) così niente si deforma.
// liberoX: dove sta il pulsante (in metri dal bordo sinistro), lì un riquadro vuoto
function texBanco(w, liberoX = null) {
  const PXM = 400, c = document.createElement('canvas'); c.width = Math.round(w * PXM); c.height = Math.round(0.62 * PXM); const g = c.getContext('2d'), W = c.width, Hh = c.height;
  g.fillStyle = '#a9b6a6'; g.fillRect(0, 0, W, Hh); g.fillStyle = '#5c665c'; g.fillRect(0, 0, W, 10); g.fillRect(0, Hh - 10, W, 10);
  const MOD = 0.4 * PXM;
  for (let m = 0; m * MOD < W; m++) { const x0 = m * MOD;
    if (liberoX !== null && Math.abs(x0 + MOD / 2 - liberoX * PXM) < MOD) continue;
    g.strokeStyle = 'rgba(60,70,60,0.55)'; g.lineWidth = 2; g.strokeRect(x0 + 6, 18, MOD - 12, Hh - 36);
    g.fillStyle = '#ece8da'; g.fillRect(x0 + 24, 30, MOD - 48, 16);
    for (let k = 0; k < 5; k++) { const x = x0 + 28 + k * (MOD - 56) / 4;
      g.fillStyle = hash(m * 7 + k) < 0.25 ? '#f4f0c8' : '#3c4a40'; g.beginPath(); g.arc(x, 70, 6, 0, 6.29); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 1.5; g.stroke();
      [112, 170].forEach((y, r) => { g.fillStyle = '#6a7268'; g.beginPath(); g.arc(x, y, 13, 0, 6.29); g.fill(); g.fillStyle = '#1c1c1c'; g.save(); g.translate(x, y); g.rotate((hash(m * 13 + k * 3 + r) < 0.5 ? -1 : 1) * 0.5); g.fillRect(-14, -4, 28, 8); g.restore(); }); } }
  if (liberoX !== null) { const x = liberoX * PXM; g.fillStyle = '#9aa898'; g.fillRect(x - MOD + 10, 18, 2 * MOD - 20, Hh - 36); g.strokeStyle = 'rgba(60,70,60,0.7)'; g.lineWidth = 3; g.strokeRect(x - MOD + 10, 18, 2 * MOD - 20, Hh - 36); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export function creaSala(renderer) {
  setSeed(1202);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, W / H, 0.05, 100); scene.add(camera); addFade(camera);
  scene.environment = ambiente(renderer); scene.environmentIntensity = 0.25;
  gradientBg(scene, 0xcfd3cf, 0xbfc3bf);
  scene.add(new THREE.HemisphereLight(0xf4f6f0, 0x6a6458, 1.1));
  const top = new THREE.DirectionalLight(0xfffaf0, 1.2); top.position.set(1, 6, 4); scene.add(top);
  const ZW = -3.0, LATI = [[0, ZW, 6.4, 0], [-4.45, ZW + 1.3, 3.0, 0.72], [4.45, ZW + 1.3, 3.0, -0.72]];
  const pannM = [0, 1, 2, 1, 0, 2, 1].map((tp, i) => std(0xffffff, { map: texPannello(tp, i + 1), roughness: 0.55, metalness: 0.05 }));
  const sopraM = std(0xd8dad2, { roughness: 0.9 });
  let np = 0;
  LATI.forEach(([cx, cz, w, ry]) => {
    const g = new THREE.Group(); g.position.set(cx, 0, cz); g.rotation.y = ry; scene.add(g);
    const n = Math.round(w / 0.8);
    for (let k = 0; k < n; k++) { const x = -w / 2 + 0.4 + k * 0.8;
      if (!(ry === 0 && Math.abs(x) < 1.25)) mesh(new THREE.PlaneGeometry(0.8, 2.6), pannM[np++ % pannM.length], g, V(x, 1.3, 0));
      if (!(ry === 0 && Math.abs(x - 0.4) < 1.3)) mesh(new THREE.BoxGeometry(0.02, 2.6, 0.04), std(0x7d877c), g, V(x - 0.4, 1.3, 0.02)); }
    mesh(new THREE.PlaneGeometry(w, 1.2), sopraM, g, V(0, 3.2, 0));
    mesh(new THREE.BoxGeometry(w, 0.1, 0.12), std(0x6c766b), g, V(0, 2.62, 0.04));
  });
  // quadro centrale delle barre: quadranti tondi disposti a cerchio
  const quadro = new THREE.Group(); quadro.position.set(0, 1.62, ZW + 0.01); quadro.scale.setScalar(0.82); scene.add(quadro);
  mesh(new THREE.PlaneGeometry(2.5, 2.6), std(0x9fac9c, { roughness: 0.6 }), quadro, V(0, -0.25, 0));
  mesh(new THREE.RingGeometry(0.98, 1.02, 96), basic(0x4a544a), quadro, V(0, 0, 0.002));
  const QD = []; for (let y = -0.94; y <= 0.95; y += 0.125) for (let x = -0.94; x <= 0.95; x += 0.125) if (Math.hypot(x, y) < 0.95) QD.push({ x, y, gr: Math.floor(hash(QD.length * 3.7) * 4) });
  const NQ = QD.length;
  const faccia = new THREE.InstancedMesh(new THREE.CircleGeometry(0.05, 20), new THREE.MeshBasicMaterial({ color: 0xf2efe4 }), NQ);
  const cornice = new THREE.InstancedMesh(new THREE.RingGeometry(0.05, 0.06, 20), std(0x2a2e2a, { metalness: 0.5, roughness: 0.4 }), NQ);
  const agoGeo = new THREE.PlaneGeometry(0.006, 0.042); agoGeo.translate(0, 0.021, 0);
  const aghi = new THREE.InstancedMesh(agoGeo, new THREE.MeshBasicMaterial({ color: 0x111111 }), NQ);
  quadro.add(faccia, cornice, aghi);
  { const m = new THREE.Matrix4(); QD.forEach((d, k) => { m.makeTranslation(d.x, d.y, 0.004); faccia.setMatrixAt(k, m); m.makeTranslation(d.x, d.y, 0.006); cornice.setMatrixAt(k, m); }); }
  const INS = [0, 1, 2, 3].map(inserimento);
  // tre strumenti grandi sotto il quadro (potenza)
  const potQ = [-0.7, 0, 0.7].map(x => { const g = new THREE.Group(); g.position.set(x, -1.18, 0.01); quadro.add(g);
    mesh(new THREE.BoxGeometry(0.5, 0.36, 0.04), std(0x2a2e2a), g); mesh(new THREE.PlaneGeometry(0.44, 0.3), basic(0xf2efe4), g, V(0, 0, 0.025));
    for (let s = 0; s <= 10; s++) { const a = Math.PI * (0.85 - s * 0.07); mesh(new THREE.PlaneGeometry(0.004, s % 5 ? 0.02 : 0.035), basic(0x111111), g, V(Math.cos(a) * 0.2, -0.12 + Math.sin(a) * 0.2, 0.027)).rotation.z = a - Math.PI / 2; }
    const ag = new THREE.Group(); ag.position.set(0, -0.12, 0.03); g.add(ag); const gg = new THREE.PlaneGeometry(0.006, 0.2); gg.translate(0, 0.1, 0); mesh(gg, basic(0xd02a1a), ag); return ag; });
  // orologio digitale
  const clk = document.createElement('canvas'); clk.width = 512; clk.height = 200; const cg = clk.getContext('2d');
  const clkTex = new THREE.CanvasTexture(clk); clkTex.colorSpace = THREE.SRGBColorSpace;
  const orologio = new THREE.Group(); orologio.position.set(0, 2.95, ZW + 0.06); scene.add(orologio);
  mesh(new RoundedBoxGeometry(0.9, 0.36, 0.1, 2, 0.02), std(0x1e2024, { roughness: 0.5 }), orologio);
  mesh(new THREE.PlaneGeometry(0.8, 0.3), new THREE.MeshBasicMaterial({ map: clkTex }), orologio, V(0, 0, 0.052));
  const clkG = glow(0xff3020, orologio, 1.0); clkG.position.z = 0.1; clkG.material.opacity = 0.25;
  let clkTxt = '';
  const scriviOra = s => { if (s === clkTxt) return; clkTxt = s; cg.fillStyle = '#100404'; cg.fillRect(0, 0, 512, 200); cg.font = '700 160px Poppins'; cg.textAlign = 'center'; cg.textBaseline = 'middle'; cg.shadowColor = '#ff2a1a'; cg.shadowBlur = 20; cg.fillStyle = '#ff3a26'; cg.fillText(s, 256, 108); clkTex.needsUpdate = true; };
  // soffitto e pavimento
  mesh(new THREE.PlaneGeometry(16, 10), std(0xe2e4de, { roughness: 0.9 }), scene, V(0, 3.8, 1)).rotation.x = Math.PI / 2;
  for (let i = -3; i <= 3; i++) for (let k = 0; k < 4; k++) mesh(new THREE.BoxGeometry(1.1, 0.04, 0.5), basic(0xf8f8f0), scene, V(i * 1.6, 3.78, -2.2 + k * 1.5));
  { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#8a7660'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(0,0,0,${hash(i) * 0.08})`; g.fillRect(hash(i * 3) * 256, hash(i * 7) * 256, 40, 3); } g.strokeStyle = 'rgba(0,0,0,0.25)'; g.strokeRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(12, 8);
    mesh(new THREE.PlaneGeometry(16, 10), std(0xffffff, { map: t, roughness: 0.6 }), scene, V(0, 0, 1)).rotation.x = -Math.PI / 2; }
  // banco inclinato
  const bancoM = std(0xa3b0a0, { roughness: 0.6 });
  [[0, ZW + 1.1, 5.6, 0], [-3.9, ZW + 2.35, 2.6, 0.72], [3.9, ZW + 2.35, 2.6, -0.72]].forEach(([cx, cz, w, ry]) => {
    const g = new THREE.Group(); g.position.set(cx, 0, cz); g.rotation.y = ry; scene.add(g);
    mesh(new RoundedBoxGeometry(w, 0.75, 0.7, 2, 0.02), bancoM, g, V(0, 0.375, 0));
    const piano = mesh(new THREE.BoxGeometry(w, 0.04, 0.62), [bancoM, bancoM, std(0xffffff, { map: texBanco(w, ry === 0 ? 0.45 + w / 2 : null), roughness: 0.55 }), bancoM, bancoM, bancoM], g, V(0, 0.86, -0.05)); piano.rotation.x = 0.32;
    mesh(new THREE.BoxGeometry(w, 0.05, 0.12), std(0x5c665c), g, V(0, 0.78, 0.3));
  });
  // pulsante di emergenza
  const puls = new THREE.Group(); puls.position.set(0.45, 0.9, ZW + 1.02); puls.rotation.x = 0.32; scene.add(puls);
  // v5 (nota dell'autore): pulsante più grande, con «AZ-5» scritto sopra e la targhetta «SCRAM» sotto
  puls.scale.setScalar(1.9);
  mesh(new THREE.CylinderGeometry(0.06, 0.065, 0.015, 32), std(0xe8c030, { roughness: 0.5 }), puls, V(0, 0.012, 0));
  const azTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#d02a1a'; g.fillRect(0, 0, 256, 256);
    g.font = '700 74px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff'; g.fillText('AZ-5', 128, 134); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const bottone = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.038, 0.03, 32), [std(0xd02a1a, { roughness: 0.35, emissive: 0x801008, emissiveIntensity: 0.2 }), std(0xffffff, { map: azTex, roughness: 0.35, emissive: 0x801008, emissiveIntensity: 0.15 }), std(0xd02a1a)]);
  bottone.position.set(0, 0.03, 0); bottone.rotation.y = Math.PI / 2; puls.add(bottone);   // v6: scritta in orizzontale
  { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#f2efe4'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#1a1a1a'; g.lineWidth = 8; g.strokeRect(4, 4, 504, 120);
    g.font = '700 84px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1a1a1a'; g.fillText('SCRAM', 256, 70); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const targa = mesh(new THREE.PlaneGeometry(0.12, 0.03), new THREE.MeshBasicMaterial({ map: t }), puls, V(0, 0.006, 0.09)); targa.rotation.x = -Math.PI / 2; }
  const cop = new THREE.Group(); cop.position.set(0, 0.02, -0.07); puls.add(cop);
  { const vetro = mesh(new RoundedBoxGeometry(0.13, 0.05, 0.13, 3, 0.012), new THREE.MeshStandardMaterial({ color: 0xbfe0ff, transparent: true, opacity: 0.42, roughness: 0.02, metalness: 0.3, depthWrite: false }), cop, V(0, 0.025, 0.065));   // v7: teca più visibile, con gli spigoli chiari
    const sp = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.13, 0.05, 0.13)), new THREE.LineBasicMaterial({ color: 0xf4fbff, transparent: true, opacity: 0.9 })); sp.position.copy(vetro.position); cop.add(sp);
    mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.13, 8), std(0xb4bcc6, { metalness: 0.8, roughness: 0.3 }), cop, V(0, 0, 0)).rotation.z = Math.PI / 2; }
  cop.rotation.x = -1.7;
  const pulsG = glow(0xff4030, puls, 0.25); pulsG.position.y = 0.06;
  // sedie
  const sediaM = std(0x3a3e44, { roughness: 0.7 }), sedileM = std(0x6a4a3a, { roughness: 0.8 });
  [[-2.2, ZW + 2.0, 0.5], [2.3, ZW + 2.1, -0.4]].forEach(([x, z, r]) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = r; scene.add(g);
    mesh(new RoundedBoxGeometry(0.46, 0.08, 0.46, 2, 0.03), sedileM, g, V(0, 0.48, 0)); mesh(new RoundedBoxGeometry(0.44, 0.5, 0.06, 2, 0.03), sedileM, g, V(0, 0.8, 0.22));
    mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 8), sediaM, g, V(0, 0.26, 0));
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; const m = mesh(new THREE.BoxGeometry(0.3, 0.03, 0.04), sediaM, g, V(Math.cos(a) * 0.15, 0.05, Math.sin(a) * 0.15)); m.rotation.y = -a; } });
  const CAM = track(rt([[3.9, [2.6, 1.65, 4.2, -0.6, 1.75, ZW]], [5.1, [2.4, 1.65, 3.7, -0.5, 1.8, ZW]],
    [36.0, [-2.6, 1.65, 4.2, 0.6, 1.75, ZW]], [37.9, [-2.4, 1.65, 3.7, 0.5, 1.8, ZW]],
    [43.1, [1.1, 1.75, 0.2, 0.4, 1.0, ZW + 0.9]], [46.0, [0.95, 1.6, -0.3, 0.42, 0.95, ZW + 0.95]]]));   // v17 (note dell'autore: partenze di colpo e scatti): le chiavi della camera passano per la WARP e la camera segue il tempo del video
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1);

  function aggiorna(tn, t) {
    const c = CAM(tn);
    const vib = t > 43.0 && t < 46.2 ? 0.012 : 0;   // v17: anche la sala trema (situazione instabile)
    const vx = vib * (Math.sin(tn * 41) + 0.6 * Math.sin(tn * 63 + 1.1)), vy = vib * (Math.sin(tn * 47 + 0.5) + 0.5 * Math.sin(tn * 73));
    camera.position.set(c[0] + Math.sin(tn * 0.3) * 0.01 + vx, c[1] + Math.sin(tn * 0.23) * 0.008 + vy, c[2]); camera.lookAt(c[3] + vx * 0.5, c[4] + vy * 0.5, c[5]);
    scriviOra(t < 20 ? '1:20' : '1:23');
    clkG.material.opacity = 0.22 + 0.05 * Math.sin(tn * 2);
    const dopo = smooth(ramp(t, T_PREME + 0.2, T_PREME + 3));
    QD.forEach((d, k) => { const ins = INS[d.gr](Math.max(t, 36)) + 0.35 * dopo, a = Math.PI * 0.75 - clamp01(ins) * Math.PI * 1.5;
      _p.set(d.x, d.y, 0.008); _q.setFromEuler(_e.set(0, 0, a)); _m.compose(_p, _q, _s); aghi.setMatrixAt(k, _m); });
    aghi.instanceMatrix.needsUpdate = true;
    const pw = t < 20 ? 0.12 : lerp(0.12, 0.35, smooth(ramp(t, 37, 46)));
    potQ.forEach((a, i) => { a.rotation.z = Math.PI * 0.35 - pw * Math.PI * 0.7 + 0.01 * Math.sin(tn * 3 + i); });
    const press = ramp(t, T_PREME - 0.1, T_PREME) * (1 - ramp(t, T_PREME + 0.5, T_PREME + 0.7));
    bottone.position.y = 0.03 - 0.014 * press;
    pulsG.material.opacity = t > T_PREME ? 0.85 * (0.6 + 0.4 * Math.sin(tn * 9)) * (1 - ramp(t, 45.6, 46.0)) : 0.08;
  }
  return { scene, camera, aggiorna };
}
