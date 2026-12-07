// Puntata 11 — MAPPA giocattolo (B11–B12, 54,0–64,5): Italia (verde chiaro), Francia con la Corsica (azzurra) e Gran
// Bretagna (rosa) in rilievo sul mare, sagome semplificate, senza gli altri paesi. Proiezione: x = (lon − 6)·0,7, z = −(lat − 47).
//   B11 (54,2–59,2): le quattro vecchie centrali italiane (cupolette); su «mandate a riciclare» partono due archi tratteggiati
//                    con i contenitori: Trino e Caorso → La Hague, Latina e Garigliano → Sellafield (bandierine)
//   B12 (59,7–64,2): i cilindri di vetro tornano lungo gli archi verso l'Italia; sull'Italia si accendono i puntini delle
//                    aree idonee (indicativi) e un segnaposto ci gira sopra senza mai fermarsi
import { THREE, W, H, V, clamp01, smooth, ramp, lerp, hash, track, std, basic, mesh, glow, gradientBg, lights, addFade, setSeed, rnd } from '/comune/base.js';
import { creaBandiera } from './oggetti.js';

export const ARCHI = [56.0, 57.9], VIAGGIO = [56.4, 58.9], RITORNO = [59.9, 61.9], PUNTINI = [61.4, 62.6], SEGNA = [62.2, 64.5];
const P = (lon, lat, y = 0) => V((lon - 6) * 0.7, y, -(lat - 47));
const ITALIA = [[7.53, 43.79], [8.0, 43.88], [8.4, 44.2], [8.93, 44.41], [9.5, 44.2], [9.85, 44.07], [10.2, 43.9], [10.3, 43.55], [10.52, 42.94], [11.1, 42.55], [11.2, 42.42], [11.8, 42.1], [12.3, 41.7], [12.6, 41.45], [13.05, 41.25], [13.55, 41.2], [13.9, 41.05], [14.1, 40.85], [14.26, 40.83], [14.45, 40.75], [14.35, 40.6], [14.7, 40.65], [14.95, 40.4], [14.95, 40.22], [15.3, 40.03], [15.65, 40.05], [15.8, 39.7], [16.05, 39.3], [16.1, 38.95], [16.2, 38.75], [15.85, 38.65], [15.9, 38.45], [15.65, 38.2], [15.63, 38.0], [15.9, 37.93], [16.06, 37.93], [16.25, 38.2], [16.55, 38.45], [16.6, 38.8], [17.1, 38.92], [17.15, 39.15], [17.05, 39.45], [16.6, 39.65], [16.5, 39.8], [16.9, 40.4], [17.25, 40.45], [17.5, 40.3], [17.95, 40.15], [18.0, 39.95], [18.36, 39.8], [18.5, 40.1], [18.45, 40.25], [17.95, 40.65], [17.5, 40.85], [16.87, 41.13], [16.2, 41.4], [15.9, 41.6], [16.05, 41.75], [16.18, 41.88], [15.95, 41.95], [15.2, 41.93], [14.75, 42.1], [14.4, 42.4], [14.0, 42.75], [13.75, 43.2], [13.5, 43.62], [12.9, 43.9], [12.5, 44.2], [12.25, 44.6], [12.4, 44.95], [12.55, 45.15], [12.35, 45.4], [12.65, 45.55], [13.1, 45.75], [13.6, 45.75], [13.77, 45.6], [13.9, 45.65], [13.6, 45.95], [13.6, 46.2], [13.7, 46.52], [12.7, 46.65], [12.25, 47.05], [11.6, 47.0], [11.0, 46.77], [10.45, 46.85], [10.45, 46.55], [10.15, 46.25], [9.6, 46.3], [9.3, 46.5], [9.05, 45.85], [8.75, 46.0], [8.6, 46.2], [8.45, 46.45], [8.1, 46.25], [7.85, 45.92], [7.05, 45.9], [6.8, 45.7], [7.1, 45.25], [6.65, 45.05], [7.0, 44.85], [6.9, 44.4], [7.7, 44.15]];
const SICILIA = [[15.65, 38.27], [15.3, 37.85], [15.1, 37.5], [15.25, 37.2], [15.3, 37.05], [15.1, 36.68], [14.5, 36.75], [14.25, 37.06], [13.6, 37.2], [12.95, 37.55], [12.45, 37.7], [12.5, 38.0], [12.85, 38.12], [13.1, 38.2], [13.36, 38.13], [13.75, 37.97], [14.3, 38.02], [14.75, 38.15], [15.24, 38.27]];
const SARDEGNA = [[9.2, 41.25], [9.5, 41.05], [9.65, 40.85], [9.72, 40.38], [9.68, 39.95], [9.55, 39.4], [9.52, 39.12], [9.1, 39.2], [8.88, 38.88], [8.6, 38.95], [8.4, 39.1], [8.45, 39.5], [8.5, 39.9], [8.4, 40.3], [8.15, 40.6], [8.2, 40.95], [8.65, 40.9], [8.9, 41.1]];
const FRANCIA = [[2.37, 51.05], [1.85, 50.95], [1.6, 50.7], [1.55, 50.2], [1.08, 49.93], [0.2, 49.7], [0.1, 49.45], [-0.3, 49.3], [-1.2, 49.35], [-1.3, 49.65], [-1.95, 49.72], [-1.85, 49.4], [-1.6, 49.15], [-1.5, 48.65], [-2.0, 48.65], [-2.7, 48.55], [-3.2, 48.85], [-4.0, 48.7], [-4.75, 48.4], [-4.35, 48.1], [-4.5, 47.95], [-4.1, 47.85], [-3.4, 47.7], [-2.8, 47.5], [-2.2, 47.25], [-2.0, 46.9], [-1.8, 46.5], [-1.15, 46.15], [-1.2, 45.7], [-1.05, 45.55], [-1.25, 44.6], [-1.45, 43.9], [-1.55, 43.48], [-1.78, 43.37], [-1.0, 43.05], [0.0, 42.75], [1.0, 42.6], [2.0, 42.45], [3.15, 42.43], [3.05, 42.8], [3.2, 43.2], [3.7, 43.4], [4.6, 43.4], [5.35, 43.3], [5.95, 43.1], [6.6, 43.2], [7.0, 43.55], [7.25, 43.7], [7.53, 43.79], [7.7, 44.15], [6.9, 44.4], [7.0, 44.85], [6.65, 45.05], [7.1, 45.25], [6.8, 45.7], [7.05, 45.9], [6.8, 46.35], [6.15, 46.2], [6.1, 46.45], [6.5, 46.95], [7.0, 47.4], [7.6, 47.6], [7.6, 48.1], [7.8, 48.6], [8.2, 48.97], [7.0, 49.15], [6.4, 49.45], [5.8, 49.55], [4.85, 50.15], [4.2, 49.95], [3.6, 50.4], [2.6, 50.8]];
const CORSICA = [[9.4, 43.0], [9.55, 42.6], [9.4, 41.95], [9.25, 41.4], [8.8, 41.55], [8.6, 41.9], [8.6, 42.25], [8.7, 42.6], [9.3, 42.7]];
const GB = [[-5.7, 50.05], [-5.2, 49.96], [-4.15, 50.35], [-3.6, 50.25], [-3.0, 50.7], [-2.45, 50.55], [-1.9, 50.7], [-1.3, 50.75], [-0.8, 50.73], [-0.1, 50.8], [0.25, 50.73], [0.97, 50.92], [1.35, 51.12], [1.45, 51.38], [0.6, 51.5], [1.1, 51.8], [1.35, 51.95], [1.75, 52.48], [1.5, 52.95], [0.3, 52.95], [0.2, 53.4], [0.1, 53.6], [-0.08, 54.1], [-0.6, 54.48], [-1.15, 54.62], [-1.4, 55.0], [-2.0, 55.77], [-2.6, 56.05], [-2.6, 56.3], [-2.9, 56.45], [-2.05, 57.15], [-1.78, 57.5], [-2.0, 57.7], [-3.5, 57.7], [-4.2, 57.5], [-3.8, 57.8], [-3.1, 58.45], [-3.05, 58.65], [-5.0, 58.62], [-5.3, 58.2], [-5.7, 57.6], [-5.7, 57.3], [-5.8, 56.75], [-5.6, 56.4], [-5.7, 55.3], [-5.1, 55.7], [-4.65, 55.45], [-5.0, 54.85], [-4.4, 54.7], [-3.6, 54.95], [-3.55, 54.42], [-3.2, 54.1], [-2.9, 54.05], [-3.05, 53.8], [-3.05, 53.4], [-3.3, 53.35], [-4.3, 53.4], [-4.75, 52.8], [-4.1, 52.4], [-4.7, 52.1], [-5.3, 51.88], [-5.1, 51.7], [-4.0, 51.6], [-3.15, 51.45], [-2.7, 51.5], [-3.1, 51.2], [-4.2, 51.2], [-4.5, 51.0], [-4.95, 50.55], [-5.5, 50.2]];
const CENTRALI = [[8.3, 45.18], [9.87, 45.05], [12.83, 41.42], [13.83, 41.26]];   // Trino, Caorso, Latina, Garigliano
const LA_HAGUE = [-1.88, 49.68], SELLAFIELD = [-3.5, 54.42], ITALIA_C = [12.2, 42.6];
// aree idonee (CNAI 2023, 51): puntini indicativi per regione [lon0, lon1, lat0, lat1, quanti]
const AREE = [[7.9, 8.9, 44.75, 45.3, 5], [11.25, 11.7, 42.6, 43.0, 2], [11.65, 12.3, 42.2, 42.7, 21], [16.1, 16.9, 40.55, 41.0, 14], [8.6, 9.2, 39.4, 40.4, 8], [13.7, 14.2, 37.45, 37.85, 1]];

function dentro(pt, poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if (((yi > pt[1]) !== (yj > pt[1])) && (pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi)) c = !c; } return c; }
function paese(poly, col, scene) {
  const sh = new THREE.Shape(poly.map(([lon, lat]) => new THREE.Vector2((lon - 6) * 0.7, lat - 47)));
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2, curveSegments: 4 });
  geo.rotateX(-Math.PI / 2);
  return mesh(geo, [std(col, { roughness: 0.75 }), std(new THREE.Color(col).multiplyScalar(0.75), { roughness: 0.8 })], scene);
}

export function creaMappa() {
  setSeed(1140);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, W / H, 0.05, 400); scene.add(cam); addFade(cam);
  gradientBg(scene, 0x2f6fc0, 0x8cc4f0);
  lights(scene, 1.0);
  // mare con le increspature
  const mareTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const k = c.getContext('2d'); k.fillStyle = '#3f86d2'; k.fillRect(0, 0, 512, 512);
    k.strokeStyle = 'rgba(255,255,255,0.12)'; k.lineWidth = 3; for (let i = 0; i < 60; i++) { const x = rnd() * 512, y = rnd() * 512; k.beginPath(); k.arc(x, y, 14, 0.2 * Math.PI, 0.8 * Math.PI); k.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 10); return t; })();
  { const m = mesh(new THREE.PlaneGeometry(160, 160), std(0xffffff, { map: mareTex, roughness: 0.4, metalness: 0.1 }), scene, V(0, -0.06, 0)); m.rotation.x = -Math.PI / 2; }
  const C_IT = 0x86d27e, C_FR = 0x8ec0f2, C_GB = 0xf2aabd;
  [ITALIA, SICILIA, SARDEGNA].forEach(p => paese(p, C_IT, scene));
  [FRANCIA, CORSICA].forEach(p => paese(p, C_FR, scene));
  paese(GB, C_GB, scene);
  const TOP = 0.27;
  // bandierine
  const bIt = creaBandiera('it', 0.55); bIt.g.position.copy(P(11.4, 44.4, TOP)); scene.add(bIt.g);
  const bFr = creaBandiera('fr', 0.55); bFr.g.position.copy(P(-1.5, 49.45, TOP)); scene.add(bFr.g);
  const bUk = creaBandiera('uk', 0.55); bUk.g.position.copy(P(-3.25, 54.25, TOP)); scene.add(bUk.g);
  // le quattro vecchie centrali: cupolette bianche con la fascia blu
  const domeM = std(0xf2f4f8, { roughness: 0.5 }), bandM = std(0x3f8fe0);
  CENTRALI.forEach(([lon, lat]) => { const p = P(lon, lat, TOP); mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.16, 24), domeM, scene, p.clone().add(V(0, 0.08, 0))); mesh(new THREE.SphereGeometry(0.16, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), domeM, scene, p.clone().add(V(0, 0.16, 0))); mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.04, 24), bandM, scene, p.clone().add(V(0, 0.14, 0))); });
  // impianti di destinazione: capannoni grigi
  [LA_HAGUE, SELLAFIELD].forEach(([lon, lat]) => { const p = P(lon, lat, TOP); mesh(new THREE.BoxGeometry(0.42, 0.2, 0.28), std(0xcfd6e0), scene, p.clone().add(V(0.35, 0.1, 0.12))); mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.35, 10), std(0xcfd6e0), scene, p.clone().add(V(0.5, 0.25, 0.0))); });
  // archi: da ogni centrale all'impianto, tratteggiati (trattini che compaiono lungo la curva)
  const DEST = [LA_HAGUE, LA_HAGUE, SELLAFIELD, SELLAFIELD];
  const dashM = basic(0xffffff), archi = CENTRALI.map(([lon, lat], i) => {
    const a = P(lon, lat, TOP + 0.2), b = P(...DEST[i], TOP + 0.2), m = a.clone().lerp(b, 0.5); m.y += 1.2 + a.distanceTo(b) * 0.22;
    const curve = new THREE.QuadraticBezierCurve3(a, m, b), n = Math.round(curve.getLength() * 3.2);
    const dashes = Array.from({ length: n }, (_, k) => { const d = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.16, 8), dashM, scene); const u = (k + 0.5) / n; d.position.copy(curve.getPointAt(u)); d.quaternion.setFromUnitVectors(V(0, 1, 0), curve.getTangentAt(u)); d.userData.u = u; d.visible = false; return d; });
    return { curve, dashes, ph: i * 0.12 };
  });
  // contenitori che vanno (fusti azzurri) e tornano (cilindri di vetro, grigi con il bagliore arancione)
  const caskM = std(0x5a7ab8, { roughness: 0.4, metalness: 0.3 }), glassCanM = std(0xd6dde6, { metalness: 0.6, roughness: 0.3 });
  const cask = () => { const g = new THREE.Group(); const b = mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.42, 20), caskM, g); b.rotation.z = Math.PI / 2; [-0.15, 0, 0.15].forEach(x => mesh(new THREE.TorusGeometry(0.165, 0.02, 6, 20), std(0x3a5a98), g, V(x, 0, 0)).rotation.y = Math.PI / 2); scene.add(g); return g; };
  const vetro = () => { const g = new THREE.Group(); mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.36, 20), glassCanM, g); mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.08, 16), glassCanM, g, V(0, 0.22, 0)); const h = glow(0xffa050, g, 0.55); h.material.opacity = 0.45; scene.add(g); return g; };
  const andata = archi.map(() => cask());
  const ritorni = [[LA_HAGUE, 0], [LA_HAGUE, 0.25], [SELLAFIELD, 0.1], [SELLAFIELD, 0.35]].map(([d, dt]) => {
    const a = P(...d, TOP + 0.2), b = P(...ITALIA_C, TOP + 0.25), m = a.clone().lerp(b, 0.5); m.y += 1.2 + a.distanceTo(b) * 0.22;
    return { curve: new THREE.QuadraticBezierCurve3(a, m, b), g: vetro(), dt };
  });
  // aree idonee: puntini gialli che si accendono uno dopo l'altro
  const allIt = [ITALIA, SICILIA, SARDEGNA], dotM = new THREE.MeshStandardMaterial({ color: 0xffd23a, emissive: 0xffb000, emissiveIntensity: 0.5, roughness: 0.4 });
  const puntini = [];
  AREE.forEach(([l0, l1, b0, b1, n]) => { let k = 0, guard = 0; while (k < n && guard++ < 4000) { const pt = [lerp(l0, l1, rnd()), lerp(b0, b1, rnd())]; if (!allIt.some(p => dentro(pt, p))) continue; if (puntini.some(q => Math.hypot(q.ll[0] - pt[0], q.ll[1] - pt[1]) < 0.085)) continue;
    const m = mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 12), dotM, scene, P(pt[0], pt[1], TOP + 0.02)); m.visible = false; puntini.push({ m, ll: pt }); k++; } });
  puntini.forEach((p, i) => { p.t = PUNTINI[0] + (PUNTINI[1] - PUNTINI[0]) * hash(i * 1.7); });
  // segnaposto rosso (v5: inclinato all'indietro, con la faccia verso la camera e con il «?», così dall'alto si legge come segnaposto e non come una palla)
  const pin = new THREE.Group(); scene.add(pin);
  const pinB = new THREE.Group(); pinB.rotation.x = -1.0; pin.add(pinB);
  { const r = std(0xe8403a, { roughness: 0.35 }); const hd = mesh(new THREE.SphereGeometry(0.3, 28, 20), r, pinB, V(0, 0.78, 0)); hd.scale.z = 0.55;
    const c = mesh(new THREE.ConeGeometry(0.255, 0.62, 28), r, pinB, V(0, 0.36, 0)); c.rotation.x = Math.PI; c.scale.z = 0.55;
    mesh(new THREE.CircleGeometry(0.19, 32), basic(0xffffff), pinB, V(0, 0.8, 0.17));
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; const k = cv.getContext('2d'); k.font = '800 112px Poppins'; k.fillStyle = '#e8403a'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('?', 64, 72);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    mesh(new THREE.PlaneGeometry(0.34, 0.34), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }), pinB, V(0, 0.8, 0.175)); }
  const pinShadow = mesh(new THREE.CircleGeometry(0.18, 20), basic(0x1a2a4a, { transparent: true, opacity: 0.3, depthWrite: false }), scene); pinShadow.rotation.x = -Math.PI / 2;
  const PIN_PATH = new THREE.CatmullRomCurve3([[8.4, 45.0], [11.4, 43.2], [12.0, 42.4], [14.5, 41.6], [16.4, 40.8], [15.0, 39.3], [13.9, 37.7], [12.2, 39.2], [9.0, 39.9], [10.2, 42.0], [12.0, 42.5], [11.0, 44.3]].map(([lon, lat]) => P(lon, lat, 0)), true);

  const CAM = track([[54.0, [4.6, 15.4, 13.9, 4.2, 0, 5.2]], [55.9, [4.2, 16.4, 13.2, 3.9, 0, 4.6]], [57.6, [0.7, 42.0, 24.0, 0.5, 0, 1.0]], [61.5, [0.8, 41.5, 23.8, 0.6, 0, 1.0]],
    [62.8, [4.6, 14.6, 12.5, 4.4, 0, 5.0]], [64.5, [4.5, 14.2, 12.3, 4.4, 0, 5.0]]]);
  function aggiorna(tn, t) {
    const c = CAM(t); cam.position.set(c[0] + Math.sin(tn * 0.21) * 0.06, c[1] + Math.sin(tn * 0.17) * 0.04, c[2]); cam.lookAt(c[3], c[4], c[5]);
    [bIt, bFr, bUk].forEach(b => b.update(tn));
    archi.forEach((A, i) => {
      const u = smooth(ramp(t, ARCHI[0] + A.ph, ARCHI[1] + A.ph));
      A.dashes.forEach(d => { d.visible = d.userData.u < u; });
      const v = smooth(ramp(t, VIAGGIO[0] + A.ph * 1.5, VIAGGIO[1] + A.ph * 1.5)), g = andata[i];
      g.visible = v > 0.001 && v < 0.999; if (g.visible) { g.position.copy(A.curve.getPointAt(v)); g.position.y += 0.18; const tg = A.curve.getTangentAt(v); g.rotation.y = Math.atan2(-tg.z, tg.x); }
      // al ritorno gli archi si spengono
      const off = smooth(ramp(t, 63.0, 63.8)); A.dashes.forEach(d => { d.scale.setScalar(Math.max(0.001, 1 - off)); });
    });
    ritorni.forEach(R => { const v = smooth(ramp(t, RITORNO[0] + R.dt, RITORNO[1] + R.dt)); R.g.visible = v > 0.001 && v < 0.999; if (R.g.visible) { R.g.position.copy(R.curve.getPointAt(v)); R.g.position.y += 0.2; } });
    puntini.forEach(p => { const a = ramp(t, p.t, p.t + 0.25); p.m.visible = a > 0; p.m.scale.setScalar(Math.max(0.001, a * (1 + 0.6 * Math.sin(Math.PI * a)))); });
    dotM.emissiveIntensity = 0.5 + 0.2 * Math.sin(tn * 3);
    const ps = smooth(ramp(t, SEGNA[0], SEGNA[0] + 0.4));
    pin.visible = ps > 0.001; const pu = (((t - SEGNA[0]) * 0.11 + 0.1) % 1 + 1) % 1, pp = PIN_PATH.getPointAt(pu);
    pin.position.set(pp.x, TOP + 0.35 + 0.15 * Math.sin(tn * 3.2), pp.z); pin.scale.setScalar(Math.max(0.001, ps)); pin.rotation.y = Math.sin(tn * 1.7) * 0.25;
    pinShadow.visible = pin.visible; pinShadow.position.set(pp.x, TOP + 0.03, pp.z); pinShadow.scale.setScalar(ps * (0.8 - 0.15 * Math.sin(tn * 3.2)));
  }
  return { scene, camera: cam, aggiorna };
}
