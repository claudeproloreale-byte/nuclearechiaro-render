// Puntata 9 — PISCINA DEL COMBUSTIBILE (B9–B10), in sezione come una casa delle bambole: l'edificio accanto alla cupola
// senza la parete davanti; la vasca è tagliata davanti e si vede l'acqua di lato.
//   B9 (36,0–41,0): un elemento di combustibile appena uscito dal reattore arriva sott'acqua dal canale di trasferimento
//                   (a sinistra), appeso all'asta del carroponte, ed è calato nella rastrelliera sul fondo. È caldo (bagliore
//                   arancione, bollicine) e intorno agli elementi c'è il bagliore azzurro dell'effetto Čerenkov.
//                   (Il combustibile usato si sposta sempre sott'acqua: non esce mai all'aria.)
//   B10 (41,5–45,5): la camera si avvicina; onde di radiazione partono dagli elementi e si spengono salendo nell'acqua;
//                   l'omino della puntata 7, con il casco giallo, cammina tranquillo sul bordo della vasca.
import { THREE, W, H, V, clamp01, smooth, ramp, lerp, hash, track, std, basic, mesh, bar, glow, gradientBg, lights, addFade, setSeed, rnd } from '/comune/base.js';
import { creaOmino } from './oggetti.js';

export const ARRIVA = [36.6, 38.8], CALA = [38.9, 40.6], ONDE = [42.0, 45.8], CAMMINA = [41.9, 45.6];
const PW = 5.2, PD = 2.6, PH = 5.0;            // vasca: larghezza (x), profondità (z), altezza dell'acqua (y da −PH a 0)
const CELL = 0.62, RACK_H = 1.25, NX = 7, NZ = 3;

function grigliaTex(base, linea, nx, ny, w = 512, h = 512, rumore = 0) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  if (rumore) { setSeed(55); for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(0,0,0,${0.025 * rnd()})`; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 6, 2 + rnd() * 6); } }
  g.strokeStyle = linea; g.lineWidth = 3;
  for (let i = 0; i <= nx; i++) { g.beginPath(); g.moveTo(i * w / nx, 0); g.lineTo(i * w / nx, h); g.stroke(); }
  for (let j = 0; j <= ny; j++) { g.beginPath(); g.moveTo(0, j * h / ny); g.lineTo(w, j * h / ny); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

// elemento di combustibile: fascio 6×6 di barrette, 4 griglie, testa e piede; altezza 1,8, lato 0,42
function creaElemento(rodM) {
  const g = new THREE.Group(), steel = std(0xc8d2de, { metalness: 0.6, roughness: 0.3 }), S = 0.42, L = 1.8;
  const rods = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.024, 0.024, L - 0.24, 10), rodM, 36); g.add(rods);
  { const m = new THREE.Matrix4(); let k = 0; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { m.makeTranslation(-0.175 + i * 0.07, 0, -0.175 + j * 0.07); rods.setMatrixAt(k++, m); } }
  [-0.6, -0.2, 0.2, 0.6].forEach(y => { [-1, 1].forEach(s => { mesh(new THREE.BoxGeometry(S, 0.06, 0.012), steel, g, V(0, y, s * S / 2)); mesh(new THREE.BoxGeometry(0.012, 0.06, S), steel, g, V(s * S / 2, y, 0)); }); });
  mesh(new THREE.BoxGeometry(S + 0.02, 0.1, S + 0.02), steel, g, V(0, L / 2 - 0.08, 0));
  [-1, 1].forEach(s => mesh(new THREE.BoxGeometry(0.04, 0.12, S), steel, g, V(s * 0.17, L / 2 + 0.02, 0)));   // maniglia della testa
  mesh(new THREE.BoxGeometry(S + 0.02, 0.1, S + 0.02), steel, g, V(0, -L / 2 + 0.08, 0));
  [-1, 1].forEach(a => [-1, 1].forEach(b => mesh(new THREE.BoxGeometry(0.05, 0.08, 0.05), steel, g, V(a * 0.17, -L / 2 - 0.02, b * 0.17))));
  return g;
}

export function creaPiscina() {
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, W / H, 0.05, 200); scene.add(cam); addFade(cam);
  gradientBg(scene, 0x3a4a66, 0x1a2234);
  lights(scene, 0.9);
  { const p = new THREE.PointLight(0xffffff, 45); p.position.set(0, 4, 8); scene.add(p); }
  const concrete = std(0xffffff, { map: grigliaTex('#cfd4dc', 'rgba(120,130,145,0.55)', 4, 3, 512, 512, 1), roughness: 0.92 });
  const concreteCut = std(0xa9b0bc, { roughness: 0.95 });
  const liner = std(0xffffff, { map: grigliaTex('#b9c7d6', 'rgba(90,110,135,0.5)', 10, 10), roughness: 0.4, metalness: 0.3 });
  const yellowM = std(0xffc928, { roughness: 0.5 }), railM = std(0xffc928, { roughness: 0.45, metalness: 0.2 }), steel = std(0xa8b4c4, { metalness: 0.55, roughness: 0.35 }), blueM = std(0x3a64b8, { roughness: 0.5 });
  // ---------------- edificio: pavimento intorno alla vasca, pareti di dietro e di sinistra, travi del tetto
  const FL = 0.35;   // spessore del solaio
  const floor = (x0, x1, z0, z1) => { mesh(new THREE.BoxGeometry(x1 - x0, FL, z1 - z0), concrete, scene, V((x0 + x1) / 2, -FL / 2, (z0 + z1) / 2)); };
  const ZF = PD / 2 + 0.6;   // piano di taglio davanti
  floor(-PW / 2 - 2.6, -PW / 2, -PD / 2 - 2.4, ZF); floor(PW / 2, PW / 2 + 2.6, -PD / 2 - 2.4, ZF);
  floor(-PW / 2, PW / 2, -PD / 2 - 2.4, -PD / 2);
  // fascia gialla di sicurezza sul bordo della vasca
  mesh(new THREE.BoxGeometry(PW + 0.24, 0.012, 0.1), yellowM, scene, V(0, 0.006, -PD / 2 - 0.12));
  [-1, 1].forEach(s => mesh(new THREE.BoxGeometry(0.1, 0.012, ZF + PD / 2 + 0.12), yellowM, scene, V(s * (PW / 2 + 0.12), 0.006, (ZF - PD / 2 - 0.12) / 2)));
  // muri della vasca sotto il pavimento (sezione: pareti di fondo, di lato e il fondo; davanti tagliato)
  mesh(new THREE.BoxGeometry(PW + 1.2, 0.6, ZF + PD / 2 + 0.6), concrete, scene, V(0, -PH - 0.3 - 0.05, (ZF - PD / 2 - 0.6) / 2));
  mesh(new THREE.BoxGeometry(PW + 1.2, PH, 0.6), concrete, scene, V(0, -PH / 2, -PD / 2 - 0.3));
  [-1, 1].forEach(s => mesh(new THREE.BoxGeometry(0.6, PH, PD + 1.2), concrete, scene, V(s * (PW / 2 + 0.3), -PH / 2, 0)));
  // facce di taglio (più scure) davanti
  [-1, 1].forEach(s => mesh(new THREE.PlaneGeometry(0.6, PH + 0.35), concreteCut, scene, V(s * (PW / 2 + 0.3), -PH / 2 - 0.17 + 0.17, PD / 2 + 0.6 + 0.001)));
  mesh(new THREE.PlaneGeometry(PW + 1.2, 0.6), concreteCut, scene, V(0, -PH - 0.35, PD / 2 + 0.6 + 0.002));
  // rivestimento d'acciaio della vasca
  mesh(new THREE.PlaneGeometry(PW, PH), liner, scene, V(0, -PH / 2, -PD / 2 + 0.002));
  [-1, 1].forEach(s => { const m = mesh(new THREE.PlaneGeometry(PD + 1.2, PH), liner, scene, V(s * (PW / 2 - 0.002), -PH / 2, 0.6)); m.rotation.y = -s * Math.PI / 2; });
  { const m = mesh(new THREE.PlaneGeometry(PW, PD + 1.2), liner, scene, V(0, -PH + 0.002, 0.6)); m.rotation.x = -Math.PI / 2; }
  // canale di trasferimento sulla parete di sinistra (da qui arriva il combustibile dal reattore), con la paratoia alzata
  { const gate = mesh(new THREE.PlaneGeometry(0.9, 2.3), basic(0x0a2a55), scene, V(-PW / 2 + 0.004, -PH + 1.25, -0.1)); gate.rotation.y = Math.PI / 2;
    const fr = std(0x6f7c93, { metalness: 0.5, roughness: 0.4 });
    [[0, 1.2, 0.95, 0.08], [0.47, 0, 0.08, 2.4], [-0.47, 0, 0.08, 2.4]].forEach(([dz, dy, w, h]) => { const m = mesh(new THREE.BoxGeometry(0.05, h, w), fr, scene, V(-PW / 2 + 0.02, -PH + 1.25 + dy, -0.1 + dz)); });
    mesh(new THREE.BoxGeometry(0.08, 0.5, 1.0), fr, scene, V(-PW / 2 + 0.05, -PH + 2.7, -0.1)); }
  // parete di fondo e di sinistra dell'edificio, con pilastri e una porta; travi del tetto
  const WALL_H = 4.6;
  mesh(new THREE.BoxGeometry(PW + 5.4, WALL_H, 0.3), concrete, scene, V(0, WALL_H / 2, -PD / 2 - 2.4 - 0.15));
  mesh(new THREE.BoxGeometry(0.3, WALL_H, PD + 3.6), concrete, scene, V(-PW / 2 - 2.6 - 0.15, WALL_H / 2, -0.6));
  for (let i = 0; i < 5; i++) mesh(new THREE.BoxGeometry(0.32, WALL_H, 0.25), std(0xbcc3cd, { roughness: 0.9 }), scene, V(-PW / 2 - 2.2 + i * (PW + 4.4) / 4, WALL_H / 2, -PD / 2 - 2.25));
  mesh(new THREE.BoxGeometry(0.9, 1.8, 0.05), blueM, scene, V(PW / 2 + 1.5, 0.9, -PD / 2 - 2.24));
  mesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), std(0xdfe4ea), scene, V(PW / 2 + 1.85, 0.9, -PD / 2 - 2.2));
  // luci al soffitto
  for (let i = 0; i < 3; i++) { mesh(new THREE.BoxGeometry(1.1, 0.06, 0.25), basic(0xe8e2d0), scene, V(-2.2 + i * 2.2, WALL_H - 0.3, -1.2)); const gl = glow(0xfff2c8, scene, 1.2); gl.position.set(-2.2 + i * 2.2, WALL_H - 0.35, -1.1); gl.material.opacity = 0.12; }
  // ringhiera gialla sul bordo di dietro e sui lati
  const rail = (a, b) => { const d = b.clone().sub(a), n = Math.max(2, Math.round(d.length() / 0.7));
    for (let i = 0; i <= n; i++) bar(a.clone().lerp(b, i / n), a.clone().lerp(b, i / n).add(V(0, 0.55, 0)), 0.02, railM, scene);
    bar(a.clone().add(V(0, 0.55, 0)), b.clone().add(V(0, 0.55, 0)), 0.025, railM, scene); bar(a.clone().add(V(0, 0.28, 0)), b.clone().add(V(0, 0.28, 0)), 0.016, railM, scene); };
  rail(V(-PW / 2 - 0.25, 0, -PD / 2 - 0.25), V(PW / 2 + 0.25, 0, -PD / 2 - 0.25));
  [-1, 1].forEach(s => rail(V(s * (PW / 2 + 0.25), 0, -PD / 2 - 0.25), V(s * (PW / 2 + 0.25), 0, PD / 2 + 0.6)));
  // scaletta dentro la vasca, sulla parete di destra
  { const x = PW / 2 - 0.12, z = -0.6; [-0.2, 0.2].forEach(dz => bar(V(x, 0.6, z + dz), V(x, -2.2, z + dz), 0.018, steel, scene)); for (let i = 0; i < 9; i++) bar(V(x, 0.3 - i * 0.28, z - 0.2), V(x, 0.3 - i * 0.28, z + 0.2), 0.014, steel, scene); }
  // ---------------- carroponte: due rotaie sulle mensole, ponte, carrello e asta telescopica con la pinza
  const CY = 3.6;
  [-1, 1].forEach(s => { mesh(new THREE.BoxGeometry(PW + 4, 0.18, 0.2), steel, scene, V(0, CY, s * 1.35 - 0.4)); for (let i = 0; i < 5; i++) mesh(new THREE.BoxGeometry(0.15, 0.4, 0.3), std(0xbcc3cd), scene, V(-PW / 2 - 1.6 + i * (PW + 3.2) / 4, CY - 0.28, s * 1.35 - 0.4)); });
  const bridge = new THREE.Group(); bridge.position.set(0, CY + 0.2, -0.4); scene.add(bridge);
  [-0.3, 0.3].forEach(dz => mesh(new THREE.BoxGeometry(0.22, 0.32, 3.0), yellowM, bridge, V(dz, 0.06, 0)));
  [-1, 1].forEach(s => mesh(new THREE.BoxGeometry(0.9, 0.2, 0.35), std(0x2a2f3a), bridge, V(0, -0.04, s * 1.35)));
  mesh(new THREE.BoxGeometry(0.8, 0.12, 0.28), std(0x1a1d24), bridge, V(0, -0.18, 1.35));
  const trolley = new THREE.Group(); bridge.add(trolley);
  mesh(new THREE.BoxGeometry(0.9, 0.35, 0.7), std(0xe8604a, { roughness: 0.5 }), trolley, V(0, 0.34, 0));
  mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.7, 24), steel, trolley, V(0, 0.34, 0)).rotation.x = Math.PI / 2;
  const mastG = new THREE.Group(); trolley.add(mastG);   // asta: tre tubi telescopici; la pinza in fondo
  const mastParts = [0.09, 0.07, 0.055].map((r, i) => mesh(new THREE.CylinderGeometry(r, r, 1, 16), i === 0 ? steel : std(0xd4dbe4, { metalness: 0.6, roughness: 0.3 }), mastG));
  const grip = new THREE.Group(); mastG.add(grip);
  mesh(new THREE.BoxGeometry(0.42, 0.1, 0.42), steel, grip); [-1, 1].forEach(s => mesh(new THREE.BoxGeometry(0.05, 0.16, 0.2), steel, grip, V(s * 0.17, -0.1, 0)));
  // ---------------- rastrelliera sul fondo: celle quadrate con gli elementi dentro
  const rackM = std(0x8f9cb0, { metalness: 0.5, roughness: 0.4, emissive: 0x2a7fff, emissiveIntensity: 0.0 });
  const RX0 = -PW / 2 + 0.75, RZ0 = -PD / 2 + 0.55, RY = -PH + RACK_H / 2 + 0.1, EY = -PH + 0.1 + 0.9 + 0.06;   // EY: centro degli elementi (alti 1,8) appoggiati sul fondo
  const cells = [];
  for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) cells.push(V(RX0 + i * CELL, RY, RZ0 + j * CELL * 1.05));
  // pareti delle celle (lamiere) e piastra di base
  for (let i = 0; i <= NX; i++) mesh(new THREE.BoxGeometry(0.03, RACK_H, NZ * CELL * 1.05), rackM, scene, V(RX0 - CELL / 2 + i * CELL, RY, RZ0 - CELL / 2 + NZ * CELL * 1.05 / 2));
  for (let j = 0; j <= NZ; j++) mesh(new THREE.BoxGeometry(NX * CELL, RACK_H, 0.03), rackM, scene, V(RX0 - CELL / 2 + NX * CELL / 2, RY, RZ0 - CELL / 2 + j * CELL * 1.05));
  mesh(new THREE.BoxGeometry(NX * CELL + 0.1, 0.1, NZ * CELL * 1.05 + 0.1), rackM, scene, V(RX0 - CELL / 2 + NX * CELL / 2, -PH + 0.05, RZ0 - CELL / 2 + NZ * CELL * 1.05 / 2));
  const rodM = new THREE.MeshStandardMaterial({ color: 0xb9c4d2, metalness: 0.5, roughness: 0.35, emissive: 0x3a9cff, emissiveIntensity: 0.9 });
  const SLOT = cells[3 * NZ + 2];   // cella libera in prima fila, al centro: lì va il nuovo elemento
  const vecchi = cells.filter(c => c !== SLOT && hash(c.x * 7 + c.z * 3) < 0.82);
  vecchi.forEach(c => { const e = creaElemento(rodM); e.position.set(c.x, EY, c.z); scene.add(e); });
  // bagliore azzurro (Čerenkov) sopra le celle
  const cher = vecchi.map(c => { const s = glow(0x5ab4ff, scene, 1.4); s.position.set(c.x, EY + 0.6, c.z + 0.25); s.renderOrder = 10; return s; });
  const cherBig = glow(0x3a9cff, scene, 9); cherBig.position.set(0, -PH + 1.6, 0.6); cherBig.renderOrder = 10;
  // elemento nuovo: caldo, appeso alla pinza
  const hotM = new THREE.MeshStandardMaterial({ color: 0xc8b8a8, metalness: 0.4, roughness: 0.35, emissive: 0xff7a20, emissiveIntensity: 1.2 });
  const nuovo = creaElemento(hotM); scene.add(nuovo);
  const nuovoGlow = glow(0xff9a40, scene, 2.6), nuovoBlue = glow(0x48a8ff, scene, 2.2); nuovoGlow.renderOrder = nuovoBlue.renderOrder = 10;
  setSeed(911);
  const bolle = Array.from({ length: 26 }, (_, i) => { const m = mesh(new THREE.SphereGeometry(0.03 + 0.03 * rnd(), 10, 8), basic(0xe6f6ff, { transparent: true, opacity: 0.8, depthWrite: false }), scene); m.userData = { dx: (rnd() - 0.5) * 0.4, dz: (rnd() - 0.5) * 0.4, ph: rnd(), v: 0.5 + 0.4 * rnd() }; return m; });
  // ---------------- acqua: volume trasparente e faccia di taglio con la sfumatura (chiara in alto, blu scuro in basso)
  const waterM = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { top: { value: new THREE.Color(0x5ab8ff) }, bottom: { value: new THREE.Color(0x0a3a9a) }, k: { value: 0.14 } },
    vertexShader: 'varying float vY; void main(){ vY = (modelMatrix * vec4(position, 1.0)).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 top; uniform vec3 bottom; uniform float k; varying float vY; void main(){ float u = clamp(-vY / ${PH.toFixed(1)}, 0.0, 1.0); gl_FragColor = vec4(mix(top, bottom, u), k + 0.2 * u); }`,
  });
  const water = mesh(new THREE.BoxGeometry(PW - 0.01, PH - 0.08, PD + 1.19), waterM, scene, V(0, -(PH - 0.08) / 2 - 0.08, 0.6)); water.renderOrder = 6;
  const surfGeo = new THREE.PlaneGeometry(PW, PD + 1.2, 40, 20); surfGeo.rotateX(-Math.PI / 2);
  const surf = mesh(surfGeo, new THREE.MeshStandardMaterial({ color: 0x9fdcff, transparent: true, opacity: 0.35, roughness: 0.1, metalness: 0.1, depthWrite: false, emissive: 0x2a7fe0, emissiveIntensity: 0.25 }), scene, V(0, -0.08, 0.6)); surf.renderOrder = 7;
  const surfBase = surfGeo.attributes.position.array.slice();
  // ---------------- onde di radiazione (B10): archi che partono dagli elementi e si spengono salendo
  const waveM = () => new THREE.MeshBasicMaterial({ color: 0xffd24a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const onde = Array.from({ length: 24 }, (_, i) => { const m = mesh(new THREE.RingGeometry(0.975, 1, 64, 1, 0.12 * Math.PI, 0.76 * Math.PI), waveM(), scene); m.renderOrder = 9; m.userData = { x: RX0 + ((i * 3) % NX) * CELL, ph: (i % 8) / 8, k: i }; return m; });
  // ---------------- omino con il casco
  const om = creaOmino({ casco: true }); om.g.scale.setScalar(0.55); scene.add(om.g);
  const omOmbra = mesh(new THREE.CircleGeometry(0.28, 24), basic(0x2a2f3a, { transparent: true, opacity: 0.3, depthWrite: false }), scene); omOmbra.rotation.x = -Math.PI / 2;

  // posizione dell'elemento nuovo: arriva dal canale (sinistra, a mezz'acqua), va sopra la cella, scende
  const P_IN = V(-PW / 2 - 0.6, -PH + 1.25 + 0.4, -0.1), P_SOPRA = SLOT.clone().setY(-PH + 3.2), P_DENTRO = V(SLOT.x, EY, SLOT.z);
  const posNuovo = t => { if (t < CALA[0]) { const u = smooth(ramp(t, ...ARRIVA)); const p = P_IN.clone().lerp(P_SOPRA, u); p.y += Math.sin(u * Math.PI) * 0.2; return p; } return P_SOPRA.clone().lerp(P_DENTRO, smooth(ramp(t, ...CALA))); };
  const CAM = track([[36.0, [0.5, 1.4, 22.5, 0.1, -1.9, 0]], [41.0, [0.4, 1.0, 20.5, 0.1, -2.0, 0]], [42.6, [-0.5, 0.6, 15.2, -0.4, -1.7, 0]], [45.8, [-0.4, 0.55, 14.6, -0.4, -1.75, 0]]]);
  function aggiorna(tn, t) {
    const c = CAM(t); cam.position.set(c[0] + Math.sin(tn * 0.21) * 0.06, c[1] + Math.sin(tn * 0.17) * 0.04, c[2]); cam.lookAt(c[3], c[4], c[5]);
    // elemento nuovo e carroponte
    const p = posNuovo(t); nuovo.position.copy(p);
    bridge.position.x = 0; trolley.position.set(p.x, 0, p.z + 0.4);
    const top = CY + 0.2 + 0.34, bot = p.y + 0.9 + 0.15, len = Math.max(0.2, top - bot);
    mastParts.forEach((m, i) => { const L = len / 3 + 0.25; m.scale.set(1, L, 1); m.position.set(0, top - (i + 0.5) * len / 3 - (CY + 0.2), 0); });
    grip.position.set(0, bot - (CY + 0.2) + 0.02, 0);
    const caldo = 1 - 0.55 * smooth(ramp(t, CALA[0], CALA[1] + 2.5));
    hotM.emissiveIntensity = 1.2 * caldo * (1 + 0.06 * Math.sin(tn * 9));
    nuovoGlow.position.copy(p).add(V(0, 0, 0.45)); nuovoGlow.material.opacity = 0.55 * caldo; nuovoGlow.scale.set(2.2, 3.4, 1);
    nuovoBlue.position.copy(p).add(V(0, 0.5, 0.4)); nuovoBlue.material.opacity = 0.45 * (0.8 + 0.2 * Math.sin(tn * 3));
    bolle.forEach(b => { const d = b.userData, ph = (tn * d.v * 0.5 + d.ph) % 1, y = p.y + 0.9 + ph * (-0.1 - (p.y + 0.9)); b.position.set(p.x + d.dx + 0.05 * Math.sin(tn * 3 + d.ph * 9), y, p.z + d.dz); b.material.opacity = 0.8 * Math.min(1, ph * 6) * (1 - ph) * caldo; });
    cher.forEach((s, i) => { s.material.opacity = 0.75 + 0.15 * Math.sin(tn * 2.3 + i); });
    cherBig.material.opacity = 0.45 + 0.05 * Math.sin(tn * 1.3);
    // superficie dell'acqua che si increspa appena
    { const P = surfGeo.attributes.position.array; for (let i = 0; i < P.length; i += 3) { const x = surfBase[i], z = surfBase[i + 2]; P[i + 1] = 0.025 * Math.sin(x * 2.1 + tn * 1.6) + 0.018 * Math.sin(z * 3.1 - tn * 1.2 + x); } surfGeo.attributes.position.needsUpdate = true; surfGeo.computeVertexNormals(); }
    // onde di radiazione: il raggio cresce, l'intensità cala con la distanza fatta nell'acqua e si spegne del tutto prima di metà vasca
    const on = smooth(ramp(t, ONDE[0], ONDE[0] + 0.5)) * (1 - smooth(ramp(t, ONDE[1] - 0.4, ONDE[1])));
    onde.forEach(m => { const d = m.userData, ph = (tn * 0.7 + d.ph) % 1, r = 0.15 + ph * 1.7;
      m.position.set(d.x, EY + 0.95, 0.9 + 0.01 * d.k); m.scale.setScalar(r);
      m.material.opacity = on * 0.95 * Math.pow(1 - ph, 2.6) * Math.min(1, ph * 8); m.visible = m.material.opacity > 0.003; });
    // omino: cammina sul bordo davanti, da sinistra a destra, tranquillo
    const u = ramp(t, ...CAMMINA), x = lerp(-PW / 2 - 1.8, 0.9, u), walking = t > CAMMINA[0] && t < CAMMINA[1] ? 1 : 0;
    om.g.position.set(x, 0, -PD / 2 - 1.0); om.g.rotation.y = Math.PI / 2 - 0.35 * (1 - walking); om.passo(tn * 2 * Math.PI * 1.4, walking);
    om.g.visible = omOmbra.visible = t > 41.0;
    omOmbra.position.set(x, 0.01, -PD / 2 - 1.0);
  }
  return { scene, camera: cam, aggiorna };
}
