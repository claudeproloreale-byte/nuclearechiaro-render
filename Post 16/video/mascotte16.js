// Puntata 16 — MASCOTTE con il cappello di Babbo Natale. È un neutrone: nella B3 colpisce l'uranio, nella B5 fa tremare la goccia.
// Il resto del tempo sta nell'angolo basso standard; nella B8 indica i commenti, saluta ed esce.
import { THREE, V, track, smooth, ramp, lerp, win, backOut, std, mesh } from '/comune/base.js';
import { CORNER, R0, WAVE, POINT, angoloBasso, creaLabiale, creaBlink } from '/comune/mascotte.js';
import LIP from './lip16.js';
import { B, P, EXIT, END, SPEECH, T_ALBERGO, T_ATOMI1, T_ATOMI2, SPACCA } from './tempi.js';
import { CENTRO, URTO1, URTO2 } from './scene/atomi16.js';

export function cappello(M) {
  const testa = M.group.children[1], g = new THREE.Group(); testa.add(g); g.position.set(0.12, 0.72, 0); g.rotation.set(-0.12, 0, -0.2);
  const rosso = std(0xe02f2f, { roughness: 0.85 }), pelo = std(0xffffff, { roughness: 1, emissive: 0xffffff, emissiveIntensity: 0.12 });
  // cono morbido che ricade a destra: anelli lungo una curva
  const c = new THREE.CatmullRomCurve3([V(0, 0, 0), V(0.02, 0.38, 0), V(0.2, 0.74, 0.02), V(0.56, 0.84, 0.08), V(0.84, 0.6, 0.14)]), N = 30, S = 28, pos = [], idx = [], fr = c.computeFrenetFrames(N, false);
  for (let i = 0; i <= N; i++) { const p = c.getPoint(i / N), r = 0.66 * Math.pow(1 - i / N, 0.85) + 0.035; for (let j = 0; j <= S; j++) { const a = j / S * 6.2832; const q = p.clone().addScaledVector(fr.normals[i], Math.cos(a) * r).addScaledVector(fr.binormals[i], Math.sin(a) * r); pos.push(q.x, q.y, q.z); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, b = a + S + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); rosso.side = THREE.DoubleSide; mesh(geo, rosso, g);
  mesh(new THREE.TorusGeometry(0.66, 0.135, 16, 48).rotateX(Math.PI / 2), pelo, g, V(0, 0.0, 0)); mesh(new THREE.SphereGeometry(0.17, 20, 16), pelo, g, V(0.87, 0.52, 0.15));
}
const lip = creaLabiale(SPEECH, LIP), blink = creaBlink(END);
const A = () => [ax, ay, as], [ax, ay, as] = angoloBasso(CORNER, 100);
const smile = track([[0, 0.7], [P('b2', 'fuga') - 0.1, 0.6], [P('b2', 'fuga') + 0.2, -0.2], [P('b2', 'riceve'), 0.1], [P('b2', 'assurda'), 0.1], [T_ATOMI1, 0.6], [B.b4[0], 0.1], [P('b4', 'Così'), 0.5], [B.b5[0], 0.6], [SPACCA, 0.7], [B.b6[0], 0.7], [P('b7', 'accende'), 1], [END, 1]]);
const gaze = track([[0, [-0.75, 0.7]], [P('b1', 'Nella'), [-0.75, 0.7]], [B.b1[1], [-0.5, 0.6]], [B.b8[0] - 0.2, [-0.5, 0.6]], [B.b8[0] + 0.1, [-0.8, 0]], [P('b8', 'nucleare'), [-0.6, 0]], [P('b8', 'Buon'), [0, 0]], [END, [0, 0]]]);
// tuffo: dall'angolo, rincorsa, colpo al tempo T; poi sparisce nel lampo e ricompare nell'angolo
function tuffo(t, T, lato) {
  const d0 = T - 0.62, u = ramp(t, d0, T); if (t < d0 - 0.25 || t > T + 1.0) return null;
  const x1 = CENTRO[0] + lato * 0.72, y1 = CENTRO[1] - 0.45;
  if (t < d0) { const k = smooth(ramp(t, d0 - 0.25, d0)); return { x: ax + 0.12 * k, y: ay - 0.1 * k, s: as * (1 + 0.12 * k), rot: -0.2 * k, corsa: 0 }; }
  if (t <= T) { const k = u * u * (1.6 - 0.6 * u); return { x: lerp(ax + 0.12, x1, k), y: lerp(ay - 0.1, y1, k) + 0.25 * Math.sin(k * Math.PI), s: lerp(as * 1.12, 0.2, k), rot: -0.2 + 0.7 * k, corsa: 1 }; }
  const k = ramp(t, T + 0.35, T + 0.8), r = Math.exp(-(t - T) * 5);   // rimbalzo e rientro
  if (t < T + 0.35) { const q = ramp(t, T, T + 0.35); return { x: x1 + lato * 1.1 * q, y: y1 - 0.9 * q, s: 0.2 * (1 - smooth(ramp(q, 0.5, 1))), rot: 0.5 + 5 * q, corsa: 1, colpo: r }; }
  return { x: ax, y: ay, s: as * backOut(k), rot: 0.25 * Math.sin((t - T) * 14) * Math.exp(-(t - T - 0.35) * 3), corsa: 0, stordita: 1 - k };
}
export function posa(tn) {
  const t = tn, z = tuffo(t, URTO1, 1) || tuffo(t, URTO2, 1); let [x, y, s] = A(t), rot = 0; const corsa = z ? z.corsa : 0;
  if (z) { x = z.x; y = z.y; s = z.s; rot = z.rot; }
  const esce = smooth(ramp(t, EXIT, EXIT + 0.5)), sm = Math.max(win(t, P('b2', 'assurda'), T_ATOMI1, 0.15), win(t, B.b4[0], P('b4', 'Così'), 0.15), win(t, SPACCA - 0.05, SPACCA + 1.3, 0.12), corsa);
  const saluta = win(t, P('b8', 'Buon') - 0.1, EXIT + 0.6, 0.25), indica = win(t, P('b8', 'Seguimi') - 0.1, P('b8', 'Buon') - 0.15, 0.25), m = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  const sal = 0.09 * Math.abs(Math.sin((t - P('b7', 'accende')) * 7)) * win(t, P('b7', 'accende') + 0.2, B.b7[1] + 0.4, 0.3);
  return { rot, pos: [x, y + sal, s * (1 - esce)], lift: -0.3 * esce, visible: s * (1 - esce) > 0.004, lip: lip(tn, t), gaze: corsa ? [-0.6, 0.7] : gaze(t), blink: z && z.stordita ? 0.55 * z.stordita : blink(t), smile: corsa ? 1 : smile(t), browY: 0.07 + 0.09 * sm, wide: 1 + 0.1 * sm,
    handR: m(corsa ? [0.75, 1.0, 0.45] : R0, WAVE, saluta), handL: corsa ? [-0.75, 1.0, 0.45] : indica > 0 ? m([-1.2, -0.3, 0.35], [-1.75, 0.12 + 0.08 * Math.sin(t * 12), 0.3], indica) : undefined, wave: saluta, point: 0 };
}
