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
  guscio(0, R_CORE, -Y_CORE, Y_CORE, grafLato, std(0xffffff, { map: gT, roughness: 0.85 }), scene, std(0x2e3034, { roughness: 0.9 }));
  // ================= piastra inferiore
  const pT = facciaPiastra(7.25, 2);
  guscio(0, 7.25, -6.5, -4.5, acciaio, std(0xffffff, { map: pT, metalness: 0.5, roughness: 0.4 }), scene, acciaio);
  // ================= piastra superiore «Elena» + spazio dei tubi + pavimento con i tappi: tutto in un gruppo (salta nella B8)
  const elena = new THREE.Group(); scene.add(elena);
  const elenaIn = new THREE.Group(); elena.add(elenaIn);     // ruota intorno al bordo: il gruppo interno è spostato
  guscio(0, 8.5, 4.5, 7.5, acciaio, std(0xffffff, { map: facciaPiastra(8.5, 3), metalness: 0.5, roughness: 0.4 }), elenaIn, acciaio);
  // tubi vapore-acqua sopra la piastra (spazio fra 7,5 e 10): fasci che vanno verso i separatori
  const pavY = 10.0;
  guscio(0, 7.6, pavY - 0.25, pavY, acciaioScuro, acciaioScuro, elenaIn, std(0x9aa1a8, { metalness: 0.6, roughness: 0.4 }));
  // tappi quadrati dei canali (il «pjatačok»): 270°, tinte leggermente diverse; quelli delle barre con il bordo giallo
  const capGeo = new RoundedBoxGeometry(0.22, 0.08, 0.22, 2, 0.02);
  const LAT = [];
  for (let i = -24; i <= 24; i++) for (let j = -24; j <= 24; j++) { const x = i * P, z = j * P; if (Math.hypot(x, z) < R_CORE - 0.05) LAT.push({ x, z, ctrl: ((i % 3) + 3) % 3 === 0 && ((j % 3) + 3) % 3 === 0 }); }
  const capsOk = LAT.filter(l => !inSpicchio(l.x, l.z));
  const caps = new THREE.InstancedMesh(capGeo, std(0xffffff, { metalness: 0.6, roughness: 0.35 }), capsOk.length); elenaIn.add(caps);
  { const m = new THREE.Matrix4(), c = new THREE.Color(); capsOk.forEach((l, k) => { m.makeTranslation(l.x, pavY + 0.04, l.z); caps.setMatrixAt(k, m); const v = 0.72 + 0.12 * hash(k * 1.7);
      if (l.ctrl) c.setRGB(0.95, 0.78, 0.25); else c.setRGB(v, v * 1.01, v * 1.04); caps.setColorAt(k, c); }); }
  // pavimento della sala intorno (corona fino a 20 m, senza lo spicchio)
  const pavM = std(0xffffff, { map: pannelli('#8e949a', 8, [6, 6]), metalness: 0.4, roughness: 0.5 });
  { const m = mesh(new THREE.RingGeometry(7.6, 22, 96, 1, TH0 - Math.PI / 2, THL), pavM, scene, V(0, pavY, 0)); m.rotation.x = -Math.PI / 2; m.material.side = DS; }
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
  const absM = std(0x3c4148, { metalness: 0.6, roughness: 0.4, clippingPlanes: clip }), dispM = std(0x141518, { roughness: 0.7, clippingPlanes: clip });
  const absI = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.045, 0.045, 6, 12), absM, rodL.length), dispI = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.045, 0.045, 4.5, 12), dispM, rodL.length);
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
  for (let k = 0; k < 64; k++) {
    const s = k % 2 ? 1 : -1, a = (rnd() - 0.5) * 2.4, rr = 1 + rnd() * 4.6, x = s * Math.abs(Math.sin(a + (s > 0 ? 1.57 : -1.57)) * rr), z = -Math.abs(Math.cos(a) * rr) * 0.9 - 0.4;
    const yy = 7.9 + rnd() * 1.6, zt = -2 + (rnd() - 0.5) * 18, ax = rnd() < 0.5 ? 12.4 : 15.0;
    tube(pipeCurve([V(x, 7.5, z), V(x, yy, z), V(s * 9.5, yy, lerp(z, zt, 0.5)), V(s * (ax - 0.6), yy, zt), V(s * ax, 8.4, zt)]), 0.055, tubiM, scene, 48);
  }
  // ================= pompe principali, tubi di caduta, collettori, tubi sotto il nocciolo
  const PUMPS = [];
  [-1, 1].forEach(s => {
    // tubi di caduta dai separatori al collettore di aspirazione
    [-8, -2, 4].forEach(z => tube(pipeCurve([V(s * 13.7, 8.2, z), V(s * 13.7, -3.5, z), V(s * 13.7, -5.6, z + 0.5)]), 0.32, acciaio, scene, 40));
    tube(pipeCurve([V(s * 13.7, -5.8, -9.5), V(s * 13.7, -5.8, 8.5)]), 0.5, acciaio, scene, 20);
    tube(pipeCurve([V(s * 10.6, -11.2, -9), V(s * 10.6, -11.2, 8)]), 0.45, acciaio, scene, 20);
    [-6.5, -2.2, 2.1, 6.4].forEach((z, i) => {
      const g = new THREE.Group(); g.position.set(s * 13.7, -9.6, z); scene.add(g);
      mesh(new THREE.SphereGeometry(1.05, 32, 20), acciaio, g).scale.y = 0.85;                                           // corpo pompa
      mesh(new THREE.CylinderGeometry(0.5, 0.6, 1.0, 24), acciaioScuro, g, V(0, 1.1, 0));                                // tenuta
      const giunto = new THREE.Group(); giunto.position.y = 1.85; g.add(giunto);                                          // giunto che gira
      mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.25, 32), std(0xd8b040, { metalness: 0.6, roughness: 0.35 }), giunto);
      for (let b = 0; b < 8; b++) { const a = b / 8 * Math.PI * 2; mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 8), acciaioScuro, giunto, V(Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42)); }
      mesh(new THREE.BoxGeometry(0.9, 0.12, 0.12), acciaioScuro, giunto, V(0, 0.16, 0));
      mesh(new THREE.CylinderGeometry(1.15, 1.15, 2.6, 32), verde, g, V(0, 3.35, 0));                                      // motore
      for (let r = 0; r < 18; r++) { const a = r / 18 * Math.PI * 2; mesh(new THREE.BoxGeometry(0.08, 2.4, 0.18), verde, g, V(Math.cos(a) * 1.19, 3.35, Math.sin(a) * 1.19)).rotation.y = -a; }
      mesh(new THREE.CylinderGeometry(0.9, 1.15, 0.4, 32), verde, g, V(0, 4.85, 0));
      bar(V(s * 13.7, -5.8, z), V(s * 13.7, -8.8, z), 0.32, acciaio, scene);                                              // aspirazione
      tube(pipeCurve([V(s * 12.9, -10.0, z), V(s * 11.6, -10.6, z), V(s * 10.6, -11.2, z)]), 0.28, acciaio, scene, 20);  // mandata
      PUMPS.push({ giunto });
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

  // ================= camera (scaletta)
  const CAM = track([
    [8.6, [-25, -4.0, 15, -13.7, -7.5, 0]], [12.2, [-23, -4.5, 13, -13.7, -7.5, 0]],
    [12.3, [4, 7, 36, 0, 0, 0]], [13.8, [3.4, 3.2, 28, 0, 0.3, 0.5]], [19.6, [3.0, 2.6, 25, 0, 0.2, 0.8]],
    [27.6, [4.5, 11, 32, 0, 3.2, 0.5]], [35.9, [4.0, 10, 29, 0, 3.2, 0.6]],
    [37.9, [9, 8, 54, 0, -1, 0]], [43.1, [8, 7, 48, 0, -1, 0]],
    [46.0, [3.2, 0.5, 26, 0, -1.0, 0.6]], [49.8, [2.8, -1.0, 22, 0, -1.8, 0.8]],
    [50.3, [3.0, 1.5, 25, 0, 0.3, 0.6]], [54.4, [3.4, 3.0, 28, 0, 1.5, 0.5]], [55.6, [10, 14, 56, 0, 6, 0]],
    [58.3, [10, 15, 54, 0, 7, 0]], [61.5, [9, 15, 48, 0, 8, 0]]]);
  const BLU = new THREE.Color(0xbfd4e6), BIANCO = new THREE.Color(0xffffff), FUEL0 = new THREE.Color(0xa8a49c), FUEL1 = new THREE.Color(0xfff0c8);
  const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _q = new THREE.Quaternion();

  let angP = 0, tPrec = null;
  function aggiorna(tn, t) {
    const dbg = new URLSearchParams(location.search).get('cam'), c = dbg ? dbg.split(',').map(Number) : CAM(t), shake = t > 51.5 && t < 58 ? 0.06 * Math.sin(tn * 43) * (1 - ramp(t, 56, 58)) : 0;
    camera.position.set(c[0] + Math.sin(tn * 0.25) * 0.08 + shake, c[1] + Math.sin(tn * 0.2) * 0.05 + shake * 0.7, c[2]); camera.lookAt(c[3], c[4], c[5]);
    const Pw = potenza(t), Vd = vuoto(t), G = giri(t), vap = smooth(ramp(t, 51.8, 53.6));
    fuelM.emissiveIntensity = 0.15 + 0.6 * Pw + 1.2 * ramp(t, 51, 52.5); fuelM.color.copy(FUEL0).lerp(FUEL1, ramp(t, 51.5, 54));
    coreL.intensity = 4 + 18 * Pw + 30 * ramp(t, 51, 53);
    coreGl.forEach((g, i) => { g.material.opacity = 0.05 + 0.22 * Pw * (0.85 + 0.15 * Math.sin(tn * 4 + i)); });
    const fondo = smooth(ramp(t, 47.4, 49.6)) * (t < 52 ? 1 : 1 - ramp(t, 52, 54));
    fondoGl.forEach((g, i) => { g.material.opacity = 0.8 * fondo * (0.85 + 0.15 * Math.sin(tn * 6 + i)); });
    tubeM.color.copy(BLU).lerp(BIANCO, vap); tubeM.opacity = 0.4 + 0.3 * vap; tubeM.emissive.set(0x1a4a7a).lerp(new THREE.Color(0x8090a8), vap);
    // bolle
    BUB.forEach((b, i) => {
      const on = b.k < Vd && vap < 0.95, u = (tn * b.sp * (0.6 + 0.8 * Vd) + b.ph) % 1, y = -Y_CORE + 0.1 + u * 6.8;
      _p.set(b.l.x + Math.sin(tn * 3 + b.w) * 0.012, y, b.l.z); _s.setScalar(on ? b.r * Math.min(1, u * 8) : 1e-4); _m.compose(_p, _q, _s); bubs.setMatrixAt(i, _m);
    });
    bubs.instanceMatrix.needsUpdate = true;
    // barre: con l'inserimento d = 0 la punta di grafite sta in mezzo al nocciolo (−2,25 … +2,25) e l'assorbitore sopra
    rodL.forEach((l, k) => {
      const d = INS[gruppo(l)](t), yTip = 2.25 - d * 6.5;   // cima della punta di grafite
      _s.setScalar(1); _p.set(l.x, yTip - 2.25, l.z); _m.compose(_p, _q, _s); dispI.setMatrixAt(k, _m);
      _p.set(l.x, yTip + 0.25 + 3, l.z); _m.compose(_p, _q, _s); absI.setMatrixAt(k, _m);
    });
    dispI.instanceMatrix.needsUpdate = absI.instanceMatrix.needsUpdate = true;
    // piastra superiore che salta (B8): si alza e si gira quasi di taglio
    const ul = t - T_LID;
    if (ul > 0) { const k = easeOut(ramp(ul, 0, 0.9), 2.4); elena.position.set(-1.5 * k, 9 * k - 2.5 * smooth(ramp(ul, 0.9, 2.2)) * k, -1 * k); elena.rotation.set(-0.25 * k, 0.2 * k, 1.15 * k); elenaIn.position.set(0, 0, 0); }
    else { elena.position.set(0, 0, 0); elena.rotation.set(0, 0, 0); }
    setTubi(ul > 0 ? 7.3 : altoTubo);   // dopo il salto i canali restano strappati sopra la piastra
    PUFF.forEach(f => {
      const age = (tn * 0.3 + f.ph) % 1, on = t > T_LID ? smooth(ramp(t, T_LID, T_LID + 0.4)) : 0;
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
    PUMPS.forEach((p, i) => { p.giunto.rotation.y = angP + i; });
    carrello.position.x = 3.5 + 0.3 * Math.sin(tn * 0.2);
  }
  return { scene, camera, aggiorna };
}
