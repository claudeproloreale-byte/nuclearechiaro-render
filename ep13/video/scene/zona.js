// Puntata 13 — LA ZONA DEI 30 KM vista dall'alto (B7, 43,0–49,6), al tramonto. Scala: 1 unità = 1 km.
// Terreno a campi e boschi, il fiume Pripyat a est, il bacino di raffreddamento a sud-est della centrale, la centrale al
// centro (piccoli blocchi e il camino), Pripyat 3 km a nord-ovest, la cittadina di Chernobyl 15 km a sud-est, villaggi.
//   43,6–45,0  il cerchio rosso tratteggiato si allarga fino a 30 km
//   44,6–49,3  colonne di autobus escono dal cerchio lungo le strade (verso sud, verso Kiev)
//   46,4–49,3  le luci delle case si spengono una alla volta
import { THREE, W, H, V, clamp01, smooth, ramp, lerp, hash, track, setSeed, rnd, std, basic, mesh, glow, gradientBg, addFade } from '/comune/base.js';

export const CERCHIO = [43.6, 45.0], BUS = [44.6, 49.3], LUCI = [46.4, 49.3];
const R = 30;

export function creaZona() {
  setSeed(1306);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, W / H, 1, 2000); scene.add(camera); addFade(camera);
  gradientBg(scene, 0x2a2c48, 0xd88a5a);
  scene.fog = new THREE.Fog(0x8a6a68, 220, 520);
  scene.add(new THREE.HemisphereLight(0xb0b8d8, 0x3a3020, 0.95));
  const sole = new THREE.DirectionalLight(0xffb880, 1.3); sole.position.set(-200, 60, 40); scene.add(sole);
  // terreno: texture disegnata (campi, boschi, fiume, bacino, strade)
  const S = 160, TW = 2048, c = document.createElement('canvas'); c.width = c.height = TW; const g = c.getContext('2d');
  const TX = x => (x / S + 0.5) * TW, TZ = z => (z / S + 0.5) * TW;   // x verso est, z verso sud
  g.fillStyle = '#4a5a34'; g.fillRect(0, 0, TW, TW);
  for (let i = 0; i < 1400; i++) { const x = rnd() * TW, y = rnd() * TW, w = 20 + rnd() * 70, h = 20 + rnd() * 70; g.fillStyle = ['#5e6a3a', '#6a6a44', '#4e5e36', '#7a7248', '#556a3e'][Math.floor(rnd() * 5)]; g.save(); g.translate(x, y); g.rotate(rnd() * 0.6 - 0.3); g.fillRect(-w / 2, -h / 2, w, h); g.restore(); }   // campi
  for (let i = 0; i < 260; i++) { const x = rnd() * TW, y = rnd() * TW, r = 30 + rnd() * 90; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(34,52,32,0.9)'); gr.addColorStop(1, 'rgba(34,52,32,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }   // boschi
  // fiume Pripyat: da nord-ovest, passa a est della centrale e scende verso sud-est
  const FIUME = [[-80, -60], [-40, -42], [-14, -26], [4, -14], [9, -4], [10, 8], [14, 22], [22, 40], [30, 60], [38, 80]];
  g.strokeStyle = '#3a5a78'; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 18; g.beginPath(); FIUME.forEach(([x, z], i) => i ? g.lineTo(TX(x), TZ(z)) : g.moveTo(TX(x), TZ(z))); g.stroke();
  g.strokeStyle = '#4a6a88'; g.lineWidth = 8; g.stroke();
  // bacino di raffreddamento (11 km, a sud-est della centrale)
  g.fillStyle = '#3c5c7a'; g.save(); g.translate(TX(3.5), TZ(4.5)); g.rotate(0.85); g.beginPath(); g.roundRect(-150, -38, 300, 76, 36); g.fill(); g.restore();
  // strade
  g.strokeStyle = 'rgba(150,140,120,0.85)'; g.lineWidth = 5;
  const STRADE = [[[-2, -3], [-6, 2], [-10, 12], [-14, 30], [-18, 50], [-20, 80]], [[0, 0], [5, 6], [8, 13], [12, 25], [16, 45], [20, 80]], [[-2, -3], [-20, -8], [-50, -15], [-80, -20]], [[8, 13], [30, 18], [60, 22]], [[-6, 2], [-30, 0], [-60, 4]]];
  STRADE.forEach(s => { g.beginPath(); s.forEach(([x, z], i) => i ? g.lineTo(TX(x), TZ(z)) : g.moveTo(TX(x), TZ(z))); g.stroke(); });
  const terT = new THREE.CanvasTexture(c); terT.colorSpace = THREE.SRGBColorSpace; terT.anisotropy = 8;
  const ter = mesh(new THREE.PlaneGeometry(S, S), std(0xffffff, { map: terT, roughness: 1 }), scene, V(0, 0, 0)); ter.rotation.x = -Math.PI / 2;
  mesh(new THREE.PlaneGeometry(2000, 2000), std(0x3a4430, { roughness: 1 }), scene, V(0, -0.05, 0)).rotation.x = -Math.PI / 2;
  // alberi (boschi) in rilievo: coni scuri
  const albG = new THREE.ConeGeometry(0.25, 0.8, 6); albG.translate(0, 0.4, 0);
  const NA = 2600, alb = new THREE.InstancedMesh(albG, std(0x1e3220, { roughness: 1 }), NA); scene.add(alb);
  { const M = new THREE.Matrix4(); let k = 0; while (k < NA) { const x = (rnd() - 0.5) * S, z = (rnd() - 0.5) * S; if (Math.hypot(x, z) < 4) continue; if (Math.hypot(x - 3.5, z - 4.5) < 7) continue; const s = 0.7 + rnd() * 0.9; M.makeScale(s, s, s); M.setPosition(x, 0, z); alb.setMatrixAt(k++, M); } }
  // centrale: blocchi e camino (esagerati) e il blocco 4 con il fumo
  const cM = std(0xb8bcbe, { roughness: 0.9 });
  mesh(new THREE.BoxGeometry(2.2, 0.35, 0.7), cM, scene, V(0, 0.17, 0.2)); mesh(new THREE.BoxGeometry(0.5, 0.6, 0.5), cM, scene, V(-0.6, 0.3, -0.3)); mesh(new THREE.BoxGeometry(0.5, 0.6, 0.5), cM, scene, V(0.3, 0.3, -0.3));
  mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.6, 10), std(0xc8362a), scene, V(-0.15, 0.8, -0.3));
  const fuocoZ = glow(0xff6a20, scene, 2.6); fuocoZ.position.set(0.3, 0.8, -0.3);
  // Pripyat (3 km a nord-ovest) e la cittadina di Chernobyl (15 km a sud-est): blocchi di case
  const casaM = std(0xd8d2c4, { roughness: 0.9 });
  const CASE = [];
  const citta = (cx, cz, n, rr, alti) => { for (let i = 0; i < n; i++) { const a = rnd() * 6.28, d = Math.sqrt(rnd()) * rr, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d, h = alti ? 0.2 + rnd() * 0.5 : 0.08 + rnd() * 0.05;
    mesh(new THREE.BoxGeometry(alti ? 0.22 : 0.12, h, alti ? 0.5 : 0.12), casaM, scene, V(x, h / 2, z)); CASE.push([x, h + 0.05, z]); } };
  citta(-2.5, -3.2, 70, 1.4, true);   // Pripyat
  citta(8.5, 13, 40, 1.2, false);     // Chernobyl
  // villaggi sparsi dentro il cerchio
  for (let v = 0; v < 26; v++) { const a = hash(v * 3.1) * 6.28, d = 6 + hash(v * 5.7) * 22; citta(Math.cos(a) * d, Math.sin(a) * d, 8, 0.6, false); }
  // luci delle case: punti caldi che si spengono uno alla volta
  const LP = new Float32Array(CASE.length * 3), LC = new Float32Array(CASE.length * 3);
  CASE.forEach(([x, y, z], i) => LP.set([x, y + 0.05, z], i * 3));
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(LP, 3)); lg.setAttribute('color', new THREE.BufferAttribute(LC, 3));
  const luci = new THREE.Points(lg, new THREE.PointsMaterial({ size: 0.55, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); luci.frustumCulled = false; scene.add(luci);
  const SPEGNI = CASE.map((p, i) => LUCI[0] + (LUCI[1] - LUCI[0] - 0.3) * hash(i * 2.7));
  // cerchio dei 30 km: trattini rossi su un anello, poi un velo rosso leggero dentro
  const NT = 90, trattoG = new THREE.BoxGeometry(1.1, 0.12, 0.35);
  const tratti = new THREE.InstancedMesh(trattoG, basic(0xff3a2a), NT); scene.add(tratti);
  const velo = mesh(new THREE.CircleGeometry(1, 96), basic(0xff3a2a, { transparent: true, opacity: 0, depthWrite: false }), scene, V(0, 0.15, 0)); velo.rotation.x = -Math.PI / 2;
  // v4: veicoli diversi (autobus color crema con la fascia blu, camion con il cassone verde, automobili di vari colori),
  // pochi e distanziati, ognuno sulla sua strada; arrivati in fondo alla strada spariscono (prima si accumulavano lì).
  const PERC = [STRADE[0], STRADE[1], STRADE[2], STRADE[4]];
  const veicolo = tipo => { const g = new THREE.Group(); scene.add(g); const sc = std(0x2a2c30, { roughness: 0.6 });
    if (tipo === 'bus') { mesh(new THREE.BoxGeometry(0.2, 0.18, 0.62), std(0xece4cc, { roughness: 0.5 }), g, V(0, 0.13, 0)); mesh(new THREE.BoxGeometry(0.205, 0.04, 0.62), std(0x2a5a9a), g, V(0, 0.1, 0)); mesh(new THREE.BoxGeometry(0.205, 0.05, 0.56), std(0x24303a, { roughness: 0.2 }), g, V(0, 0.18, 0)); }
    else if (tipo === 'camion') { mesh(new THREE.BoxGeometry(0.19, 0.17, 0.17), std(0x6a7a4a), g, V(0, 0.12, 0.24)); mesh(new THREE.BoxGeometry(0.2, 0.2, 0.4), std(0x4a5a3a, { roughness: 0.8 }), g, V(0, 0.14, -0.08)); }
    else { const col = [0xb83a2e, 0xe8e2d2, 0x3a6a9a, 0x5a8a5a, 0xd8b040][Math.floor(rnd() * 5)]; mesh(new THREE.BoxGeometry(0.14, 0.07, 0.3), std(col, { roughness: 0.4 }), g, V(0, 0.07, 0)); mesh(new THREE.BoxGeometry(0.13, 0.06, 0.16), std(col, { roughness: 0.4 }), g, V(0, 0.13, -0.02)); }
    const f = glow(0xfff0c0, g, 0.5); f.position.set(0, 0.1, 0.36); f.material.opacity = 0.7; g.scale.setScalar(1.6); g.visible = false; return g; };
  const TIPI = ['bus', 'bus', 'auto', 'bus', 'camion', 'bus', 'auto'];
  const VEICOLI = []; PERC.forEach((_, k) => { for (let j = 0; j < 5; j++) VEICOLI.push({ g: veicolo(TIPI[(k * 3 + j) % TIPI.length]), k, t0: BUS[0] + k * 0.45 + j * 0.75 }); });
  const lun = pts => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return L; };
  const PL = PERC.map(lun);
  const sulPerc = (k, d) => { const pts = PERC[k], L = PL[k]; d = clamp01(d / L[L.length - 1]) * L[L.length - 1]; for (let i = 1; i < L.length; i++) if (d <= L[i]) { const u = (d - L[i - 1]) / (L[i] - L[i - 1]); return [lerp(pts[i - 1][0], pts[i][0], u), lerp(pts[i - 1][1], pts[i][1], u), Math.atan2(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])]; } const n = pts.length; return [pts[n - 1][0], pts[n - 1][1], 0]; };
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), SC = new THREE.Vector3(1, 1, 1), PV = new THREE.Vector3();
  const CAM = track([[43.0, [0, 165, 128, 0, 0, 3]], [49.6, [0, 182, 140, 0, 0, 3]]]);

  function aggiorna(tn, t) {
    const cc = CAM(t); camera.position.set(cc[0] + Math.sin(tn * 0.2) * 0.4, cc[1], cc[2]); camera.lookAt(cc[3], cc[4], cc[5]);
    fuocoZ.material.opacity = 0.65 + 0.15 * Math.sin(tn * 5);
    // cerchio
    const rc = R * smooth(ramp(t, ...CERCHIO)), M2 = new THREE.Matrix4();
    for (let k = 0; k < NT; k++) { const a = k / NT * Math.PI * 2 + tn * 0.02; Q.setFromAxisAngle(V(0, 1, 0), -a); PV.set(Math.cos(a) * rc, 0.2, Math.sin(a) * rc); SC.set(Math.max(0.001, rc / R), 1, 1); M2.compose(PV, Q, SC); tratti.setMatrixAt(k, M2); }
    tratti.instanceMatrix.needsUpdate = true; tratti.visible = rc > 0.3;
    velo.scale.setScalar(Math.max(0.001, rc)); velo.material.opacity = 0.06 * smooth(ramp(t, CERCHIO[1] - 0.4, CERCHIO[1] + 0.4));
    // veicoli: vanno a 8 km/s di scena, corsia di destra; spariscono a fine strada
    VEICOLI.forEach(v => { const d = (t - v.t0) * 8, L = PL[v.k][PL[v.k].length - 1]; v.g.visible = d > 0 && d < L; if (!v.g.visible) return;
      const [x, z, a] = sulPerc(v.k, d); v.g.position.set(x + Math.cos(a) * 0.35, 0.02, z - Math.sin(a) * 0.35); v.g.rotation.y = a; });
    // luci delle case
    CASE.forEach((p, i) => { const on = t < SPEGNI[i] ? 1 : Math.max(0, 1 - (t - SPEGNI[i]) / 0.25), fl = 0.85 + 0.15 * hash(i * 1.3); LC.set([1.0 * on * fl, 0.72 * on * fl, 0.35 * on * fl], i * 3); });
    lg.attributes.color.needsUpdate = true;
  }
  return { scene, camera, aggiorna };
}
