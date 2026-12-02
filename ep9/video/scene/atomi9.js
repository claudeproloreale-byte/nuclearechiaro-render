// Puntata 9 — ATOMI dentro la pastiglia (B3–B5). Stesse regole delle puntate 4–7 (regole.md, "Atomi"): nuclei di 40 nucleoni
// sparsi e mai sovrapposti, U-235 con l'alone giallo (1 su 10), niente fissioni spontanee, niente sparisce senza motivo.
// Novità: i FRAMMENTI della fissione non dissolvono più: si fermano, restano lì e diventano nuclei instabili
// (alone rosa della puntata 7, nucleoni che tremano), che poi decadono (beta: un neutrone diventa protone ed esce un elettrone;
// gamma: un lampo di energia con l'anello che si allarga).
//   B3 (11,2–13,8): zoom da lontano (scala logaritmica) fino al campo di nuclei
//   B4 (14,5–21,5): un neutrone spacca l'U-235 A su «spacca» (T_HIT); il frammento piccolo va a destra (dalla v3 senza rimbalzo:
//                   l'autore ha fatto togliere i due nuclei N1 e N3 in alto)
//                   e rimbalza; i due frammenti si fermano e restano lì
//   B5 (22,0–28,0): i frammenti prendono l'alone rosa e tremano; F1 lancia un elettrone (beta), F2 un lampo gamma;
//                   zoom indietro: altre fissioni intorno (neutroni che arrivano dal resto della pastiglia), altri frammenti rosa
import { THREE, W, H, V, clamp01, smooth, ramp, lerp, hash, track, easeOut, setSeed, rnd, segDist, std, mesh, glow, gradientBg, lights, addFade } from '/comune/base.js';

const NR = 0.075, C_P = new THREE.Color(0xf06a52), C_N = new THREE.Color(0x5aa8f0), ROSA = 0xff5fd2;
export const ATOM_IN = 11.2, T_HIT = 15.75, T_ROSA = [22.2, 22.9], T_BETA = 23.7, T_GAMMA = 24.9, ZOOM_OUT = [25.0, 27.8];
const VN = 2.6;   // velocità dei neutroni liberi

// forma di un nucleo: la stessa della libreria comune (seme 4242), ruotata in modo diverso per ogni nucleo
const TEMPLATE = (() => {
  setSeed(4242); const pts = [];
  while (pts.length < 40) { const p = V(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).multiplyScalar(0.26); if (p.length() > 0.26) continue; if (pts.every(o => o.distanceTo(p) > 0.098)) pts.push(p); }
  pts.sort((a, b) => a.length() - b.length());
  return pts.map((p, i) => ({ p, isP: hash(i * 7.3) < 0.4 }));
})();
const rotated = k => { const e = new THREE.Euler(hash(k) * 6.28, hash(k + 1) * 6.28, hash(k + 2) * 6.28), m = new THREE.Matrix4().makeRotationFromEuler(e); return TEMPLATE.map(({ p, isP }) => ({ p: p.clone().applyMatrix4(m), isP })); };

export function creaAtomi9() {
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, W / H, 0.05, 300); scene.add(cam); addFade(cam);
  gradientBg(scene, 0x24305e, 0x120f2a);
  lights(scene, 0.95);
  { const p = new THREE.PointLight(0xffffff, 60); p.position.set(2, 4, 9); scene.add(p); const f = new THREE.PointLight(0x9fc8ff, 30); f.position.set(-5, -2, 6); scene.add(f); }
  { const k = new THREE.DirectionalLight(0xffffff, 1.2); k.position.set(3, 5, 10); scene.add(k); }
  const neutM = new THREE.MeshStandardMaterial({ color: 0x58b0ff, roughness: 0.6, emissive: 0x1c5fb8, emissiveIntensity: 0.35 });
  const freeGeo = new THREE.SphereGeometry(NR * 1.15, 16, 12);

  // ---------------- nuclei
  const NUCS = [];
  const add = (c, u = false) => { const n = { c: c.clone(), u }; NUCS.push(n); return n; };
  // ---------------- fissione: il nucleo n si spacca al tempo t in due frammenti (16 e 24 nucleoni) che seguono i loro percorsi
  //   path = [[punto, tempo], ...] per frammento (dal centro del nucleo al punto dove si ferma, eventuale rimbalzo in mezzo)
  const FRAGS = [];
  function fission(n, t, axis, paths, rosa) {
    n.hit = t; axis = axis.clone().normalize();
    const order = n.parts.map((pt, k) => [pt.p.dot(axis), k]).sort((a, b) => b[0] - a[0]);
    order.forEach(([, k], r) => { n.parts[k].frag = r < 16 ? 0 : 1; });
    n.frags = [0, 1].map(f => {
      const cent = V(0, 0, 0); let cnt = 0; n.parts.forEach(pt => { if (pt.frag === f) { cent.add(pt.p); cnt++; } }); cent.multiplyScalar(1 / cnt);
      const F = { n, f, path: paths[f], parts: n.parts.filter(pt => pt.frag === f), rosa: rosa[f], decays: [], ph: hash(n.c.x * 3 + f) * 6.28 };
      F.parts.forEach(pt => { pt.q = pt.p.clone().sub(cent).multiplyScalar(0.92); });
      F.hot = glow(0xffb060, scene, 0.9); F.halo = glow(ROSA, scene, 1.05); F.flash = glow(0xfff0f8, scene, 1.4);
      FRAGS.push(F); return F;
    });
    n.flash = glow(0xfff0c0, scene, 2.2); n.flash.position.copy(n.c); n.flash.position.z += 0.3;
  }
  // posizione del frammento: tratti con velocità che cala (easeOut) nell'ultimo tratto, costante prima
  function fragPos(F, t) {
    const P = F.path; if (t <= P[0][1]) return P[0][0].clone();
    for (let i = 0; i < P.length - 1; i++) { const [a, ta] = P[i], [b, tb] = P[i + 1]; if (t <= tb) { const u = (t - ta) / (tb - ta); return a.clone().lerp(b, i === P.length - 2 ? easeOut(u, 2.4) : u); } }
    return P[P.length - 1][0].clone();
  }
  const decay = (F, t, type, dir) => { const d = { F, t, type, dir: V(dir.x, dir.y, 0).normalize() }; F.decays.push(d); return d; };
  // ---------------- neutroni liberi: [[punto, tempo], ...]; fine 'hit' (spacca), 'abs' (assorbito), 'exit' (esce)
  const NEUT = [];
  const seg = (a, b, t0, v = VN) => [[a, t0], [b, t0 + a.distanceTo(b) / v]];
  function neutron(keys, end, host) { const n = { keys, end, host, m: mesh(freeGeo, neutM, scene), trail: Array.from({ length: 7 }, () => glow(0xbfe4ff, scene, 0.42)) }; n.m.visible = false; if (end === 'abs') n.fl = glow(0xbfe4ff, scene, 0.8); NEUT.push(n); return n; }
  function npos(n, t) {
    const K = n.keys; if (t < K[0][1]) return null;
    for (let i = 0; i < K.length - 1; i++) { const [a, ta] = K[i], [b, tb] = K[i + 1]; if (t <= tb) return a.clone().lerp(b, (t - ta) / Math.max(1e-6, tb - ta)); }
    return n.end === 'abs' ? K[K.length - 1][0].clone() : null;
  }
  const tEnd = n => n.keys[n.keys.length - 1][1];

  // ================= la scena
  const A = add(V(0, 0.55, 0), true);
  const d1 = V(0.778, 0.628, 0), P1 = A.c.clone().addScaledVector(d1, 0.62);          // F1 (piccolo) verso l'alto a destra, urta N1 di striscio
  const N1 = add(P1.clone().add(V(-0.156, 0.988, 0).multiplyScalar(0.5)).setZ(0));
  const out1 = V(0.934, -0.358, 0).normalize(), Q1 = P1.clone().addScaledVector(out1, 0.55), Q2 = A.c.clone().addScaledVector(d1, -0.8);
  const T_URTO = T_HIT + 0.2;
  N1.heat = T_URTO;
  const N3 = add(V(-1.05, 1.95, 0.05));                                                // U-238 che assorbe uno dei neutroni nuovi
  // neutrone che arriva da sinistra e spacca A
  const nIn0 = V(-4.2, 1.45, 0.15), nIn1 = A.c.clone().add(V(-0.3, 0.07, 0.15));
  neutron(seg(nIn0, nIn1, T_HIT - nIn0.distanceTo(nIn1) / VN), 'hit');
  // ---------------- altre fissioni durante lo zoom indietro (B5): U-235 fuori dall'inquadratura stretta, neutroni dal bordo
  const ALTRE = [
    { c: V(-2.2, 3.6, 0), t: 25.45, ax: V(1, 0.3, 0), from: V(-7, 6.5, 0) },
    { c: V(2.65, -0.55, 0), t: 25.95, ax: V(0.2, 1, 0), from: V(7.5, -3.5, 0) },
    { c: V(-2.4, -3.1, 0), t: 26.5, ax: V(1, -0.6, 0), from: V(-7.5, -7, 0) },
    { c: V(2.3, 3.3, 0), t: 27.05, ax: V(-0.6, 1, 0), from: V(7, 8, 0) },
  ].map(o => ({ ...o, n: add(o.c, true) }));
  // campo di nuclei sparsi (distanza minima DIST), lontano dai protagonisti, dai percorsi e dalla mascotte
  const DIST = 1.5;
  const CAPS = [[nIn0, nIn1, 0.8], [A.c, Q1, 1.05], [P1, Q1, 1.05], [A.c, Q2, 1.05], ...ALTRE.map(o => [o.from, o.c, 0.8]), ...ALTRE.map(o => [o.c.clone().addScaledVector(o.ax.clone().normalize(), 0.75), o.c.clone().addScaledVector(o.ax.clone().normalize(), -0.65), 0.95])];
  const dietroMascotte = (p, cx, cy, d) => Math.hypot(p.x - (cx + 0.0746 * d), p.y - (cy - 0.108 * d)) < 0.016 * d + 0.8;
  const INQ = [[0, 0.3, 9], [0, 0.35, 20]];
  const SAFE = [A.c, N1.c, N3.c, Q1, Q2, ...ALTRE.map(o => o.c)];
  setSeed(9301);
  for (let k = 0; k < 30000 && NUCS.length < 360; k++) {
    const p = V(lerp(-10, 10, rnd()), lerp(-14, 15, rnd()), 0);
    if (NUCS.some(n => Math.hypot(n.c.x - p.x, n.c.y - p.y) < DIST)) continue;
    if (CAPS.some(([a, b, d]) => segDist(p, a, b) < d)) continue;
    if (INQ.some(([cx, cy, d]) => dietroMascotte(p, cx, cy, d))) continue;
    p.z = (rnd() - 0.5) * 0.4; add(p, rnd() < 0.1);
  }
  // v3: l'autore ha fatto togliere N1 e N3 (nota sulla v2). Si tolgono dopo aver generato il campo, così gli altri nuclei restano dove erano.
  [N1, N3].forEach(n => NUCS.splice(NUCS.indexOf(n), 1));
  // nucleoni
  let NI = 0;
  NUCS.forEach((n, k) => { n.parts = rotated(k * 13 + 7).map(pt => ({ ...pt, idx: NI++ })); n.ph = hash(k) * 6.28; if (n.u) n.halo = glow(0xffd23a, scene, 1.25); if (n.heat !== undefined) n.hotG = glow(0xffa040, scene, 1.1); });
  // fissione di A: F1 rimbalza su N1, F2 va dritto; poi decadimenti
  fission(A, T_HIT, Q1.clone().sub(A.c), [[[V(0, 0, 0), T_HIT], [Q1.clone().sub(A.c), T_HIT + 1.3]], [[V(0, 0, 0), T_HIT], [Q2.clone().sub(A.c), T_HIT + 1.3]]], [T_ROSA, [T_ROSA[0] + 0.15, T_ROSA[1] + 0.15]]);
  decay(A.frags[0], T_BETA, 'beta', V(0.7, 1));
  decay(A.frags[1], T_GAMMA, 'gamma', V(-1, -0.25));
  // neutroni nuovi di A: uno esce in alto a sinistra, uno è assorbito da N3, uno esce in basso a destra
  { const s = A.c.clone().setZ(0.15);
    neutron(seg(s, s.clone().add(V(-0.35, 1, 0).normalize().multiplyScalar(16)), T_HIT + 0.05), 'exit');
    neutron(seg(s, s.clone().add(N3.c.clone().sub(A.c).setZ(0).normalize().multiplyScalar(16)), T_HIT + 0.05), 'exit');   // prima lo assorbiva N3
    neutron(seg(s, s.clone().add(V(0.25, -1, 0).normalize().multiplyScalar(16)), T_HIT + 0.05), 'exit'); }
  // altre fissioni
  ALTRE.forEach((o, i) => {
    const n = o.n, ax = o.ax.clone().normalize(), stop = 0.75, dt = 1.1;
    const e = n.c.clone().add(o.from.clone().sub(n.c).normalize().multiplyScalar(0.3)).setZ(0.15);
    neutron(seg(o.from.clone().setZ(0.15), e, o.t - o.from.distanceTo(e) / VN), 'hit');
    fission(n, o.t, ax, [[[V(0, 0, 0), o.t], [ax.clone().multiplyScalar(stop), o.t + dt]], [[V(0, 0, 0), o.t], [ax.clone().multiplyScalar(-stop * 0.85), o.t + dt]]], [[o.t + 0.7, o.t + 1.3], [o.t + 0.8, o.t + 1.4]]);
    const s = n.c.clone().setZ(0.15);
    [0, 1].forEach(j => { const a = Math.atan2(ax.y, ax.x) + Math.PI / 2 + (j ? Math.PI : 0) + 0.3 * (i - 1.5); neutron(seg(s, s.clone().add(V(Math.cos(a), Math.sin(a), 0).multiplyScalar(18)), o.t + 0.05), 'exit'); });
    if (i < 3) decay(n.frags[i % 2], o.t + 1.6 + 0.3 * i, i % 2 ? 'gamma' : 'beta', ax.clone().multiplyScalar(i % 2 ? -1 : 1).add(V(0.3, 0.5, 0)));
  });
  // decadimenti: elettrone (beta) o lampo (gamma)
  const EMIT = [];
  FRAGS.forEach(F => F.decays.forEach(d => {
    if (d.type === 'beta') {
      const pt = F.parts.filter(q => !q.isP).sort((a, b) => b.q.dot(d.dir) - a.q.dot(d.dir))[0]; pt.beta = d;
      d.e = mesh(new THREE.SphereGeometry(NR * 0.5, 12, 10), new THREE.MeshStandardMaterial({ color: 0xfff2a0, emissive: 0xffe060, emissiveIntensity: 1.6 }), scene); d.e.visible = false;
      d.trail = Array.from({ length: 8 }, () => glow(0xfff2a0, scene, 0.3));
    } else {
      d.trail = Array.from({ length: 14 }, () => glow(0xbff4ff, scene, 0.34));
      d.ring = mesh(new THREE.RingGeometry(0.9, 1, 64), new THREE.MeshBasicMaterial({ color: 0xbff4ff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), scene);
    }
    EMIT.push(d);
  }));
  const inst = new THREE.InstancedMesh(new THREE.SphereGeometry(NR, 12, 10), std(0xffffff, { roughness: 0.55 }), NI);
  inst.frustumCulled = false; scene.add(inst);
  NUCS.forEach(n => n.parts.forEach(pt => inst.setColorAt(pt.idx, pt.isP ? C_P : C_N)));
  console.log('atomi9: nuclei', NUCS.length, 'nucleoni', NI);

  // ---------------- disegno
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(1, 1, 1), _v = new THREE.Vector3(), _c = new THREE.Color();
  const levF = (F, t) => smooth(ramp(t, ...F.rosa));
  const emitPos = (d, t) => {
    if (t < d.t) return null; const v = d.type === 'beta' ? 3.6 : 4.6, s = 0.3 + v * (t - d.t); if (s > 16) return null;
    const c = fragPos(d.F, d.t).add(d.F.n.c), p = c.addScaledVector(d.dir, s); p.z += 0.15;
    if (d.type === 'gamma') p.addScaledVector(V(-d.dir.y, d.dir.x, 0), 0.07 * Math.sin(s * 26));
    return p;
  };
  function place(t, tn, zoomK) {
    for (const n of NUCS) {
      const hit = n.hit, wob = hit !== undefined ? ramp(t, hit - 0.2, hit) * (1 - ramp(t, hit, hit + 0.12)) : 0;
      let jolt = 0; if (n.absT !== undefined) jolt = ramp(t, n.absT, n.absT + 0.08) * (1 - ramp(t, n.absT + 0.08, n.absT + 0.6));
      let heat = 0; if (n.heat !== undefined) heat = ramp(t, n.heat, n.heat + 0.1) * (1 - smooth(ramp(t, n.heat + 0.8, n.heat + 2.6)));
      if (hit === undefined || t < hit) {
        n.parts.forEach((pt, k) => {
          _v.copy(pt.p).multiplyScalar(1 + 0.16 * wob * Math.sin(t * 45 + k) + 0.1 * jolt * Math.sin(t * 50 + k) + 0.07 * heat * Math.sin(t * 38 + k * 1.3));
          _v.x += n.c.x + Math.sin(tn * 31 + k * 1.7 + n.ph) * 0.006; _v.y += n.c.y + Math.cos(tn * 27 + k * 2.3 + n.ph) * 0.006; _v.z += n.c.z;
          _m.compose(_v, _q.identity(), _s); inst.setMatrixAt(pt.idx, _m);
        });
      }
      if (n.halo) { const hal = hit !== undefined ? 1 - ramp(t, hit, hit + 0.15) : 1; n.halo.position.copy(n.c); n.halo.visible = hal > 0.001; n.halo.material.opacity = 0.6 * hal * (1 + 0.15 * Math.sin(tn * 5 + n.ph)); n.halo.scale.setScalar(1.25 * Math.min(zoomK, 2.2)); }
      if (n.hotG) { n.hotG.position.copy(n.c); n.hotG.position.z += 0.2; n.hotG.material.opacity = 0.75 * heat; n.hotG.visible = heat > 0.002; n.hotG.scale.setScalar(1.1 * Math.min(zoomK, 2)); }
      if (n.flash) { n.flash.material.opacity = t > hit ? 0.95 * Math.max(0, 1 - (t - hit) / 0.5) : 0; n.flash.scale.setScalar((2.2 + 2 * ramp(t, hit, hit + 0.5)) * Math.min(zoomK, 2.5)); }
    }
    for (const F of FRAGS) {
      const n = F.n, hit = n.hit; if (t < hit) { F.hot.visible = F.halo.visible = false; F.flash.material.opacity = 0; continue; }
      const e = smooth(ramp(t, hit, hit + 0.45)), C = fragPos(F, t), L = levF(F, t), shake = 0.02 * L;
      const last = F.decays.filter(d => t >= d.t).pop(), rec = last ? -0.06 * Math.sin(Math.PI * clamp01((t - last.t) / 0.3)) : 0;
      F.parts.forEach((pt, k) => {
        _v.copy(pt.p).lerp(C.clone().add(pt.q), e);
        _v.x += n.c.x + Math.sin(tn * 31 + k * 1.7 + F.ph) * (0.006 + shake) + (last ? last.dir.x * rec : 0);
        _v.y += n.c.y + Math.cos(tn * 27 + k * 2.3 + F.ph) * (0.006 + shake) + (last ? last.dir.y * rec : 0);
        _v.z += n.c.z + Math.sin(tn * 23 + k) * shake;
        _m.compose(_v, _q.identity(), _s); inst.setMatrixAt(pt.idx, _m);
        if (pt.beta) inst.setColorAt(pt.idx, _c.copy(C_N).lerp(C_P, smooth(ramp(t, pt.beta.t, pt.beta.t + 0.25))));
      });
      const W0 = C.clone().add(n.c);
      // calore della fissione: forte all'inizio, si spegne quando il frammento si ferma
      const hot = 1 - smooth(ramp(t, hit + 1.2, hit + 2.6));
      F.hot.visible = hot > 0.002; F.hot.position.copy(W0).setZ(n.c.z + 0.15); F.hot.material.opacity = 0.6 * hot; F.hot.scale.setScalar(0.9 * Math.min(zoomK, 2));
      F.halo.visible = L > 0.01; F.halo.position.copy(W0); F.halo.material.opacity = 0.6 * L * (1 + 0.3 * Math.sin(tn * 7 + F.ph)); F.halo.scale.setScalar(1.05 * Math.min(zoomK, 2.2) * (1 + 0.12 * Math.sin(tn * 5.3 + F.ph)));
      const f = F.decays.reduce((m, d) => Math.max(m, t >= d.t ? 1 - (t - d.t) / 0.45 : 0), 0);
      F.flash.position.copy(W0); F.flash.position.z += 0.42; F.flash.material.opacity = 0.9 * clamp01(f); F.flash.scale.setScalar(1.4 * Math.min(zoomK, 2.5) * (1 + (1 - clamp01(f))));
    }
    inst.instanceMatrix.needsUpdate = true; inst.instanceColor.needsUpdate = true;
    for (const d of EMIT) {
      const p = emitPos(d, t);
      if (d.e) { d.e.visible = !!p; if (p) { d.e.position.copy(p); d.e.scale.setScalar(Math.min(zoomK, 2)); } }
      d.trail.forEach((s, k) => {
        const q = d.type === 'gamma' ? emitPos(d, t - k * 0.012) : emitPos(d, t - (k + 1) * 0.03);
        s.visible = !!(p && q); if (!s.visible) return;
        s.position.copy(q); s.material.opacity = (d.type === 'gamma' ? 0.85 : 0.55) * (1 - k / d.trail.length); s.scale.setScalar((d.type === 'gamma' ? 0.34 : 0.3) * Math.min(zoomK, 2));
      });
      if (d.ring) { const u = ramp(t, d.t, d.t + 0.9); d.ring.visible = u > 0 && u < 1; d.ring.position.copy(fragPos(d.F, d.t).add(d.F.n.c)); d.ring.material.opacity = 0.7 * (1 - u); d.ring.scale.setScalar(0.25 + 1.4 * u); }
    }
    NEUT.forEach(n => {
      const p = npos(n, t), t1 = tEnd(n);
      n.m.visible = !!p; if (p) { n.m.position.copy(p); n.m.scale.setScalar(t < t1 ? Math.min(zoomK, 2.2) : 1); }
      if (n.fl) { n.fl.position.copy(n.keys[n.keys.length - 1][0]); n.fl.material.opacity = t > t1 ? 0.8 * Math.max(0, 1 - (t - t1) / 0.45) : 0; }
      n.trail.forEach((s, k) => { const q = npos(n, t - (k + 1) * 0.028); s.visible = !!(p && q && t < t1); if (!s.visible) return; s.position.copy(q); s.material.opacity = 0.5 * (1 - k / n.trail.length); s.scale.setScalar(0.42 * (1 - k / n.trail.length * 0.5) * Math.min(zoomK, 2)); });
    });
  }
  // camera: zoom logaritmico d'entrata (B3), inquadratura ferma (B4), piccolo avvicinamento su «restano lì», zoom indietro (B5)
  const view = (x, y, z) => [x, y, z, x, y];
  const logZ = (z0, z1, u) => z0 * Math.pow(z1 / z0, u);
  const PUSH = track([[18.8, 9], [21.0, 8.3], [ZOOM_OUT[0], 8.3]]);
  function camAt(t) {
    if (t < 13.8) { const u = smooth(ramp(t, ATOM_IN, 13.8)); return view(lerp(0.1, 0.12, u), lerp(0.4, 0.42, u), logZ(42, 9, u)); }
    if (t < ZOOM_OUT[0]) return view(0.12, 0.42, PUSH(t));
    const u = smooth(ramp(t, ...ZOOM_OUT)); return view(lerp(0.12, 0, u), lerp(0.42, 0.35, u), logZ(8.3, 20, u) + 0.3 * ramp(t, ZOOM_OUT[1], 28.6));
  }
  function aggiorna(tn, t) {
    const c = camAt(t);
    cam.position.set(c[0] + Math.sin(tn * 0.3) * 0.04, c[1] + Math.sin(tn * 0.23) * 0.03, c[2]); cam.lookAt(c[3], c[4], 0); cam.updateMatrixWorld();
    const zoomK = 1 + Math.max(0, cam.position.z - 12) / 12;
    place(t, tn, Math.min(1 + (zoomK - 1) * 0.3, 1.35));
  }
  return { scene, camera: cam, aggiorna };
}
