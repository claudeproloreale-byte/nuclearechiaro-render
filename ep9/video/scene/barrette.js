// Puntata 9 — BARRETTE nell'acqua (come la puntata 4): due file di barrette con le pastiglie dentro la guaina trasparente,
// griglie distanziatrici, bollicine e righe d'acqua che salgono.
//   B2 (5,7–9,5): entrata dal nocciolo; su «pastiglie» la guaina della barretta di mezzo si apre come due sportelli,
//                 una pastiglia esce e viene avanti, grande al centro
//   B3 (10,0–11,2): la pastiglia ruota piano e la camera si avvicina; lampo → atomi
//   B8 (28,6–35,5): di nuovo qui, la pastiglia usata al centro più in basso (sopra c'è la torta del primo piano)
import { THREE, W, H, V, clamp01, smooth, ramp, lerp, hash, track, std, basic, mesh, glow, gradientBg, lights, addFade } from '/comune/base.js';
import { pastigliaGeo, zoomUnico } from './oggetti.js';

export const APRE = [7.5, 8.2], ESCE = [8.3, 9.6], DENTRO = [10.0, 11.2], B8_IN = 28.6;
const RODS = [[-2.6, 0], [-1.3, 0], [0, 0], [1.3, 0], [2.6, 0], [-1.95, -2.2], [-0.65, -2.2], [0.65, -2.2], [1.95, -2.2]];
const PEL_N = 31, PEL_DY = 0.44, PR = 0.36, CR = 0.42, K_OUT = 15;   // la pastiglia che esce: la 15ª della barretta di mezzo (y = 0)

export function creaBarrette() {
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, W / H, 0.05, 100); scene.add(cam); addFade(cam);
  gradientBg(scene, 0x4aa8ec, 0x1050a0);
  lights(scene, 0.8);
  { const p = new THREE.PointLight(0xffffff, 40); p.position.set(2, 3, 6); scene.add(p); const k = new THREE.PointLight(0xdfeaff, 14); k.position.set(-3, 1, 4); scene.add(k); }
  const pelM = new THREE.MeshStandardMaterial({ color: 0x5c5e68, roughness: 0.8, metalness: 0.05, emissive: 0xff6a10, emissiveIntensity: 0.02 });
  const pelGeo = pastigliaGeo(PR, 0.4);
  const pellets = new THREE.InstancedMesh(pelGeo, pelM, RODS.length * PEL_N); scene.add(pellets);
  let outIdx = -1;
  { const m4 = new THREE.Matrix4(); let n = 0; RODS.forEach(([x, z], r) => { for (let k = 0; k < PEL_N; k++) { if (r === 2 && k === K_OUT) outIdx = n; m4.makeTranslation(x, (k - 15) * PEL_DY, z); pellets.setMatrixAt(n++, m4); } }); }
  const _zero = new THREE.Matrix4().makeScale(0, 0, 0), _home = new THREE.Matrix4().makeTranslation(0, 0, 0);
  // guaine: tubi trasparenti; quella di mezzo è fatta di metà dietro + due sportelli davanti (quarti di cilindro) che si aprono
  const cladM = new THREE.MeshStandardMaterial({ color: 0xbfcad8, metalness: 0.35, roughness: 0.4, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide });
  const edgeM = new THREE.MeshStandardMaterial({ color: 0xd8e0ea, metalness: 0.6, roughness: 0.3, transparent: true, opacity: 0.55, depthWrite: false });
  const doors = [];
  RODS.forEach(([x, z], i) => {
    if (i !== 2) { mesh(new THREE.CylinderGeometry(CR, CR, 14, 48, 1, true), cladM, scene, V(x, 0, z)).renderOrder = 3; return; }
    mesh(new THREE.CylinderGeometry(CR, CR, 14, 48, 1, true, Math.PI / 2, Math.PI), cladM, scene, V(x, 0, z)).renderOrder = 3;
    [-1, 1].forEach(sd => {
      // cerniera sul bordo laterale (x = sd·CR, z = 0): lo sportello ruota verso l'esterno
      const hinge = new THREE.Group(); hinge.position.set(x + sd * CR, 0, z); scene.add(hinge);
      const q = mesh(new THREE.CylinderGeometry(CR, CR, 14, 24, 1, true, sd < 0 ? -Math.PI / 2 : 0, Math.PI / 2), cladM, hinge, V(-sd * CR, 0, 0)); q.renderOrder = 3;
      doors.push({ hinge, sd });
    });
  });
  // griglie distanziatrici: lamierini fra le barrette, in due fasce
  const gridM = std(0xc9d2de, { metalness: 0.25, roughness: 0.6 });
  [2.75, -2.95].forEach(y => {
    [-3.25, -1.95, -0.65, 0.65, 1.95, 3.25].forEach(x => mesh(new THREE.BoxGeometry(0.03, 0.3, 3.6), gridM, scene, V(x, y, -1.1)));
    [0.65, -1.1, -2.85].forEach(z => mesh(new THREE.BoxGeometry(6.6, 0.3, 0.03), gridM, scene, V(0, y, z)));
    RODS.forEach(([x, z]) => { const r = mesh(new THREE.TorusGeometry(CR + 0.03, 0.025, 8, 32), gridM, scene, V(x, y, z)); r.rotation.x = Math.PI / 2; });
  });
  const rodGlows = RODS.map(([x, z]) => { const g = glow(0xff8a30, scene, 1); g.scale.set(1.9, 16, 1); g.position.set(x, 0, z + 0.3); g.material.opacity = 0.05; return g; });
  const bubbles = Array.from({ length: 46 }, (_, i) => { const m = mesh(new THREE.SphereGeometry(0.05 + 0.04 * hash(i), 12, 10), basic(0xdff2ff, { transparent: true, opacity: 0.7 }), scene); m.userData = { x: (hash(i + 3) - 0.5) * 5.4, z: 0.5 - hash(i + 9) * 0.6 - (i % 3) * 1.1, ph: hash(i + 17) }; return m; });
  const flow = Array.from({ length: 44 }, (_, i) => { const m = mesh(new THREE.CapsuleGeometry(0.014, 0.55, 4, 8), basic(0xe8f6ff, { transparent: true, opacity: 0.25, depthWrite: false }), scene); m.userData = { x: [-1.95, -0.65, 0.65, 1.95, -3.25, 3.25][i % 6] + (hash(i + 5) - 0.5) * 0.5, z: 0.45 - hash(i + 8) * 1.4, v: 0.22 + 0.1 * hash(i + 2), ph: hash(i + 31) }; return m; });
  // la pastiglia che esce (copia della pastiglia nascosta nella barretta)
  const pel = mesh(pelGeo, pelM.clone(), scene); pel.visible = false;
  const pelGlow = glow(0xff9a50, scene, 1.2);

  const CAM_T = track([[7.0, [0, 1.6, 21, 0, 0.4, 0]], [8.1, [0.3, 0.9, 14.5, 0, 0.3, 0]], [9.6, [0.35, 0.7, 12.6, 0, 0.6, 0]], [10.1, [0.35, 0.7, 12.6, 0, 0.6, 0]], [11.25, [0.0, 0.63, 6.72, 0, 0.62, 5.0]],
    [28.6, [0.15, 0.9, 12.6, 0, 0.95, 0]], [35.5, [0.05, 0.9, 12.0, 0, 0.95, 0]]]);
  // v6: da 10,1 al lampo un solo zoom continuo dentro la pastiglia
  const ZOOM = zoomUnico(10.1, 11.25, [[0.35, 0.7, 12.6, 0, 0.6, 0], [0.14, 0.66, 8.9, 0, 0.62, 4.0], [0.0, 0.63, 6.72, 0, 0.62, 5.0]]);
  const CAM = t => (t > 10.1 && t < 12) ? ZOOM(t) : CAM_T(t);
  function aggiorna(tn, t) {
    const c = CAM(t); cam.position.set(c[0] + Math.sin(tn * 0.3) * 0.03, c[1] + Math.sin(tn * 0.23) * 0.02, c[2]); cam.lookAt(c[3], c[4], c[5]);
    const op = smooth(ramp(t, ...APRE));
    doors.forEach(({ hinge, sd }) => { hinge.rotation.y = sd * op * 1.75; });
    // pastiglia: esce in avanti, sale al centro e si gira un po' (B2–B3); in B8 è ferma più in basso
    const o = smooth(ramp(t, ...ESCE)), b8 = t > B8_IN - 1;
    // la pastiglia nella barretta sparisce quando esce la copia (in B8 la barretta non si vede: resta vuota)
    if (outIdx >= 0) { pellets.setMatrixAt(outIdx, t > ESCE[0] ? _zero : _home); pellets.instanceMatrix.needsUpdate = true; }
    pel.visible = t > ESCE[0];
    if (!b8) {
      const z = lerp(0, 6.0, o), y = lerp(0, 0.62, smooth(ramp(t, ESCE[0] + 0.6, ESCE[1])));
      pel.position.set(0, y, z);
      pel.rotation.set(lerp(0, 0.55, smooth(ramp(t, ESCE[0] + 0.7, ESCE[1] + 0.4))) + 0.08 * Math.sin(tn * 0.8) * o, tn * 0.25, lerp(0, -0.12, o));
      pel.scale.setScalar(1);
    } else {
      pel.position.set(0, 0.15, 6.0); pel.rotation.set(0.5 + 0.06 * Math.sin(tn * 0.8), tn * 0.25, -0.1);
    }
    pel.material.emissiveIntensity = 0.02;
    pelGlow.position.copy(pel.position).add(V(0, 0, -0.35)); pelGlow.material.opacity = 0;   // tolto: dietro la pastiglia faceva una macchia chiara (nota sulla v2)
    bubbles.forEach(m => { const d = m.userData, ph = (tn * 0.12 + d.ph) % 1; m.position.set(d.x + 0.05 * Math.sin(tn * 2 + d.ph * 9), -4 + ph * 9, d.z); m.material.opacity = 0.7 * Math.min(1, ph * 5) * (1 - ph); });
    flow.forEach(m => { const d = m.userData, ph = (tn * d.v + d.ph) % 1; m.position.set(d.x, -4.5 + ph * 10, d.z); m.material.opacity = 0.25 * Math.sin(ph * Math.PI); });
    rodGlows.forEach((g, i) => { g.material.opacity = 0.045 + 0.015 * Math.sin(tn * 2 + i); });
  }
  return { scene, camera: cam, aggiorna, pastiglia: pel };
}
