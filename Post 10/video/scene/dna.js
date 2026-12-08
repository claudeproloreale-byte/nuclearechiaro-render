// Puntata 10 — mondo del DNA e della CELLULA (B1–B5, B6), fondo blu notte come gli atomi.
//   Elica: due filamenti di zucchero-fosfato a zig-zag (fosfati a sferette, zuccheri a pentagono), basi piatte a anelli
//   (purine A e G con anello doppio, pirimidine T e C con anello singolo) unite dai legami a idrogeno (2 per A-T, 3 per G-C).
//   Crepe: un tratto di filamento sparisce, scintilla e schegge; restano accese (bianche le rotture naturali, arancioni
//   quelle delle radiazioni) finché un «dottore del DNA» (proteina bianca con la croce rossa, v2) non arriva da fuori campo,
//   le richiude (lampo verde) e se ne va di nuovo fuori campo.
//   Zoom indietro (B3): cromatina con i nucleosomi, nucleo a doppia membrana con i pori, citoplasma con mitocondri, reticolo,
//   Golgi, ribosomi; altre cellule intorno. Radiazioni: onde gamma (ondine gialle) ed elettroni beta (sferette con la scia).
//   B1  (0,2–3,7)  crepe già presenti nel primo fotogramma e sempre più fitte
//   B2  (4,2–8,2)  i riparatori le richiudono una a una
//   B3  (8,7–12,2) zoom indietro fino alla cellula intera, fra altre cellule
//   B4  (12,7–21,7) un'onda gamma entra nella cellula, la camera la segue fino all'elica (zoom logaritmico): spezza il filamento;
//                  poi altri due colpi, tutti riparati
//   B5  (22,2–25,9) tempesta: tantissimi colpi, rotture doppie, i riparatori non stanno dietro, il fondo si scurisce
//   B6  (29,5–35,7) un colpo, il riparatore richiude ma mette la base sbagliata (rossa, tremolante); la camera si allontana
import { THREE, W, H, V, clamp01, smooth, ramp, lerp, hash, std, basic, mesh, glow, gradientBg, lights, addFade, setSeed, rnd, backOut } from '/comune/base.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { fwarp } from '../tempi.js';

// ---------------- geometria dell'elica (coordinate locali, asse y)
const N = 80, RISE = 0.3, TWIST = Math.PI / 5, OFF = 140 * Math.PI / 180, RS = 0.8, RP = 0.95;
const yk = k => (k - (N - 1) / 2) * RISE;
const ang = (k, s) => k * TWIST + s * OFF;
const sugarPos = (k, s) => V(RS * Math.cos(ang(k, s)), yk(k), RS * Math.sin(ang(k, s)));
// fosfato dopo il nucleotide k: a metà fra k e k+1 (angolo + 18°, quota + mezzo passo)
const phosPos = (k, s) => { const a = ang(k, s) + TWIST / 2; return V(RP * Math.cos(a), yk(k) + RISE / 2, RP * Math.sin(a)); };

// forme delle basi (nel piano u lungo la corda, v di traverso); estruse lungo l'asse dell'elica
function poly(cx, r, n, rot = 0) { const s = new THREE.Shape(); for (let i = 0; i <= n; i++) { const a = rot + i / n * Math.PI * 2, x = cx + r * Math.cos(a), y = r * Math.sin(a); i ? s.lineTo(x, y) : s.moveTo(x, y); } return s; }
const ext = sh => { const g = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.014, bevelSegments: 2, curveSegments: 6 }); g.translate(0, 0, -0.025); return g; };
const PENT_C = 0.28, PENT_R = 0.11, HEXP_C = 0.49, HEXP_R = 0.14, HEXY_C = 0.5, HEXY_R = 0.165;
const COL = { A: 0xffb43c, T: 0x5cd68a, G: 0xa98bff, C: 0x4fd3e6 };

export function creaDNA() {
  setSeed(1010);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, W / H, 0.05, 3000); scene.add(cam); addFade(cam);
  const bg = gradientBg(scene, 0x24305e, 0x120f2a);
  const BG_TOP = new THREE.Color(0x24305e), BG_BOT = new THREE.Color(0x120f2a), RED_TOP = new THREE.Color(0x4a1c3a), RED_BOT = new THREE.Color(0x200a18);
  lights(scene, 0.95);
  { const p = new THREE.PointLight(0xffffff, 14, 0, 1.0); p.position.set(2, 4, 9); cam.add(p); const f = new THREE.PointLight(0x9fc8ff, 8, 0, 1.0); f.position.set(-5, -2, 6); cam.add(f); }
  // polvere di fondo: puntini sfocati lontani (danno profondità al blu notte)
  for (let i = 0; i < 40; i++) { const s = glow(i % 3 ? 0x6f8cff : 0xb9a8ff, scene, 2 + rnd() * 5); s.position.set((rnd() - 0.5) * 120, (rnd() - 0.5) * 200, -60 - rnd() * 120); s.material.opacity = 0.12 + rnd() * 0.12; }

  // ---------------- elica
  const helix = new THREE.Group(); helix.rotation.set(0.25, 0.3, -0.62); scene.add(helix);
  const backM = std(0x7cc0f4, { roughness: 0.45, metalness: 0.1, emissive: 0x1c5fb8, emissiveIntensity: 0.18 });
  const phosM = std(0xd2e6fa, { roughness: 0.4 });
  const sugarM = std(0x9ccdf2, { roughness: 0.5 });
  const baseM = std(0xffffff, { roughness: 0.42 }), hbM = std(0xffffff, { roughness: 0.3, emissive: 0xffffff, emissiveIntensity: 0.15 });
  const segGeo = new THREE.CylinderGeometry(0.052, 0.052, 1, 12), phosGeo = new THREE.SphereGeometry(0.105, 18, 14);
  const sugarGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.06, 5); sugarGeo.rotateX(Math.PI / 2);
  const pentGeo = ext(poly(PENT_C, PENT_R, 5, Math.PI)), hexPGeo = ext(poly(HEXP_C, HEXP_R, 6)), hexYGeo = ext(poly(HEXY_C, HEXY_R, 6));
  const stemGeo = new THREE.CylinderGeometry(0.035, 0.035, 1, 10), hbGeo = new THREE.CylinderGeometry(0.011, 0.011, 1, 6), subGeo = new THREE.SphereGeometry(0.05, 12, 10);
  const segI = new THREE.InstancedMesh(segGeo, backM, N * 4) /* v15: erano N*4+4, le 4 istanze in più restavano al centro dell'elica come una barretta blu (nota dell'autore) */, phosI = new THREE.InstancedMesh(phosGeo, phosM, N * 2 + 2), sugI = new THREE.InstancedMesh(sugarGeo, sugarM, N * 2);
  const pentI = new THREE.InstancedMesh(pentGeo, baseM, N), hexPI = new THREE.InstancedMesh(hexPGeo, baseM, N), hexYI = new THREE.InstancedMesh(hexYGeo, baseM, N);
  const stemI = new THREE.InstancedMesh(stemGeo, sugarM, N * 2), hbI = new THREE.InstancedMesh(hbGeo, hbM, N * 3), subI = new THREE.InstancedMesh(subGeo, baseM, N * 2);
  [segI, phosI, sugI, pentI, hexPI, hexYI, stemI, hbI, subI].forEach(m => { m.frustumCulled = false; helix.add(m); });
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(1, 1, 1), UP = V(0, 1, 0);
  const cyl = (a, b, r = 1) => { const d = b.clone().sub(a), L = d.length(); _q.setFromUnitVectors(UP, d.normalize()); return new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), _q.clone(), V(r, L, r)); };
  const BASE = new Map();   // mesh → [matrici di partenza]
  const put = (inst, i, m) => { inst.setMatrixAt(i, m); if (!BASE.has(inst)) BASE.set(inst, []); BASE.get(inst)[i] = m.clone(); };
  // filamenti: per ogni nucleotide k due tratti (fosfato prima → zucchero, zucchero → fosfato dopo)
  const SEG = [[], []], PH = [[], []];
  let si = 0, pi = 0;
  for (let s = 0; s < 2; s++) {
    for (let k = -1; k < N; k++) { const p = phosPos(k, s); put(phosI, pi, new THREE.Matrix4().makeTranslation(p.x, p.y, p.z)); PH[s][k + 1] = pi++; }
    for (let k = 0; k < N; k++) {
      const S = sugarPos(k, s);
      SEG[s][k] = [si, si + 1];
      put(segI, si++, cyl(phosPos(k - 1, s), S)); put(segI, si++, cyl(S, phosPos(k, s)));
      _q.setFromAxisAngle(UP, -ang(k, s)); put(sugI, s * N + k, new THREE.Matrix4().compose(S, _q.clone(), _s));
    }
  }
  // basi: corda da zucchero a zucchero; la purina parte dal suo zucchero, la pirimidina dall'altro
  const RUNG = [];
  const seqHash = k => hash(k * 3.7 + 1.3);
  for (let k = 0; k < N; k++) {
    const gc = seqHash(k) < 0.5, pSide = hash(k * 5.1) < 0.5 ? 0 : 1;   // pSide: su quale filamento sta la purina
    const SP = sugarPos(k, pSide), SY = sugarPos(k, 1 - pSide), c = SY.clone().sub(SP), Lc = c.length(); c.normalize();
    const pv = UP.clone().cross(c);
    const basis = (o, dir) => { const d = dir.clone(), pp = UP.clone().cross(d); return new THREE.Matrix4().makeBasis(d, pp, UP).setPosition(o); };
    const mP = basis(SP, c), mY = basis(SY, c.clone().negate());
    put(pentI, k, mP); put(hexPI, k, mP); put(hexYI, k, mY);
    put(stemI, 2 * k, cyl(SP, SP.clone().addScaledVector(c, PENT_C - PENT_R + 0.01)));
    put(stemI, 2 * k + 1, cyl(SY, SY.clone().addScaledVector(c, -(HEXY_C - HEXY_R + 0.01))));
    const u0 = HEXP_C + HEXP_R, u1 = Lc - (HEXY_C + HEXY_R), nb = gc ? 3 : 2;
    for (let j = 0; j < 3; j++) {
      const off = nb === 3 ? (j - 1) * 0.07 : (j - 0.5) * 0.08;
      const m = j < nb ? cyl(SP.clone().addScaledVector(c, u0 - 0.01).addScaledVector(pv, off), SP.clone().addScaledVector(c, u1 + 0.01).addScaledVector(pv, off)) : new THREE.Matrix4().makeScale(0, 0, 0);
      put(hbI, 3 * k + j, m);
    }
    // sostituenti (un ossigeno sulla pirimidina, un gruppo sulla purina): piccole sfere sul bordo dell'anello
    put(subI, 2 * k, new THREE.Matrix4().makeTranslation(...SY.clone().addScaledVector(c, -HEXY_C).addScaledVector(pv, -0.2).toArray()));
    put(subI, 2 * k + 1, new THREE.Matrix4().makeTranslation(...SP.clone().addScaledVector(c, HEXP_C + 0.04).addScaledVector(pv, 0.18).toArray()));
    const pur = gc ? 'G' : 'A', pyr = gc ? 'C' : 'T';
    pentI.setColorAt(k, new THREE.Color(COL[pur])); hexPI.setColorAt(k, new THREE.Color(COL[pur])); hexYI.setColorAt(k, new THREE.Color(COL[pyr]));
    subI.setColorAt(2 * k, new THREE.Color(0xff6f6f)); subI.setColorAt(2 * k + 1, new THREE.Color(0x7aa0ff));
    RUNG[k] = { SP, SY, c, pyr, center: SP.clone().add(SY).multiplyScalar(0.5), pSide };
  }
  BASE.forEach((arr, inst) => { inst.instanceMatrix.needsUpdate = true; });
  [pentI, hexPI, hexYI, subI].forEach(m => { m.instanceColor.needsUpdate = true; });
  const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  const restore = (inst, i) => inst.setMatrixAt(i, BASE.get(inst)[i]);
  helix.updateMatrixWorld(true);
  const toWorld = p => helix.localToWorld(p.clone());
  const axisPt = y => toWorld(V(0, y, 0));

  // ---------------- crepe (rotture del filamento): { k, s (0, 1 o 2 = tutti e due), t0, t1 (riparazione), tipo: 'nat' | 'rad', quiet }
  const CREPE = [];
  const crepa = (k, s, t0, t1, tipo = 'rad', o = {}) => { const c = { k, s, t0, t1, tipo, ...o }; CREPE.push(c); return c; };
  // B1: rotture naturali; v4: il DNA parte intatto, le rotture cominciano con la voce e si fanno sempre più fitte
  const B1K = [[40, 0, 0.3], [36, 1, 0.6], [44, 1, 0.95], [33, 0, 1.4], [47, 0, 1.9], [38, 1, 2.3], [42, 0, 2.6], [35, 0, 2.85], [45, 0, 3.1], [39, 1, 3.3], [49, 1, 3.5], [31, 1, 3.65]];
  B1K.forEach(([k, s, t0], i) => crepa(k, s, t0, 4.9 + i * 0.27, 'nat'));
  // B4: un colpo grande (seguito dalla camera) e due piccoli, tutti riparati
  const HIT1 = 16.6, H1 = crepa(43, 0, HIT1, 19.3), H2 = crepa(47, 1, 18.25, 20.1), H3 = crepa(39, 0, 18.95, 20.9);
  // B5: tempesta (molti colpi, alcune rotture doppie); solo tre riparate in tempo
  const STORM = [];
  { setSeed(2525); const ks = [41, 37, 45, 34, 48, 39, 43, 36, 46, 32, 50, 40, 44, 35, 38, 47, 42, 33, 49, 31];
    ks.forEach((k, i) => { const t0 = 22.35 + i * 0.17 + rnd() * 0.08, s = i % 4 === 1 ? 2 : (i % 2); STORM.push(crepa(k, s, t0, [1, 4, 7].includes(i) ? t0 + 1.0 + i * 0.05 : 29.4, 'rad', { quiet: ![1, 4, 7].includes(i) })); }); }
  // B6: un colpo, riparazione sbagliata
  const WK = 42, HW = crepa(WK, 0, 30.3, 31.85), T_WRONG = 31.85;

  // scintille delle crepe e schegge
  const sparkFor = c => { c.p = toWorld(c.s === 1 ? phosPos(c.k, 1) : phosPos(c.k, 0)); c.p2 = c.s === 2 ? toWorld(phosPos(c.k, 1)) : null;
    c.gl = [c.p, c.p2].filter(Boolean).map(p => { const g = glow(c.tipo === 'nat' ? 0xff3848 : 0xff4a2a, scene, 0.8); /* v3: aloni rossi */ g.position.copy(p); return g; });
    c.ok = glow(0x6dff8a, scene, 0.75); c.ok.position.copy(c.p); };
  CREPE.forEach(sparkFor);
  const shardGeo = new THREE.TetrahedronGeometry(0.035), shardM = basic(0xffffff, { transparent: true, opacity: 1, depthWrite: false });
  const shards = CREPE.flatMap((c, ci) => Array.from({ length: 5 }, (_, j) => { const m = mesh(shardGeo, shardM.clone(), scene); m.userData = { c, d: V(hash(ci * 9 + j) - 0.5, hash(ci * 7 + j + 3) - 0.5, hash(ci * 5 + j + 1) - 0.5).normalize(), r: hash(ci + j * 3) * 6 }; m.material.color.set(0xff8a80); return m; }));

  // ---------------- riparatori: «dottori del DNA». Piccole proteine bianche e lucide con la croce rossa sul davanti, guanti blu
  // da medico in fondo alle braccia e una fascia azzurra in vita. Entrano da fuori campo, si posano sulla crepa (davanti, dalla
  // parte della camera, con la croce verso di noi), stringono le braccia sulla crepa, che si richiude, ed escono di nuovo fuori campo.
  const docM = new THREE.MeshPhysicalMaterial({ color: 0xf8fbff, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.25 });
  const crossM = std(0xe8303a, { roughness: 0.4, emissive: 0xc81828, emissiveIntensity: 0.25 }), gloveM = new THREE.MeshPhysicalMaterial({ color: 0x4a86e8, roughness: 0.45, clearcoat: 0.4 }), bandM = std(0x8fd0ff, { roughness: 0.5 });
  function creaProteina(seed) {
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
    const R = 0.12;
    mesh(new THREE.SphereGeometry(R, 32, 24), docM, body).scale.set(1, 0.96, 0.88);
    const band = mesh(new THREE.TorusGeometry(R * 0.99, 0.012, 8, 40), bandM, body, V(0, -0.035, 0)); band.rotation.x = Math.PI / 2; band.scale.set(1, 0.88, 1);
    // croce rossa in rilievo, appoggiata sul davanti (asse +z)
    const cr = new THREE.Group(); cr.position.set(0, 0.018, R * 0.86); body.add(cr);
    mesh(new RoundedBoxGeometry(0.085, 0.028, 0.016, 2, 0.006), crossM, cr); mesh(new RoundedBoxGeometry(0.028, 0.085, 0.016, 2, 0.006), crossM, cr);
    // braccia con i guanti, rivolte indietro verso la crepa (che sta dietro il dottore)
    const arms = [-1, 1].map(sd => { const a = new THREE.Group(); a.position.set(sd * R * 0.85, -0.02, -0.02); body.add(a);
      const c = mesh(new THREE.CapsuleGeometry(0.018, 0.06, 6, 12), docM, a, V(sd * 0.03, -0.01, -0.035)); c.rotation.set(Math.PI / 2 - 0.3, 0, -sd * 0.6);
      mesh(new THREE.SphereGeometry(0.026, 14, 10), gloveM, a, V(sd * 0.05, -0.02, -0.08)); return a; });
    const okG = glow(0x6dff8a, g, 0.8); okG.material.opacity = 0; okG.position.z = -0.15;
    g.visible = false; scene.add(g);
    return { g, body, jaws: arms, okG, site: { material: { opacity: 0 } } };
  }
  // ogni riparazione (crepa con t1, non «quiet») ha la sua proteina; direzioni d'entrata e d'uscita diverse
  const REP = CREPE.filter(c => !c.quiet && c.t1 < 40).map((c, i) => { const ain = hash(i * 3.7 + 0.4) * 6.28; return { c, r: creaProteina(i), ain, aout: ain + Math.PI + (hash(i * 5.3) - 0.5) * 1.6, ph: hash(i) * 6 }; });
  const T_IN = 0.85, T_OUT = 0.8;

  // ---------------- radiazioni
  const gammaM = new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending });
  const wavyGeo = (() => { const pts = []; for (let i = 0; i <= 80; i++) { const u = i / 80; pts.push(V(u, Math.sin(u * Math.PI * 2 * 3.5) * 0.07 * Math.sin(Math.PI * Math.min(1, u * 1.2)), 0)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.02, 6); })();
  function creaGamma() { const g = new THREE.Group(); const w = mesh(wavyGeo, gammaM, g); w.scale.x = 1.4; const h = glow(0xfff2b0, g, 0.6); h.material.opacity = 0.9; const h2 = glow(0xffd24a, g, 1.6); h2.position.x = 0.3; h2.material.opacity = 0.25; g.visible = false; scene.add(g); return { g, kind: 'g' }; }
  const eM = new THREE.MeshStandardMaterial({ color: 0xcfe8ff, emissive: 0x8fd0ff, emissiveIntensity: 1.6 });
  function creaBeta() { const g = new THREE.Group(); mesh(new THREE.SphereGeometry(0.06, 16, 12), eM, g); const h = glow(0xbfe4ff, g, 0.55); h.material.opacity = 0.9;
    const trail = Array.from({ length: 7 }, (_, i) => { const s = glow(0x9fd4ff, g, 0.3 - i * 0.03); s.position.x = 0.09 * (i + 1); s.material.opacity = 0.55 * (1 - i / 7); return s; }); g.visible = false; scene.add(g); return { g, kind: 'b' }; }
  const RAYS = [];
  // raggio: viaggia in linea retta lungo dir e arriva su H al tempo th (velocità v); dopo il colpo sparisce. far: avvicinamento esponenziale (B4)
  const ray = (kind, H, dir, th, v = 7, o = {}) => { const r = { ...(kind === 'g' ? creaGamma() : creaBeta()), H, dir: dir.clone().normalize(), th, v, ...o }; RAYS.push(r); return r; };
  const dirFrom = (a, b) => V(Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b));
  ray('g', H1.p, dirFrom(-0.25, -0.15), HIT1, 6, { far: [12.2, 90] });   // v15: parte da 90 (prima 30), fuori dall'inquadratura: entra da fuori campo (nota dell'autore); v16: parte a 12,2 (prima 12,55)
  ray('b', H2.p, dirFrom(2.6, 0.2), H2.t0, 9);
  ray('g', H3.p, dirFrom(-2.2, -0.1), H3.t0, 7);
  STORM.forEach((c, i) => ray(i % 3 === 2 ? 'b' : 'g', c.p, dirFrom(hash(i * 1.7) * 6.28, (hash(i * 2.3) - 0.5) * 0.6), c.t0, 8 + 3 * hash(i)));
  { setSeed(77); for (let i = 0; i < 14; i++) { const t = 22.3 + rnd() * 3.5, P0 = axisPt((rnd() - 0.5) * 6).add(V((rnd() - 0.5) * 3, (rnd() - 0.5) * 3, (rnd() - 0.5) * 2)); ray(rnd() < 0.6 ? 'g' : 'b', P0, dirFrom(rnd() * 6.28, (rnd() - 0.5) * 0.5), t, 9, { pass: true }); } }
  ray('g', HW.p, dirFrom(0.4, 0.25), HW.t0, 6);

  // ---------------- cromatina, nucleo, cellula, altre cellule
  const NUC_R = 17, CELL_C = V(-4, -6, -2);
  const cell = new THREE.Group(); scene.add(cell);
  const helixAxisDir = toWorld(V(0, 1, 0)).sub(toWorld(V(0, 0, 0))).normalize();
  const distAxis = p => p.clone().sub(p.clone().projectOnVector(helixAxisDir)).length();
  // cromatina: fili ingarbugliati con i nucleosomi (perline), lontani dall'elica e dal corridoio della camera
  const chromM = std(0x9a7cff, { roughness: 0.55, emissive: 0x3a1c8a, emissiveIntensity: 0.25, transparent: true, opacity: 0 }), nucM = std(0xc3a8ff, { roughness: 0.5, transparent: true, opacity: 0 });
  const okPt = p => p.length() < NUC_R - 1.2 && distAxis(p) > 3.2 && !(p.z > 1 && Math.hypot(p.x, p.y) < 7) && p.length() > 3;
  setSeed(3131);
  const beads = [];
  for (let f = 0; f < 46; f++) {
    let p; do { p = V((rnd() - 0.5) * 30, (rnd() - 0.5) * 30, (rnd() - 0.5) * 30); } while (!okPt(p));
    const pts = [p.clone()]; let d = V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize();
    for (let i = 0; i < 14; i++) { d.add(V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(0.9)).normalize(); const q = pts[pts.length - 1].clone().addScaledVector(d, 1.6); if (!okPt(q)) { d.negate(); continue; } pts.push(q); }
    if (pts.length < 5) continue;
    const curve = new THREE.CatmullRomCurve3(pts); mesh(new THREE.TubeGeometry(curve, pts.length * 8, 0.16, 8), chromM, cell);
    for (let u = 0.04; u < 1; u += 0.11) beads.push(curve.getPointAt(u));
  }
  { const bi = new THREE.InstancedMesh(new THREE.SphereGeometry(0.42, 16, 12), nucM, beads.length); beads.forEach((p, i) => bi.setMatrixAt(i, new THREE.Matrix4().makeTranslation(p.x, p.y, p.z))); cell.add(bi); }
  // nucleolo
  const nucleoloM = std(0x6a4ab8, { roughness: 0.7, transparent: true, opacity: 0 }); mesh(new THREE.SphereGeometry(3.4, 32, 24), nucleoloM, cell, V(-8, -8, -7));
  // nucleo: doppia membrana con i pori (si vede solo da fuori)
  // membrana «a bordo luminoso»: trasparente al centro, più densa dove la si vede di taglio
  const rimMat = (col, base, rim) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { col: { value: new THREE.Color(col) }, opacity: { value: 0 }, base: { value: base }, rim: { value: rim } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 col; uniform float opacity; uniform float base; uniform float rim; varying vec3 vN; varying vec3 vV; void main(){ float f = clamp(1.0 - abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0); float a = base + rim * pow(f, 2.2); gl_FragColor = vec4(col * (0.8 + 0.6 * f), a * opacity); }' });
  const memM = [rimMat(0x9fc8ff, 0.04, 0.55), rimMat(0x7fb0ff, 0.03, 0.4)];
  memM.forEach(m => { Object.defineProperty(m, 'opacity', { get() { return this.uniforms.opacity.value; }, set(v) { if (this.uniforms) this.uniforms.opacity.value = v; } }); });
  const memBase = [1, 1];
  [NUC_R, NUC_R + 0.45].forEach((r, i) => { const m = mesh(new THREE.SphereGeometry(r, 96, 64), memM[i], cell); m.renderOrder = 20; });
  const poreM = std(0x6fa8ff, { roughness: 0.4, transparent: true, opacity: 0 });
  const pores = new THREE.InstancedMesh(new THREE.TorusGeometry(0.75, 0.2, 10, 24), poreM, 90); cell.add(pores);
  for (let i = 0; i < 90; i++) { const y = 1 - 2 * (i + 0.5) / 90, rr = Math.sqrt(1 - y * y), a = i * 2.39996; const n = V(Math.cos(a) * rr, y, Math.sin(a) * rr), p = n.clone().multiplyScalar(NUC_R + 0.22); _q.setFromUnitVectors(V(0, 0, 1), n); pores.setMatrixAt(i, new THREE.Matrix4().compose(p, _q.clone(), V(1, 1, 1))); }
  // membrana della cellula: ovale deformato, traslucido
  const blob = (r, sy, k, seed) => { const g = new THREE.SphereGeometry(r, 96, 64), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const v = V(P.getX(i), P.getY(i), P.getZ(i)), n = v.clone().normalize(); const d = 1 + k * (Math.sin(n.x * 3.1 + seed) * Math.sin(n.y * 2.7 + 2 * seed) + 0.5 * Math.sin(n.z * 4.3 + n.x * 2 + seed)); v.multiplyScalar(d); v.y *= sy; P.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; };
  const cellMemM = rimMat(0x8fe8d8, 0.05, 0.8);
  Object.defineProperty(cellMemM, 'opacity', { get() { return this.uniforms.opacity.value; }, set(v) { if (this.uniforms) this.uniforms.opacity.value = v; } });
  const cytoM = new THREE.MeshBasicMaterial({ color: 0x2a6a8a, transparent: true, opacity: 0, depthWrite: false, side: THREE.BackSide });
  { const m = mesh(blob(31, 1.45, 0.06, 1), cellMemM, cell, CELL_C); m.renderOrder = 30; const c2 = mesh(blob(30.5, 1.45, 0.06, 1), cytoM, cell, CELL_C); c2.renderOrder = -10; }
  // organelli nel citoplasma (fuori dal nucleo, fuori dal corridoio della camera)
  const inCyto = p => { const q = p.clone().sub(CELL_C); q.y /= 1.45; return q.length() < 27 && p.length() > NUC_R + 3 && !(p.z > 0 && Math.hypot(p.x, p.y) < 9); };
  const mitoM = std(0xff9a5a, { roughness: 0.5 }), mitoIn = std(0xffd08a, { roughness: 0.6 }), erM = std(0x7ad0ff, { roughness: 0.5 }), golM = std(0xffd24a, { roughness: 0.45 }), lysoM = std(0xff7fb0, { roughness: 0.45 });
  const orgs = new THREE.Group(); cell.add(orgs);
  setSeed(4141);
  const randIn = () => { let p; do { p = CELL_C.clone().add(V((rnd() - 0.5) * 56, (rnd() - 0.5) * 80, (rnd() - 0.5) * 50)); } while (!inCyto(p)); return p; };
  for (let i = 0; i < 16; i++) {   // mitocondri: capsula con la membrana interna a pieghe (creste)
    const g = new THREE.Group(); g.position.copy(randIn()); g.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6); orgs.add(g);
    mesh(new THREE.CapsuleGeometry(1.3, 3.2, 10, 24), mitoM, g);
    for (let j = 0; j < 5; j++) { const c = mesh(new THREE.TorusGeometry(1.0, 0.16, 8, 20, Math.PI * 1.2), mitoIn, g, V(0, -1.6 + j * 0.8, 0)); c.rotation.set(Math.PI / 2, 0, j * 0.7); }
  }
  for (let i = 0; i < 9; i++) {   // reticolo: nastri piegati intorno al nucleo
    const a = rnd() * 6.28, b = (rnd() - 0.5) * 2, r = NUC_R + 3 + rnd() * 3, pts = [];
    for (let j = 0; j < 8; j++) { const aa = a + j * 0.16, rr = r + Math.sin(j * 1.7 + i) * 0.9; pts.push(V(Math.cos(aa) * Math.cos(b) * rr, Math.sin(b) * rr + Math.sin(j) * 0.6, Math.sin(aa) * Math.cos(b) * rr)); }
    if (pts.every(p => !(p.z > 0 && Math.hypot(p.x, p.y) < 9))) mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.45, 10), erM, orgs).scale.set(1, 1, 1);
  }
  { const g = new THREE.Group(); g.position.copy(randIn()); g.rotation.set(0.3, 0.8, 0.2); orgs.add(g);   // apparato di Golgi: pila di dischi curvi
    for (let j = 0; j < 5; j++) { const d = mesh(new THREE.SphereGeometry(4 - j * 0.35, 32, 8, 0, Math.PI * 2, 0, 0.55), golM, g, V(0, -j * 0.55, 0)); d.scale.set(1, 0.25, 0.6); } }
  for (let i = 0; i < 10; i++) mesh(new THREE.SphereGeometry(0.8 + rnd() * 0.6, 20, 14), lysoM, orgs, randIn());
  { const rib = []; for (let i = 0; i < 520; i++) rib.push(randIn()); const ri = new THREE.InstancedMesh(new THREE.SphereGeometry(0.22, 8, 6), std(0xffffff, { roughness: 0.6 }), rib.length); rib.forEach((p, i) => ri.setMatrixAt(i, new THREE.Matrix4().makeTranslation(p.x, p.y, p.z))); orgs.add(ri); }
  // altre cellule intorno (più semplici, lontane)
  const others = new THREE.Group(); scene.add(others);
  const otherMats = [];
  [[-72, 30, -40, 0.9], [70, 22, -30, 1.0], [-60, -78, -35, 0.95], [66, -70, -45, 0.85], [0, 105, -60, 0.9], [-10, -120, -50, 0.9]].forEach(([x, y, z, s], i) => {
    const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); others.add(g);
    const mm = rimMat([0x8fe8d8, 0xa8e0ff, 0x9ff0c0][i % 3], 0.05, 0.8); Object.defineProperty(mm, 'opacity', { get() { return this.uniforms.opacity.value; }, set(v) { if (this.uniforms) this.uniforms.opacity.value = v; } });
    const nm = new THREE.MeshStandardMaterial({ color: 0x8a6aff, transparent: true, opacity: 0, roughness: 0.5 }), om = new THREE.MeshStandardMaterial({ color: 0xff9a5a, transparent: true, opacity: 0, roughness: 0.5 });
    otherMats.push(mm, nm, om);
    mesh(blob(29, 1.35, 0.07, i + 3), mm, g).renderOrder = 30;
    mesh(new THREE.SphereGeometry(14, 40, 30), nm, g, V(3, 4, 0));
    for (let j = 0; j < 6; j++) { const m = mesh(new THREE.CapsuleGeometry(1.2, 3, 6, 14), om, g, V(Math.cos(j) * 20, Math.sin(j * 1.3) * 26, 4)); m.rotation.set(j, j * 2, 0); }
  });

  // ---------------- camera: [tempo, bersaglio, distanza, direzione di vista]; la distanza si interpola in scala logaritmica
  const helixPt = (k, s = 0.5) => toWorld(V(0, yk(k), 0));
  const T0 = helixPt(40), CK = [
    [0, axisPt(-0.8), 11.0, V(0.18, 0.1, 1)], [8.6, axisPt(0.8), 10.2, V(0.12, 0.06, 1)],
    [12.2, CELL_C.clone().add(V(0, 2, 0)), 230, V(0.05, 0.02, 1)], [13.6, CELL_C.clone().add(V(0, 2, 0)), 236, V(0.05, 0.02, 1)],   /* v16: lo zoom sulla cellula parte quando il raggio è già entrato in vista (nota dell autore; prima 12,95) */
    [16.4, H1.p.clone(), 7.8, V(0.1, 0.05, 1)], [18.0, H1.p.clone().lerp(T0, 0.3), 9.2, V(0.14, 0.06, 1)], [21.8, axisPt(0.6), 9.8, V(0.2, 0.08, 1)],
    [22.2, axisPt(0.3), 10.0, V(0.2, 0.08, 1)], [25.9, axisPt(0.0), 11.8, V(0.25, 0.1, 1)],
    [29.4, RUNG_W_PT().add(V(0.3, -0.7, 0)), 8.0, V(0.3, 0.12, 1)], [33.2, RUNG_W_PT().add(V(0.3, -0.7, 0)), 8.4, V(0.32, 0.12, 1)], [35.8, RUNG_W_PT().add(V(0.3, -0.9, 0)), 13.5, V(0.4, 0.15, 1)],
  ];
  function RUNG_W_PT() { return toWorld(RUNG[WK].center); }
  // la camera della B4 deve partire esattamente quando parte l'onda (zoom in log da 236 a 6,2 in 13,6–16,4, dalla v16)
  function camAt(t) {
    let i = 0; while (i < CK.length - 2 && t > CK[i + 1][0]) i++;
    const [t0, p0, d0, v0] = CK[i], [t1, p1, d1, v1] = CK[i + 1];
    const big = d1 / d0 > 4 || d0 / d1 > 4, u0 = clamp01((t - t0) / (t1 - t0));
    // v14: il primo tratto (B1–B2) scorre a velocità costante dal primo fotogramma e frena solo nell'ultimo 20%, prima dello zoom indietro
    const u = big ? u0 : i === 0 ? (u0 < 0.8 ? u0 : 0.8 + (u0 - 0.8) - (u0 - 0.8) ** 2 / 0.4) / 0.9 : smooth(u0);
    const ue = big ? (u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2) : u;   // zoom lunghi: velocità di scala morbida all'inizio e alla fine
    const d = Math.exp(lerp(Math.log(d0), Math.log(d1), ue));
    // nello zoom il bersaglio si sposta con la scala: resta fermo quando si è vicini, segue la cellula quando si è lontani
    const w = big ? clamp01((Math.log(d) - Math.log(Math.min(d0, d1))) / (Math.log(Math.max(d0, d1)) - Math.log(Math.min(d0, d1)))) : u;
    const tgt = big ? (d0 < d1 ? p0.clone().lerp(p1, w) : p1.clone().lerp(p0, w)) : p0.clone().lerp(p1, u);
    const dir = v0.clone().lerp(v1, u).normalize();
    return { tgt, d, pos: tgt.clone().addScaledVector(dir, d) };
  }

  const _p = new THREE.Vector3();
  function aggiorna(tn, t) {
    // v14 (nota dell'autore): nella B1–B2 la camera scorre lungo l'elica in modo uniforme sul tempo del video. Prima seguiva il
    // tempo di scaletta, che la voce comprime a scatti (B1 doppia velocità fino a «rompe», poi più lenta): la striscia frenava di colpo.
    const T_SCORRE = 8.6, V_SCORRE = fwarp(T_SCORRE);
    const C = camAt(t < T_SCORRE ? T_SCORRE * Math.min(1, tn / V_SCORRE) : t);
    cam.position.copy(C.pos).add(V(Math.sin(tn * 0.21) * 0.04 * C.d / 8, Math.sin(tn * 0.17) * 0.03 * C.d / 8, 0));
    // scossa leggera nella tempesta
    if (t > 22.3 && t < 25.9) cam.position.add(V(Math.sin(tn * 37) * 0.03, Math.cos(tn * 41) * 0.03, 0));
    cam.lookAt(C.tgt);
    // fondo: verso il rosso scuro nella tempesta
    const red = smooth(ramp(t, 22.6, 25.4)) * (t < 29.4 ? 1 : 0);
    bg.uniforms.top.value.copy(BG_TOP).lerp(RED_TOP, red * 0.8); bg.uniforms.bottom.value.copy(BG_BOT).lerp(RED_BOT, red * 0.8);
    // elica che ruota lentamente su sé stessa (tranne nella B6, dove la base sbagliata deve restare in vista)
    // (la rotazione è solo visiva sulle basi: gli eventi sono già in coordinate del mondo, quindi l'elica resta ferma)
    // ---------------- crepe
    const segOff = new Set(), phOff = new Set();
    for (const c of CREPE) {
      const on = t >= c.t0 && t < c.t1;
      const ss = c.s === 2 ? [0, 1] : [c.s];
      if (on) for (const s of ss) { segOff.add(SEG[s][c.k][1]); if (SEG[s][c.k + 1]) segOff.add(SEG[s][c.k + 1][0]); phOff.add(PH[s][c.k + 1]); }
      // v12 (nota dell'autore): lampo, schegge e bagliore verde contati sul tempo del video, così hanno tutti la stessa velocità
      // anche dove la voce allarga o stringe la scaletta (prima i lampi dopo «rompe» erano rallentati)
      if (c.v0 === undefined) { c.v0 = fwarp(c.t0); c.v1 = fwarp(c.t1); }
      const fl = tn >= c.v0 ? Math.max(0, 1 - (tn - c.v0) / 0.17) : 0;   // lampo della rottura
      const keep = on ? (c.tipo === 'nat' ? 0.8 : (c.quiet ? 0.6 : 0.85)) * (0.85 + 0.15 * Math.sin(tn * 9 + c.k)) : 0;
      c.gl.forEach(g => { g.material.opacity = Math.min(1, keep + fl); g.scale.setScalar((c.tipo === 'nat' ? 0.75 : (c.quiet ? 0.7 : 1.0)) * (1 + 1.6 * fl)); g.visible = g.material.opacity > 0.01; });
      const okk = !c.quiet && tn >= c.v1 ? Math.max(0, 1 - (tn - c.v1) / 0.3) : 0;
      c.ok.material.opacity = okk * 0.9; c.ok.scale.setScalar(1.0 + 1.2 * okk); c.ok.visible = okk > 0.01;
    }
    [[segI, SEG], [phosI, PH]].forEach(([inst]) => { const arr = BASE.get(inst); for (let i = 0; i < arr.length; i++) { const off = inst === segI ? segOff.has(i) : phOff.has(i); inst.setMatrixAt(i, off ? ZERO : arr[i]); } inst.instanceMatrix.needsUpdate = true; });
    for (const m of shards) { const { c, d, r } = m.userData, a = c.v0 === undefined ? -1 : (tn - c.v0) * 2; m.visible = a > 0 && a < 0.7 && t < c.t1; if (!m.visible) continue;
      m.position.copy(c.p).addScaledVector(d, 0.15 + a * 1.1); m.rotation.set(r + a * 9, r * 2 + a * 7, 0); m.material.opacity = 1 - a / 0.7; }
    // ---------------- riparatori: dal bordo dell'inquadratura alla crepa, poi via dall'altra parte
    cam.updateMatrixWorld();
    const camR = V(1, 0, 0).applyQuaternion(cam.quaternion), camU = V(0, 1, 0).applyQuaternion(cam.quaternion), camF = V(0, 0, -1).applyQuaternion(cam.quaternion);
    for (const R of REP) {
      const c = R.c, ta = c.t1 - 0.2 - T_IN, tb = c.t1 + 0.2 + T_OUT, on = t > ta && t < tb;
      R.r.g.visible = on; if (!on) continue;
      const P = c.p.clone().addScaledVector(camF, -0.13);   // davanti alla crepa, dalla parte della camera
      const far = C.d * 0.85, dirIn = camR.clone().multiplyScalar(Math.cos(R.ain)).addScaledVector(camU, Math.sin(R.ain)), dirOut = camR.clone().multiplyScalar(Math.cos(R.aout)).addScaledVector(camU, Math.sin(R.aout));
      let pos, vel;
      if (t < c.t1 - 0.2) { const u = clamp01((t - ta) / T_IN), e = 1 - (1 - u) ** 3; pos = P.clone().addScaledVector(dirIn, far * (1 - e)); pos.addScaledVector(camF, -0.6 * Math.sin(Math.PI * u)); vel = dirIn.clone().negate(); }
      else if (t < c.t1 + 0.2) { pos = P.clone(); vel = c.p.clone().sub(P); }
      else { const u = clamp01((t - c.t1 - 0.2) / T_OUT), e = u ** 3; pos = P.clone().addScaledVector(dirOut, far * e); vel = dirOut.clone(); }
      pos.addScaledVector(camU, 0.03 * Math.sin(tn * 5 + R.ph));
      R.r.g.position.copy(pos);
      // guarda verso la crepa quando è vicino, verso dove va quando viaggia
      // la croce guarda sempre la camera; in viaggio il dottore si inclina un poco nella direzione in cui va
      R.r.g.lookAt(cam.position);
      const travel = (t < c.t1 - 0.2 || t > c.t1 + 0.2) ? 1 : 0, sd = vel.dot(camR);
      R.r.body.rotation.z = 0.15 * Math.sin(tn * 3 + R.ph) - 0.35 * travel * Math.sign(sd) * Math.min(1, Math.abs(sd));
      const pinch = Math.sin(Math.PI * clamp01((t - (c.t1 - 0.3)) / 0.5));
      R.r.jaws.forEach((j, i) => { j.rotation.y = (i ? 1 : -1) * 0.5 * pinch; });
      R.r.site.material.opacity = 0.5 + 0.5 * pinch;
      R.r.okG.material.opacity = 0.6 * Math.max(0, 1 - Math.abs(t - c.t1) / 0.35);
    }
    // ---------------- base sbagliata (B6): la pirimidine del gradino WK diventa rossa e trema
    const wrong = t >= T_WRONG && t < 40 ? smooth(ramp(t, T_WRONG, T_WRONG + 0.3)) : 0;
    hexYI.setColorAt(WK, new THREE.Color(COL[RUNG[WK].pyr]).lerp(new THREE.Color(0xff2f4a), wrong)); hexYI.instanceColor.needsUpdate = true;
    { const m = BASE.get(hexYI)[WK].clone(); if (wrong > 0) { const j = 0.025 * wrong; m.multiply(new THREE.Matrix4().makeRotationZ(Math.sin(tn * 31) * j * 4).setPosition(Math.sin(tn * 27) * j, Math.cos(tn * 33) * j, 0)); } hexYI.setMatrixAt(WK, m); hexYI.instanceMatrix.needsUpdate = true; }
    wrongGlow.position.copy(toWorld(RUNG[WK].SY.clone().lerp(RUNG[WK].center, 0.4))); wrongGlow.material.opacity = wrong * (0.55 + 0.2 * Math.sin(tn * 8)); wrongGlow.visible = wrong > 0.01;
    // ---------------- radiazioni
    for (const r of RAYS) {
      let D;
      if (r.far) { const [ts, D0] = r.far; if (t < ts || t > r.th) { r.g.visible = false; continue; }
        const u = clamp01((t - ts) / (r.th - ts)); D = Math.exp(lerp(Math.log(D0), Math.log(0.05), u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2)); }
      else { D = (r.th - t) * r.v; if (r.pass ? D < -14 || D > 14 : (D < 0 || D > 14)) { r.g.visible = false; continue; } }
      r.g.visible = true;
      _p.copy(r.H).addScaledVector(r.dir, -D); r.g.position.copy(_p);
      // la scia punta all'indietro: il gruppo ha l'asse x verso la provenienza
      _q.setFromUnitVectors(V(1, 0, 0), r.dir.clone().negate()); r.g.quaternion.copy(_q);
      const sc = r.far ? Math.max(1, D * 0.28 + 1) : 1; r.g.scale.setScalar(sc);
    }
    // ---------------- cellula: si vede da lontano
    const far = smooth(ramp(C.d, 14, 40)), far2 = smooth(ramp(C.d, 60, 140)), cro = smooth(ramp(C.d, 12.5, 18));
    [chromM, nucM, nucleoloM].forEach(m => { m.opacity = cro; m.depthWrite = cro > 0.99; m.visible = cro > 0.01; });
    memM.forEach((m, i) => { m.opacity = memBase[i] * far; m.visible = far > 0.01; });
    poreM.opacity = far; pores.visible = far > 0.01;
    cellMemM.opacity = far2; cytoM.opacity = 0.1 * far2; orgs.visible = C.d > 30;
    otherMats.forEach(m => { m.opacity = (m === m ? 0.22 : 0) * far2; m.visible = far2 > 0.01; });
    otherMats.forEach((m, i) => { if (i % 3) m.opacity = 0.85 * far2; });
  }
  const wrongGlow = glow(0xff4a5a, scene, 1.1);
  return { scene, camera: cam, aggiorna };
}
