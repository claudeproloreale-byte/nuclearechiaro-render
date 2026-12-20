// Puntata 14 — DENTRO IL CORPO (dal lampo della B3 fino a «segnale» della B9). Fondo blu notte come le scene di atomi.
// v3 (note dell'autore sulla v2):
//   B3–B4  molecole d'acqua con gli IDROGENI ROSSI (sono protoni) e l'OSSIGENO BIANCO, sparse in modo uniforme sullo schermo
//          (niente molecole vicino alla mascotte nell'angolo); su «nucleo dell'idrogeno» la camera vola sull'idrogeno
//          rosso, che diventa il protone; su «protone» compare la freccia del momento magnetico
//   B5     il protone (più piccolo) scivola a sinistra; a destra compare la calamita a ferro di cavallo con le lettere N e S
//          sui poli; linee di campo compatte intorno al protone e fra i poli della calamita, con freccette quasi
//          impercettibili nel verso del campo (fuori dal magnete da N verso S); su «MOMENTO MAGNETICO» la freccia si illumina
//          (la scritta grande sta nel primo piano: scene/primopiano14.js)
//   B7     campo di protoni più piccoli e più radi; su «magnete» entrano i due blocchi del magnete con N (sinistra) e S
//          (destra) e le linee di campo fra i due; su «allineare» circa 1 su 7 si mette nel verso del campo, diventa giallo
//          e brilla; su «bastano» la camera va lontano (lucine gialle come una città di notte) e torna
//   B8     onda radio: la classica linea ondulata che attraversa la scena; i protoni gialli si capovolgono con una
//          PRECESSIONE (la punta della freccia gira su un cono che si apre), non di colpo
//   B9     tornano in fila allo stesso modo, girando; ognuno manda anelli luminosi (la loro onda radio)
import { THREE, V, clamp01, smooth, ramp, lerp, hash, win, backOut, std, basic, mesh, glow, glowTex, lights, track, addFade, gradientBg, setSeed, rnd } from '/comune/base.js';
import { W, H } from '/comune/base.js';
import { B, P, T_DENTRO, T_FUORI } from '../tempi.js';

export const T = {
  zoom: P('b4', 'nucleo') - 0.1, protone: P('b4', 'protone'), calamita: P('b4', 'calamita'),
  magnete2: P('mxnq0be85h865m', 'calamita'), momento: P('mxnq0be85h865m', 'MOMENTO'),
  indietro: B.b5[1] + 0.55, magnete: P('b6', 'magnete'), allinea: P('b6', 'allineare'), bastano: P('b6', 'bastano'),
  onda: P('b7', 'onda'), capovolge: P('b7', 'capovolgere'),
  tornano: P('mxnpugll7c6os4', 'tornano'), emettono: P('mxnpugll7c6os4', 'emettono'), radio: P('mxnpugll7c6os4', 'radio'),
};
const OH = 0.42, HA = 52 * Math.PI / 180;
const RP = 0.2;                       // protone grande (= idrogeno delle molecole)
const SG = 0.8;                       // i protoni del campo sono l'80 % del protone grande
const LF = 0.3, LP = 0.11, RF = 0.022, RPU = 0.065;   // freccia più corta della v2 (nota sulla v2)
const XP = -0.55, XC = 0.62;          // B5: protone a sinistra, calamita a destra
const COL_FRECCIA = 0xe8f4ff, COL_LINEE = 0x9fd4ff;

function freccia(parent, s = 1) {
  const g = new THREE.Group(); parent.add(g);
  const m = std(COL_FRECCIA, { roughness: 0.35, emissive: COL_FRECCIA, emissiveIntensity: 0.25 });
  const a = mesh(new THREE.CylinderGeometry(RF * s, RF * s, LF * s, 14), m, g, V(LF * s / 2, 0, 0)); a.rotation.z = -Math.PI / 2;
  const p = mesh(new THREE.ConeGeometry(RPU * s, LP * s, 18), m, g, V(LF * s + LP * s / 2, 0, 0)); p.rotation.z = -Math.PI / 2;
  return { g, m };
}
// una linea di campo come tubo sottile, con una freccetta quasi impercettibile, nel verso dei punti
const _fq = new THREE.Quaternion();
function lineaCampo(parent, pts, mat, frecce = [0.5]) {
  const curva = new THREE.CatmullRomCurve3(pts);
  mesh(new THREE.TubeGeometry(curva, 80, 0.008, 6), mat, parent);
  frecce.forEach(u => { const c = mesh(new THREE.ConeGeometry(0.022, 0.06, 10), mat, parent, curva.getPointAt(u));
    c.quaternion.copy(_fq.setFromUnitVectors(V(0, 1, 0), curva.getTangentAt(u).normalize())); });
}
// linee di un dipolo nel piano xy, asse lungo x: r = k sin²θ (escono dalla punta della freccia, +x, e rientrano dalla coda)
function lineeDipolo(parent, ks, mat) {
  ks.forEach(k => [1, -1].forEach(sd => {
    const pts = []; for (let i = 3; i <= 57; i++) { const th = i / 60 * Math.PI, r = k * Math.sin(th) ** 2; pts.push(V(r * Math.cos(th), sd * r * Math.sin(th), 0)); }
    lineaCampo(parent, pts, mat);
  }));
}
function lettera(ch, col, size = 0.2) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.font = '700 104px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(ch, 64, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(size, size), basic(0xffffff, { map: t, transparent: true }));
}

export function creaCorpo() {
  setSeed(1402);
  const scene = new THREE.Scene(); gradientBg(scene, 0x121a40, 0x2a3c78); lights(scene, 1.0);
  const camera = new THREE.PerspectiveCamera(45, W / H, 0.05, 400); addFade(camera); scene.add(camera);

  // ---- camera: [t, px, py, pz, lx, ly, lz]
  const cam = track([
    [T_DENTRO, [0.6, 0.4, 7.5, 0.2, 0.1, 0]], [T.zoom, [0.4, 0.1, 6.2, 0.05, -0.05, 0]], [T.protone + 0.2, [0, -0.2, 3.0, 0, -0.2, 0]],
    [T.magnete2 - 0.5, [0, -0.22, 3.1, 0, -0.22, 0]], [T.magnete2 + 0.4, [0.03, -0.15, 4.6, 0.03, -0.15, 0]], [T.indietro, [0.03, -0.15, 4.8, 0.03, -0.15, 0]],
    [B.b6[0] + 1.0, [0, 0.4, 15.0, 0, 0.4, 0]], [T.bastano - 0.1, [0, 0.4, 14.6, 0, 0.4, 0]], [T.bastano + 1.1, [0, 0.0, 70, 0, 0.0, 0]],
    [B.b7[0] + 0.1, [0, 0.0, 70, 0, 0.0, 0]], [B.b7[0] + 1.2, [0, 0.4, 14.8, 0, 0.4, 0]], [B.b7[1], [0, 0.4, 14.5, 0, 0.4, 0]],
    [T.tornano, [0, 0.4, 14.2, 0, 0.4, 0]], [T_FUORI, [0, 0.4, 13.6, 0, 0.4, 0]],
  ]);
  const camAt = t => { const c = cam(t); camera.position.set(c[0], c[1], c[2]); camera.lookAt(c[3], c[4], c[5]); camera.updateMatrixWorld(); };

  // ---- molecole d'acqua: idrogeni rossi (protoni), ossigeno bianco (nota v2). La prima ha un idrogeno nell'origine.
  const molO = std(0xf0f3f7, { roughness: 0.5, transparent: true, opacity: 1 });
  const molH = std(0xf06a52, { roughness: 0.5, emissive: 0xf06a52, emissiveIntensity: 0.12, transparent: true, opacity: 1 });
  const MOLS = [];
  function molecola(c, a, rz) {
    const g = new THREE.Group(); g.position.copy(c); g.rotation.set(rz * 0.7, rz, a); scene.add(g);
    mesh(new THREE.SphereGeometry(0.32, 24, 18), molO, g);
    const hs = [-1, 1].map(sd => mesh(new THREE.SphereGeometry(RP, 20, 14), molH, g, V(Math.cos(sd * HA) * OH, Math.sin(sd * HA) * OH, 0)));
    MOLS.push({ g, c: c.clone(), ph: rnd() * 6.28, hs }); return g;
  }
  const targetG = molecola(V(-Math.cos(HA) * OH, -Math.sin(HA) * OH, 0), 0, 0); targetG.rotation.set(0, 0, 0);
  const targetH = MOLS[0].hs[1];
  targetH.material = std(0xf06a52, { roughness: 0.5, emissive: 0xf06a52, emissiveIntensity: 0.12 });   // non sbiadisce: diventa il protone
  // distribuzione uniforme sullo schermo (nota v2: c'era un buco in alto): griglia con un po' di caso, vista dalla camera
  // di inizio scena; niente molecole in basso a destra vicino alla mascotte (nota v2), né sopra l'idrogeno bersaglio
  camAt(T_DENTRO + 0.6);
  { const NC = 4, NR = 7, ray = new THREE.Vector3();
    for (let r = 0; r < NR; r++) for (let cI = 0; cI < NC; cI++) for (let k = 0; k < 1; k++) {
      const nx = -1 + (cI + 0.15 + 0.7 * rnd()) / NC * 2, ny = -1 + (r + 0.15 + 0.7 * rnd()) / NR * 2;
      if (nx > -0.05 && ny < -0.3) continue;
      if (Math.hypot(nx, ny * 0.6) < 0.22) continue;
      const dist = lerp(7.0, 15.0, rnd());   // dietro il piano del bersaglio: niente palle enormi davanti durante lo zoom
      ray.set(nx, ny, 0.5).unproject(camera).sub(camera.position).normalize();
      const c = camera.position.clone().addScaledVector(ray, dist);
      if (c.length() < 2.6 || MOLS.some(m => m.c.distanceTo(c) < 1.4)) continue;   // lontano dal bersaglio: lo zoom non ci passa in mezzo
      molecola(c, rnd() * 6.28, rnd() * 6.28);
    } }

  // molecola indicata dall'etichetta «acqua · H₂O» (nota v3): quella più vicina a sinistra, a metà altezza, vista dalla camera della B3
  camAt(18.3); let indicata = MOLS[1], dmin = 9;
  MOLS.forEach((m, i) => { if (i === 0) return; const q = m.c.clone().project(camera); const d = Math.hypot(q.x + 0.55, q.y - 0.0); if (d < dmin && q.z < 1) { dmin = d; indicata = m; } });

  // ---- il protone grande (B4–B5) con la sua freccia, le linee di campo e la calamita
  const protoneM = std(0xf06a52, { roughness: 0.5, emissive: 0xf06a52, emissiveIntensity: 0.12 });
  const pro = new THREE.Group(); scene.add(pro);
  const sferaP = mesh(new THREE.SphereGeometry(RP, 32, 24), protoneM, pro);
  const fP = freccia(pro);
  const alone = glow(0xffe08a, pro, 1.1);
  const lineeM = basic(COL_LINEE, { transparent: true, opacity: 0, depthWrite: false });
  const lineeP = new THREE.Group(); pro.add(lineeP); lineeDipolo(lineeP, [0.32, 0.46, 0.62], lineeM);   // compatte (nota v2)
  // calamita a ferro di cavallo, apertura in basso: N a sinistra (punta rossa), S a destra (punta blu); linee fra i poli
  const cal = new THREE.Group(); scene.add(cal); cal.position.set(XC, 0.05, 0);
  { const shape = new THREE.Shape(); const R1 = 0.42, R0_ = 0.2, Lg = 0.35;
    shape.moveTo(-R1, -Lg); shape.lineTo(-R1, 0); shape.absarc(0, 0, R1, Math.PI, 0, true); shape.lineTo(R1, -Lg); shape.lineTo(R0_, -Lg); shape.lineTo(R0_, 0);
    shape.absarc(0, 0, R0_, 0, Math.PI, false); shape.lineTo(-R0_, -Lg); shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.18, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 24 }); geo.translate(0, 0, -0.09);
    mesh(geo, std(0xb9c2cc, { roughness: 0.35, metalness: 0.6 }), cal);
    [[-1, 0xe0433a, 'N'], [1, 0x3f6fd8, 'S']].forEach(([sd, col, L]) => { mesh(new THREE.BoxGeometry(0.25, 0.2, 0.25), std(col, { roughness: 0.4 }), cal, V(sd * 0.31, -0.45, 0));
      const l = lettera(L, '#ffffff', 0.19); l.position.set(sd * 0.31, -0.45, 0.13); cal.add(l); });
    // linee fra i poli: escono da N, girano sotto e rientrano in S (freccette verso destra)
    [0.18, 0.32, 0.48].forEach((k, i) => { const pts = []; const a = 0.31 + 0.05 * i;
      for (let j = 0; j <= 40; j++) { const th = Math.PI - j / 40 * Math.PI; pts.push(V(Math.cos(th) * a, -0.55 - Math.sin(th) * k * 1.2, 0)); }
      lineaCampo(cal, pts, lineeM); }); }
  cal.scale.setScalar(0.65);

  // ---- il campo di protoni (B7–B9): più piccoli e più radi (nota v2); il protone grande diventa la cella (0, 0)
  const CELLE = []; const NX = 2, NY = 6, DX = 1.0, DY = 1.15;
  for (let i = -NX; i <= NX; i++) for (let j = -NY; j <= NY; j++) {
    if (i === 0 && j === 0) continue;
    const c = V(i * DX + (j % 2 ? 0.25 : -0.1) + (hash(i * 7.1 + j * 3.3) - 0.5) * 0.2, j * DY + (hash(i * 1.9 + j * 5.7) - 0.5) * 0.2, (hash(i * 2.3 + j * 1.1) - 0.5) * 0.5);
    CELLE.push({ c, a0: hash(i * 9.7 + j * 2.9) * 6.28, ph: hash(i * 4.1 + j * 8.3) * 6.28, giallo: false });
  }
  CELLE.forEach((p, i) => { if (hash(i * 13.37) < 0.15) p.giallo = true; });
  CELLE.push({ c: V(0, 0, 0), a0: 0.35, ph: 0, giallo: true, grande: true });
  const GIALLI = CELLE.filter(p => p.giallo);
  GIALLI.forEach((p, k) => { p.ord = k; p.tRit = T.tornano + 0.05 + (T.emettono - T.tornano - 0.3) * hash(k * 5.3 + 1); p.phi = hash(k * 3.9) * 6.28; });
  const N = CELLE.length;
  const sfere = new THREE.InstancedMesh(new THREE.SphereGeometry(RP * SG, 18, 14), protoneM, N);
  const aste = new THREE.InstancedMesh(new THREE.CylinderGeometry(RF * SG, RF * SG, LF * SG, 8).rotateZ(-Math.PI / 2).translate(LF * SG / 2, 0, 0), std(0xffffff, { roughness: 0.35, emissive: 0xffffff, emissiveIntensity: 0.15 }), N);
  const punte = new THREE.InstancedMesh(new THREE.ConeGeometry(RPU * SG, LP * SG, 12).rotateZ(-Math.PI / 2).translate(LF * SG + LP * SG / 2, 0, 0), std(0xffffff, { roughness: 0.35, emissive: 0xffffff, emissiveIntensity: 0.15 }), N);
  scene.add(sfere, aste, punte);
  const BIANCO = new THREE.Color(COL_FRECCIA), GIALLO = new THREE.Color(0xffd23a);
  for (let i = 0; i < N; i++) { aste.setColorAt(i, BIANCO); punte.setColorAt(i, BIANCO); }
  // aura gialla sui protoni allineati (nota v2) e campo lontano per la «città di notte»
  const lucM = new THREE.PointsMaterial({ map: glowTex, color: 0xffd860, size: 1.0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const lucGeo = new THREE.BufferGeometry(); lucGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(GIALLI.length * 3), 3));
  const luci = new THREE.Points(lucGeo, lucM); scene.add(luci);
  const aure = GIALLI.map(() => { const s = glow(0xffe08a, scene, 0.95); s.material.opacity = 0; return s; });   // stessa aura del protone grande su tutti i gialli (nota v3)
  const lontani = (() => { const pos = [], col = []; setSeed(1403);
    for (let i = -55; i <= 55; i++) for (let j = -80; j <= 80; j++) {   // anche le celle vicine: prima nello zoom restava un buco (nota v3)
      const g = rnd() < 0.15; pos.push(i * DX + (rnd() - 0.5) * 0.3, j * DY + (rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.5);
      const c = g ? new THREE.Color(0xffd860) : new THREE.Color(0xf06a52).multiplyScalar(0.5); col.push(c.r, c.g, c.b); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const m = new THREE.PointsMaterial({ map: glowTex, size: 0.9, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    const p = new THREE.Points(geo, m); scene.add(p); return p; })();
  // anelli dell'onda radio che i protoni rimandano (B9)
  const anelliM = []; const ringGeo = new THREE.RingGeometry(0.92, 1.0, 48);
  for (let k = 0; k < 60; k++) { const m = mesh(ringGeo, basic(0x8fd8ff, { transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), scene); m.visible = false; anelliM.push(m); }
  // i due blocchi del magnete ai lati, con N e S (nota v2), e le linee di campo fra i due con le freccette verso S
  const XB = 2.6, LB = 2.4;
  const blocchi = [[-1, 'N', 0xe0433a], [1, 'S', 0x3f6fd8]].map(([sd, L, col]) => { const g = new THREE.Group(); scene.add(g);
    mesh(new THREE.BoxGeometry(LB, 22, 2.6), std(0x8e9aab, { roughness: 0.35, metalness: 0.45 }), g);
    mesh(new THREE.BoxGeometry(0.16, 22.2, 2.7), std(col, { roughness: 0.4, emissive: col, emissiveIntensity: 0.35 }), g, V(-sd * (LB / 2 + 0.02), 0, 0));   // sporge un po': prima le facce coincidevano e sfarfallavano (nota v3)
    [-3.6, -1.2, 1.2, 3.6].forEach(y => { const l = lettera(L, '#ffffff', 0.45); l.position.set(-sd * (LB / 2 - 0.27), y, 1.32); g.add(l); });   // N e S leggibili sulla striscia visibile
    return { g, sd }; });
  const lineeB = new THREE.Group(); scene.add(lineeB); const lineeBM = basic(COL_LINEE, { transparent: true, opacity: 0, depthWrite: false });
  for (let y = -6.2; y <= 6.3; y += 1.15) lineaCampo(lineeB, [V(-XB, y + 0.55, -0.45), V(0, y + 0.55, -0.45), V(XB, y + 0.55, -0.45)], lineeBM, [0.2, 0.5, 0.8]);
  // onda radio (B8): la classica linea ondulata (nota v2), quattro righe che attraversano la scena da sinistra a destra
  const ondaM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { fronte: { value: -10 }, k: { value: 0 }, tt: { value: 0 } },
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float fronte, k, tt; varying vec2 vP;
      void main(){ float a = 0.0;
        for (int i = 0; i < 4; i++) { float y0 = -4.6 + float(i) * 3.1; float s = y0 + 0.45 * sin(5.0 * vP.x - 14.0 * tt);
          float d = abs(vP.y - s); a = max(a, smoothstep(0.07, 0.0, d) + 0.35 * smoothstep(0.3, 0.0, d)); }
        float env = exp(-pow((vP.x - fronte) / 2.2, 2.0)) * step(vP.x, fronte + 0.15);
        gl_FragColor = vec4(0.5, 0.85, 1.0, a * env * k); }` });
  const onda = mesh(new THREE.PlaneGeometry(16, 16), ondaM, scene, V(0, 0.4, 0.6));

  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _v = new THREE.Vector3(), _d = new THREE.Vector3(), XA = V(1, 0, 0);

  // verso della freccia di un protone. Non allineati: nel piano, a caso e oscillanti. Gialli: si allineano (+x, verso il campo),
  // poi si capovolgono e tornano con una PRECESSIONE: θ (apertura dal verso del campo) va da ~0 a ~π e ritorno, φ gira (nota v2)
  function verso(p, t, tn, out) {
    const a = p.a0 + 0.35 * Math.sin(tn * 1.3 + p.ph) + 0.2 * Math.sin(tn * 2.9 + p.ph * 2);
    if (!p.giallo) return out.set(Math.cos(a), Math.sin(a), 0);
    const d0 = 0.05 * hash(p.ord * 3.1), al = smooth(ramp(t, T.allinea + d0, T.allinea + 0.4 + d0));
    const th0 = 0.14 + 0.04 * Math.sin(tn * 1.7 + p.ph), ph = p.phi + tn * 9.0;
    if (al < 1) { const a0 = ((a % 6.283) + 6.283) % 6.283; const da = a0 > Math.PI ? a0 - 6.283 : a0; const aa = da * (1 - al);
      const tP = th0 * al; return out.set(Math.cos(aa) * Math.cos(tP), Math.sin(aa) + Math.sin(tP) * Math.cos(ph) * al, Math.sin(tP) * Math.sin(ph) * al).normalize(); }
    const tF = T.capovolge - 0.45 + 0.7 * clamp01((p.c.x + 2.6) / 5.2);     // quando l'onda passa sul protone
    const fl = smooth(ramp(t, tF, tF + 1.0)), rt = smooth(ramp(t, p.tRit, p.tRit + 1.1));
    const th = th0 + (Math.PI - 2 * th0) * (fl - rt);
    return out.set(Math.cos(th), Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph));
  }

  function aggiorna(tn, t) {
    camAt(t);
    // molecole: fluttuano; dopo lo zoom resta solo l'idrogeno bersaglio, che è il protone
    const fm = 1 - smooth(ramp(t, T.protone - 0.5, T.protone + 0.3));
    MOLS.forEach((m, i) => { m.g.visible = i === 0 ? t < T.indietro : fm > 0.01; if (i === 0) return;
      m.g.position.set(m.c.x + 0.15 * Math.sin(tn * 0.5 + m.ph), m.c.y + 0.15 * Math.cos(tn * 0.4 + m.ph), m.c.z); m.g.rotation.z = m.ph + tn * 0.25; });
    molO.opacity = fm; molH.opacity = fm; MOLS[0].hs[0].visible = fm > 0.01; MOLS[0].g.children[0].visible = fm > 0.01;
    // il protone grande: è l'idrogeno bersaglio; nella B5 scivola a sinistra; poi torna al centro e diventa una cella del campo
    const xs = lerp(0, XP, smooth(ramp(t, T.magnete2 - 0.3, T.magnete2 + 0.35))) * (1 - smooth(ramp(t, T.indietro, T.indietro + 0.9)));
    const sc = lerp(1, SG, smooth(ramp(t, T.indietro, T.indietro + 0.9)));
    targetH.visible = t < T.protone - 0.05;
    pro.visible = t >= T.protone - 0.05; pro.position.set(xs, 0, 0); sferaP.scale.setScalar(sc);
    const vf = backOut(ramp(t, T.protone - 0.05, T.protone + 0.35));
    if (t < T.indietro) _d.set(Math.cos(0.08 * Math.sin(tn * 1.6)), Math.sin(0.08 * Math.sin(tn * 1.6)), 0); else verso(CELLE[N - 1], t, tn, _d);
    fP.g.quaternion.setFromUnitVectors(XA, _d); fP.g.scale.setScalar(Math.max(0.001, vf * sc));
    const gialloP = smooth(ramp(t, T.allinea, T.allinea + 0.35));
    fP.m.color.copy(BIANCO).lerp(GIALLO, gialloP); fP.m.emissive.copy(fP.m.color);
    fP.m.emissiveIntensity = 0.25 + 0.9 * win(t, T.momento, T.indietro, 0.3) + 0.4 * gialloP;
    alone.material.opacity = 0.7 * win(t, T.momento, T.indietro, 0.3) + 0.45 * gialloP * (t < T_FUORI ? 1 : 0);
    alone.position.copy(_d).multiplyScalar(0.2 * sc);
    // calamita e linee
    const vc = win(t, T.magnete2 - 0.2, T.indietro - 0.2, 0.4);
    cal.visible = vc > 0.01; cal.scale.setScalar(0.65 * Math.max(0.001, backOut(ramp(t, T.magnete2 - 0.2, T.magnete2 + 0.25)) * (1 - smooth(ramp(t, T.indietro - 0.5, T.indietro)))));
    cal.rotation.z = 0.04 * Math.sin(tn * 1.2);
    lineeM.opacity = 0.75 * win(t, T.magnete2 + 0.3, T.indietro - 0.2, 0.4); lineeP.visible = lineeM.opacity > 0.01;
    lineeP.quaternion.copy(fP.g.quaternion);
    // campo di protoni
    const lon = smooth(ramp(t, T.bastano, T.bastano + 0.9)) * (1 - smooth(ramp(t, B.b7[0] + 0.1, B.b7[0] + 1.0)));
    sfere.visible = aste.visible = punte.visible = t > T.indietro && lon < 0.97;
    [aste.material, punte.material].forEach(m => { m.transparent = lon > 0.001; m.opacity = 1 - lon; m.depthWrite = lon < 0.001; });
    protoneM.transparent = lon > 0.001; protoneM.opacity = 1 - lon; protoneM.depthWrite = lon < 0.001;
    const pts = lucGeo.attributes.position.array; let gi = 0;
    CELLE.forEach((p, i) => {
      if (p.grande) { _s.setScalar(0.0001); _m.compose(p.c, _q.identity(), _s); sfere.setMatrixAt(i, _m); aste.setMatrixAt(i, _m); punte.setMatrixAt(i, _m); }
      else {
        const s0 = Math.max(0.001, backOut(ramp(t, T.indietro + 0.3 * hash(i * 2.2), T.indietro + 0.6 + 0.3 * hash(i * 2.2))));
        _p.copy(p.c); _p.x += 0.04 * Math.sin(tn * 0.9 + p.ph); _p.y += 0.04 * Math.cos(tn * 0.8 + p.ph);
        // regola del canale: niente dietro la mascotte nell'angolo (in basso a destra)
        _v.copy(_p).project(camera); const kc = smooth(clamp01((Math.hypot(_v.x - 0.62, (_v.y + 0.8) * 1.6) - 0.26) / 0.12));
        _s.setScalar(Math.max(0.001, s0 * kc)); _m.compose(_p, _q.identity(), _s); sfere.setMatrixAt(i, _m);
        verso(p, t, tn, _d); _q.setFromUnitVectors(XA, _d); _m.compose(_p, _q, _s); aste.setMatrixAt(i, _m); punte.setMatrixAt(i, _m);
        if (p.giallo) { const cc = BIANCO.clone().lerp(GIALLO, smooth(ramp(t, T.allinea, T.allinea + 0.35))); aste.setColorAt(i, cc); punte.setColorAt(i, cc); }
      }
      if (p.giallo) { pts[gi * 3] = p.c.x; pts[gi * 3 + 1] = p.c.y; pts[gi * 3 + 2] = p.c.z + 0.2; gi++; }
    });
    sfere.instanceMatrix.needsUpdate = aste.instanceMatrix.needsUpdate = punte.instanceMatrix.needsUpdate = true;
    if (aste.instanceColor) aste.instanceColor.needsUpdate = true; if (punte.instanceColor) punte.instanceColor.needsUpdate = true;
    lucGeo.attributes.position.needsUpdate = true;
    lucM.opacity = (0.75 + 0.15 * Math.sin(tn * 3)) * smooth(ramp(t, T.allinea + 0.2, T.allinea + 0.6)) * (t < T_FUORI ? 1 : 0) * (1 - 0.4 * lon);
    lucM.size = 0.9 + 2.5 * lon;
    const va = 0.45 * gialloP * (t < T_FUORI ? 1 : 0) * (1 - lon) * (0.85 + 0.15 * Math.sin(tn * 3));
    GIALLI.forEach((p, k) => { const s = aure[k]; if (p.grande) { s.material.opacity = 0; return; } s.position.set(p.c.x, p.c.y, p.c.z + 0.05); s.material.opacity = va; s.scale.setScalar(0.95 * SG); });
    lontani.material.opacity = 0.9 * lon; lontani.visible = lon > 0.01; lontani.material.size = 0.9 + 1.6 * lon;
    // blocchi del magnete con N e S, e linee di campo fra i due
    const vb = smooth(ramp(t, T.magnete - 0.1, T.magnete + 0.8)) * (1 - smooth(ramp(t, T.bastano, T.bastano + 0.45))) + smooth(ramp(t, B.b7[0] + 0.4, B.b7[0] + 1.1));
    blocchi.forEach(({ g, sd }) => { g.visible = t > T.magnete - 0.2 && vb > 0.01; g.position.set(sd * lerp(11, XB + LB / 2, vb), 0.4, 0); });
    lineeBM.opacity = 0.45 * smooth(ramp(t, T.magnete + 0.6, T.magnete + 1.3)) * (1 - smooth(ramp(t, T.bastano, T.bastano + 0.4))) + 0.45 * smooth(ramp(t, B.b7[0] + 0.9, B.b7[0] + 1.4));
    lineeB.visible = lineeBM.opacity > 0.01;
    // onda radio
    const uo = ramp(t, T.onda - 0.15, T.capovolge + 0.9);
    onda.visible = uo > 0 && uo < 1; ondaM.uniforms.fronte.value = lerp(-7, 9, uo); ondaM.uniforms.k.value = Math.sin(Math.PI * Math.min(1, uo * 1.4)); ondaM.uniforms.tt.value = tn;
    // anelli: ogni giallo che torna manda un anello, poi altri finché «emettono una loro onda radio»
    anelliM.forEach(m => { m.visible = false; });
    let ai = 0;
    GIALLI.forEach((p, k) => {
      const tt = [p.tRit + 0.9]; for (let e = T.emettono + 0.15 * hash(k * 1.7); e < T_FUORI; e += 0.9) tt.push(e);
      tt.forEach(te => { const u = (t - te) / 1.1; if (u < 0 || u > 1 || ai >= anelliM.length) return;
        const m = anelliM[ai++]; m.visible = true; m.position.set(p.c.x, p.c.y, p.c.z + 0.05); m.scale.setScalar(0.25 + 0.8 * u); m.material.opacity = 0.8 * (1 - u); });
    });
  }
  // posizione sullo schermo (0..1, dall'alto) della molecola indicata, per l'etichetta del primo piano
  const _e = new THREE.Vector3();
  function puntoAcqua() { _e.copy(indicata.g.position).project(camera); return [(_e.x + 1) / 2, (1 - _e.y) / 2]; }
  return { scene, camera, aggiorna, T, puntoAcqua };
}
