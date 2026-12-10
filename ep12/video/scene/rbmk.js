// Puntata 12 — REATTORE RBMK-1000 in 3D, spaccato (v2, richiesta dell'autore: «un modello 3D vero, dove si vede il reattore»).
// Misure vere, in metri (1 unità = 1 m), centro del nocciolo nell'origine; spicchio di 90° tolto verso la camera (+z).
//   nocciolo di grafite: Ø 11,8 m, alto 7 m; colonne da 25 cm con il canale al centro (nello spicchio la grafite è tolta
//     e si vede la «foresta» dei canali: tubi di zirconio con il combustibile, l'acqua e le bolle di vapore; un canale su 9
//     ha la barra di controllo: assorbitore d'acciaio scuro e, sotto, la punta di grafite)
//   involucro d'acciaio, serbatoio d'acqua anulare, sabbia e calcestruzzo del pozzo
//   piastra superiore «Elena» (Ø 17 m, 3 m) e inferiore; sopra, lo spazio dei tubi vapore-acqua e il pavimento della sala
//     centrale con i tappi quadrati dei canali; la macchina di carico sul suo ponte; muri della sala (dietro e a sinistra)
//   ai lati i quattro separatori di vapore (cilindri orizzontali) con i tubi che arrivano dai canali; sotto, i tubi di caduta,
//   le otto pompe principali (motore verde sopra, giunto che gira), i collettori e i tubi che portano l'acqua sotto il nocciolo
import { THREE, W, H, V, clamp01, smooth, ramp, lerp, hash, track, setSeed, rnd, easeOut, std, basic, mesh, bar, glow, pipeCurve, tube, gradientBg, addFade } from '/comune/base.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { ambiente, calcestruzzo, pannelli, facciaGrafite, facciaPiastra, facciaAcqua, facciaSabbia } from './materiali.js';
import { potenza, vuoto, giri, inserimento, T_LID, T_H2 } from './curve.js';
import { fwarp, rt } from '../tempi.js';

const R_CORE = 5.9, Y_CORE = 3.5, P = 0.25;
const TH0 = Math.PI / 4, THL = Math.PI * 1.5;           // settore rimasto: da +45° a +315° (lo spicchio tolto è verso +z)
const inSpicchio = (x, z) => Math.abs(Math.atan2(x, z)) < Math.PI / 4 - 0.002;

export function creaRbmk(renderer) {
  setSeed(1212);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 500); scene.add(camera); addFade(camera);
  scene.environment = ambiente(renderer); scene.environmentIntensity = 0.55;
  gradientBg(scene, 0x39414a, 0x1b1f24);
  scene.add(new THREE.HemisphereLight(0xdfe8f2, 0x3a3630, 0.9));
  const key = new THREE.DirectionalLight(0xfff2e0, 2.2); key.position.set(18, 30, 26); scene.add(key);
  const rim = new THREE.DirectionalLight(0xa8c4ff, 0.9); rim.position.set(-20, 10, -10); scene.add(rim);
  const coreL = new THREE.PointLight(0xff8a3a, 0, 22, 1.6); coreL.position.set(0, 0, 3.2); scene.add(coreL);

  const acciaio = std(0xb4bcc6, { metalness: 0.75, roughness: 0.35 }), acciaioScuro = std(0x6c747e, { metalness: 0.7, roughness: 0.42 });
  const cls = std(0xffffff, { map: calcestruzzo([3, 2]), roughness: 0.95 });
  const verde = std(0x5f8466, { roughness: 0.55, metalness: 0.15 }), tubiM = std(0xc9cfd6, { metalness: 0.7, roughness: 0.3 });
  const DS = THREE.DoubleSide;
  // settore di cilindro (guscio) e le due facce del taglio
  function guscio(r0, r1, y0, y1, matLato, matTaglio, parent = scene, coperchi = null) {
    const g = new THREE.Group(); parent.add(g); const h = y1 - y0, ym = (y0 + y1) / 2;
    mesh(new THREE.CylinderGeometry(r1, r1, h, 96, 1, true, TH0, THL), matLato, g, V(0, ym, 0)).material.side = DS;
    if (r0 > 0) mesh(new THREE.CylinderGeometry(r0, r0, h, 96, 1, true, TH0, THL), matLato, g, V(0, ym, 0));
    if (coperchi) [y0, y1].forEach(y => { const m = mesh(new THREE.RingGeometry(Math.max(r0, 0.001), r1, 96, 1, TH0 - Math.PI / 2, THL), coperchi, g, V(0, y, 0)); m.rotation.x = -Math.PI / 2; m.material.side = DS; });
    [TH0, -TH0].forEach(th => { const f = mesh(new THREE.PlaneGeometry(r1 - r0, h), matTaglio, g, V(Math.sin(th) * (r0 + r1) / 2, ym, Math.cos(th) * (r0 + r1) / 2)); f.rotation.y = th - Math.PI / 2; f.material.side = DS; });
    return g;
  }
  // ================= pozzo: sabbia e calcestruzzo, serbatoio d'acqua, involucro
  guscio(8.5, 11.0, -9.5, 7.5, cls, std(0xffffff, { map: calcestruzzo([2, 2]), roughness: 0.95 }), scene, cls);
  guscio(6.35, 8.4, -4.5, 4.5, acciaioScuro, std(0xffffff, { map: facciaAcqua(), roughness: 0.3 }), scene, acciaioScuro);
  guscio(6.0, 6.3, -4.5, 4.5, acciaio, acciaio, scene, acciaio);
  guscio(6.3, 6.35, -4.5, 4.5, std(0xffffff, { map: facciaSabbia() }), std(0xffffff, { map: facciaSabbia() }));
  // ================= nocciolo di grafite (270°): lato esterno a colonne e facce del taglio con i canali
  const gT = facciaGrafite(R_CORE, 7);
  const grafLato = std(0xffffff, { map: (() => { const t = facciaGrafite(4, 7); t.repeat.set(9, 1); return t; })(), roughness: 0.85 });
  const grafTaglio = std(0xffffff, { map: gT, roughness: 0.85, emissive: 0xe04018, emissiveMap: gT, emissiveIntensity: 0 });   // v10: si arrossa quando la potenza sale
  grafLato.emissive.set(0xe04018); grafLato.emissiveMap = grafLato.map; grafLato.emissiveIntensity = 0;
  guscio(0, R_CORE, -Y_CORE, Y_CORE, grafLato, grafTaglio, scene, std(0x2e3034, { roughness: 0.9 }));
  // ================= piastra inferiore
  const pT = facciaPiastra(7.25, 2);
  guscio(0, 7.25, -6.5, -4.5, acciaio, std(0xffffff, { map: pT, metalness: 0.5, roughness: 0.4 }), scene, acciaio);
  // ================= piastra superiore «Elena» + spazio dei tubi + pavimento con i tappi: tutto in un gruppo (salta nella B8)
  const elena = new THREE.Group(); scene.add(elena);
  const elenaIn = new THREE.Group(); elena.add(elenaIn);     // ruota intorno al bordo: il gruppo interno è spostato
  guscio(0, 8.5, 4.5, 7.5, acciaio, std(0xffffff, { map: facciaPiastra(8.5, 3), metalness: 0.5, roughness: 0.4 }), elenaIn, acciaio);
  // pezzi della piastra (v5): sei settori da 45° con la faccia d'acciaio; partono dalla posa della piastra al momento della rottura
  const T_ROTTA = 0, PEZZI = [];   // v6 (nota dell'autore): si spacca subito, nel momento dell'esplosione
  // v7 (14:21, nota dell'autore: prima esplosione poco realistica): spicchi pieni (estrusi, con le facce del taglio) di
  // ampiezza diversa e bordo esterno frastagliato, invece di gusci aperti che sembravano lastre sottili e trasparenti
  const tagliM = std(0x5a6068, { metalness: 0.6, roughness: 0.6 });
  { const NP = 8, pesi = Array.from({ length: NP }, (_, k) => 0.6 + hash(k * 7.7)), tot = pesi.reduce((a, b) => a + b, 0); let a0 = TH0;
    for (let k = 0; k < NP; k++) {
      const span = THL * pesi[k] / tot, am = a0 + span / 2, sh = new THREE.Shape(), ri = 0.6 + hash(k * 2.3) * 1.4;
      const pt = (r, a) => [r * Math.sin(a), -r * Math.cos(a)];
      sh.moveTo(...pt(ri, a0));
      for (let j = 0; j <= 10; j++) { const a = a0 + span * j / 10, r = 8.5 - (j && j < 10 ? hash(k * 13 + j) * 0.7 : 0); sh.lineTo(...pt(r, a)); }
      sh.lineTo(...pt(ri, a0 + span));
      const g = new THREE.ExtrudeGeometry(sh, { depth: 3, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, 4.5, 0);
      const m = mesh(g, [acciaio, tagliM], scene); m.visible = false;
      PEZZI.push({ m, am, p0: new THREE.Vector3(), v: new THREE.Vector3(), w: V((hash(k * 3.1) - 0.5) * 2.4, (hash(k * 4.7) - 0.5) * 1.6, (hash(k * 6.3) - 0.5) * 2.4) });
      a0 += span;
    } }
  const preparaPezzi = () => { // posa della piastra alla rottura: posizione del gruppo; velocità verso l'esterno del settore
    const su = easeOut(ramp(T_ROTTA, 0, 1.0), 2.2), pos = V(-2.2 * su, 15 * su, -1.2 * su), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.35 * su, 0.25 * su, 1.05 * su));
    PEZZI.forEach((p, k) => { p.p0.copy(pos); const d = V(Math.sin(p.am), 0.35, Math.cos(p.am)).applyQuaternion(q).normalize(); p.v.copy(d).multiplyScalar(5 + 5 * hash(k * 9.9)); p.v.y += 10 + 7 * hash(k * 2.2); }); };   // v7: più lenti, si vedono volare
  preparaPezzi();
  // monconi dei canali strappati che restano attaccati alla piastra (si vedono solo dopo il salto, come nelle foto)
  const moncM = std(0x9aa3ad, { metalness: 0.7, roughness: 0.35 });
  const monc = new THREE.Group(); elenaIn.add(monc); monc.visible = false;
  { const L = []; for (let i = -22; i <= 22; i += 2) for (let j = -22; j <= 22; j += 2) { const x = i * P, z = j * P; if (Math.hypot(x, z) < R_CORE && !inSpicchio(x, z)) L.push([x, z]); }
    const geo = new THREE.CylinderGeometry(0.05, 0.05, 1, 6); geo.translate(0, -0.5, 0);
    const im = new THREE.InstancedMesh(geo, moncM, L.length); monc.add(im); const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    L.forEach(([x, z], k) => { const len = 0.6 + hash(k * 3.1) * 3.4; q.setFromEuler(e.set((hash(k * 5.7) - 0.5) * 0.5, 0, (hash(k * 7.3) - 0.5) * 0.5)); m.compose(V(x, 4.5, z), q, V(1, len, 1)); im.setMatrixAt(k, m); }); }
  // tubi vapore-acqua sopra la piastra (spazio fra 7,5 e 10): fasci che vanno verso i separatori
  const pavY = 10.0;
  guscio(0, 7.6, pavY - 0.25, pavY, acciaioScuro, acciaioScuro, elenaIn, std(0x9aa1a8, { metalness: 0.6, roughness: 0.4 }));
  // tappi quadrati dei canali (il «pjatačok»): 270°, tinte leggermente diverse; quelli delle barre con il bordo giallo
  const capGeo = new RoundedBoxGeometry(0.22, 0.08, 0.22, 2, 0.02);
  const LAT = [];
  for (let i = -24; i <= 24; i++) for (let j = -24; j <= 24; j++) { const x = i * P, z = j * P; if (Math.hypot(x, z) < R_CORE - 0.05) LAT.push({ x, z, ctrl: ((i % 3) + 3) % 3 === 0 && ((j % 3) + 3) % 3 === 0 }); }
  const capsOk = LAT.filter(l => !inSpicchio(l.x, l.z));
  const caps = new THREE.InstancedMesh(capGeo, std(0xffffff, { metalness: 0.4, roughness: 0.6 }), capsOk.length);   // v7: meno riflessi (in volo sembravano brillantini) scene.add(caps); caps.frustumCulled = false;
  // nell'esplosione i tappi volano via ognuno per conto suo
  const CAPV = capsOk.map((l, k) => ({ v: V(l.x * (0.4 + hash(k * 2.1)) + (hash(k * 5.3) - 0.5) * 4, 5 + hash(k * 7.7) * 10, l.z * (0.4 + hash(k * 3.9)) + (hash(k * 9.1) - 0.5) * 4), w: V(hash(k) * 12, hash(k * 1.3) * 12, hash(k * 1.9) * 12), dt: hash(k * 4.4) * 0.15 }));
  { const m = new THREE.Matrix4(), c = new THREE.Color(); capsOk.forEach((l, k) => { m.makeTranslation(l.x, pavY + 0.04, l.z); caps.setMatrixAt(k, m); const v = 0.72 + 0.12 * hash(k * 1.7);
      if (l.ctrl) c.setRGB(0.95, 0.78, 0.25); else c.setRGB(v, v * 1.01, v * 1.04); caps.setColorAt(k, c); }); }
  // pavimento della sala solo sopra il pozzo (v3: così dall'alto si vedono separatori e tubi), senza lo spicchio
  const pavM = std(0xffffff, { map: pannelli('#8e949a', 8, [6, 6]), metalness: 0.4, roughness: 0.5 });
  { const m = mesh(new THREE.RingGeometry(7.6, 11.0, 96, 1, TH0 - Math.PI / 2, THL), pavM, scene, V(0, pavY, 0)); m.rotation.x = -Math.PI / 2; m.material.side = DS; }
  // ================= canali nello spicchio: tubi, combustibile, barre
  // canali sulle due facce del taglio (diagonali del reticolo, ogni 35 cm): mezzi dentro la grafite, mezzi fuori
  const SP = []; for (let i = 1; i <= 16; i++) [-1, 1].forEach(sd => SP.push({ x: sd * i * P, z: i * P, ctrl: i % 3 === 0, i }));
  const tubeGeo = new THREE.CylinderGeometry(0.05, 0.05, 1, 14); tubeGeo.translate(0, 0.5, 0);
  const tubeM = new THREE.MeshStandardMaterial({ color: 0xbfd4e6, metalness: 0.4, roughness: 0.2, transparent: true, opacity: 0.4, depthWrite: false, emissive: 0x1a4a7a, emissiveIntensity: 0.15 });
  const tubes = new THREE.InstancedMesh(tubeGeo, tubeM, SP.length); scene.add(tubes); tubes.renderOrder = 2;
  const fuelL = SP.filter(l => !l.ctrl), rodL = SP.filter(l => l.ctrl);
  const fuelM = std(0xa8a49c, { emissive: 0xff5a10, emissiveIntensity: 0.5, roughness: 0.35, metalness: 0.6 });
  const fuels = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.038, 0.038, 6.9, 10), fuelM, fuelL.length); scene.add(fuels);
  { const m = new THREE.Matrix4(); fuelL.forEach((l, k) => { m.makeTranslation(l.x, 0, l.z); fuels.setMatrixAt(k, m); }); }
  const altoTubo = 8.6;   // i tubi escono sopra la piastra fino allo spazio dei tubi vapore-acqua
  const setTubi = (topY) => { const m = new THREE.Matrix4(); SP.forEach((l, k) => { m.makeScale(1, topY + 4.5, 1); m.setPosition(l.x, -4.5, l.z); tubes.setMatrixAt(k, m); }); tubes.instanceMatrix.needsUpdate = true; };
  setTubi(altoTubo);
  // barre: assorbitore (acciaio scuro, 6 m) e sotto la punta di grafite (4,5 m); si vedono solo fra -4,5 e 7,5
  const clip = [new THREE.Plane(V(0, 1, 0), 4.5), new THREE.Plane(V(0, -1, 0), 7.5)];
  // v4 (nota dell'autore: «non si capisce quali sono le barre»): barre più grosse (Ø 15 cm invece di 9, esagerate per vederle) che
  // si accendono di giallo quando la voce le nomina (B5, B7); nella B7 la punta di grafite si accende di arancione
  const absM = std(0x6a707a, { metalness: 0.5, roughness: 0.35, emissive: 0xffc020, emissiveIntensity: 0, clippingPlanes: clip }), dispM = std(0x141518, { roughness: 0.7, emissive: 0xff6a10, emissiveIntensity: 0, clippingPlanes: clip });
  const absI = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.075, 0.075, 6, 14), absM, rodL.length), dispI = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.073, 0.073, 4.5, 14), dispM, rodL.length);
  const rodGl = rodL.map(() => { const a = glow(0xffd040, scene, 1.4), b = glow(0xffd040, scene, 1.4), c = glow(0xff7a20, scene, 1.3); return [a, b, c]; });
  scene.add(absI, dispI);
  const gruppo = l => [0, 2, 1, 3, 0][(l.i / 3 - 1) | 0];
  const INS = [0, 1, 2, 3].map(inserimento);
  // bolle: nei canali più vicini alla camera
  const davanti = fuelL;
  const NB = davanti.length * 14, bubM = std(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.35, roughness: 0.2 });
  const bubs = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), bubM, NB); bubs.frustumCulled = false; scene.add(bubs);
  const BUB = Array.from({ length: NB }, (_, i) => ({ l: davanti[i % davanti.length], ph: rnd(), sp: 0.22 + rnd() * 0.2, k: rnd(), r: 0.018 + rnd() * 0.014, w: rnd() * 6 }));
  // ================= separatori di vapore e tubi dai canali
  const SEP = [];
  [-1, 1].forEach(s => [12.4, 15.0].forEach(ax => {
    const g = new THREE.Group(); g.position.set(s * ax, 9.2, -2); scene.add(g);
    mesh(new THREE.CylinderGeometry(1.15, 1.15, 22, 40), acciaio, g).rotation.x = Math.PI / 2;
    [-11, 11].forEach(z => { const e = mesh(new THREE.SphereGeometry(1.15, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), acciaio, g, V(0, 0, z)); e.rotation.x = z > 0 ? Math.PI / 2 : -Math.PI / 2; e.scale.y = 0.45; });
    for (let k = -4; k <= 4; k++) mesh(new THREE.TorusGeometry(1.17, 0.05, 8, 40), acciaioScuro, g, V(0, 0, k * 2.4));
    [-7, 0, 7].forEach(z => { mesh(new THREE.BoxGeometry(1.6, 1.4, 0.4), cls, scene, V(s * ax, 7.6, -2 + z)); });
    SEP.push(g);
  }));
  // tubi vapore-acqua: dalla cima dei canali (nel settore rimasto) ai separatori
  setSeed(77);
  const tubiSW = new THREE.Group(); scene.add(tubiSW);
  for (let k = 0; k < 64; k++) {
    const s = k % 2 ? 1 : -1, a = (rnd() - 0.5) * 2.4, rr = 1 + rnd() * 4.6, x = s * Math.abs(Math.sin(a + (s > 0 ? 1.57 : -1.57)) * rr), z = -Math.abs(Math.cos(a) * rr) * 0.9 - 0.4;
    const yy = 7.9 + rnd() * 1.6, zt = -2 + (rnd() - 0.5) * 18, ax = rnd() < 0.5 ? 12.4 : 15.0;
    tube(pipeCurve([V(x, 7.5, z), V(x, yy, z), V(s * 9.5, yy, lerp(z, zt, 0.5)), V(s * (ax - 0.6), yy, zt), V(s * ax, 8.4, zt)]), 0.055, tubiM, tubiSW, 48);
  }
  // ================= pompe principali, tubi di caduta, collettori, tubi sotto il nocciolo
  // v3 (nota dell'autore): nell'inquadratura delle pompe la cassa e il motore diventano semitrasparenti e si vede dentro:
  // la girante con le pale fra i due dischi, l'albero, il giunto, il rotore e lo statore con gli avvolgimenti di rame, e
  // l'acqua che entra dal basso al centro della girante ed esce di lato verso il collettore di mandata.
  const PUMPS = [];
  const casM = std(0xb4bcc6, { metalness: 0.75, roughness: 0.35, transparent: true }), motM = std(0x5f8466, { roughness: 0.55, metalness: 0.15, transparent: true });
  const casScM = std(0x6c747e, { metalness: 0.7, roughness: 0.42, transparent: true });
  const acquaPM = new THREE.MeshStandardMaterial({ color: 0x4a9ad8, transparent: true, opacity: 0, roughness: 0.1, depthWrite: false });
  const bronzo = std(0xc8904a, { metalness: 0.8, roughness: 0.3 }), rame = std(0xc8743a, { metalness: 0.7, roughness: 0.35 }), lamM = std(0x4a5058, { metalness: 0.6, roughness: 0.4 });
  const partPM = basic(0x7ac8ff);
  [-1, 1].forEach(s => {
    // tubi di caduta dai separatori al collettore di aspirazione (più esterno), poi giù fino sotto le pompe
    [-8, -2, 4].forEach(z => tube(pipeCurve([V(s * 15.0, 8.0, z), V(s * 15.0, 7.0, z), V(s * 15.9, 5.8, z), V(s * 15.9, -5.6, z + 0.5)]), 0.32, acciaio, scene, 40));
    tube(pipeCurve([V(s * 15.9, -5.8, -9.5), V(s * 15.9, -5.8, 8.5)]), 0.5, acciaio, scene, 20);
    tube(pipeCurve([V(s * 10.6, -11.2, -9), V(s * 10.6, -11.2, 8)]), 0.45, acciaio, scene, 20);
    [-6.5, -2.2, 2.1, 6.4].forEach((z, i) => {
      const g = new THREE.Group(); g.position.set(s * 13.7, -9.6, z); scene.add(g);
      const cassa = mesh(new THREE.SphereGeometry(1.05, 32, 20), casM, g); cassa.scale.y = 0.85; cassa.renderOrder = 3;   // corpo pompa
      mesh(new THREE.CylinderGeometry(0.5, 0.6, 1.0, 24), casScM, g, V(0, 1.1, 0)).renderOrder = 3;                       // tenuta
      const giunto = new THREE.Group(); giunto.position.y = 1.85; g.add(giunto);                                          // giunto che gira
      mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.25, 32), std(0xd8b040, { metalness: 0.6, roughness: 0.35 }), giunto);
      for (let b = 0; b < 8; b++) { const a = b / 8 * Math.PI * 2; mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 8), acciaioScuro, giunto, V(Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42)); }
      mesh(new THREE.BoxGeometry(0.9, 0.12, 0.12), acciaioScuro, giunto, V(0, 0.16, 0));
      mesh(new THREE.CylinderGeometry(1.15, 1.15, 2.6, 32), motM, g, V(0, 3.35, 0)).renderOrder = 3;                        // motore
      for (let r = 0; r < 18; r++) { const a = r / 18 * Math.PI * 2; mesh(new THREE.BoxGeometry(0.08, 2.4, 0.18), motM, g, V(Math.cos(a) * 1.19, 3.35, Math.sin(a) * 1.19)).rotation.y = -a; }
      mesh(new THREE.CylinderGeometry(0.9, 1.15, 0.4, 32), motM, g, V(0, 4.85, 0)).renderOrder = 3;
      // aspirazione da sotto, mandata di lato verso il reattore
      tube(pipeCurve([V(s * 15.9, -5.8, z), V(s * 15.9, -11.3, z), V(s * 13.7, -11.3, z), V(s * 13.7, -10.4, z)]), 0.32, acciaio, scene, 30);
      tube(pipeCurve([V(s * 12.9, -9.8, z), V(s * 11.6, -10.6, z), V(s * 10.6, -11.2, z)]), 0.28, acciaio, scene, 20);
      // ---- dentro (si vede solo quando la cassa è trasparente)
      const dentro = new THREE.Group(); g.add(dentro); dentro.visible = false;
      const acquaP = mesh(new THREE.SphereGeometry(0.98, 32, 20), acquaPM, dentro); acquaP.scale.y = 0.82; acquaP.renderOrder = 2;
      const rotore = new THREE.Group(); dentro.add(rotore);                                                               // tutto ciò che gira
      mesh(new THREE.CylinderGeometry(0.13, 0.13, 5.0, 16), acciaio, rotore, V(0, 2.3, 0));                               // albero
      mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.05, 40), bronzo, rotore, V(0, -0.22, 0));                             // disco di fondo
      mesh(new THREE.RingGeometry(0.28, 0.75, 40), bronzo, rotore, V(0, 0.12, 0)).rotation.x = -Math.PI / 2;             // disco di copertura con l'occhio
      mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.4, 24), bronzo, rotore, V(0, -0.02, 0));                               // mozzo
      for (let b = 0; b < 7; b++) { const pala = new THREE.Group(); pala.rotation.y = b / 7 * Math.PI * 2; rotore.add(pala);
        for (let q = 0; q < 4; q++) { const r = 0.32 + q * 0.12, m = mesh(new THREE.BoxGeometry(0.13, 0.32, 0.03), bronzo, pala, V(r, -0.05, q * q * 0.025)); m.rotation.y = -0.35 - q * 0.12; } }
      mesh(new THREE.CylinderGeometry(0.72, 0.72, 2.2, 32), lamM, rotore, V(0, 3.35, 0));                                  // rotore del motore
      for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; mesh(new THREE.BoxGeometry(0.05, 2.2, 0.06), rame, rotore, V(Math.cos(a) * 0.73, 3.35, Math.sin(a) * 0.73)).rotation.y = -a; }
      const statore = mesh(new THREE.CylinderGeometry(1.02, 1.02, 2.0, 40, 1, true, Math.PI / 4, Math.PI * 1.5), rame, dentro, V(0, 3.35, 0)); statore.material.side = THREE.DoubleSide;   // statore
      [2.25, 4.45].forEach(y => mesh(new THREE.TorusGeometry(0.92, 0.1, 10, 40, Math.PI * 1.5), rame, dentro, V(0, y, 0)).rotation.x = Math.PI / 2);   // testate degli avvolgimenti
      // particelle d'acqua: entrano da sotto al centro, girano con la girante ed escono verso la mandata (lato reattore)
      const parts = Array.from({ length: 22 }, (_, k) => ({ m: mesh(new THREE.SphereGeometry(0.045, 8, 6), partPM, dentro), ph: k / 22, w: hash(k * 3.3 + i) }));
      PUMPS.push({ giunto, dentro, rotore, parts, s });
    });
  });
  // collettori di gruppo sotto il nocciolo e tubi dell'acqua (salgono alla piastra inferiore)
  for (let k = 0; k < 18; k++) {
    const s = k % 2 ? 1 : -1, x = s * (2.2 + (k % 6) * 0.9), z = -5 + Math.floor(k / 6) * 2.6 - 1;
    mesh(new THREE.CylinderGeometry(0.2, 0.2, 2.2, 16), acciaio, scene, V(x, -9.8, z));
    tube(pipeCurve([V(s * 10.6, -11.2, z), V(x, -11.2, z), V(x, -10.9, z)]), 0.1, acciaio, scene, 16);
    for (let q = 0; q < 4; q++) { const tx = x * 0.5 + (q - 1.5) * 0.35 * s, tz = z * 0.6 + (q - 1.5) * 0.3; if (inSpicchio(tx, tz) && tz > 0) continue; tube(pipeCurve([V(x, -8.7, z), V(x, -7.8, z), V(tx, -7.0, tz), V(tx, -6.5, tz)]), 0.045, tubiM, scene, 20); }
  }
  // pavimento basso
  { const m = mesh(new THREE.PlaneGeometry(60, 50), std(0xffffff, { map: calcestruzzo([8, 6]), roughness: 0.95 }), scene, V(0, -12.0, -2)); m.rotation.x = -Math.PI / 2; }
  // ================= sala centrale: muri dietro e a sinistra, macchina di carico sul ponte
  mesh(new THREE.PlaneGeometry(50, 22), std(0xffffff, { map: pannelli('#a7aca4', 10, [5, 2]), roughness: 0.85 }), scene, V(0, pavY + 11, -18));
  { const m = mesh(new THREE.PlaneGeometry(40, 22), std(0xffffff, { map: pannelli('#a1a69e', 10, [4, 2]), roughness: 0.85 }), scene, V(-20, pavY + 11, 2)); m.rotation.y = Math.PI / 2; }
  { const m = mesh(new THREE.PlaneGeometry(50, 22), cls, scene, V(0, -1, -18)); }
  const gru = new THREE.Group(); gru.position.set(0, pavY, -3); scene.add(gru);
  const grigioM = std(0xd2d6d9, { metalness: 0.3, roughness: 0.5 }), aranM = std(0xe07a2a, { roughness: 0.5 });
  [-17, 17].forEach(x => { mesh(new THREE.BoxGeometry(0.6, 9, 0.8), grigioM, gru, V(x, 4.5, 0)); mesh(new THREE.BoxGeometry(0.8, 0.4, 1.6), aranM, gru, V(x, 0.2, 0)); });
  [-1.2, 1.2].forEach(z => mesh(new THREE.BoxGeometry(35, 1.3, 0.7), grigioM, gru, V(0, 9.2, z)));
  const carrello = new THREE.Group(); carrello.position.set(3.5, 0, 0); gru.add(carrello);
  mesh(new RoundedBoxGeometry(3.2, 1.6, 3.2, 3, 0.15), aranM, carrello, V(0, 10.4, 0));
  mesh(new THREE.CylinderGeometry(1.0, 1.0, 6.2, 32), grigioM, carrello, V(0, 5.9, 0));
  mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.5, 32), aranM, carrello, V(0, 3.0, 0));
  mesh(new THREE.CylinderGeometry(0.25, 0.25, 2.6, 16), acciaioScuro, carrello, V(0, 1.6, 0));
  // ================= vapore dopo il salto, idrogeno, bagliori
  const puffTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const PUFF = Array.from({ length: 40 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0xf4f6f8, transparent: true, opacity: 0, depthWrite: false })); scene.add(s); return { s, ph: i / 40, x: (hash(i * 5.1) - 0.5) * 9, z: (hash(i * 2.3) - 0.5) * 9 }; });
  const NH = 220, h2 = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff3c0 }), NH); h2.frustumCulled = false; scene.add(h2);
  const H2 = Array.from({ length: NH }, () => ({ x: (rnd() - 0.5) * 10, z: (rnd() - 0.3) * 8, t0: lerp(T_H2[0], T_H2[1] - 0.8, rnd()), sp: 1.2 + rnd() * 1.2, r: 0.08 + rnd() * 0.08, w: rnd() * 6 }));
  const h2Glow = glow(0xfff0a0, scene, 18); h2Glow.position.set(1, 12, 3);
  const coreGl = [[1.5, 1.5, 1.8], [-1.5, -1.0, 1.8], [0, 0, 3.0]].map(p => { const g = glow(0xff8a3a, scene, 5); g.position.set(...p); return g; });
  const fondoGl = Array.from({ length: 6 }, (_, i) => { const g = glow(0xff6a10, scene, 3.2); const sd = i % 2 ? 1 : -1, d = 1 + (i >> 1) * 1.4; g.position.set(sd * d * 0.72, -2.9, d * 0.72 + 0.1); return g; });

  // ================= v3: primo piano di un canale (B8, «l'acqua diventa vapore di colpo»): tubo trasparente, fascio di 18
  // barrette di combustibile, acqua; nascono bolle sulle barrette, crescono, poi il canale si riempie di vapore bianco
  const CZ = V(2.5, 0, 2.5), canZ = new THREE.Group(); canZ.position.copy(CZ); scene.add(canZ); canZ.visible = false;
  const vetroZ = mesh(new THREE.CylinderGeometry(0.052, 0.052, 2.4, 40, 1, true), new THREE.MeshStandardMaterial({ color: 0xd8e8f4, metalness: 0.2, roughness: 0.05, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide }), canZ); vetroZ.renderOrder = 4;
  const acquaZM = new THREE.MeshStandardMaterial({ color: 0x2a6ab0, transparent: true, opacity: 0.35, roughness: 0.1, depthWrite: false });
  const acquaZ = mesh(new THREE.CylinderGeometry(0.049, 0.049, 2.4, 40), acquaZM, canZ); acquaZ.renderOrder = 3;
  const barZM = std(0xb8b4ac, { metalness: 0.7, roughness: 0.3, emissive: 0xff6a20, emissiveIntensity: 0.15 });
  const ROD18 = []; for (let k = 0; k < 6; k++) ROD18.push([0.016, k / 6 * Math.PI * 2]); for (let k = 0; k < 12; k++) ROD18.push([0.034, k / 12 * Math.PI * 2 + 0.26]);
  ROD18.forEach(([r, a]) => mesh(new THREE.CylinderGeometry(0.0068, 0.0068, 2.4, 12), barZM, canZ, V(Math.cos(a) * r, 0, Math.sin(a) * r)));
  mesh(new THREE.CylinderGeometry(0.006, 0.006, 2.4, 10), acciaio, canZ);
  for (let y = -1.0; y <= 1.0; y += 0.36) mesh(new THREE.TorusGeometry(0.041, 0.0025, 6, 32), acciaio, canZ, V(0, y, 0)).rotation.x = Math.PI / 2;   // griglie distanziatrici
  const NZ = 520, bolZ = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshStandardMaterial({ color: 0xe8f2ff, transparent: true, opacity: 0.65, roughness: 0.1, metalness: 0.0 }), NZ); bolZ.frustumCulled = false; canZ.add(bolZ); bolZ.renderOrder = 5;
  const BZ = Array.from({ length: NZ }, (_, k) => { const [r, a] = ROD18[k % 18], da = (hash(k * 2.7) - 0.5) * 1.2; return { x: Math.cos(a + da * 0.3) * (r + 0.008), z: Math.sin(a + da * 0.3) * (r + 0.008), y0: (hash(k * 5.1) - 0.5) * 1.2, k: hash(k * 9.3), sp: 0.15 + hash(k * 1.7) * 0.25, r: 0.0015 + hash(k * 3.3) * 0.0028 }; });
  const vapZM = new THREE.MeshBasicMaterial({ color: 0xdfe6ee, transparent: true, opacity: 0, depthWrite: false });
  const vapZ = mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 32), vapZM, canZ); vapZ.renderOrder = 6;
  // ================= v3: esplosione più realistica (nota dell'autore): getto di vapore e polvere, la piastra vola e ricade di
  // traverso, i tappi e i tubi strappati volano, blocchi di grafite, il ponte della macchina di carico si piega
  const DEB = [];
  const debTubo = new THREE.CylinderGeometry(0.06, 0.06, 1.4, 8), debGraf = new THREE.BoxGeometry(0.25, 0.6, 0.25), debCls = new THREE.DodecahedronGeometry(0.35, 0);
  const grafDM = std(0x1a1b1e, { roughness: 0.7 }), clsDM = std(0xb0aaa0, { roughness: 0.95 });
  for (let k = 0; k < 110; k++) { const tipo = k % 3, m = mesh(tipo === 0 ? debTubo : tipo === 1 ? debGraf : debCls, tipo === 0 ? tubiM : tipo === 1 ? grafDM : clsDM, scene); m.visible = false;
    const a = rnd() * Math.PI * 2, r = rnd() * 5, sp = 2 + rnd() * 8;
    DEB.push({ m, p: V(Math.cos(a) * r, tipo === 1 ? 3.5 : 8.5, Math.sin(a) * r), v: V(Math.cos(a) * sp, 10 + rnd() * 22, Math.sin(a) * sp), w: V(rnd() * 9, rnd() * 9, rnd() * 9), dt: rnd() * 0.25 }); }
  // v7: nuvola con texture a sbuffi (non più nebbia uniforme): vapore grigio chiaro al centro, polvere bruna ai bordi,
  // più verso l'alto che di lato; lampo più breve e arancione, scintille di grafite incandescente
  const sbuffoTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    for (let k = 0; k < 9; k++) { const x = 36 + hash(k * 3.1) * 56, y = 36 + hash(k * 5.3) * 56, r = 20 + hash(k * 7.7) * 30, gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, 'rgba(255,255,255,0.6)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.25)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
    return new THREE.CanvasTexture(c); })();
  const BLAST = Array.from({ length: 46 }, (_, k) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: sbuffoTex, color: k % 3 ? 0xc9ccce : 0x7c7266, transparent: true, opacity: 0, depthWrite: false, rotation: hash(k * 8.1) * 6.28 })); scene.add(sp);
    const a = hash(k * 1.1) * Math.PI * 2, e = 0.7 + hash(k * 2.2) * 0.8; return { sp, d: V(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)), v: 5 + hash(k * 3.3) * 10, dt: hash(k * 4.4) * 0.3, s0: 1.5 + hash(k * 5.5) * 2.5 }; });
  const NSC = 300, scPos = new Float32Array(NSC * 3), scCol = new Float32Array(NSC * 3), scG = new THREE.BufferGeometry();
  scG.setAttribute('position', new THREE.BufferAttribute(scPos, 3)); scG.setAttribute('color', new THREE.BufferAttribute(scCol, 3));
  const scint = new THREE.Points(scG, new THREE.PointsMaterial({ size: 0.16, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); scint.frustumCulled = false; scene.add(scint);
  const SCI = Array.from({ length: NSC }, (_, i) => { const a = hash(i * 1.7) * Math.PI * 2, sp = 1 + hash(i * 2.9) * 7; return { v: V(Math.cos(a) * sp, 8 + hash(i * 4.3) * 16, Math.sin(a) * sp), dt: hash(i * 6.1) * 0.4, life: 0.7 + hash(i * 8.3) * 1.6, x: Math.cos(a) * hash(i * 9.7) * 5, z: Math.sin(a) * hash(i * 9.7) * 5 }; });
  const POLV = Array.from({ length: 24 }, (_, k) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0x8a847a, transparent: true, opacity: 0, depthWrite: false })); scene.add(sp); return { sp, a: k / 24 * Math.PI * 2, r: 7 + hash(k) * 4 }; });
  const lampoNoc = glow(0xffc880, scene, 30); lampoNoc.position.set(0, 6, 2);
  // ================= camera (scaletta)
  // v3: inquadrature del reattore più larghe (si vede che è il reattore e come è collegato a separatori e pompe);
  // pompe aperte nella B2 e nella B6; nella B8 zoom su un canale, poi stacco sull'inquadratura larga per l'esplosione
  const ZC = [CZ.x - 0.8, 0.15, CZ.z + 0.8, CZ.x, 0.05, CZ.z];
  const CAM = track(rt([
    // v5 (nota dell'autore): niente zoom indietro di colpo dalle pompe: la camera si allontana piano in 3,6 s
    [8.6, [-8.6, -4.6, 19.5, -13.7, -7.0, 6.4]], [11.0, [-9.4, -5.2, 17.2, -13.7, -7.2, 6.4]],
    // v6 (nota dell'autore): movimento semplice: la camera indietreggia dalla pompa, poi gira e inquadra il reattore da davanti
    // v13 (nota dell'autore: movimento troppo lento): un solo movimento, più rapido, dalla pompa alla vista del reattore
    [11.6, [-9.4, -5.2, 17.2, -13.7, -7.2, 6.4]], [13.4, [3, 8, 56, 0, -1, 0]], [15.2, [3, 8, 56, 0, -1, 0]], [18.8, [2.5, 5, 44, 0, -0.5, 0.5]],
    // v6: zoom velocissimo dentro un canale prima del lampo verso gli atomi
    [19.6, [CZ.x - 0.3, 0.08, CZ.z + 0.3, CZ.x, 0.05, CZ.z]],
    [27.6, [14, 16, 48, 0, 1.5, 0.5]], [30.6, [9, 7, 33, 0, 1.2, 1]], [35.9, [7.5, 6, 29, 0, 1.2, 1]],
    [37.9, [-8.6, -4.6, 19.5, -13.7, -7.0, 6.4]], [39.6, [-9.4, -5.2, 17.2, -13.7, -7.2, 6.4]],
    [41.4, [3, 8, 56, 0, -1, 0]],   // v9: un solo movimento, senza fermarsi a metà
    // v13 (nota dell'autore): sulle bolle che aumentano la camera entra nel canale e ci resta per tutto l'effetto domino
    [41.45, [3, 8, 56, 0, -1, 0]], [41.95, ZC], [42.8, [CZ.x - 0.62, 0.12, CZ.z + 0.62, CZ.x, 0.05, CZ.z]],
    [46.0, [8, 4, 31, 0, 0, 1]], [49.8, [6.5, 0.5, 26, 0, -1.2, 1]],
    // v13: niente più zoom nel canale nella B10 (ora è nella B7): i canali diventano bianchi di vapore nell'inquadratura larga,
    // poi la camera si allontana mentre salta il coperchio
    [50.3, [6.5, 0.8, 26, 0, -0.5, 1]], [53.9, [9, 5, 38, 0, 0.5, 0.5]], [55.6, [22, 22, 76, 0, 7, 0]],
    [58.3, [20, 22, 72, 0, 8, 0]], [61.5, [17, 21, 64, 0, 9, 0]]]));   // v17 (note dell'autore: partenze di colpo e scatti): le chiavi della camera passano per la WARP e la camera segue il tempo del video
  const BLU = new THREE.Color(0xbfd4e6), BIANCO = new THREE.Color(0xffffff), FUEL0 = new THREE.Color(0xa8a49c), FUEL1 = new THREE.Color(0xfff0c8);
  const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _q = new THREE.Quaternion();

  let angP = 0, tPrec = null;
  function aggiorna(tn, t) {
    const dbg = new URLSearchParams(location.search).get('cam');
    let c = dbg ? dbg.split(',').map(Number) : CAM(tn);
    // v15 (nota dell'autore: lo zoom nel canale andava a scatti): fra 41,45 e 41,95 la camera segue il tempo del video,
    // così la velocità non cambia dove cambia la pendenza della WARP
    const shake = t > T_LID && t < 58.5 ? 0.35 * Math.sin(tn * 41) * Math.exp(-(t - T_LID) * 0.9) : (t > 51.6 && t < 54.05 ? 0.002 * Math.sin(tn * 37) : 0);
    // v17 (nota dell'autore: «far vibrare tutto, per far capire che è instabile»): tremore che cresce dalla fine dell'effetto
    // domino (nel canale) e poi dalle barre che scendono fino al coperchio
    const vib = t < 43 ? 0.005 * smooth(ramp(t, 42.0, 42.8)) : 0;   // v18 (nota dell'autore): il tremore resta solo nell'effetto domino
    const vx = vib * (Math.sin(tn * 37) + 0.6 * Math.sin(tn * 59 + 1.3)), vy = vib * (Math.sin(tn * 43 + 0.7) + 0.5 * Math.sin(tn * 71)), vz = vib * Math.sin(tn * 31 + 2.1);
    camera.position.set(c[0] + Math.sin(tn * 0.25) * 0.08 + shake + vx, c[1] + Math.sin(tn * 0.2) * 0.05 + shake * 0.7 + vy, c[2] + vz); camera.lookAt(c[3] + vx * 0.6, c[4] + vy * 0.6, c[5]);
    const Pw = potenza(t), Vd = vuoto(t), G = giri(t), vap = smooth(ramp(t, 51.8, 53.6)), ul0 = t - T_LID;
    fuelM.emissiveIntensity = 0.15 + 0.6 * Pw + 0.5 * ramp(t, 51, 52.5);   // v13: meno abbagliante ora che non c'è lo zoom fuelM.color.copy(FUEL0).lerp(FUEL1, ramp(t, 51.5, 54));
    coreL.intensity = 4 + 14 * Pw + 10 * ramp(t, 51, 53);
    // v10: il nocciolo si arrossa con la potenza (dalla B6 in poi)
    const caldo = t > 38 ? smooth(Math.min(1, Math.max(0, (Pw - 0.14) / 0.3))) : 0;
    grafTaglio.emissiveIntensity = grafLato.emissiveIntensity = 1.5 * caldo; coreL.color.setRGB(1, lerp(0.54, 0.3, caldo), lerp(0.23, 0.08, caldo));
    // v10: bagliori più tenui, e si spengono piano mentre la camera entra nel canale (prima sparivano di colpo)
    const zf = Math.max(smooth(ramp(t, 41.5, 41.84)) * (t < 42.95 ? 1 : 0), smooth(ramp(t, 19.0, 19.25)) * (t < 19.7 ? 1 : 0));
    coreGl.forEach((g, i) => { g.material.opacity = (1 - zf) * (0.04 + 0.14 * Pw * (0.85 + 0.15 * Math.sin(tn * 4 + i))); });
    const fondo = smooth(ramp(t, 47.4, 49.6)) * (t < 52 ? 1 : 1 - ramp(t, 52, 54));
    fondoGl.forEach((g, i) => { g.material.opacity = (1 - zf) * 0.42 * fondo * (0.85 + 0.15 * Math.sin(tn * 6 + i)); });
    tubeM.color.copy(BLU).lerp(BIANCO, vap); tubeM.opacity = 0.4 + 0.3 * vap; tubeM.emissive.set(0x1a4a7a).lerp(new THREE.Color(0x8090a8), vap);
    // bolle
    BUB.forEach((b, i) => {
      const on = b.k < Vd && vap < 0.95, u = (tn * b.sp * (0.6 + 0.8 * Vd) + b.ph) % 1, y = -Y_CORE + 0.1 + u * 6.8;
      _p.set(b.l.x + Math.sin(tn * 3 + b.w) * 0.012, y, b.l.z); _s.setScalar(on ? b.r * Math.min(1, u * 8) : 1e-4); _m.compose(_p, _q, _s); bubs.setMatrixAt(i, _m);
    });
    bubs.instanceMatrix.needsUpdate = true;
    // barre: con l'inserimento d = 0 la punta di grafite sta in mezzo al nocciolo (−2,25 … +2,25) e l'assorbitore sopra
    // accensione delle barre quando vengono nominate: B5 (30,8–35,9) e B7 (45,2–49,9); punta di grafite nella B7 (46,7–49,9)
    const accB = Math.max(smooth(ramp(t, 30.8, 31.4)) * (1 - smooth(ramp(t, 35.6, 36.0))), smooth(ramp(t, 45.2, 45.7)) * (1 - smooth(ramp(t, 49.6, 50.0))) * (1 - 0.5 * smooth(ramp(t, 46.7, 47.2))));
    const accP = smooth(ramp(t, 47.7, 48.2)) * (1 - smooth(ramp(t, 49.6, 50.0)));
    absM.emissiveIntensity = 1.3 * accB; dispM.emissiveIntensity = 1.1 * accP * (0.85 + 0.15 * Math.sin(tn * 8));
    rodL.forEach((l, k) => {
      const d = INS[gruppo(l)](t), yTip = 2.25 - d * 6.5;   // cima della punta di grafite
      _s.setScalar(1); _p.set(l.x, yTip - 2.25, l.z); _m.compose(_p, _q, _s); dispI.setMatrixAt(k, _m);
      _p.set(l.x, yTip + 0.25 + 3, l.z); _m.compose(_p, _q, _s); absI.setMatrixAt(k, _m);
      const [ga, gb, gc] = rodGl[k], yA = Math.max(-3.4, Math.min(3.4, yTip + 1.6)), yB = Math.max(-3.4, Math.min(3.4, yTip + 4.0));
      ga.position.set(l.x, yA, l.z + 0.1); gb.position.set(l.x, yB, l.z + 0.1); gc.position.set(l.x, Math.max(-3.4, yTip - 2.6), l.z + 0.1);
      ga.material.opacity = 0.4 * accB * (yTip + 1.6 < 3.5 ? 1 : 0.3); gb.material.opacity = 0.4 * accB * (yTip + 4.0 < 3.5 ? 1 : 0.3); gc.material.opacity = 0.45 * accP;
    });
    dispI.instanceMatrix.needsUpdate = absI.instanceMatrix.needsUpdate = true;
    // ---- zoom sul canale (B8): spengo bagliori e bolle grandi che coprirebbero il primo piano
    canZ.visible = (t > 41.55 && t < 42.95) || (t > 18.9 && t < 19.7);   // v13: zoom nel canale nella B7 (effetto domino)
    const zoom = (t > 41.85 && t < 42.95) || (t > 19.25 && t < 19.7);
    bubs.visible = !zoom; coreGl.forEach(g => { g.visible = !zoom; }); fondoGl.forEach(g => { g.visible = !zoom; });
    if (zf > 0) { coreL.intensity = lerp(coreL.intensity, 2, zf); fuelM.emissiveIntensity = lerp(fuelM.emissiveIntensity, 0.3, zf); }
    if (ul0 > 0) { const k = smooth(ramp(ul0, 0.5, 3)); fuelM.color.copy(FUEL1).lerp(new THREE.Color(0xff8a3a), k); fuelM.emissiveIntensity = lerp(1.6, 0.9, k); coreL.intensity = lerp(40, 18, k); tubeM.color.set(0x8a6a5a); tubeM.opacity = 0.35; }
    monc.visible = ul0 > 0;
    if (canZ.visible) {
      const nasc = t < 30 ? 0 : 0.25 + 0.75 * smooth(ramp(t, 41.9, 42.7)), vz = 0;   // v13: nella B7 le bolle aumentano sempre di più
      barZM.emissiveIntensity = 0.15 + 0.5 * (t < 30 ? 0 : ramp(t, 41.95, 42.8));
      BZ.forEach((b, k) => { const on = b.k < 0.08 + 0.92 * nasc, cresc = 1 + 1.6 * nasc, y = b.y0 + ((tn * b.sp * (1 + 2 * nasc) + b.k * 3) % 1.2) - 0.1;
        _p.set(b.x * (1 + 0.3 * nasc * Math.sin(tn * 5 + k)), y, b.z * (1 + 0.3 * nasc * Math.cos(tn * 4 + k))); _s.setScalar(on ? b.r * cresc : 1e-5); _m.compose(_p, _q, _s); bolZ.setMatrixAt(k, _m); });
      bolZ.instanceMatrix.needsUpdate = true; vapZM.opacity = 0.75 * vz; acquaZM.opacity = 0.35 * (1 - vz);
    }
    // ---- piastra superiore (B8): sale girando, poi ricade di traverso sul pozzo
    const ul = t - T_LID;
    // v5 (nota dell'autore: ricadendo la piastra attraversava il reattore): sale girando e a 0,65 s si spacca in sei pezzi
    // che volano via fuori campo
    const posa = u => { const su = easeOut(ramp(u, 0, 1.0), 2.2); elena.position.set(-2.2 * su, 15 * su, -1.2 * su); elena.rotation.set(-0.35 * su, 0.25 * su, 1.05 * su); };
    if (ul > 0) posa(Math.min(ul, T_ROTTA)); else { elena.position.set(0, 0, 0); elena.rotation.set(0, 0, 0); }
    elena.visible = ul < T_ROTTA;
    if (ul >= T_ROTTA) {
      elena.updateMatrixWorld(true);
      PEZZI.forEach(p => { const u = ul - T_ROTTA; p.m.visible = u < 6;
        p.m.position.copy(p.p0).addScaledVector(p.v, u); p.m.position.y -= 4.9 * u * u;
        p.m.quaternion.copy(elena.quaternion).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(p.w.x * u, p.w.y * u, p.w.z * u))); });
    } else PEZZI.forEach(p => { p.m.visible = false; });
    setTubi(ul > 0 ? 6.8 : altoTubo);   // dopo il salto i canali restano strappati
    tubiSW.visible = ul <= 0;
    // tappi: fermi sul pavimento, poi volano
    { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
      capsOk.forEach((l, k) => { const c = CAPV[k], u = Math.max(0, ul - c.dt);
        if (ul <= 0) { m.makeTranslation(l.x, pavY + 0.04, l.z); }
        else { const y = pavY + 0.04 + c.v.y * u - 9.8 * u * u * 0.5; q.setFromEuler(e.set(c.w.x * u, c.w.y * u, c.w.z * u)); m.compose(V(l.x + c.v.x * u, Math.max(-11.5, y), l.z + c.v.z * u), q, V(1, 1, 1)); }
        caps.setMatrixAt(k, m); });
      caps.instanceMatrix.needsUpdate = true; }
    // detriti, getto di vapore, polvere alla ricaduta, lampo nel nocciolo, ponte che si piega
    DEB.forEach(d => { const u = ul - d.dt; d.m.visible = u > 0 && u < 5; if (!d.m.visible) return;
      const y = d.p.y + d.v.y * u - 4.9 * u * u; d.m.position.set(d.p.x + d.v.x * u, Math.max(-11.5, y), d.p.z + d.v.z * u); d.m.rotation.set(d.w.x * u, d.w.y * u, d.w.z * u); });
    BLAST.forEach(b => { const u = ul - b.dt; b.sp.visible = u > 0; if (!u || u <= 0) return;
      const k = 1 - Math.exp(-u * 1.6); b.sp.position.set(b.d.x * b.v * k * 0.8, 6 + b.d.y * b.v * k * 1.2 + u * 1.5, b.d.z * b.v * k * 0.8);
      b.sp.scale.setScalar(b.s0 + 7 * k); b.sp.material.opacity = 0.62 * Math.min(1, u * 8) * Math.max(0, 1 - u / 5); });
    for (let i = 0; i < NSC; i++) { const c = SCI[i], u = ul - c.dt, on = u > 0 && u < c.life;
      if (!on) { scPos[i * 3 + 1] = -100; continue; }
      scPos[i * 3] = c.x + c.v.x * u; scPos[i * 3 + 1] = 7 + c.v.y * u - 4.9 * u * u; scPos[i * 3 + 2] = c.z + c.v.z * u;
      const f = 1 - u / c.life; scCol[i * 3] = f; scCol[i * 3 + 1] = (0.4 + 0.4 * f) * f; scCol[i * 3 + 2] = 0.1 * f * f; }
    scG.attributes.position.needsUpdate = true; scG.attributes.color.needsUpdate = true;
    POLV.forEach(p => { const u = ul - 2.25; p.sp.visible = u > 0; if (u <= 0) return; const k = 1 - Math.exp(-u * 1.2);
      p.sp.position.set(Math.cos(p.a) * p.r * (0.7 + 0.5 * k), 8 + 3 * k, Math.sin(p.a) * p.r * (0.7 + 0.5 * k)); p.sp.scale.setScalar(4 + 6 * k); p.sp.material.opacity = 0.6 * Math.min(1, u * 5) * Math.max(0, 1 - u / 4); });
    lampoNoc.material.opacity = ul > 0 ? 0.6 * Math.exp(-ul * 6.0) : 0; lampoNoc.scale.setScalar(22 + 16 * Math.max(0, ul));   // v7: più breve
    { const g = smooth(ramp(ul, 0.3, 1.4)); gru.rotation.z = -0.22 * g; gru.position.y = pavY - 3.5 * g; }
    PUFF.forEach(f => {
      const age = (tn * 0.3 + f.ph) % 1, on = t > T_LID + 1.5 ? smooth(ramp(t, T_LID + 1.5, T_LID + 2.5)) : 0;
      f.s.visible = on > 0.01; if (!f.s.visible) return;
      f.s.position.set(f.x + age * 1.5, 4.5 + age * 12, f.z); f.s.scale.setScalar(2 + age * 7); f.s.material.opacity = 0.55 * on * Math.min(1, age * 5) * (1 - age);
    });
    H2.forEach((h, i) => {
      const u = t - h.t0, on = u > 0 && t < 61.6, y = Math.min(4.0 + u * h.sp * 2.2, 15 + 0.6 * Math.sin(h.w + tn));
      _p.set(h.x + Math.sin(tn * 2 + h.w) * 0.25, y, h.z); _s.setScalar(on ? h.r * Math.min(1, u * 4) : 1e-4); _m.compose(_p, _q, _s); h2.setMatrixAt(i, _m);
    });
    h2.instanceMatrix.needsUpdate = true;
    h2Glow.material.opacity = 0.45 * smooth(ramp(t, 59.5, 61.4)) * (t < 61.6 ? 1 : 0);
    if (tPrec !== null) angP += (tn - tPrec) * 9 * G; tPrec = tn;   // angolo integrato: rallenta senza tornare indietro
    // pompe aperte (trasparenti) nelle due inquadrature delle pompe: B2 (dal 9,4) e B6 (dal 38,2)
    const tr = Math.max(smooth(ramp(t, 9.4, 10.3)) * (1 - smooth(ramp(t, 11.2, 12.4))), (t >= 37.9 ? 1 : 0) * (1 - smooth(ramp(t, 39.7, 40.8))));   // v8: nella B6 le pompe sono già aperte quando compaiono   // v5: si chiude piano mentre la camera si allontana
    casM.opacity = casScM.opacity = 1 - 0.8 * tr; motM.opacity = 1 - 0.84 * tr;    // v7: depthWrite sempre attivo (prima si spegneva all'improvviso e qualche pezzo spariva di colpo)
    acquaPM.opacity = 0.2 * tr;
    PUMPS.forEach((p, i) => {
      p.giunto.rotation.y = angP + i; p.dentro.visible = tr > 0.01; if (!p.dentro.visible) return;
      p.rotore.rotation.y = angP + i;
      p.parts.forEach(q => {
        const u = (q.ph + angP * 0.045) % 1;
        if (u < 0.35) { const v = u / 0.35; q.m.position.set(Math.cos(q.w * 6.28) * 0.12, lerp(-1.25, -0.1, v), Math.sin(q.w * 6.28) * 0.12); }
        else { const v = (u - 0.35) / 0.65, a = angP + i + q.w * 6.28 + v * 2.5, r = 0.3 + 0.62 * Math.min(1, v / 0.7);
          q.m.position.set(Math.cos(a) * r, -0.05, Math.sin(a) * r);
          if (v > 0.7) q.m.position.lerp(V(-p.s * 1.35, -0.2, 0), (v - 0.7) / 0.3); }
        q.m.scale.setScalar(tr);
      });
    });
    carrello.position.x = 3.5 + 0.3 * Math.sin(tn * 0.2);
  }
  return { scene, camera, aggiorna };
}
