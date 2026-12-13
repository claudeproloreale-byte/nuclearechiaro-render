// Puntata 13 — FIGURE UMANE. Scala: 1 m.
// v3 (revisione dell'autore sulla v2: «o più realistici o meno realistici, così sono inquietanti» → scelta: meno realistici):
// di partenza le figure sono MANICHINI (o.manichino, vero se non si dice altro): stesse proporzioni e stesse pose, ma testa
// liscia senza volto né capelli, mani a moffola, vestiti in tinta unita senza tasche; restano casco, berretto e mascherina.
// Con { manichino: false } torna la figura «realistica» della v2.
// Proporzioni vere (1,75 m, testa circa 1/7,5 dell'altezza), arti in due segmenti con ginocchia e gomiti, mani con il
// pollice, spalle, collo, testa con mandibola, naso, orecchie, occhi e capelli; vestiti con collo, cintura, tasche,
// scarponi con la suola. Camminata con il ginocchio che si piega nella fase di slancio, bacino che oscilla e ruota.
//   persona(o) → { g, posa(fase, passo, braccia, piega) }    braccia: 'cammina' | 'pala' | 'lungo' (fermo)
//     o: { giacca, pantaloni, pelle, capelli, scarpe, casco, berretto, maschera, cappotto, donna, bambino, guanti, pala, colletto }
//   folla(n, scena) → folla per centinaia di persone: le pose della camminata (4 fasi) sono «cotte» in geometrie uniche
//     (InstancedMesh: una parte con il colore della singola persona, una con i colori fissi di pelle, capelli e scarpe)
import { THREE, V, std, mesh } from '/comune/base.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

let DET = 1;   // 0 = poligoni ridotti (folla)
// segmento di arto: tronco di cono con le due giunture sferiche, appeso al perno (va verso -y)
function arto(parent, rTop, rBot, L, mat, seg = DET ? 10 : 6) {
  const g = new THREE.Group(); parent.add(g);
  mesh(new THREE.CylinderGeometry(rTop, rBot, L, seg), mat, g, V(0, -L / 2, 0));
  mesh(new THREE.SphereGeometry(rTop, seg, 8), mat, g);
  return g;
}
const ell = (parent, rx, ry, rz, mat, pos, seg = DET ? 14 : 7) => { const m = mesh(new THREE.SphereGeometry(1, seg, Math.max(8, seg * 0.7 | 0)), mat, parent, pos); m.scale.set(rx, ry, rz); return m; };

export function persona(o = {}) {
  DET = o.basso ? 0 : 1;
  const PELLE = o.pelle ?? (o.manichino !== false ? 0xd6c2ae : 0xd9ae94), sk = std(PELLE, { roughness: o.manichino !== false ? 0.85 : 0.62 });
  const giacca = std(o.giacca ?? 0x3f5f8a, { roughness: 0.82 }), pant = std(o.pantaloni ?? o.giacca ?? 0x34404e, { roughness: 0.85 });
  const scarpe = std(o.scarpe ?? 0x262422, { roughness: 0.6 }), capM = std(o.capelli ?? 0x3a2a1e, { roughness: 0.9 });
  const tinta = m => { m.userData.tinta = true; return m; };   // parti che nella folla prendono il colore della persona
  [giacca, pant].forEach(m => { m.userData.tinta = true; });
  const donna = !!o.donna, bambino = !!o.bambino, man = o.manichino !== false;
  const g = new THREE.Group(); g.scale.setScalar(bambino ? 0.66 : (donna ? 0.94 : 1));
  // ---------------- bacino (perno del corpo) a 0,95 m
  const corpo = new THREE.Group(); corpo.position.y = 0.95; g.add(corpo);
  const bacino = new THREE.Group(); corpo.add(bacino);
  { const pr = [[0, 0.1], [0.146, 0.1], [donna ? 0.165 : 0.152, 0.02], [donna ? 0.16 : 0.145, -0.07], [0.1, -0.12], [0, -0.13]];
    const geo = new THREE.LatheGeometry(pr.map(([r, y]) => new THREE.Vector2(r, y)), DET ? 24 : 10); geo.scale(1, 1, 0.68); mesh(geo, pant, bacino); }
  // busto (si piega in avanti dal bacino)
  const busto = new THREE.Group(); busto.position.y = 0.08; corpo.add(busto);
  // tronco: profilo continuo (vita → torace → spalle → base del collo), sezione ellittica
  const prof = donna ? [[0, -0.02], [0.135, -0.02], [0.13, 0.08], [0.14, 0.2], [0.165, 0.32], [0.175, 0.4], [0.16, 0.47], [0.11, 0.52], [0.06, 0.55], [0, 0.56]]
                     : [[0, -0.02], [0.145, -0.02], [0.142, 0.08], [0.152, 0.2], [0.175, 0.32], [0.19, 0.41], [0.178, 0.47], [0.12, 0.525], [0.065, 0.555], [0, 0.565]];
  { const geo = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), DET ? 24 : 10); geo.scale(1, 1, 0.64); mesh(geo, giacca, busto); }
  if (donna && !man) [-1, 1].forEach(s => ell(busto, 0.055, 0.05, 0.045, giacca, V(s * 0.065, 0.34, 0.085)));
  [-1, 1].forEach(s => ell(busto, 0.072, 0.07, 0.075, giacca, V(s * 0.172, 0.45, 0)));   // spalle (deltoidi), dentro il profilo del torace
  if (!man) { const c = mesh(new THREE.CylinderGeometry(1, 1, 0.04, DET ? 24 : 10, 1, true), std(0x2a2420, { roughness: 0.55, side: THREE.DoubleSide }), busto, V(0, 0.0, 0)); c.scale.set(0.15, 1, 0.098); }   // cintura
  if (o.colletto !== false && !man) { const c = mesh(new THREE.CylinderGeometry(0.075, 0.1, 0.06, 12, 1, true), giacca, busto, V(0, 0.53, 0)); c.material = giacca; }
  // tasche sul petto (riquadri appena in rilievo)
  if (!man) [-1, 1].forEach(s => { const t = mesh(new THREE.BoxGeometry(0.07, 0.075, 0.01), giacca, busto, V(s * 0.08, 0.34, 0.103)); t.rotation.y = s * 0.3; });
  if (o.cappotto) { const k = mesh(new THREE.CylinderGeometry(0.17, donna ? 0.25 : 0.22, 0.48, 16, 1, true), giacca, corpo, V(0, -0.2, 0)); k.material = std(o.giacca ?? 0x3f5f8a, { roughness: 0.82, side: THREE.DoubleSide }); k.material.userData.tinta = true; }
  // collo e testa
  mesh(new THREE.CylinderGeometry(0.052, 0.06, 0.1, 10), sk, busto, V(0, 0.585, 0.005));
  const testa = new THREE.Group(); testa.position.set(0, 0.7, 0.012); busto.add(testa);
  { const geo = new THREE.SphereGeometry(1, DET ? 24 : 10, DET ? 18 : 8), p = geo.attributes.position;   // cranio e viso in un pezzo, con il mento
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), giu = Math.max(0, -y);
      p.setXYZ(i, x * 0.08 * (1 - 0.32 * giu), y * 0.112, z * 0.096 * (1 - 0.15 * giu) + 0.022 * giu * Math.max(0, z)); }
    geo.computeVertexNormals(); mesh(geo, sk, testa, V(0, 0.0, 0.004)); }                        // mandibola
  if (!man) { const naso = mesh(new THREE.ConeGeometry(0.016, 0.04, 6), sk, testa, V(0, -0.012, 0.102)); naso.rotation.x = Math.PI / 2 + 0.35;
  [-1, 1].forEach(s => { ell(testa, 0.014, 0.027, 0.01, sk, V(s * 0.084, -0.005, -0.005), 8);
    const oc = mesh(new THREE.SphereGeometry(0.011, 8, 6), std(0x1c1814, { roughness: 0.3 }), testa, V(s * 0.034, 0.012, 0.087));
    mesh(new THREE.BoxGeometry(0.034, 0.007, 0.01), capM, testa, V(s * 0.034, 0.034, 0.091)).rotation.z = -s * 0.12; }); }   // sopracciglia
  // capelli (calotta) e acconciatura
  if (!man) { const cal = mesh(new THREE.SphereGeometry(0.092, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), capM, testa, V(0, 0.018, -0.008)); cal.scale.set(0.97, 1.08, 1.06); cal.rotation.x = -0.25; }
  if (donna && !man) ell(testa, 0.05, 0.045, 0.045, capM, V(0, 0.02, -0.1), 10);       // crocchia
  if (o.casco) { const cm = std(o.casco, { roughness: 0.35 }); const c = mesh(new THREE.SphereGeometry(0.115, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), cm, testa, V(0, 0.03, 0)); c.scale.set(1, 0.95, 1.12);
    mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.01, 20), cm, testa, V(0, 0.03, 0.02)).scale.set(1, 1, 1.15); }
  if (o.berretto) { const bm = std(o.berretto, { roughness: 0.9 }); const b = mesh(new THREE.SphereGeometry(0.1, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), bm, testa, V(0, 0.035, -0.005)); b.scale.set(0.98, 0.8, 1.08); }
  if (o.maschera) { const mm = std(o.maschera, { roughness: 0.95 }); const m = mesh(new THREE.SphereGeometry(0.07, 14, 10, 0, Math.PI * 2, Math.PI * 0.2, Math.PI * 0.6), mm, testa, V(0, -0.04, 0.05)); m.scale.set(1.05, 0.85, 0.7); m.rotation.x = Math.PI / 2; }
  // ---------------- braccia: spalla → gomito → polso, mano con il pollice
  const braccio = s => { const sp = new THREE.Group(); sp.position.set(s * 0.178, 0.45, 0); busto.add(sp);
    const su = arto(sp, 0.062, 0.046, 0.29, giacca); const gom = new THREE.Group(); gom.position.y = -0.29; su.add(gom);
    const giu = arto(gom, 0.046, 0.035, 0.26, giacca); const pol = new THREE.Group(); pol.position.y = -0.26; giu.add(pol);
    const gm = o.guanti ? std(o.guanti, { roughness: 0.8 }) : sk;
    ell(pol, 0.028, 0.048, 0.042, gm, V(0, -0.05, 0.005), 10); if (!man) { const pl = mesh(new THREE.CapsuleGeometry(0.012, 0.03, 3, 6), gm, pol, V(-s * 0.025, -0.04, 0.03)); pl.rotation.z = s * 0.5; }
    ell(pol, 0.032, 0.012, 0.03, giacca, V(0, 0.01, 0), 8);   // polsino
    return { sp, gom, pol }; };
  const BS = braccio(-1), BD = braccio(1);
  // ---------------- gambe: anca → ginocchio → caviglia, scarpone con la suola
  const gamba = s => { const an = new THREE.Group(); an.position.set(s * 0.085, -0.02, 0); corpo.add(an);
    const co = arto(an, 0.098, 0.062, 0.44, pant); const gin = new THREE.Group(); gin.position.y = -0.44; co.add(gin);
    const st = arto(gin, 0.062, 0.044, 0.43, pant); const cav = new THREE.Group(); cav.position.y = -0.43; st.add(cav);
    const sc = mesh(new THREE.CapsuleGeometry(0.048, 0.14, 4, 10), scarpe, cav, V(0, -0.035, 0.045)); sc.rotation.x = Math.PI / 2; sc.scale.set(1.0, 1, 0.8);
    return { an, gin, cav }; };
  const GS = gamba(-1), GD = gamba(1);
  // pala (liquidatori)
  let pala = null;
  if (o.pala) { pala = new THREE.Group(); BD.pol.add(pala); pala.position.set(0, -0.05, 0.02);
    const manico = mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.25, 6), std(0x8a6a44, { roughness: 0.8 }), pala, V(0, 0, 0.45)); manico.rotation.x = Math.PI / 2;
    const lama = mesh(new THREE.BoxGeometry(0.24, 0.015, 0.3), std(0x7a7f84, { metalness: 0.6, roughness: 0.45 }), pala, V(0, -0.03, 1.2)); lama.rotation.x = 0.2; }

  // ---------------- pose
  function posa(f, passo = 1, braccia = 'cammina', piega = 0) {
    const s = Math.sin(f), c = Math.cos(f);
    const anca = 0.42 * passo;
    // gamba sinistra: avanti quando s > 0; il ginocchio si piega quando la gamba passa sotto il corpo in slancio
    const ginS = passo * (0.15 + 0.75 * Math.max(0, Math.sin(f + 1.2))), ginD = passo * (0.15 + 0.75 * Math.max(0, Math.sin(f + 1.2 + Math.PI)));
    GS.an.rotation.x = -anca * s; GD.an.rotation.x = anca * s;
    GS.gin.rotation.x = ginS; GD.gin.rotation.x = ginD;
    GS.cav.rotation.x = -0.25 * passo * Math.max(0, -s) ; GD.cav.rotation.x = -0.25 * passo * Math.max(0, s);
    corpo.position.y = 0.95 - 0.025 * passo + Math.abs(c) * 0.03 * passo;
    corpo.rotation.y = 0.07 * passo * s; busto.rotation.y = -0.1 * passo * s; corpo.rotation.z = 0.025 * passo * c;
    busto.rotation.x = 0.04 * passo + piega;
    testa.rotation.x = -piega * 0.6;
    if (braccia === 'cammina' || braccia === 'lungo') {
      const b = braccia === 'lungo' ? 0 : 0.38 * passo;
      BS.sp.rotation.set(b * s, 0, -0.17); BD.sp.rotation.set(-b * s, 0, 0.17);   // v5: braccia staccate dai fianchi
      BS.gom.rotation.x = -0.18 - 0.3 * passo * Math.max(0, s); BD.gom.rotation.x = -0.18 - 0.3 * passo * Math.max(0, -s); BS.gom.rotation.z = 0.08; BD.gom.rotation.z = -0.08;
    } else if (braccia === 'porta') {   // cammina tenendo la pala orizzontale davanti, con il pezzo sopra
      BS.sp.rotation.set(-0.75, 0, -0.12); BS.gom.rotation.x = -0.9; BD.sp.rotation.set(-0.35, 0, 0.12); BD.gom.rotation.x = -0.7;
      if (pala) pala.rotation.x = 0.15;
    } else if (braccia === 'lancia') {  // f = k da 0 a 1: carica indietro (0–0,4), poi spinge avanti e in alto
      const car = Math.min(1, f / 0.4), spi = Math.max(0, (f - 0.4) / 0.6), e = spi * spi * (3 - 2 * spi);
      corpo.position.y = 0.93; GS.an.rotation.x = -0.35; GD.an.rotation.x = 0.25; GS.gin.rotation.x = 0.3; GD.gin.rotation.x = 0.2;
      busto.rotation.x = 0.25 * car - 0.35 * e; testa.rotation.x = -0.2 * e;
      BS.sp.rotation.set(-0.5 + 0.3 * car - 1.6 * e, 0, -0.12); BS.gom.rotation.x = -0.9 + 0.5 * e;
      BD.sp.rotation.set(-0.2 + 0.4 * car - 1.5 * e, 0, 0.12); BD.gom.rotation.x = -0.6 + 0.4 * e;
      if (pala) pala.rotation.x = 0.15 - 0.6 * e;
    } else if (braccia === 'pala') {   // f: ciclo della spalata (affonda, solleva, lancia)
      const k = 0.5 + 0.5 * s;
      corpo.position.y = 0.95 - 0.12 * k; GS.an.rotation.x = -0.35 - 0.3 * k; GD.an.rotation.x = 0.15 - 0.3 * k; GS.gin.rotation.x = 0.4 + 0.5 * k; GD.gin.rotation.x = 0.2 + 0.5 * k;
      busto.rotation.x = 0.35 + 0.4 * k; testa.rotation.x = -0.3 - 0.2 * k;
      BS.sp.rotation.set(-0.7 - 0.5 * k, 0, -0.1); BS.gom.rotation.x = -0.8;
      BD.sp.rotation.set(-0.3 - 0.7 * k, 0, 0.12); BD.gom.rotation.x = -0.4 - 0.4 * (1 - k);
      if (pala) pala.rotation.x = -0.6 + 0.4 * k;
    }
  }
  // v7 (nota: «sembra che pattini, e quando si ferma le gambe scattano»): camminata con i piedi piantati a terra.
  // h = altezza del bacino (corpo.position.y); pS, pD = piede sinistro/destro come [avanti, altezza della caviglia, inclinazione]
  // rispetto al bacino. Cosce e stinchi vengono da una cinematica inversa a due ossa (ginocchio sempre in avanti).
  const ik = (G, dz, dy, pit) => {
    const a = 0.44, b = 0.43, D = Math.min(Math.hypot(dz, dy), a + b - 1e-4);
    const fi = Math.atan2(dz, -dy), alfa = Math.acos(Math.min(1, (a * a + D * D - b * b) / (2 * a * D)));
    const gin = Math.PI - Math.acos(Math.max(-1, Math.min(1, (a * a + b * b - D * D) / (2 * a * b))));
    const th = fi + alfa; G.an.rotation.set(-th, 0, 0); G.gin.rotation.x = gin; G.cav.rotation.x = th - gin - pit; return th; };
  function passi(h, pS, pD, oscilla = 1) {
    corpo.position.y = h; corpo.rotation.set(0, 0, 0); busto.rotation.set(0.04, 0, 0); testa.rotation.x = 0;
    const tS = ik(GS, pS[0], pS[1] - (h - 0.02), pS[2]), tD = ik(GD, pD[0], pD[1] - (h - 0.02), pD[2]);
    corpo.rotation.y = 0.06 * (tS - tD) * oscilla; busto.rotation.y = -0.08 * (tS - tD) * oscilla;
    BS.sp.rotation.set(-0.7 * tD * oscilla, 0, -0.17); BD.sp.rotation.set(-0.7 * tS * oscilla, 0, 0.17);   // braccio opposto alla gamba
    BS.gom.rotation.set(-0.18 - 0.35 * Math.max(0, tD) * oscilla, 0, 0.08); BD.gom.rotation.set(-0.18 - 0.35 * Math.max(0, tS) * oscilla, 0, -0.08);
  }
  posa(0, 0, 'lungo');
  return { g, posa, passi, pala, testa };
}

// ---------------- folla: pose cotte in geometrie uniche
function cuoci(o, fase) {
  const p = persona(o); p.posa(fase, 1, 'cammina'); p.g.updateMatrixWorld(true);
  const tinte = [], fisse = [];
  p.g.traverse(m => { if (!m.isMesh) return;
    let geo = m.geometry.clone(); if (geo.index) geo = geo.toNonIndexed(); geo.deleteAttribute('uv'); geo.applyMatrix4(m.matrixWorld);
    const col = m.material.color, n = geo.attributes.position.count, a = new Float32Array(n * 3);
    const t = !!m.material.userData.tinta, k = t ? (m.material === undefined ? 1 : col.r) : 1;
    for (let i = 0; i < n; i++) { if (t) { const v = col.r; a.set([v, v, v], i * 3); } else a.set([col.r, col.g, col.b], i * 3); }
    geo.setAttribute('color', new THREE.BufferAttribute(a, 3));
    (t ? tinte : fisse).push(geo); });
  return [mergeGeometries(tinte), mergeGeometries(fisse)];
}
export function folla(n, scena, varianti = [{}, { donna: true }]) {
  const FASI = 4, mat = std(0xffffff, { roughness: 0.8, vertexColors: true });
  // per ogni variante e fase: due InstancedMesh (vestiti tinti per persona, parti fisse)
  const GRUPPI = varianti.map(v => Array.from({ length: FASI }, (_, k) => {
    // i vestiti si cuociono bianchi (giacca 1,0, pantaloni 0,62): il colore della persona li tinge
    const [gt, gf] = cuoci({ ...v, basso: true, giacca: 0xffffff, pantaloni: 0x9e9e9e, cappotto: true, colletto: true }, k / FASI * Math.PI * 2);
    const mt = new THREE.InstancedMesh(gt, mat, n), mf = new THREE.InstancedMesh(gf, mat, n);
    mt.castShadow = mf.castShadow = true; mt.count = mf.count = n; scena.add(mt); scena.add(mf);
    const Z = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < n; i++) { mt.setMatrixAt(i, Z); mf.setMatrixAt(i, Z); }
    return { mt, mf }; }));
  const C = new THREE.Color(), Z = new THREE.Matrix4().makeScale(0, 0, 0);
  const prima = new Int32Array(n).fill(-1);   // gruppo usato al fotogramma prima (per azzerarlo)
  function colore(i, col) { GRUPPI.forEach(fs => fs.forEach(({ mt }) => mt.setColorAt(i, C.set(col)))); }
  // mette la persona i con la matrice M, variante v, fase della camminata f (radianti)
  function metti(i, M, v, f) {
    const k = ((Math.floor(((f % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) / (Math.PI * 2) * FASI + 0.5)) % FASI), id = v * FASI + k;
    if (prima[i] >= 0 && prima[i] !== id) { const q = GRUPPI[Math.floor(prima[i] / FASI)][prima[i] % FASI]; q.mt.setMatrixAt(i, Z); q.mf.setMatrixAt(i, Z); }
    const q = GRUPPI[v][k]; q.mt.setMatrixAt(i, M); q.mf.setMatrixAt(i, M); prima[i] = id;
  }
  const fine = () => GRUPPI.forEach(fs => fs.forEach(({ mt, mf }) => { mt.instanceMatrix.needsUpdate = mf.instanceMatrix.needsUpdate = true; if (mt.instanceColor) mt.instanceColor.needsUpdate = true; }));
  return { colore, metti, fine };
}
