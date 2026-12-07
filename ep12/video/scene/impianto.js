// Puntata 12 — IMPIANTO RBMK in sezione, stile giocattolo (B2–B3, B5–B9: 5,1–19,6 · 27,6–36,05 · 37,9–43,1 · 46,0–61,5).
// Dall'alto: turbina (a destra) e alternatore (a sinistra) sullo stesso albero; il coperchio («Elena») con i tubi delle
// barre di controllo; il nocciolo tagliato: colonne di mattoni di grafite nera e canali con l'acqua azzurra (barrette
// arancioni nei canali del combustibile, barre di controllo grigie con la punta nera di grafite negli altri);
// sotto, le quattro pompe sul collettore e i tre diesel con la clessidra. A destra il tubo del vapore (sale alla turbina) e
// quello dell'acqua che torna (scende al collettore); a sinistra il cavo giallo dall'alternatore alle pompe, con la spina
// della rete esterna.
//   B2 (5,3–11,8)   la spina si stacca (7,0), la turbina e le pompe rallentano, la clessidra sopra i diesel si svuota
//   B3 (12,3–19,3)  primo piano del nocciolo: nascono le bolle di vapore e la lancetta (primo piano) sale
//   B5 (27,8–35,8)  la potenza crolla; tre barre su quattro escono dal nocciolo una dopo l'altra, la quarta resta a metà
//   B6 (37,9–42,8)  pompe e turbina rallentano, le bolle si moltiplicano
//   B7 (46,0–49,8)  tutte le barre scendono insieme: la punta nera di grafite arriva in fondo e il fondo si accende
//   B8 (50,3–57,8)  canali bianchi di vapore; il coperchio salta di traverso (54,6), sbuffi di vapore
//   B9 (58,3–61,5)  il vapore sul metallo rovente fa bollicine chiare (idrogeno) che salgono; lampo giallo (61,5)
import { THREE, W, H, V, clamp01, smooth, ramp, lerp, hash, track, setSeed, rnd, easeOut, backOut, std, basic, mesh, bar, glow, pipeCurve, tube, gradientBg, lights, addFade } from '/comune/base.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const T_SPINA = 7.0, CLESSIDRA = [9.3, 12.2], T_LID = 54.6, T_H2 = [58.4, 61.4];
// valori comuni con il primo piano (lancetta della potenza)
export const potenza = track([[0, 0.3], [14.2, 0.3], [17.2, 0.62], [19.4, 0.62], [27.6, 0.5], [28.4, 0.5], [29.7, 0.04], [31.6, 0.04], [34.8, 0.13], [35.8, 0.14],
  [38.4, 0.14], [42.8, 0.42], [46.2, 0.48], [49.8, 0.7], [50.5, 0.72], [51.5, 1.0]]);
// bolle di vapore nei canali (0..1)
const vuoto = track([[0, 0.12], [13.6, 0.12], [17.0, 0.6], [19.6, 0.6], [27.6, 0.12], [38.4, 0.12], [42.8, 0.7], [49.8, 0.85], [51.2, 1]]);
// velocità di turbina e pompe (1 = normale)
const giri = track([[0, 1], [7.3, 1], [11.6, 0.4], [12.2, 0.4], [27.6, 1], [38.4, 1], [42.8, 0.42], [50, 0.35]]);
// inserimento delle quattro barre (0 = fuori, 1 = tutta dentro): nella B5 tre escono, una resta a metà; nella B7 scendono insieme
const ROD_X = [-1.064, -0.454, 0.458, 1.066];
const inserimento = i => {
  const fuori = i === 1 ? 0.38 : 0, t0 = 31.4 + [0, 0.9, 1.8, 2.7][i];
  return track([[0, 0.72], [t0, 0.72], [t0 + 0.85, fuori], [46.3, fuori], [49.8, fuori + 0.48]]);
};
const INS = ROD_X.map((_, i) => inserimento(i));

export function creaImpianto() {
  setSeed(1203);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, W / H, 0.05, 200); scene.add(camera); addFade(camera);
  gradientBg(scene, 0x2a4a7a, 0x9cc4e8);
  lights(scene, 1.0);
  { const p = new THREE.PointLight(0xffffff, 40, 30); p.position.set(-2, 3, 8); scene.add(p); }
  const clip = [new THREE.Plane(V(0, 1, 0), 0.87)];   // le barre non si vedono sotto il nocciolo
  const steelM = std(0x9fb0c8, { metalness: 0.4, roughness: 0.4 }), darkSteelM = std(0x5a6676, { metalness: 0.4, roughness: 0.45 });
  // parete di fondo chiara (sezione)
  mesh(new THREE.PlaneGeometry(9, 9), std(0xd9e4ee, { roughness: 0.95 }), scene, V(0, 0.4, -0.8));
  mesh(new THREE.PlaneGeometry(9, 0.08), basic(0xb8c6d4), scene, V(0, -2.85, -0.78));

  // ================= NOCCIOLO
  const CW = 0.152, NC = 21, X0 = -NC * CW / 2, colX = i => X0 + CW * (i + 0.5), Y0 = -0.85, Y1 = 0.85;
  const core = new THREE.Group(); scene.add(core);
  // cassa d'acciaio (fondo e fianchi) e lastra di fondo dietro
  mesh(new RoundedBoxGeometry(3.42, 0.12, 0.8, 2, 0.03), darkSteelM, core, V(0, Y0 - 0.06, 0));
  [-1, 1].forEach(s => mesh(new RoundedBoxGeometry(0.1, 1.82, 0.8, 2, 0.03), darkSteelM, core, V(s * 1.66, 0, 0)));
  mesh(new THREE.PlaneGeometry(3.25, 1.72), std(0x1a1c20, { roughness: 0.9 }), core, V(0, 0, -0.3));
  // mattoni di grafite (colonne pari)
  const brickGeo = new RoundedBoxGeometry(CW * 0.95, 0.205, 0.55, 2, 0.018);
  const grafM = std(0x2b2d33, { roughness: 0.75 });
  const NB = 11 * 8, bricks = new THREE.InstancedMesh(brickGeo, grafM, NB); core.add(bricks);
  { let k = 0; const m = new THREE.Matrix4(); for (let i = 0; i < NC; i += 2) for (let r = 0; r < 8; r++) { m.makeTranslation(colX(i), Y0 + 0.1065 + r * 0.2125, -0.02); bricks.setMatrixAt(k++, m); } }
  // dietro i canali: grafite più scura con il foro
  for (let i = 1; i < NC; i += 2) mesh(new THREE.BoxGeometry(CW * 0.95, 1.7, 0.3), std(0x202226, { roughness: 0.8 }), core, V(colX(i), 0, -0.15));
  // canali: acqua (tubo trasparente) e, in quelli del combustibile, la barretta arancione
  const acquaM = new THREE.MeshStandardMaterial({ color: 0x4aa8f0, transparent: true, opacity: 0.75, roughness: 0.15, emissive: 0x1c5a9a, emissiveIntensity: 0.25 });
  const fuelM = std(0xff8a3a, { emissive: 0xff5a10, emissiveIntensity: 0.6, roughness: 0.4 });
  const CANALI = [];
  for (let j = 0; j < 10; j++) {
    const x = colX(2 * j + 1), ctrl = [1, 3, 6, 8].includes(j);
    mesh(new THREE.CylinderGeometry(0.062, 0.062, 1.7, 16), acquaM, core, V(x, 0, 0.06));
    if (!ctrl) mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.62, 12), fuelM, core, V(x, 0, 0.06));
    CANALI.push({ x, ctrl });
  }
  // bagliori del nocciolo (potenza) e del fondo (punte di grafite, B7)
  const coreGl = [-1.2, -0.4, 0.4, 1.2].map(x => { const g = glow(0xff8a3a, core, 1.6); g.position.set(x, 0, 0.3); return g; });
  const fondoGl = Array.from({ length: 7 }, (_, i) => { const g = glow(0xff7a20, core, 1.1); g.position.set(-1.35 + i * 0.45, -0.66, 0.32); return g; });
  // bolle di vapore
  const NBUB = 380, bubM = std(0xffffff, { roughness: 0.2, emissive: 0xffffff, emissiveIntensity: 0.25 });
  const bubs = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), bubM, NBUB); bubs.frustumCulled = false; core.add(bubs);
  const BUB = Array.from({ length: NBUB }, (_, i) => ({ ch: i % 10, ph: rnd(), sp: 0.35 + rnd() * 0.3, k: rnd(), r: 0.016 + rnd() * 0.02, w: rnd() * 6 }));

  // ================= BARRE DI CONTROLLO (assorbitore grigio con fascia gialla, sotto la punta nera di grafite)
  const absM = std(0x9aa2ae, { metalness: 0.35, roughness: 0.35, clippingPlanes: clip }), bandM = std(0xf2c230, { clippingPlanes: clip });
  const tipM = std(0x111216, { roughness: 0.6, clippingPlanes: clip });
  const RODS = ROD_X.map(x => {
    const g = new THREE.Group(); g.position.set(x, 0, 0.06); scene.add(g);
    mesh(new THREE.CylinderGeometry(0.056, 0.056, 1.7, 14), absM, g, V(0, 0.85, 0));
    [0.25, 1.6].forEach(y => mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.09, 14), bandM, g, V(0, y, 0)));
    mesh(new THREE.CylinderGeometry(0.054, 0.054, 0.88, 14), tipM, g, V(0, -0.5, 0));
    return g;
  });

  // ================= COPERCHIO con i tubi delle barre (salta nella B8)
  const lid = new THREE.Group(); lid.position.set(0, 1.05, 0); scene.add(lid);
  mesh(new RoundedBoxGeometry(3.7, 0.3, 0.95, 3, 0.05), std(0x8c9299, { roughness: 0.8 }), lid);
  mesh(new THREE.BoxGeometry(3.72, 0.04, 0.97), steelM, lid, V(0, 0.16, 0));
  const tubiM = new THREE.MeshStandardMaterial({ color: 0xc8d4e2, metalness: 0.4, roughness: 0.3, transparent: true, opacity: 0.55, depthWrite: false });
  ROD_X.forEach(x => { mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.15, 14), tubiM, lid, V(x, 0.72, 0.06)); mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.12, 14), darkSteelM, lid, V(x, 1.32, 0.06)); });
  for (let j = 0; j < 10; j++) if (!CANALI[j].ctrl) mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 8), steelM, lid, V(CANALI[j].x, 0.35, 0.06));

  // ================= TURBINA (destra) e ALTERNATORE (sinistra) sullo stesso albero
  const TY = 3.05;
  const albero = mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.2, 10), steelM, scene, V(0, TY, 0)); albero.rotation.z = Math.PI / 2;
  const turb = new THREE.Group(); turb.position.set(0.85, TY, 0); scene.add(turb);
  { const prof = [[0.001, -0.7], [0.26, -0.7], [0.3, -0.5], [0.4, 0.2], [0.44, 0.62], [0.44, 0.7], [0.001, 0.7]].map(([r, y]) => new THREE.Vector2(r, y));
    const m = mesh(new THREE.LatheGeometry(prof, 40), std(0x7aa6d6, { roughness: 0.45, metalness: 0.2 }), turb); m.rotation.z = -Math.PI / 2; }
  const turbRot = new THREE.Group(); turb.add(turbRot);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, s = mesh(new THREE.BoxGeometry(1.3, 0.04, 0.05), std(0x4a76a8), turbRot, V(0, 0, 0)); s.position.set(0.02, Math.cos(a) * 0.37, Math.sin(a) * 0.37); }
  const gen = new THREE.Group(); gen.position.set(-0.8, TY, 0); scene.add(gen);
  mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.2, 32), std(0x4aa58a, { roughness: 0.5 }), gen).rotation.z = Math.PI / 2;
  [-0.45, 0.45].forEach(x => mesh(new THREE.TorusGeometry(0.42, 0.04, 8, 32), std(0xd08a40, { metalness: 0.5, roughness: 0.4 }), gen, V(x, 0, 0)).rotation.y = Math.PI / 2);
  const genRot = new THREE.Group(); gen.add(genRot);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; mesh(new THREE.BoxGeometry(1.1, 0.05, 0.05), std(0x2f7a64), genRot, V(0, Math.cos(a) * 0.42, Math.sin(a) * 0.42)); }
  [[-1.3, 1.3]].forEach(() => { mesh(new RoundedBoxGeometry(3.3, 0.14, 0.7, 2, 0.04), darkSteelM, scene, V(0.02, TY - 0.52, 0)); });

  // ================= POMPE sul collettore
  const PY = -1.55, HY = -1.97;
  const pipeM = std(0x8a98aa, { metalness: 0.35, roughness: 0.45 });
  tube(pipeCurve([V(2.25, HY, 0), V(-1.45, HY, 0)]), 0.075, pipeM, scene, 20);
  const PUMPS = [-1.2, -0.4, 0.4, 1.2].map(x => {
    const g = new THREE.Group(); g.position.set(x, PY, 0); scene.add(g);
    mesh(new THREE.CylinderGeometry(0.19, 0.21, 0.4, 24), std(0x3f6fb0, { roughness: 0.5 }), g);
    mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 24), std(0x2a4a7a), g, V(0, 0.24, 0));
    const fronte = new THREE.Group(); fronte.position.set(0, 0, 0.215); g.add(fronte);
    mesh(new THREE.CircleGeometry(0.15, 24), basic(0xdfe8f2), fronte);
    const gir = new THREE.Group(); gir.position.z = 0.005; fronte.add(gir);
    for (let k = 0; k < 4; k++) { const b = mesh(new THREE.BoxGeometry(0.22, 0.05, 0.01), basic(0x2f5fb0), gir); b.rotation.z = k * Math.PI / 4 * 2 + 0.3; }
    mesh(new THREE.CircleGeometry(0.03, 12), basic(0x2f5fb0), gir, V(0, 0, 0.006));
    bar(V(x, PY + 0.2, 0), V(x, Y0 - 0.12, 0), 0.06, pipeM, scene);
    bar(V(x, HY, 0), V(x, PY - 0.2, 0), 0.07, pipeM, scene);
    return { g, gir };
  });
  // tubo del vapore (sale a destra fino alla turbina) e acqua che torna (scende più a destra fino al collettore)
  const vapPts = [V(1.66, 0.45, 0.1), V(1.95, 0.45, 0.1), V(1.95, TY + 0.15, 0.1), V(1.62, TY + 0.15, 0.1)];
  const retPts = [V(1.3, TY - 0.3, -0.25), V(1.3, TY - 0.72, -0.25), V(2.25, TY - 0.72, -0.25), V(2.25, HY, -0.25), V(2.25, HY, 0)];
  const vapC = pipeCurve(vapPts), retC = pipeCurve(retPts);
  tube(vapC, 0.075, std(0xc6ccd4, { metalness: 0.3, roughness: 0.4 }), scene, 120);
  tube(retC, 0.065, pipeM, scene, 160);
  // particelle: vapore bianco nel tubo del vapore, acqua azzurra nel ritorno, nel collettore e nelle colonne delle pompe
  const PART = [];
  const partM = { v: basic(0xffffff), a: basic(0x5ab4ff) };
  const addFlow = (curve, n, kind, len) => { for (let i = 0; i < n; i++) PART.push({ curve, u0: i / n, kind, len, m: mesh(new THREE.SphereGeometry(kind === 'v' ? 0.042 : 0.035, 10, 8), partM[kind], scene) }); };
  addFlow(vapC, 16, 'v', vapC.getLength()); addFlow(retC, 26, 'a', retC.getLength());
  const headC = pipeCurve([V(2.25, HY, 0.02), V(-1.45, HY, 0.02)]); addFlow(headC, 16, 'a', headC.getLength());
  PUMPS.forEach((p, i) => { const c = pipeCurve([V(p.g.position.x, PY + 0.2, 0.02), V(p.g.position.x, Y0 - 0.12, 0.02)]); addFlow(c, 3, 'a', c.getLength()); });

  // ================= CAVO dall'alternatore alle pompe, spina della rete esterna, DIESEL con la clessidra
  const cavoM = std(0xf2c230, { roughness: 0.5, emissive: 0x6a4a00, emissiveIntensity: 0.3 });
  const cavoC = pipeCurve([V(-1.42, TY, 0.05), V(-2.15, TY, 0.05), V(-2.15, -1.2, 0.3), V(1.2, -1.2, 0.3)]);
  tube(cavoC, 0.025, cavoM, scene, 160);
  PUMPS.forEach(p => bar(V(p.g.position.x, -1.2, 0.3), V(p.g.position.x, PY + 0.05, 0.22), 0.018, cavoM, scene));
  // rete esterna: cavo che entra da sinistra, spina nella presa sul cavo verticale
  const presa = mesh(new RoundedBoxGeometry(0.16, 0.22, 0.12, 2, 0.03), std(0xf4f4f0), scene, V(-2.15, 1.45, 0.12));
  const spina = new THREE.Group(); scene.add(spina);
  mesh(new RoundedBoxGeometry(0.2, 0.14, 0.12, 2, 0.04), std(0x2a2a30), spina);
  [-0.035, 0.035].forEach(y => mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.1, 8), steelM, spina, V(0.13, y, 0)).rotation.z = Math.PI / 2);
  const reteC = n => pipeCurve([V(-3.4, 1.9, 0.12), V(-2.9, 1.55, 0.12), V(-2.35 - n, 1.45, 0.12)]);
  let reteMesh = tube(reteC(0), 0.022, std(0x2a2a30), scene, 40);
  const scintilla = glow(0xfff0a0, scene, 0.8); scintilla.position.set(-2.2, 1.45, 0.25);
  const IMPULSI = Array.from({ length: 14 }, (_, i) => ({ u0: i / 14, s: glow(0xffe060, scene, 0.28) }));
  const IMP_RETE = Array.from({ length: 5 }, (_, i) => ({ u0: i / 5, s: glow(0xffe060, scene, 0.28) }));
  const DIESEL = [-1.55, -0.95, -0.35].map(x => {
    const g = new THREE.Group(); g.position.set(x, -2.55, 0.1); scene.add(g);
    mesh(new RoundedBoxGeometry(0.48, 0.34, 0.4, 2, 0.05), std(0x5a8a52, { roughness: 0.6 }), g);
    for (let k = 0; k < 4; k++) mesh(new THREE.BoxGeometry(0.3, 0.02, 0.01), basic(0x2f4a2c), g, V(-0.02, -0.08 + k * 0.05, 0.205));
    mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 8), darkSteelM, g, V(0.15, 0.26, 0));
    return g;
  });
  bar(V(-1.55, -2.38, 0.3), V(-1.55, -1.2, 0.3), 0.018, cavoM, scene);
  // clessidra (come quella della puntata 11)
  const cl = (() => {
    const g = new THREE.Group(); g.position.set(0.35, -2.5, 0.25); g.scale.setScalar(0.9); scene.add(g);
    const wood = std(0xb07a48, { roughness: 0.6 }), glassM = new THREE.MeshStandardMaterial({ color: 0xeaf4ff, transparent: true, opacity: 0.35, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide });
    const prof = []; for (let i = 0; i <= 24; i++) { const u = i / 24, y = lerp(-0.27, 0.27, u), r = 0.025 + 0.13 * Math.pow(Math.abs(Math.sin(u * Math.PI)), 0.8) * (Math.abs(y) > 0.02 ? 1 : 0.2); prof.push(new THREE.Vector2(Math.max(0.02, r), y)); }
    const vetro = mesh(new THREE.LatheGeometry(prof, 32), glassM, g); vetro.renderOrder = 3;
    [-0.3, 0.3].forEach(y => mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 32), wood, g, V(0, y, 0)));
    [0, 2.09, 4.19].forEach(a => mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.58, 8), wood, g, V(Math.cos(a) * 0.17, 0, Math.sin(a) * 0.17)));
    const sandM = std(0xf0c060, { roughness: 0.8, emissive: 0x8a5a10, emissiveIntensity: 0.15 });
    const top = mesh(new THREE.ConeGeometry(0.12, 0.16, 24), sandM, g, V(0, 0.06, 0)); top.rotation.x = Math.PI;
    const bot = mesh(new THREE.ConeGeometry(0.13, 0.12, 24), sandM, g, V(0, -0.21, 0));
    const filo = mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.25, 6), sandM, g, V(0, -0.13, 0));
    return { g, set(u) { const a = 1 - u; top.scale.set(Math.max(0.05, Math.sqrt(a)), Math.max(0.05, a), Math.max(0.05, Math.sqrt(a))); top.position.y = 0.02 + 0.08 * a; bot.scale.set(Math.max(0.2, Math.sqrt(u)), Math.max(0.1, u), Math.max(0.2, Math.sqrt(u))); bot.position.y = -0.27 + 0.06 * u; filo.visible = u < 0.98; } };
  })();

  // ================= vapore che esce dopo il salto del coperchio, idrogeno (B9)
  const puffTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const PUFF = Array.from({ length: 30 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); scene.add(s); return { s, ph: i / 30, x: (hash(i * 5.1) - 0.5) * 3.0 }; });
  const NH = 140, h2 = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff6c8 }), NH); h2.frustumCulled = false; scene.add(h2);
  const H2 = Array.from({ length: NH }, () => ({ x: (rnd() - 0.5) * 3.0, t0: lerp(T_H2[0], T_H2[1] - 0.8, rnd()), sp: 0.5 + rnd() * 0.5, r: 0.025 + rnd() * 0.025, w: rnd() * 6 }));
  const h2Glow = glow(0xfff0a0, scene, 4.5); h2Glow.position.set(0, 2.3, 0.4);

  // ================= camera
  const LARGA = [0, -0.07, 16.4, 0, -0.07];
  const CAM = track([[5.1, [0, 0.1, 17.2, 0, 0.0]], [11.8, LARGA],
    [12.3, LARGA], [13.4, [0, 0.0, 7.3, 0, 0.0]], [19.6, [0, 0.0, 6.9, 0, 0.0]],
    [27.6, [0, 0.55, 9.6, 0, 0.55]], [35.9, [0, 0.6, 9.2, 0, 0.6]],
    [37.9, LARGA], [43.1, [0, -0.1, 16.6, 0, -0.1]],
    [46.0, [0, 0.35, 8.6, 0, 0.35]], [49.8, [0, 0.0, 7.5, 0, -0.1]],
    [50.3, [0, 0.0, 7.5, 0, -0.05]], [54.4, [0, 0.2, 8.4, 0, 0.2]], [55.4, [0, 1.0, 12.5, 0, 1.0]],
    [58.3, [0, 1.0, 12.5, 0, 1.0]], [61.5, [0, 1.3, 11.6, 0, 1.35]]]);
  const BIANCO = new THREE.Color(0xf4f8ff), BLU = new THREE.Color(0x4aa8f0);
  const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _q = new THREE.Quaternion();

  function aggiorna(tn, t) {
    const c = CAM(t), shake = t > 51.5 && t < 58 ? 0.025 * Math.sin(tn * 47) * (1 - ramp(t, 56, 58)) : 0;
    camera.position.set(c[0] + Math.sin(tn * 0.3) * 0.03 + shake, c[1] + Math.sin(tn * 0.23) * 0.02 + shake * 0.7, c[2]); camera.lookAt(c[3], c[4], 0);
    const P = potenza(t), Vd = vuoto(t), G = giri(t), vap = smooth(ramp(t, 51.8, 53.6));
    // nocciolo
    fuelM.emissiveIntensity = 0.45 + 1.4 * P + 1.5 * ramp(t, 51, 52.5); fuelM.color.set(0xff8a3a).lerp(new THREE.Color(0xfff0c0), ramp(t, 51.5, 54));
    coreGl.forEach((g, i) => { g.material.opacity = 0.18 + 0.65 * P * (0.85 + 0.15 * Math.sin(tn * 4 + i)); g.scale.setScalar(1.6 + 1.2 * P); });
    const fondo = smooth(ramp(t, 47.4, 49.6)) * (t < 52 ? 1 : 1 - ramp(t, 52, 54));
    fondoGl.forEach((g, i) => { g.material.opacity = 0.85 * fondo * (0.85 + 0.15 * Math.sin(tn * 6 + i)); });
    acquaM.color.copy(BLU).lerp(BIANCO, vap); acquaM.emissive.set(0x1c5a9a).lerp(new THREE.Color(0xc8d8ff), vap); acquaM.opacity = 0.75 + 0.15 * vap;
    // bolle
    BUB.forEach((b, i) => {
      const on = b.k < Vd && vap < 0.95, ch = CANALI[b.ch];
      const u = (tn * b.sp * (0.6 + 0.8 * Vd) + b.ph) % 1, y = Y0 + 0.05 + u * 1.62;
      const s = on ? b.r * (0.6 + 0.6 * u) * Math.min(1, u * 8) : 0;
      _p.set(ch.x + Math.sin(tn * 3 + b.w) * 0.025, y, 0.08 + (b.w - 3) * 0.006); _s.setScalar(Math.max(1e-4, s)); _m.compose(_p, _q, _s); bubs.setMatrixAt(i, _m);
    });
    bubs.instanceMatrix.needsUpdate = true;
    // barre
    RODS.forEach((g, i) => { g.position.y = Y1 - INS[i](t) * 1.7; });
    // coperchio che salta (B8)
    const ul = t - T_LID;
    if (ul > 0) { const k = easeOut(ramp(ul, 0, 0.55), 2.6); lid.position.set(0.3 * k, 1.05 + 1.0 * k + 0.03 * Math.sin(tn * 2) * k, 0.2 * k); lid.rotation.set(0.15 * k, 0, -0.42 * k); }
    else { lid.position.set(0, 1.05, 0); lid.rotation.set(0, 0, 0); }
    PUFF.forEach(f => {
      const age = (tn * 0.35 + f.ph) % 1, on = t > T_LID ? smooth(ramp(t, T_LID, T_LID + 0.4)) : 0;
      f.s.visible = on > 0.01; if (!f.s.visible) return;
      f.s.position.set(f.x + age * 0.4, 0.95 + age * 2.6, 0.3); f.s.scale.setScalar(0.5 + age * 1.6); f.s.material.opacity = 0.6 * on * Math.min(1, age * 5) * (1 - age) * (t > 58.3 ? 0.75 : 1);
    });
    // idrogeno (B9)
    H2.forEach((h, i) => {
      const u = t - h.t0, on = u > 0 && t < 61.6;
      const y = 0.75 + u * h.sp * 1.2, yy = Math.min(y, 2.6 + 0.15 * Math.sin(h.w + tn));
      _p.set(h.x + Math.sin(tn * 2 + h.w) * 0.06, yy, 0.25); _s.setScalar(on ? h.r * Math.min(1, u * 4) : 1e-4); _m.compose(_p, _q, _s); h2.setMatrixAt(i, _m);
    });
    h2.instanceMatrix.needsUpdate = true;
    h2Glow.material.opacity = 0.5 * smooth(ramp(t, 59.5, 61.4)) * (t < 61.6 ? 1 : 0);
    // turbina e pompe
    turbRot.rotation.x = tn * 9 * G; genRot.rotation.x = tn * 9 * G;
    PUMPS.forEach((p, i) => { p.gir.rotation.z = -tn * 7 * G - i; });
    PART.forEach(p => {
      const sp = p.kind === 'v' ? 0.9 : 0.6, u = ((tn * sp * G * (p.kind === 'v' ? 1 + 0.6 * Vd : 1)) / p.len * 1.6 + p.u0) % 1;
      p.m.position.copy(p.curve.getPointAt(u)); p.m.visible = t < T_LID || p.kind === 'a';
      p.m.scale.setScalar(p.kind === 'v' ? 0.8 + 0.5 * Vd : 1);
    });
    // spina e corrente
    const via = smooth(ramp(t, T_SPINA, T_SPINA + 0.35)), rete = t < T_SPINA || t > 12.2;
    spina.position.set(-2.33 - 0.42 * via * (t < 12.2 ? 1 : 0), 1.45, 0.12);
    scintilla.material.opacity = t > T_SPINA && t < T_SPINA + 0.5 ? 0.9 * (1 - (t - T_SPINA) / 0.5) * (0.6 + 0.4 * Math.sin(tn * 60)) : 0;
    IMP_RETE.forEach(m => { m.s.visible = rete; const u = (tn * 0.5 + m.u0) % 1; m.s.position.copy(reteC(0).getPointAt(u)); m.s.material.opacity = 0.9; });
    IMPULSI.forEach(m => { const u = (tn * 0.22 * G + m.u0) % 1; m.s.position.copy(cavoC.getPointAt(u)); m.s.material.opacity = 0.85 * G; });
    // clessidra
    const ca = smooth(ramp(t, CLESSIDRA[0], CLESSIDRA[0] + 0.4)) * (1 - smooth(ramp(t, CLESSIDRA[1] - 0.3, CLESSIDRA[1])));
    cl.g.visible = ca > 0.01; cl.g.scale.setScalar(0.9 * Math.max(0.001, backOut(ca))); cl.set(clamp01((t - CLESSIDRA[0] - 0.3) / 2.4)); cl.g.rotation.y = 0.3 * Math.sin(tn * 0.8);
  }
  return { scene, camera, aggiorna };
}
