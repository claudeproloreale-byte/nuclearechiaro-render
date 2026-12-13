// Puntata 13 — CENTRALE DI CHERNOBYL dopo le esplosioni (dalla scena notte.js della puntata 12, stessi edifici e stessa
// esplosione v4). Scala: 1 unità = 10 m. Il blocco 4 è già squarciato e brucia.
//   B1 (0–3,9):     notte rossa, fuoco nel buco, fumo e braci; la camera si allontana piano. 3,9–5,6 la camera sale (→ mappa)
//   B5 (27,1–34,6): giorno grigio; tre elicotteri da trasporto (senza insegne) arrivano sopra il buco e sganciano i sacchi
//                   (sabbia, piombo, boro): polvere chiara quando cadono dentro
//   B6 (34,6–38,6): liquidatori in tuta e maschera sul tetto del blocco 3 spalano i blocchi di grafite verso il buco, a turni
//                   brevissimi; camion sulla strada. 38,6–42,8: il tempo scorre (cielo) e intorno al blocco 4 crescono i
//                   contrafforti a gradoni, i muri e la copertura di tubi: il sarcofago. Il fuoco si spegne sotto la copertura.
import { THREE, W, H, V, clamp01, smooth, ramp, lerp, hash, track, setSeed, rnd, std, basic, mesh, bar, glow, gradientBg, addFade } from '/comune/base.js';
import { pannelli, calcestruzzo } from './materiali.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { persona } from './figure.js';

// v4: due elicotteri più lenti; liquidatori 7 s (battuta più lunga), quindi tempo che scorre e sarcofago 3 s più tardi
export const SALE = [3.9, 5.6], GIORNO = 27.1, ELI = [27.2, 30.5], LIQ = [34.6, 45.6], TEMPO = [45.6, 48.8], SARC = [45.8, 49.6];   // v9: liquidatori 3,5 s in più, sarcofago dopo
const OPZ_B6 = (typeof location !== 'undefined' && new URLSearchParams(location.search).get('b6')) || '';   // v14: proposta per la B6 (c: anelli sopra le teste)
const X4 = 4.6;   // centro dell'edificio del reattore 4

export function creaCentrale13(renderer, opz = {}) {
  const OGGI = !!opz.oggi;   // B13: la centrale oggi, con l'arco del nuovo confinamento (v3)
  setSeed(1301);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, W / H, 0.05, 600); scene.add(camera); addFade(camera);
  const bg = gradientBg(scene, 0x2a0a10, 0x7a2418);
  const hemi = new THREE.HemisphereLight(0x8fa8e0, 0x1a2430, 0.75); scene.add(hemi);
  const moonL = new THREE.DirectionalLight(0xc8d8ff, 1.0); moonL.position.set(-30, 40, 30); scene.add(moonL);
  const fire = new THREE.PointLight(0xff7a2a, 0, 40, 1.3); fire.position.set(X4, 8.2, 1.8); scene.add(fire);
  const starPos = []; for (let i = 0; i < 400; i++) starPos.push((rnd() - 0.5) * 360, 10 + rnd() * 130, -170 - rnd() * 20);
  const starG = new THREE.BufferGeometry(); starG.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  const starM = new THREE.PointsMaterial({ color: 0xffffff, size: 0.55, transparent: true, opacity: 0, depthWrite: false });
  scene.add(new THREE.Points(starG, starM));
  // terreno, strada, alberi lontani
  const groundM = std(0x3a2a24, { roughness: 1 });
  mesh(new THREE.CircleGeometry(200, 64), groundM, scene, V(0, 0, -20)).rotation.x = -Math.PI / 2;
  mesh(new THREE.PlaneGeometry(120, 1.4), std(0x30353c, { roughness: 1 }), scene, V(0, 0.01, 12)).rotation.x = -Math.PI / 2;
  const treeM = std(0x142a24, { roughness: 1 });
  for (let i = 0; i < 90; i++) { const x = -80 + i * 1.8 + rnd(), z = -30 - rnd() * 14, s = 1 + rnd() * 1.2; mesh(new THREE.ConeGeometry(0.7 * s, 2.4 * s, 7), treeM, scene, V(x, 1.2 * s, z)); }
  // ================= edifici (come la puntata 12)
  const pan = (col, n, rx, ry) => std(0xffffff, { map: pannelli(col, n, [rx, ry]), roughness: 0.9 });
  const salaTM = pan('#aeb2b4', 24, 8, 1), degM = pan('#b9bcbd', 20, 6, 1), reaM = pan('#c3c5c3', 16, 2, 1), ausM = pan('#a9adb0', 16, 2, 1);
  const tettoM = std(0x5e646a, { roughness: 0.9 });
  const blocco = (x0, x1, y1, z0, z1, mat, parent = scene) => { const m = mesh(new THREE.BoxGeometry(x1 - x0, y1, z1 - z0), mat, parent, V((x0 + x1) / 2, y1 / 2, (z0 + z1) / 2)); mesh(new THREE.BoxGeometry(x1 - x0 + 0.1, 0.12, z1 - z0 + 0.1), tettoM, parent, V((x0 + x1) / 2, y1 + 0.06, (z0 + z1) / 2)); return m; };
  blocco(-40, 9.5, 3.1, 5.0, 10.0, salaTM);            // sala turbine
  blocco(-40, 9.5, 5.0, 2.6, 5.0, degM);               // galleria dei degasatori
  blocco(-8.2, -1.6, 7.1, -4.0, 2.6, reaM);            // edificio del reattore 3
  blocco(-1.6, 1.6, 4.6, -4.0, 2.6, ausM);             // blocco ausiliario in mezzo
  blocco(1.6, 7.6, 6.2, -4.0, 2.6, reaM);              // edificio del reattore 4 (corpo)
  blocco(7.6, 12.0, 3.6, -4.0, 2.6, ausM);             // corpo basso a destra
  const winOn = basic(0xffcf6a), winOff = basic(0x26303a);
  for (let i = 0; i < 70; i++) { const x = -38 + i * 0.68; mesh(new THREE.PlaneGeometry(0.42, 0.35), hash(i * 3.3) < 0.7 ? winOn : winOff, scene, V(x, 2.3, 10.02)); }
  for (let i = 0; i < 60; i++) { const x = -38 + i * 0.78; [3.6, 4.3].forEach((y, r) => mesh(new THREE.PlaneGeometry(0.3, 0.25), hash(i * 7.1 + r) < 0.55 ? winOn : winOff, scene, V(x, y, 5.02))); }
  [[-8.2, -1.6], [1.6, 7.6]].forEach(([a, b], k) => { for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) mesh(new THREE.PlaneGeometry(0.28, 0.2), hash(k * 91 + r * 7 + c) < 0.4 ? winOn : winOff, scene, V(a + 0.6 + c * (b - a - 1.2) / 5, 4.9 + r * 0.4, 2.62)); });
  // camino VT-2: canna a strisce e traliccio
  const cim = new THREE.Group(); cim.position.set(0, 4.6, -0.7); scene.add(cim);
  const rossoM = std(0xc8362a, { roughness: 0.6 }), biancoM = std(0xe8e6e0, { roughness: 0.6 });
  const HC = 15, NBANDE = 10;
  for (let i = 0; i < NBANDE; i++) { const y0 = i * HC / NBANDE, y1 = y0 + HC / NBANDE, r0 = lerp(0.42, 0.3, y0 / HC), r1 = lerp(0.42, 0.3, y1 / HC); mesh(new THREE.CylinderGeometry(r1, r0, HC / NBANDE, 24), i % 2 ? biancoM : rossoM, cim, V(0, (y0 + y1) / 2, 0)); }
  const travM = std(0x9aa3ab, { metalness: 0.5, roughness: 0.5 });
  const L = (y) => lerp(1.25, 0.55, y / HC), gamba = (k, y) => { const a = Math.PI / 4 + k * Math.PI / 2, r = L(y); return V(Math.cos(a) * r, y, Math.sin(a) * r); };
  for (let k = 0; k < 4; k++) bar(gamba(k, 0), gamba(k, HC), 0.05, travM, cim);
  for (let y = 0; y < HC - 0.1; y += 1.25) for (let k = 0; k < 4; k++) { const k2 = (k + 1) % 4; bar(gamba(k, y), gamba(k2, y), 0.025, travM, cim); bar(gamba(k, y), gamba(k2, y + 1.25), 0.02, travM, cim); bar(gamba(k2, y), gamba(k, y + 1.25), 0.02, travM, cim); }
  const rossi = [15.1, 10.1, 5.1].map(y => { const g = glow(0xff2a1a, cim, 0.9); g.position.set(0, y, 0.5); return g; });
  const LAMP = [];
  for (let i = 0; i < 16; i++) { const x = -30 + i * 3.2; bar(V(x, 0, 11.2), V(x, 1.1, 11.2), 0.04, travM, scene); const g = glow(0xffa040, scene, 1.4); g.position.set(x, 1.15, 11.2); g.material.opacity = 0.75; LAMP.push(g); }
  // ================= il buco del blocco 4, muri rotti, macerie (come la v4 della 12)
  const buco = new THREE.Group(); scene.add(buco);
  mesh(new THREE.BoxGeometry(4.6, 0.25, 4.8), basic(0x170a06), buco, V(X4, 6.3, -0.7));
  [[X4 - 2.6, 6.75, -0.7, 0.25, 1.0, 5.6, 0.1], [X4 + 2.6, 6.55, -0.7, 0.25, 0.7, 5.6, -0.12], [X4 - 0.8, 6.5, -3.45, 3.2, 0.6, 0.25, 0.08], [X4 + 1.2, 6.9, 2.15, 1.6, 1.2, 0.25, -0.2], [X4 - 1.9, 6.7, 2.15, 1.2, 0.9, 0.25, 0.25]]
    .forEach(([x, y, z, a, b, c, r]) => { const m = mesh(new THREE.BoxGeometry(a, b, c), reaM, buco, V(x, y, z)); m.rotation.z = r; });
  for (let i = 0; i < 14; i++) { const m = mesh(new THREE.DodecahedronGeometry(0.12 + rnd() * 0.18, 0), reaM, buco, V(X4 + (rnd() - 0.5) * 6, 6.3 + rnd() * 0.3, 2.3 + rnd() * 0.4)); m.scale.y = 0.5; m.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); }
  for (let i = 0; i < 10; i++) bar(V(X4 + (rnd() - 0.5) * 4, 6.4, -0.7 + (rnd() - 0.5) * 4), V(X4 + (rnd() - 0.5) * 5, 7.0 + rnd() * 0.6, -0.7 + (rnd() - 0.5) * 5), 0.02, travM, buco);
  const brace = glow(0xff6a20, scene, 7); brace.position.set(X4, 7.0, 0.4);
  const brace2 = glow(0xffc060, scene, 3.5); brace2.position.set(X4, 6.7, 1.2);
  // blocchi di grafite già caduti intorno all'edificio (ricaduti dopo la seconda esplosione)
  const graM = std(0x1b1c20, { roughness: 0.75 }), caldoM = std(0x241614, { emissive: 0xc03a10, emissiveIntensity: 0.7, roughness: 0.85 });
  const MACERIE = [];
  for (let i = 0; i < 80; i++) { const a = rnd() * Math.PI * 2, d = 3.2 + rnd() * 7, m = mesh(new THREE.DodecahedronGeometry(0.06 + rnd() * 0.1, 0), i % 6 === 0 ? caldoM : graM, scene);
    let x = X4 + Math.cos(a) * d, z = -0.7 + Math.sin(a) * d * 0.8, y = 0.06; if (x > 1.6 && x < 12 && z > -4 && z < 2.6) y = 3.7; if (x > -8.2 && x < 1.6 && z > -4 && z < 2.6) y = x < -1.6 ? 7.2 : 4.7; if (z > 2.6 && z < 5 && x < 9.5) y = 5.1; if (z >= 5 && z < 10 && x < 9.5) y = 3.2;
    m.position.set(x, y, z); m.scale.set(1, 0.7, 1.3); m.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); if (y > 7) m.visible = false; MACERIE.push(m); }
  // braci che salgono dal buco
  const NS = 260, sPos = new Float32Array(NS * 3), sCol = new Float32Array(NS * 3);
  const sG = new THREE.BufferGeometry(); sG.setAttribute('position', new THREE.BufferAttribute(sPos, 3)); sG.setAttribute('color', new THREE.BufferAttribute(sCol, 3));
  const scint = new THREE.Points(sG, new THREE.PointsMaterial({ size: 0.08, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); scint.frustumCulled = false; scene.add(scint);
  const SC = Array.from({ length: NS }, (_, i) => ({ ph: hash(i * 1.7), x: (hash(i * 2.9) - 0.5) * 3.6, z: (hash(i * 4.3) - 0.5) * 3.6, v: 0.25 + hash(i * 6.1) * 0.35, w: hash(i * 8.3) * 6 }));
  const smokeTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const FUMO = Array.from({ length: 60 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: 0x5a5050, transparent: true, opacity: 0, depthWrite: false })); scene.add(s); return { s, ph: i / 60, k: hash(i * 3.7) }; });
  const FUOCO = Array.from({ length: 26 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: 0xff8a30, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(s); return { s, ph: i / 26, k: hash(i * 5.3) }; });
  const tmpC = new THREE.Color(), FUMO_BASSO = new THREE.Color(0xc0582a);

  // ================= B5: elicotteri da trasporto tipo Mi-8 (v3: più realistici; senza insegne). Misure vere: fusoliera
  // 18 m, larga 2,5 m, rotore di 21 m a cinque pale, rotore di coda a tre pale a destra della deriva, motori sul tetto con
  // le prese d'aria e gli scarichi, carrello triciclo, serbatoi esterni ai lati. Carico: un fascio di sacchi chiuso in una
  // rete, appeso al gancio sotto la pancia con un cavo lungo; allo sgancio cade intero nel buco.
  const eliM = std(0x5d6744, { roughness: 0.55, metalness: 0.25 }), pancM = std(0x8f9ca2, { roughness: 0.55, metalness: 0.25 });
  const vetroM = new THREE.MeshPhysicalMaterial({ color: 0x1c2630, roughness: 0.08, metalness: 0.3, clearcoat: 1 }), scuroM = std(0x26292c, { roughness: 0.55 });
  const pneuM = std(0x1a1a1a, { roughness: 0.8 }), saccoM = std(0xcdbd96, { roughness: 0.95 }), reteM = new THREE.LineBasicMaterial({ color: 0x3a3428 });
  // v4: fusoliera «a sezioni» (non più un solido di rotazione): sezioni quasi rettangolari dagli angoli arrotondati, fondo
  // piatto, muso vetrato, coda che si alza verso i portelloni posteriori; colori sui vertici (verde oliva sopra, grigio
  // azzurro sotto, vetri scuri della cabina di pilotaggio). Più grande del vero del 50% per leggersi meglio.
  const loft = (st, n = 28, esp = 3.2, colore) => {
    const pos = [], col = [], idx = [], C = new THREE.Color();
    st.forEach(([x, w0, top0, bot0], i) => { const w = Math.max(w0, 0.004), top = Math.max(top0, 0.004 - bot0), bot = bot0; for (let j = 0; j < n; j++) { const a = j / n * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a);
      const z = w * Math.sign(c) * Math.pow(Math.abs(c), 2 / esp), y = (sn >= 0 ? top : -bot) * Math.sign(sn) * Math.pow(Math.abs(sn), 2 / esp);
      pos.push(x, y, z); colore(x, y, z, C); col.push(C.r, C.g, C.b); } });
    for (let i = 0; i < st.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n, c = a + n, d = b + n; idx.push(a, c, b, b, c, d); }
    // tappi alle due estremità
    const c0 = pos.length / 3; pos.push(st[0][0], (st[0][2] - st[0][3]) / 2, 0); colore(st[0][0], 0, 0, C); col.push(C.r, C.g, C.b);
    const c1 = c0 + 1, L = st.length - 1; pos.push(st[L][0], (st[L][2] - st[L][3]) / 2, 0); colore(st[L][0], 0, 0, C); col.push(C.r, C.g, C.b);
    for (let j = 0; j < n; j++) { idx.push(c0, j, (j + 1) % n); idx.push(c1, L * n + (j + 1) % n, L * n + j); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    // v6: le sezioni di raggio nullo davano normali NaN, e un pixel NaN passato dal bagliore anneriva tutto il fotogramma
    { const nr = g.attributes.normal; for (let i = 0; i < nr.count; i++) if (!Number.isFinite(nr.getX(i) + nr.getY(i) + nr.getZ(i)) || (nr.getX(i) ** 2 + nr.getY(i) ** 2 + nr.getZ(i) ** 2) < 1e-8) nr.setXYZ(i, 0, 1, 0); }
    return g; };
  const OLIVA = new THREE.Color(0x5b6641), CIELO = new THREE.Color(0x93a2aa), VETRO = new THREE.Color(0x18222c), TELAIO = new THREE.Color(0x3c4430);
  const fusoM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.2 });
  const FUSO = [[-0.95, 0.015, 0.0, 0.03], [-0.935, 0.05, 0.035, 0.07], [-0.91, 0.08, 0.07, 0.09], [-0.87, 0.1, 0.1, 0.1], [-0.82, 0.115, 0.122, 0.108], [-0.75, 0.123, 0.135, 0.114], [-0.66, 0.126, 0.14, 0.116],
    [-0.3, 0.127, 0.14, 0.117], [0.27, 0.127, 0.14, 0.117], [0.37, 0.122, 0.138, 0.1], [0.47, 0.11, 0.132, 0.07], [0.57, 0.09, 0.122, 0.035], [0.65, 0.07, 0.112, 0.0], [0.71, 0.05, 0.1, -0.03]];
  const coloreFuso = (x, y, z, C) => {
    if (x < -0.72 && y > -0.03 && !(Math.abs(z) < 0.012 && y > 0.07)) { const telaio = Math.abs(Math.abs(z) - 0.06) < 0.008 || Math.abs(y - 0.07) < 0.006; C.copy(telaio ? TELAIO : VETRO); return; }
    if (x < -0.86 && y <= -0.03) { C.copy(VETRO); return; }   // vetri bassi del muso
    C.copy(y < -0.035 ? CIELO : OLIVA); };
  const creaElicottero = () => {
    const g = new THREE.Group(); scene.add(g);
    const corpo = new THREE.Group(); corpo.scale.setScalar(2.0); g.add(corpo);
    mesh(loft(FUSO, 32, 3.4, coloreFuso), fusoM, corpo);
    // oblò tondi (5 per lato), portellone scorrevole a sinistra, gradino
    [-1, 1].forEach(sz => { for (let k = 0; k < 4; k++) { const w = mesh(new THREE.CircleGeometry(0.022, 18), vetroM, corpo, V(-0.38 + k * 0.13, 0.04, sz * 0.1285)); w.rotation.y = sz > 0 ? 0 : Math.PI; } });
    mesh(new THREE.BoxGeometry(0.2, 0.17, 0.003), std(0x4c5638, { roughness: 0.6 }), corpo, V(-0.56, -0.005, -0.129));
    mesh(new THREE.CircleGeometry(0.02, 16), vetroM, corpo, V(-0.56, 0.04, -0.131)).rotation.y = Math.PI;
    // gondola dei motori sul tetto, con le due prese d'aria tonde davanti e gli scarichi che escono ai lati
    const MOT = [[-0.7, 0.03, 0.0, -0.0], [-0.66, 0.085, 0.07, 0.0], [-0.55, 0.105, 0.09, 0.0], [0.12, 0.105, 0.09, 0.0], [0.28, 0.09, 0.07, 0.0], [0.4, 0.05, 0.035, 0.0]];
    const mot = mesh(loft(MOT, 20, 2.6, (x, y, z, C) => C.copy(OLIVA)), fusoM, corpo, V(0, 0.14, 0)); mot.scale.y = 1;
    [-1, 1].forEach(sz => { const pr = mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.012, 18), scuroM, corpo, V(-0.665, 0.2, sz * 0.045)); pr.rotation.z = Math.PI / 2;
      const sc = mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.13, 12), std(0x2e2a26, { roughness: 0.6, metalness: 0.5 }), corpo, V(-0.02, 0.205, sz * 0.11)); sc.rotation.set(sz * 1.15, 0, Math.PI / 2 + 0.35); });
    // mozzo e rotore principale (cinque pale lunghe e sottili che si abbassano verso la punta)
    const rot = new THREE.Group(); rot.position.set(-0.1, 0.31, 0); corpo.add(rot);
    mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.06, 12), scuroM, rot, V(0, -0.02, 0)); mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.03, 14), scuroM, rot, V(0, 0.01, 0));
    for (let k = 0; k < 5; k++) { const q = new THREE.Group(); q.rotation.y = k * 1.2566; rot.add(q);
      const pg = new THREE.BoxGeometry(1.0, 0.006, 0.036, 12, 1, 1); pg.translate(0.52, 0, 0); { const pp = pg.attributes.position; for (let i = 0; i < pp.count; i++) { const x = pp.getX(i); pp.setY(i, pp.getY(i) - 0.04 * (x / 1.0) ** 2); } pg.computeVertexNormals(); }
      mesh(pg, scuroM, q, V(0, 0.012, 0)); }
    const disco = mesh(new THREE.CircleGeometry(1.03, 48), basic(0x2a2d30, { transparent: true, opacity: 0.06, depthWrite: false }), rot, V(0, 0.0, 0)); disco.rotation.x = -Math.PI / 2;
    // trave di coda (sezione tonda che si assottiglia), deriva inclinata, stabilizzatori, rotore di coda a destra
    // trave di coda: parte dentro la fusoliera (niente fessura), più spessa, dritta, sale appena verso la deriva
    const TR = [[0.55, 0.075, 0.075, 0.06], [0.75, 0.062, 0.06, 0.045], [1.1, 0.045, 0.045, 0.034], [1.46, 0.032, 0.034, 0.026], [1.5, 0.02, 0.022, 0.018]];
    mesh(loft(TR, 18, 2.2, (x, y, z, C) => C.copy(y < -0.01 ? CIELO : OLIVA)), fusoM, corpo, V(0, 0.075, 0)).rotation.z = 0.025;
    const der = new THREE.Shape([[0, 0], [0.13, 0], [0.24, 0.26], [0.14, 0.27]].map(([x, y]) => new THREE.Vector2(x, y)));
    const derG = new THREE.ExtrudeGeometry(der, { depth: 0.018, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 1 });
    mesh(derG, eliM, corpo, V(1.36, 0.09, -0.009));
    mesh(new THREE.BoxGeometry(0.08, 0.008, 0.26), eliM, corpo, V(1.3, 0.1, 0));
    const rotC = new THREE.Group(); rotC.position.set(1.55, 0.33, 0.03); corpo.add(rotC);
    mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.02, 10), scuroM, rotC).rotation.x = Math.PI / 2;
    for (let k = 0; k < 3; k++) { const q = new THREE.Group(); q.rotation.z = k * 2.094; rotC.add(q); mesh(new THREE.BoxGeometry(0.026, 0.19, 0.005), scuroM, q, V(0, 0.095, 0)); }
    // serbatoi esterni, carrello triciclo
    const SB = [[-0.28, 0.0, 0.0, 0.0], [-0.25, 0.045, 0.045, 0.045], [0.12, 0.05, 0.05, 0.05], [0.16, 0.0, 0.0, 0.0]];
    [-1, 1].forEach(sz => { mesh(loft(SB, 16, 2, (x, y, z, C) => C.copy(OLIVA)), fusoM, corpo, V(0, -0.055, sz * 0.165));
      const r = mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.035, 18), pneuM, corpo, V(0.18, -0.165, sz * 0.22)); r.rotation.x = Math.PI / 2;
      bar(V(0.18, -0.165, sz * 0.22), V(0.12, -0.09, sz * 0.12), 0.009, scuroM, corpo); bar(V(0.18, -0.165, sz * 0.22), V(0.28, -0.08, sz * 0.12), 0.009, scuroM, corpo);
      bar(V(0.18, -0.165, sz * 0.2), V(0.18, 0.02, sz * 0.13), 0.007, scuroM, corpo);
      const rn = mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.024, 16), pneuM, corpo, V(-0.72, -0.16, sz * 0.032)); rn.rotation.x = Math.PI / 2; });
    bar(V(-0.72, -0.16, 0), V(-0.72, -0.09, 0), 0.011, scuroM, corpo);
    // carico: cavo dal gancio a un anello, quattro funi della rete, fascio di sacchi
    const cavo = mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 5), scuroM, g);
    const carico = new THREE.Group(); carico.scale.setScalar(1.3); scene.add(carico);
    const sacG = new RoundedBoxGeometry(0.1, 0.06, 0.075, 3, 0.022);
    [[0, 0, 0], [0.1, 0, 0.02], [-0.09, 0, -0.03], [0.02, 0, 0.08], [0.03, 0, -0.08], [-0.05, 0.055, 0.03], [0.06, 0.055, -0.01], [0, 0.1, 0]].forEach(([x, y, z], k) => {
      const m = mesh(sacG, saccoM, carico, V(x, y, z)); m.rotation.set(hash(k) * 0.4, hash(k * 3) * 3, hash(k * 5) * 0.3); });
    const reteG = new THREE.BufferGeometry(); const rp = [];
    [[0.15, 0.1], [-0.15, 0.1], [0.15, -0.1], [-0.15, -0.1]].forEach(([x, z]) => rp.push(0, 0.32, 0, x, 0.02, z));
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; rp.push(Math.cos(a) * 0.16, 0.0, Math.sin(a) * 0.12, Math.cos(a + 1.05) * 0.16, 0.0, Math.sin(a + 1.05) * 0.12); }
    reteG.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3)); carico.add(new THREE.LineSegments(reteG, reteM));
    return { g, rot, rotC, cavo, carico };
  };
  const ELICOTTERI = ELI.map((t0, i) => ({ ...creaElicottero(), t0, z: [-0.4, 0.3][i], dx: [0.2, -0.3][i] }));
  const PUFF = Array.from({ length: 24 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: 0xe2dccb, transparent: true, opacity: 0, depthWrite: false })); scene.add(s); return { s, e: Math.floor(i / 12), k: hash(i * 9.1), a: hash(i * 3.3) * Math.PI * 2 }; });

  // ================= B6: liquidatori sul tetto del blocco 3 (v3: manichini in scala vera, 1,75 m = 0,175 unità).
  // Tetto di bitume con le giunte e le toppe, parapetto, sfiati, la casetta della scala; pezzi di grafite veri (blocchi
  // da 25 × 25 × 50 cm, con il foro, spezzati); i liquidatori corrono fuori, spalano due o tre volte buttando i pezzi oltre
  // il bordo verso il blocco 4, e tornano di corsa (turni di pochi secondi).
  const SCALA_P = 0.1, TETTO3 = 7.12 + 0.12;
  const bitume = (() => { const c = document.createElement('canvas'); c.width = c.height = 1024; const k = c.getContext('2d'); k.fillStyle = '#3e4044'; k.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 5000; i++) { k.fillStyle = `rgba(${rnd() < 0.5 ? '20,20,22' : '120,118,112'},${0.04 + rnd() * 0.06})`; k.fillRect(rnd() * 1024, rnd() * 1024, 2 + rnd() * 5, 2 + rnd() * 5); }
    k.strokeStyle = 'rgba(20,20,22,0.55)'; k.lineWidth = 3; for (let y = 0; y < 1024; y += 64) { k.beginPath(); k.moveTo(0, y + rnd() * 4); k.lineTo(1024, y + rnd() * 4); k.stroke(); }
    for (let i = 0; i < 26; i++) { k.fillStyle = `rgba(${rnd() < 0.5 ? '28,28,30' : '80,78,72'},0.55)`; k.fillRect(rnd() * 1000, rnd() * 1000, 30 + rnd() * 90, 20 + rnd() * 60); }
    for (let i = 0; i < 60; i++) { k.fillStyle = 'rgba(150,146,136,0.25)'; k.beginPath(); k.arc(rnd() * 1024, rnd() * 1024, 6 + rnd() * 18, 0, 6.29); k.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })();
  const tetto3 = mesh(new THREE.PlaneGeometry(6.6, 6.6), std(0xffffff, { map: bitume, roughness: 0.95 }), scene, V(-4.9, TETTO3 - 0.002, -0.7)); tetto3.rotation.x = -Math.PI / 2;
  const parM = std(0x8e9094, { roughness: 0.9 });
  [[-4.9, 2.58, 6.6, 0.06], [-4.9, -3.98, 6.6, 0.06]].forEach(([x, z, lx, lz]) => mesh(new THREE.BoxGeometry(lx, 0.09, lz), parM, scene, V(x, TETTO3 + 0.045, z)));
  [-8.18, -1.62].forEach(x => mesh(new THREE.BoxGeometry(0.06, 0.09, 6.6), parM, scene, V(x, TETTO3 + 0.045, -0.7)));
  const ventM = std(0x7a7e82, { roughness: 0.6, metalness: 0.4 });
  [[-6.8, -2.6], [-5.6, 0.6], [-7.2, 1.4], [-3.0, -3.2], [-6.2, -0.9]].forEach(([x, z], i) => { if (i % 2) mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.14, 14), ventM, scene, V(x, TETTO3 + 0.07, z)); else mesh(new THREE.BoxGeometry(0.22, 0.12, 0.16), ventM, scene, V(x, TETTO3 + 0.06, z)); });
  const ACCESSO = V(-5.3, TETTO3, 2.2);   // v4: davanti, sulla linea della camera
  mesh(new THREE.BoxGeometry(0.34, 0.27, 0.3), std(0x9a9a96, { roughness: 0.9 }), scene, V(ACCESSO.x - 0.2, TETTO3 + 0.135, ACCESSO.z + 0.05));
  mesh(new THREE.PlaneGeometry(0.09, 0.2), std(0x2a2c30), scene, V(ACCESSO.x - 0.2, TETTO3 + 0.1, ACCESSO.z - 0.101)).rotation.y = Math.PI;
  // pezzi di grafite sul tetto
  const blocG = new THREE.BoxGeometry(0.025, 0.025, 0.05), grafM = std(0x232427, { roughness: 0.55, metalness: 0.15 });
  const GRAF = [];
  for (let i = 0; i < 70; i++) { const x = -4.6 + (rnd() - 0.3) * 2.6, z = -0.2 + rnd() * 2.4, m = mesh(blocG, grafM, scene, V(x, TETTO3 + 0.012, z)); const sc = 0.5 + rnd() * 0.8;
    m.scale.set(sc, sc * (0.5 + rnd() * 0.6), sc * (0.4 + rnd() * 0.7)); m.rotation.set((rnd() - 0.5) * 0.4, rnd() * 3, (rnd() - 0.5) * 0.4); GRAF.push(m); }
  // v4: azione chiara, uguale per tutti, a turni: esce dalla casetta, corre a un pezzo di grafite, lo raccoglie con la pala,
  // lo porta al bordo del tetto, lo lancia giù verso il blocco 4 distrutto (che si vede dietro, con il fumo), torna di corsa.
  const BORDO = -1.78, CICLO = { corsa: 0.85, raccoglie: 0.55, porta: 0.85, lancia: 0.55, ritorno: 0.9 };
  const DUR = Object.values(CICLO).reduce((a, b) => a + b), PER = 7 * 0.62;
  const LIQUID = Array.from({ length: 7 }, (_, i) => { const p = persona(i % 3 ? { giacca: 0xe0e2dc, pantaloni: 0xd6d8d2, berretto: 0xf0f0ea, maschera: 0xf4f4ee, guanti: 0x5a5040, scarpe: 0x3a3a36, pala: true } : { giacca: 0x5e6648, pantaloni: 0x565e42, casco: 0x4a5238, maschera: 0xf4f4ee, guanti: 0x3a3a30, scarpe: 0x2a2a26, pala: true });
    p.g.scale.setScalar(SCALA_P); scene.add(p.g);
    const pezzo = mesh(blocG, grafM, scene); pezzo.scale.set(1.1, 0.9, 0.9); pezzo.visible = false;
    const c = V(-4.1 + (i % 3) * 0.6 + hash(i) * 0.25, TETTO3, 0.55 + (i % 4) * 0.3 + hash(i * 2) * 0.15);
    return { p, c, pezzo, lama: p.pala.children[1], z: c.z, t0: LIQ[0] + 0.1 + i * 0.62 }; });
  // il pezzo di grafite che ognuno raccoglie è uno di quelli sul tetto (il più vicino al suo posto)
  const GRAF_V = new Map(LIQUID.map(l => { let best = null, bd = 1e9; GRAF.forEach(m => { const d = (m.position.x - l.c.x) ** 2 + (m.position.z - l.c.z) ** 2; if (d < bd) { bd = d; best = m; } }); if (best) { best.position.x = l.c.x + 0.03; best.position.z = l.c.z + 0.12; } return [l, best]; }));
  // v8 (nota: «i pezzi appaiono sulla pala quando è alzata»): per ognuno si cerca il momento in cui la lama è più bassa
  // (kMin, nella posa di raccolta) e il pezzo a terra si mette proprio lì sotto: passa sulla pala in quell'istante
  LIQUID.forEach(l => { const bordo = V(BORDO - 0.12, TETTO3, l.z), w = new THREE.Vector3();
    l.p.g.position.copy(l.c); l.p.g.rotation.y = Math.atan2(bordo.x - l.c.x, bordo.z - l.c.z);
    let ym = 1e9; for (let k = 0; k <= 1.0001; k += 0.02) { l.p.posa(-Math.PI / 2 + Math.PI * k, 0, 'pala'); l.p.g.updateMatrixWorld(true); l.lama.getWorldPosition(w);
      if (w.y < ym) { ym = w.y; l.kMin = k; l.presa = w.clone(); } }
    const g0 = GRAF_V.get(l); if (g0) { g0.position.x = l.presa.x; g0.position.z = l.presa.z; }
    // v9: per i turni successivi altri pezzi accanto (un mucchietto), presi uno per giro
    l.scorta = g0 ? [1, 2].map(k => { const m = g0.clone(); m.position.x += (k === 1 ? 0.05 : -0.04); m.position.z += (k === 1 ? -0.03 : 0.04); m.rotation.y += k * 1.3; g0.parent.add(m); return m; }) : []; });
  // camion sulla strada
  const CAMION = [0, 1, 2].map(i => { const g = new THREE.Group(); scene.add(g);
    mesh(new THREE.BoxGeometry(0.55, 0.32, 0.26), std([0x4f5a3c, 0x6a6e66, 0x4f5a3c][i], { roughness: 0.8 }), g, V(0, 0.26, 0));
    mesh(new THREE.BoxGeometry(0.22, 0.26, 0.24), std(0x3e4732, { roughness: 0.7 }), g, V(-0.4, 0.23, 0));
    [-0.4, 0, 0.2].forEach(x => [-0.12, 0.12].forEach(z => mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 10), scuroM, g, V(x, 0.07, z)).rotation.x = Math.PI / 2));
    return { g, x0: -25 + i * 7, v: 1.0 + i * 0.25 }; });

  // ================= B6: il sarcofago (contrafforti a gradoni sul lato destro, muri, copertura di tubi)
  const cemM = std(0xffffff, { map: calcestruzzo([2, 2]), roughness: 0.95 }), cemScM = std(0x8f8b84, { roughness: 0.95 }), tubiM = std(0x6c6f72, { roughness: 0.6, metalness: 0.4 });
  const PEZZI = [];
  const pezzo = (geo, mat, pos, t0, t1, asse = 'y') => { const m = mesh(geo, mat, scene, pos); m.visible = false; PEZZI.push({ m, t0, t1, asse, p: pos.clone() }); return m; };
  // gradoni (la «parete a cascata»): quattro gradini che scendono da 7,4 a 3,7 sopra il corpo basso a destra
  [[7.5, 8.6, 7.5], [8.6, 9.6, 6.3], [9.6, 10.6, 5.1], [10.6, 11.6, 4.0]].forEach(([x0, x1, y], i) => {
    pezzo(new THREE.BoxGeometry(x1 - x0, y, 6.9), i % 2 ? cemScM : cemM, V((x0 + x1) / 2, y / 2, -0.7), SARC[0] + i * 0.35, SARC[0] + i * 0.35 + 0.9); });
  // muro sul davanti (sopra la galleria) e muro di fondo
  pezzo(new THREE.BoxGeometry(6.2, 2.6, 0.35), cemM, V(X4, 6.2, 2.75), SARC[0] + 1.0, SARC[0] + 2.0);
  pezzo(new THREE.BoxGeometry(6.2, 7.6, 0.4), cemScM, V(X4, 3.8, -4.25), SARC[0] + 1.2, SARC[0] + 2.2);
  pezzo(new THREE.BoxGeometry(0.4, 2.0, 6.9), cemM, V(1.55, 7.0, -0.7), SARC[0] + 1.4, SARC[0] + 2.4);
  // copertura: tubi d'acciaio affiancati, uno alla volta, poi le travi
  for (let k = 0; k < 14; k++) { const z = 2.5 - k * 0.48, g = new THREE.CylinderGeometry(0.2, 0.2, 6.3, 12); g.rotateZ(Math.PI / 2); pezzo(g, tubiM, V(X4 + 0.15, 7.75, z), SARC[0] + 2.0 + k * 0.1, SARC[0] + 2.4 + k * 0.1, 'x'); }
  // travi sopra i tubi (v3: una griglia, non solo due): sette travi di traverso e tre per lungo
  for (let k = 0; k < 7; k++) pezzo(new THREE.BoxGeometry(0.22, 0.26, 7.0), tubiM, V(X4 - 2.85 + k * 0.95, 8.08, -0.7), SARC[1] - 0.8 + k * 0.07, SARC[1] - 0.4 + k * 0.07);
  [-3.0, -0.7, 1.6].forEach((dz, i) => pezzo(new THREE.BoxGeometry(6.6, 0.2, 0.2), cemScM, V(X4 + 0.15, 8.3, dz), SARC[1] - 0.3 + i * 0.05, SARC[1] + i * 0.05));

  // ================= cielo: rosso di notte (B1), grigio di giorno (B5), il tempo che scorre (B6)
  const ROSSO = [new THREE.Color(0x2a0a10), new THREE.Color(0x7a2418)], GRIGIO = [new THREE.Color(0x7d848e), new THREE.Color(0xb4b9c0)];
  const SERA = [new THREE.Color(0x3a3050), new THREE.Color(0xd08a5a)], NOTTE = [new THREE.Color(0x0a1230), new THREE.Color(0x273a62)];
  const GROUND = [new THREE.Color(0x3a2a24), new THREE.Color(0x56644e)];
  // ================= B13 (v3): la centrale OGGI al tramonto. Il blocco 4 è dentro il Nuovo confinamento sicuro (2016):
  // un arco d'acciaio largo 257 m, alto 108 m, lungo 162 m, con le costole e i pannelli. Il camino a strisce non c'è più
  // (smontato nel 2013); i blocchi 1–3 sono spenti; intorno il bosco è cresciuto.
  const OG = new THREE.Group(); OG.visible = false; scene.add(OG);
  if (OGGI) {
    const A = 12.85, HA = 10.8, SP = 0.7, LUNGO = 16.2, CX = X4 + 1.2;
    const arco = (a, b, a2, b2, n = 64) => { const sh = new THREE.Shape(); for (let i = 0; i <= n; i++) { const t = Math.PI * i / n; const x = a * Math.cos(t), y = b * Math.pow(Math.sin(t), 0.82); i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
      for (let i = n; i >= 0; i--) { const t = Math.PI * i / n; sh.lineTo(a2 * Math.cos(t), b2 * Math.pow(Math.sin(t), 0.82)); } return sh; };
    const pannelliArco = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 1024; const k = c.getContext('2d'); k.fillStyle = '#c9ced2'; k.fillRect(0, 0, 64, 1024);
      for (let y = 0; y < 1024; y += 32) { k.fillStyle = `rgba(${rnd() < 0.5 ? '90,96,102' : '235,238,240'},0.07)`; k.fillRect(0, y, 64, 30); k.fillStyle = 'rgba(70,74,80,0.35)'; k.fillRect(0, y + 30, 64, 2); }
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
    const gusM = std(0xffffff, { map: pannelliArco, roughness: 0.5, metalness: 0.25 });
    const geo = new THREE.ExtrudeGeometry(arco(A, HA, A - SP, HA - SP), { depth: LUNGO, bevelEnabled: false, curveSegments: 1 });
    // coordinate della texture: lungo l'arco (strisce dei pannelli) e lungo l'asse
    { const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); uv.setXY(i, z / 2, (Math.atan2(y, x) / Math.PI) * 6); } }
    geo.rotateY(Math.PI / 2); geo.translate(CX - LUNGO / 2, 0, -0.7);
    mesh(geo, gusM, OG);
    // costole d'acciaio ogni 1,35 unità
    const costM = std(0x9aa0a6, { roughness: 0.45, metalness: 0.6 });
    for (let k = 0; k <= 12; k++) { const g2 = new THREE.ExtrudeGeometry(arco(A + 0.12, HA + 0.12, A - 0.02, HA - 0.02, 48), { depth: 0.12, bevelEnabled: false }); g2.rotateY(Math.PI / 2); g2.translate(CX - LUNGO / 2 + k * LUNGO / 12 - 0.06, 0, -0.7); mesh(g2, costM, OG); }
    // pareti alle due estremità (lamiera più scura, a fasce)
    const fondoM = std(0x8f969c, { roughness: 0.6, metalness: 0.4, side: THREE.DoubleSide });
    [-1, 1].forEach(sx => { const sh = new THREE.Shape(); for (let i = 0; i <= 48; i++) { const t = Math.PI * i / 48, x = (A - SP) * Math.cos(t), y = (HA - SP) * Math.pow(Math.sin(t), 0.82); i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
      const pg = new THREE.ShapeGeometry(sh); pg.rotateY(Math.PI / 2); pg.translate(CX + sx * LUNGO / 2, 0, -0.7); mesh(pg, fondoM, OG);
      for (let y = 1.2; y < HA - 1; y += 1.4) { const w = 2 * (A - SP) * Math.sqrt(Math.max(0, 1 - Math.pow(y / (HA - SP), 1 / 0.82 * 2))); mesh(new THREE.BoxGeometry(0.08, 0.08, w), costM, OG, V(CX + sx * (LUNGO / 2 + 0.04), y, -0.7)); } });
    // bosco intorno e prato
    // v8 (nota: «togli questo albero»): niente alberi fra la camera del finale e la centrale, nella metà più vicina alla camera
    const davanti = (x, z) => { for (let i = 0; i <= 20; i++) { const u = smooth(i / 20), ang = lerp(2.35, 0.9, u), R = lerp(88, 52, u), cx = X4 + 1.2 - 6 * (1 - u), cz = -0.7;
      const px = cx + Math.cos(ang) * R, pz = cz + Math.sin(ang) * R, dx = cx - px, dz = cz - pz, L2 = dx * dx + dz * dz, k = ((x - px) * dx + (z - pz) * dz) / L2;
      if (k > -0.05 && k < 0.6 && Math.hypot(x - (px + dx * k), z - (pz + dz * k)) < 9 + 24 * k) return true; } return false; };
    const alb = new THREE.InstancedMesh(new THREE.ConeGeometry(0.7, 2.6, 8).translate(0, 1.3, 0), std(0x22382a, { roughness: 1 }), 900); OG.add(alb);
    { const M = new THREE.Matrix4(); let k = 0; while (k < 900) { const x = (rnd() - 0.5) * 160, z = -60 + rnd() * 90; if (Math.abs(x - 2) < 26 && z > -16 && z < 16) continue; if (z > 14) continue; if (davanti(x, z)) { rnd(); continue; } const sc = 0.8 + rnd() * 1.1; M.makeScale(sc, sc, sc); M.setPosition(x, 0, z); alb.setMatrixAt(k++, M); } }
  }
  const TRAMONTO = [new THREE.Color(0x3c3c64), new THREE.Color(0xf0a070)];
  // camere: [x, y, z, guarda x, y, z]
  const CAM = track([[0, [11.6, 9.4, 45, 2.2, 9.2, 0]], [3.9, [10.4, 10.4, 52, 2.0, 9.8, 0]], [5.6, [6, 44, 34, 3.0, 2, -4]],
    [27.1, [15.5, 11.2, 27, X4, 9.6, -0.7]], [34.3, [12.5, 10.8, 23.5, X4, 9.8, -0.7]],
    // v6: niente stacco, la camera vola dall'elicottero all'altra parte del tetto (sopra la sala turbine, lontano dal camino)
    [36.0, [-6.5, 8.2, 0.5, 4.6, 6.4, 2.2]], [45.3, [-6.8, 8.3, 0.7, 4.6, 6.4, 2.2]], [46.4, [17, 13, 30, 4.0, 5.5, -1]], [49.9, [16, 12.6, 28, 4.6, 6.0, -1]]]);

  if (OGGI) {
    OG.visible = true; cim.visible = false; buco.visible = false; brace.visible = brace2.visible = false; scint.visible = false;
    FUMO.forEach(f => { f.s.visible = false; }); FUOCO.forEach(f => { f.s.visible = false; }); MACERIE.forEach(m => { m.visible = false; });
    ELICOTTERI.forEach(e => { e.g.visible = false; e.carico.visible = false; }); PUFF.forEach(p => { p.s.visible = false; });
    LIQUID.forEach(l => { l.p.g.visible = false; }); GRAF.forEach(m => { m.visible = false; }); CAMION.forEach(c => { c.g.visible = false; });
    PEZZI.forEach(p => { p.m.visible = true; p.m.scale.set(1, 1, 1); p.m.position.copy(p.p); });
  }
  const CAM_OGGI = track([[81.0, [-24, 5.5, 54, 4.5, 7.0, -2]], [90.3, [-21, 5.2, 49, 5.0, 7.0, -2]]]);
  function oggi(tn, t) {
    // v4: la camera gira lentamente intorno all'arco (da davanti a sinistra a davanti a destra, circa 70°), avvicinandosi e
    // salendo un po'
    const u = smooth(clamp01((t - 81.0) / 9.3)), ang = lerp(2.35, 0.9, u), R = lerp(88, 52, u), cx = X4 + 1.2 - 6 * (1 - u), cz = -0.7;
    camera.position.set(cx + Math.cos(ang) * R, lerp(9.0, 11.0, u), cz + Math.sin(ang) * R); camera.lookAt(cx - 0.5, lerp(6.0, 6.0, u), cz);
    bg.uniforms.top.value.copy(TRAMONTO[0]); bg.uniforms.bottom.value.copy(TRAMONTO[1]);
    starM.opacity = 0; groundM.color.set(0x7a8458);
    hemi.intensity = 1.1; hemi.color.set(0xd8d0d8); moonL.intensity = 1.8; moonL.color.set(0xffc090); moonL.position.set(-70, 22, 40);
    fire.intensity = 0; winOn.color.set(0x26303a); LAMP.forEach((g, i) => { g.material.opacity = 0.55 * (i % 3 === 0 ? 1 : 0); });
  }
  function aggiorna(tn, t) {
    if (OGGI) return oggi(tn, t);
    const c = CAM(t);
    camera.position.set(c[0] + Math.sin(tn * 0.3) * 0.05, c[1] + Math.sin(tn * 0.23) * 0.035, c[2]); camera.lookAt(c[3], c[4], c[5]);
    const giorno = t >= GIORNO;
    // tempo che scorre nella B6: giorno → sera → notte → mattino grigio
    const u = ramp(t, ...TEMPO), fase = giorno ? u : -1;
    let top = tmpC.copy(ROSSO[0]), bot = new THREE.Color().copy(ROSSO[1]);
    if (giorno) { top.copy(GRIGIO[0]); bot.copy(GRIGIO[1]);
      if (fase > 0 && fase < 1) { const k1 = smooth(ramp(fase, 0, 0.3)) * (1 - smooth(ramp(fase, 0.35, 0.5))), k2 = smooth(ramp(fase, 0.3, 0.5)) * (1 - smooth(ramp(fase, 0.65, 0.95)));
        top.lerp(SERA[0], k1).lerp(NOTTE[0], k2); bot.lerp(SERA[1], k1).lerp(NOTTE[1], k2); } }
    bg.uniforms.top.value.copy(top); bg.uniforms.bottom.value.copy(bot);
    const buio = giorno ? (fase > 0 && fase < 1 ? smooth(ramp(fase, 0.3, 0.5)) * (1 - smooth(ramp(fase, 0.65, 0.95))) : 0) : 1;
    starM.opacity = giorno ? 0.8 * buio : 0;
    groundM.color.copy(GROUND[giorno ? 1 : 0]).multiplyScalar(1 - 0.5 * buio * (giorno ? 1 : 0));
    hemi.intensity = giorno ? lerp(1.45, 0.55, buio) : 0.75; hemi.color.set(giorno ? 0xdfe4ea : 0xffb090);
    moonL.intensity = giorno ? lerp(2.0, 0.6, buio) : 1.0;
    winOn.color.set(0xffcf6a).multiplyScalar(giorno ? 0.25 + 0.75 * buio : 1);
    LAMP.forEach(g => { g.material.opacity = 0.75 * (giorno ? buio : 1); });
    rossi.forEach((g, i) => { g.material.opacity = 0.9 * (0.5 + 0.5 * Math.sin(tn * 2.5 + i)) * (giorno ? buio : 1); });
    // il fuoco: forte di notte, più debole di giorno, si spegne sotto la copertura del sarcofago
    const coperto = smooth(ramp(t, SARC[0] + 1.9, SARC[0] + 2.3)), copertoFumo = smooth(ramp(t, SARC[0] + 2.0, SARC[1]));
    const ard = (0.85 + 0.15 * Math.sin(tn * 7) * Math.sin(tn * 3.1)) * (giorno ? 0.65 : 1) * (1 - coperto);
    brace.material.opacity = 0.75 * ard; brace.scale.setScalar(7 + 0.5 * Math.sin(tn * 5)); brace2.material.opacity = 0.6 * ard;
    fire.intensity = 70 * ard * (giorno ? 0.6 : 1);
    for (let i = 0; i < NS; i++) { const s = SC[i], age = (tn * s.v + s.ph) % 1;
      sPos[i * 3] = X4 + s.x * (1 - age * 0.3) + Math.sin(age * 6 + s.w) * 0.3 + age * 1.5; sPos[i * 3 + 1] = 6.6 + age * 7; sPos[i * 3 + 2] = -0.7 + s.z * (1 - age * 0.3);
      const f = (1 - age) * ard * (giorno ? 0.4 : 1); sCol[i * 3] = f; sCol[i * 3 + 1] = (0.45 + 0.35 * f) * f; sCol[i * 3 + 2] = 0.1 * f * f; }
    sG.attributes.position.needsUpdate = true; sG.attributes.color.needsUpdate = true;
    FUOCO.forEach(f => {
      const age = ((tn * 0.9 + f.ph) % 1);
      f.s.visible = ard > 0.01; if (!f.s.visible) return;
      f.s.position.set(X4 + (f.k - 0.5) * 2.4 * (1 - age * 0.5), 6.6 + age * 2.4, -0.4 + (f.k - 0.5) * 1.5);
      f.s.scale.setScalar(1.2 + age * 1.6); f.s.material.opacity = 0.55 * ard * (1 - age) * Math.min(1, age * 5);
      f.s.material.color.set(0xffb050).lerp(tmpC.set(0xff4a10), age);
    });
    FUMO.forEach(f => {
      const age = ((tn * 0.08 + f.ph) % 1), on = 1 - 0.85 * copertoFumo;
      f.s.position.set(X4 + (f.k - 0.5) * 1.5 + age * 6, 7.2 + age * 28, -0.5 - age * 4);
      f.s.scale.setScalar(2.4 + age * 11); f.s.material.opacity = 0.85 * on * Math.min(1, age * 6) * (1 - age);
      const basso = (1 - smooth(ramp(age, 0.0, 0.35))) * (giorno ? 0.3 : 1);
      f.s.material.color.set(giorno ? 0x6a6866 : 0x5a5050).lerp(FUMO_BASSO, 0.75 * basso * (1 - coperto));
    });
    // B5: elicotteri: arrivano da destra, si fermano sopra il buco, sganciano il carico, ripartono verso sinistra e dietro
    ELICOTTERI.forEach((e, i) => {
      // v4: volo più lento: entra da destra già in quota, rallenta (2,4 s), resta sospeso e sgancia (2,9 s), poi riparte piano
      // in avanti e un po' indietro, prendendo velocità
      // v8 (nota: «l'elicottero sparisce all'improvviso»): non sparisce più all'inizio dei liquidatori, continua ad allontanarsi
      const u = t - e.t0, on = giorno && u > 0 && u < 10 && t < SARC[0], ex = Math.max(0, u - 5.2);
      e.g.visible = on; e.carico.visible = false; e.cavo.visible = false; if (!on) return;
      const arr = 1 - Math.pow(1 - clamp01(u / 2.4), 2.2), via = clamp01((u - 3.4) / 1.8), vv = via * via;
      const x = lerp(X4 + 13, X4 + e.dx, arr) - 9 * vv - 10 * ex, y = lerp(13.6, 12.6, arr) + 1.6 * vv + 1.8 * ex + 0.05 * Math.sin(tn * 1.7 + i), z = e.z - 3.5 * vv - 3.9 * ex;
      e.g.position.set(x, y, z); e.g.rotation.set(0, 0.18 * vv, (1 - arr) * 0.08 - vv * 0.12 + 0.02);
      e.rot.rotation.y = tn * 20; e.rotC.rotation.z = tn * 60;
      const sg = 2.9, L = 2.0, dond = 0.04 * Math.sin(tn * 1.4 + i) * (1 - arr * 0.7) + (1 - arr) * 0.08;
      if (u < sg) { e.cavo.visible = true; e.cavo.scale.y = L - 0.45; e.cavo.position.set(-0.15 + dond * (L / 2), -0.2 - (L - 0.45) / 2, 0); e.cavo.rotation.z = -dond;
        e.carico.visible = true; e.carico.position.set(x - 0.15 + dond * L, y - 0.2 - L, z); e.carico.rotation.y = tn * 0.25 + i; }
      else { const d = u - sg, yy = y - 0.2 - L - 4.9 * d * d; if (yy > 6.5) { e.carico.visible = true; e.carico.position.set(x - 0.15, yy, z); e.carico.rotation.x = d * 1.5; } }
    });
    PUFF.forEach(p => { const e = ELICOTTERI[p.e], d = t - e.t0 - 3.45, on = giorno && d > 0 && d < 2.4;
      p.s.visible = on; if (!on) return; const r = 0.4 + d * 1.4 * (0.6 + p.k);
      p.s.position.set(X4 + e.dx + Math.cos(p.a) * r * 0.6, 6.8 + d * (0.8 + p.k * 1.2), e.z + Math.sin(p.a) * r * 0.5); p.s.scale.setScalar(0.8 + d * 2.2); p.s.material.opacity = 0.7 * (1 - d / 2.4) * Math.min(1, d * 6); });
    // B6: liquidatori: corrono dalla casetta della scala al loro posto, spalano, tornano di corsa
    LIQUID.forEach((l, i) => {
      // v9: i turni si ripetono (periodo PER) finché c'è tempo per un giro intero prima della fine di LIQ
      const n = Math.max(0, Math.floor((t - l.t0) / PER)), cs = l.t0 + n * PER, u = t - cs, on = t > LIQ[0] && u > 0 && u < DUR && cs + DUR <= LIQ[1] + 0.3;
      l.p.g.visible = on; l.pezzo.visible = false; if (l.anello) l.anello.visible = false; if (!on) return;
      const T1 = CICLO.corsa, T2 = T1 + CICLO.raccoglie, T3 = T2 + CICLO.porta, T4 = T3 + CICLO.lancia;
      const bordo = V(BORDO - 0.12, TETTO3, l.z), dir = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
      const passo = (a, b, k) => a.distanceTo(b) * k / SCALA_P / 0.75 * Math.PI;   // fase della camminata legata alla strada fatta
      let pos, ry;
      if (u < T1) { const k = smooth(u / T1); pos = ACCESSO.clone().lerp(l.c, k); ry = dir(ACCESSO, l.c); l.p.posa(passo(ACCESSO, l.c, k), 1.15, 'cammina'); }
      else if (u < T2) { const k = (u - T1) / CICLO.raccoglie; pos = l.c.clone(); ry = dir(l.c, bordo); l.p.posa(-Math.PI / 2 + Math.PI * k, 0, 'pala'); if (k >= l.kMin) l.pezzo.visible = true; }
      else if (u < T3) { const k = smooth((u - T2) / CICLO.porta); pos = l.c.clone().lerp(bordo, k); ry = dir(l.c, bordo); l.p.posa(passo(l.c, bordo, k), 0.8, 'porta'); l.pezzo.visible = true; }
      else if (u < T4) { const k = (u - T3) / CICLO.lancia; pos = bordo.clone(); ry = dir(l.c, bordo); l.p.posa(k, 0, 'lancia'); l.pezzo.visible = k < 0.7; }
      else { const k = smooth((u - T4) / CICLO.ritorno); pos = bordo.clone().lerp(ACCESSO, k); ry = dir(bordo, ACCESSO); l.p.posa(passo(bordo, ACCESSO, k), 1.2, 'cammina'); }
      l.p.g.position.copy(pos); l.p.g.rotation.y = ry;
      // v14, proposta C per la B6: sopra la testa di ognuno un anello che si svuota (verde → rosso) mentre è sul tetto
      if (OPZ_B6 === 'c' && t > 38.4) {
        if (!l.anello) { l.anello = new THREE.Group(); scene.add(l.anello);
          l.anello.add(new THREE.Mesh(new THREE.RingGeometry(0.044, 0.062, 40), new THREE.MeshBasicMaterial({ color: 0x0c1c4a, transparent: true, opacity: 0.55, depthTest: false })));
          l.arco = new THREE.Mesh(new THREE.RingGeometry(0.047, 0.059, 40), new THREE.MeshBasicMaterial({ color: 0x4cc85a, depthTest: false })); l.anello.add(l.arco);
          l.anello.renderOrder = 20; l.anello.children.forEach(m => { m.renderOrder = 20; }); }
        const rest = clamp01(1 - u / (DUR - 0.25)), a0 = smooth(ramp(t, 38.4, 38.8));
        l.arco.geometry.dispose(); l.arco.geometry = new THREE.RingGeometry(0.047, 0.059, 40, 1, Math.PI / 2, Math.max(0.001, Math.PI * 2 * rest));
        l.arco.material.color.setRGB(lerp(0.30, 0.91, 1 - rest), lerp(0.78, 0.25, 1 - rest), lerp(0.35, 0.23, 1 - rest));
        l.anello.position.copy(pos); l.anello.position.y += 0.27; l.anello.quaternion.copy(camera.quaternion);
        l.anello.scale.setScalar(a0 * (rest < 0.2 ? 1 + 0.12 * Math.max(0, Math.sin(tn * 18)) : 1)); l.anello.visible = rest > 0.001; }
      if (l.pezzo.visible) { l.p.g.updateMatrixWorld(true); l.lama.getWorldPosition(l.pezzo.position); l.pezzo.position.y += 0.012; }
      // il pezzo lanciato: vola oltre il bordo verso il blocco 4 e cade
      const d = u - T3 - CICLO.lancia * 0.7;
      if (d > 0 && d < 1.1) { l.pezzo.visible = true; const p0 = bordo.clone(); p0.y += 0.16; l.pezzo.position.set(p0.x + d * 2.2, p0.y + d * 1.0 - 2.5 * d * d, p0.z); l.pezzo.rotation.set(d * 9, d * 5, 0); }
    });
    // i pezzi raccolti spariscono dal tetto
    LIQUID.forEach(l => { if (OGGI) { l.scorta.forEach(m => { m.visible = false; }); return; } [GRAF_V.get(l), ...l.scorta].forEach((g0, k) => { if (g0) g0.visible = !(t >= l.t0 + k * PER + CICLO.corsa + CICLO.raccoglie * l.kMin) || t < LIQ[0] - 0.5; }); });
    CAMION.forEach(c => { c.g.visible = giorno && t > LIQ[0]; c.g.position.set(c.x0 + (t - LIQ[0]) * c.v * 1.6, 0, 11.8 + (c.v - 1) * 0.6); });
    // sarcofago: i pezzi crescono dal basso (o scorrono in posizione, i tubi)
    PEZZI.forEach(p => { const k = smooth(ramp(t, p.t0, p.t1)); p.m.visible = giorno && k > 0.001;
      if (p.asse === 'y') { p.m.scale.y = Math.max(0.001, k); p.m.position.y = p.p.y * k + (p.p.y - p.m.geometry.parameters.height / 2) * (1 - k) * 0; p.m.position.y = p.p.y - p.m.geometry.parameters.height / 2 * (1 - k); }
      else { p.m.position.x = p.p.x + (1 - k) * 9; } });
  }
  return { scene, camera, aggiorna };
}
