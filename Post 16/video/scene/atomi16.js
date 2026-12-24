// Puntata 16 — MONDO DEGLI ATOMI. Stessa camera del primo piano (hudCam), così la mascotte può colpire davvero il nucleo.
//   B3  un getto di neutroni (l'ultimo è la mascotte) colpisce l'uranio → lampo → al suo posto il bario, circa metà
//   B5  il nucleo è una goccia: trema, si allunga, si strozza e si spacca in due (SPACCA in tempi.js)
import { THREE, W, H, V, clamp01, smooth, ramp, lerp, hash, track, win, backOut, easeOut, std, basic, mesh, glow, gradientBg, addFade } from '/comune/base.js';
import { creaNucleo } from './nucleo.js';
import { fluido } from './fluido.js';
import { P, B, T_ATOMI1, T_ATOMI2, T_BOSCO2, T_BOSCO3, SPACCA } from '../tempi.js';

export const CENTRO = [0, 0.85], RU = 0.86, URTO1 = P('b3', "sull'uranio") + 0.45, URTO2 = P('b5', 'tremare') - 0.05;
const BARIO = P('b3', 'trovato') + 0.1;
const ASSE = 0.42;   // inclinazione dell'asse di allungamento

export function creaAtomi16() {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 200); scene.add(camera); addFade(camera);
  const bg = gradientBg(scene, 0x27408c, 0x0a1030);
  scene.add(new THREE.HemisphereLight(0xcfe0ff, 0x35305a, 1.5));
  const k = new THREE.DirectionalLight(0xfff1de, 2.6); k.position.set(-5, 8, 9); scene.add(k);
  const c = new THREE.DirectionalLight(0x6fb0ff, 1.6); c.position.set(6, -3, -4); scene.add(c);
  // pulviscolo: puntini lontani che scivolano, danno profondità (e ricordano la neve)
  const POL = Array.from({ length: 90 }, (_, i) => { const s = glow(0x9fc4ff, scene, 0.05 + hash(i) * 0.13); s.material.opacity = 0.25 + 0.4 * hash(i * 3); s.userData = { x: (hash(i * 5) - 0.5) * 9, y: hash(i * 7) * 12 - 6, z: -1 - hash(i * 11) * 9, v: 0.12 + hash(i * 13) * 0.2 }; return s; });
  const alone = glow(0x5f8cff, scene, 5.2); alone.position.set(CENTRO[0], CENTRO[1], -1.6); alone.material.opacity = 0.5;
  const U = creaNucleo({ N: 190, seme: 5 }), BA = creaNucleo({ N: 108, seme: 9, acqua: false });
  scene.add(U.g, BA.g); U.g.position.set(CENTRO[0], CENTRO[1], 0); BA.g.position.copy(U.g.position);
  // contorno del nucleo di prima, per il confronto
  const cont = new THREE.Group(); scene.add(cont); cont.position.set(CENTRO[0], CENTRO[1], -0.1);
  const cm = basic(0xffffff, { transparent: true, opacity: 0 });
  for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283, m = mesh(new THREE.CapsuleGeometry(0.014, 0.05, 4, 8), cm, cont, V(Math.cos(a) * RU * 1.06, Math.sin(a) * RU * 1.06, 0)); m.rotation.z = a; }
  const lampo = glow(0xfff2cc, scene, 1); lampo.position.set(CENTRO[0], CENTRO[1], 1.2);
  const anelli = [0, 1].map(() => mesh(new THREE.RingGeometry(0.965, 1, 90), basic(0xffe2a0, { transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), scene, V(CENTRO[0], CENTRO[1], 0.9)));
  // neutroni del getto (B3) e neutroni liberati (B5), con la scia
  const nm = std(0x58b0ff, { roughness: 0.5, emissive: 0x1c5fb8, emissiveIntensity: 0.5 }), ng = new THREE.SphereGeometry(U.r * RU, 18, 12);
  const neutrone = () => { const m = mesh(ng, nm, scene); const s = [0, 1, 2, 3, 4].map(() => glow(0x9fd4ff, scene, 0.42)); return (p, dir, on) => { m.visible = on; m.position.copy(p); s.forEach((q, i) => { q.visible = on; q.material.opacity = 0.55 * (1 - i / 5); q.position.copy(p).addScaledVector(dir, -0.11 * (i + 0.5)); }); }; };
  const GETTO = Array.from({ length: 7 }, neutrone), USCITA = [[-0.95, 0.35], [0.9, 0.45], [0.35, -0.95]].map(([x, y]) => ({ d: V(x, y, 0.15).normalize(), n: neutrone() }));
  const scint = Array.from({ length: 34 }, (_, i) => { const s = glow(i % 3 ? 0xffc860 : 0xfff2cc, scene, 0.16 + 0.16 * hash(i)); const a = hash(i * 2.7) * 6.283; s.userData = { d: V(Math.cos(a), Math.sin(a), (hash(i * 5) - 0.3) * 0.8), v: 1.6 + 2.4 * hash(i * 9) }; return s; });

  function aggiorna(tn) {
    const t = tn, due = t > (T_BOSCO2 + T_ATOMI2) / 2;
    for (const s of POL) { const u = s.userData; s.position.set(u.x + Math.sin(tn * 0.4 + u.y) * 0.2, ((u.y - tn * u.v + 600) % 12) - 6, u.z); }
    // scossa della camera agli urti
    const sc = (a, f) => f * Math.exp(-Math.max(0, t - a) * 7) * (t >= a ? 1 : 0), q = sc(URTO1, 0.05) + sc(URTO2, 0.035) + sc(SPACCA, 0.13);
    const zoom = due ? fluido([[T_ATOMI2, 9.6], [P('b5', 'goccia', 0, true), 10.6], [SPACCA, 9.9], [SPACCA + 0.5, 12.2], [T_BOSCO3, 12.8]])(t) : fluido([[T_ATOMI1, 9.9], [T_ATOMI1 + 1.2, 11], [T_BOSCO2, 10.7]])(t);
    camera.position.set(q * Math.sin(tn * 71), 0.2 + q * Math.sin(tn * 83), zoom); camera.lookAt(0, 0.2 + (11 - zoom) * 0.06, 0);
    let f = 0, an = 0, calore = 0, orig = V(CENTRO[0], CENTRO[1], 0.6);
    scint.forEach(s => { s.visible = false; }); USCITA.forEach(o => o.n(orig, o.d, false)); GETTO.forEach(n => n(orig, V(1, 0, 0), false));
    if (!due) {
      BA.g.visible = t > BARIO - 0.12; U.g.visible = t <= BARIO; U.pelle(0);
      const entra = smooth(ramp(t, T_ATOMI1 - 0.2, T_ATOMI1 + 0.5)), agita = win(t, URTO1, BARIO + 0.05, 0.12);
      U.g.scale.setScalar(RU * (0.85 + 0.15 * entra) * (1 + 0.1 * agita * Math.sin(tn * 38) * 0.4)); U.g.rotation.set(0.25, tn * 0.45, ASSE * 0.5);
      U.deforma(0.35 * agita * Math.abs(Math.sin(tn * 15)), 0, tn, 0.8 * agita); U.caldo(0.7 * agita);
      BA.g.scale.setScalar(RU * Math.cbrt(137 / 238) * 0.94 * Math.max(0.001, backOut(ramp(t, BARIO, BARIO + 0.45)))); BA.g.rotation.set(0.2, tn * 0.5, 0.1); BA.deforma(0, 0, tn, 0);
      cm.opacity = 0.75 * smooth(ramp(t, P('b3', 'grande') - 0.1, P('b3', 'grande') + 0.35)); cont.rotation.z = tn * 0.12; cont.scale.setScalar(1 + 0.03 * Math.sin(tn * 3));
      // getto: sei neutroni che arrivano da sinistra uno dietro l'altro; l'ultimo colpo è della mascotte (mascotte16.js)
      const g0 = P('b3', 'sparato');
      GETTO.forEach((n, i) => { const a = g0 - 0.35 + i * (URTO1 - g0) / 7.5, u = (t - a) / 0.42, y = CENTRO[1] + (hash(i * 3) - 0.5) * 0.9; const da = V(-2.6, y - 0.9, 0.5), v = V(CENTRO[0] - 0.55, y, 0.5); n(da.clone().lerp(v, clamp01(u)), v.clone().sub(da).normalize(), u > 0 && u < 1 && t < URTO1 + 0.1); });
      f = Math.exp(-Math.max(0, t - BARIO) * 6) * smooth(ramp(t, URTO1, BARIO)) * 1.0; an = ramp(t, BARIO, BARIO + 0.8);
      anelli[1].visible = false;
    } else {
      BA.g.visible = false; U.g.visible = true; cm.opacity = 0;
      const go = P('b5', 'goccia');
      // e(t): respiro della goccia → urto → trema → si allunga → spacca
      const respiro = smooth(ramp(t, go - 0.1, go + 0.3)) * (1 - smooth(ramp(t, URTO2, URTO2 + 0.1)));
      const trema = smooth(ramp(t, URTO2, URTO2 + 0.08)) * (1 - 0.65 * smooth(ramp(t, P('b5', 'allungare'), SPACCA)));
      const all = track([[URTO2, 0], [P('b5', 'allungare') - 0.1, 0.42], [P('b5', 'allungare', 0, true) + 0.1, 0.86], [SPACCA - 0.12, 0.965], [SPACCA + 0.02, 1.02], [SPACCA + 0.55, 1.22], [T_BOSCO3 + 0.5, 1.3]])(t);
      const e = clamp01(0.3 * respiro * (0.5 + 0.5 * Math.sin((t - go) * 5.5))) + all + 0.16 * trema * Math.sin((t - URTO2) * 21) * (t < SPACCA - 0.5 ? 1 : 0) * (all < 0.8 ? 1 : 0.2);
      const sep = 1.4 * easeOut(ramp(t, SPACCA, SPACCA + 1.6), 2.4);
      U.pelle(0.95 * smooth(ramp(t, go - 0.15, go + 0.25))); U.caldo(0.25 * trema + 0.75 * smooth(ramp(t, SPACCA - 0.5, SPACCA + 0.1)) * (1 - 0.6 * ramp(t, SPACCA + 0.4, SPACCA + 1.6)));
      U.g.scale.setScalar(RU * 0.94 * (1 + 0.02 * Math.sin(tn * 2))); U.g.rotation.set(0.12, 0, ASSE);   // l'asse resta quasi verticale: più spazio sullo schermo
      U.g.children[0].rotation.y = tn * 0.5; U.deforma(Math.max(0, e), sep, tn, 0.38 * trema + 0.06, 1.1);
      f = t >= SPACCA ? 1.7 * Math.exp(-(t - SPACCA) * 3.2) : 0.35 * smooth(ramp(t, P('b5', 'allungare', 0, true), SPACCA)); an = ramp(t, SPACCA, SPACCA + 1.1);
      const d = t - SPACCA;
      if (d > 0) { scint.forEach((s, i) => { const u = s.userData; s.visible = true; s.position.copy(orig).addScaledVector(u.d, u.v * (1 - Math.exp(-d * 2.2)) * 0.9); s.material.opacity = Math.exp(-d * 1.9); });
        USCITA.forEach(o => o.n(V(CENTRO[0], CENTRO[1], 0.7).addScaledVector(o.d, 0.35 + d * 2.5), o.d, true)); }
      anelli[1].visible = true;
    }
    lampo.scale.setScalar(1.6 + 2.6 * Math.min(1.5, f)); lampo.material.color.set(0xffd9a0); lampo.material.opacity = Math.min(1, f);
    anelli.forEach((a, i) => { const u = clamp01(an * 1.0 - i * 0.18), s = 0.6 + 3.4 * easeOut(u, 2); a.visible = u > 0 && u < 1; a.scale.setScalar(s); a.material.opacity = 0.8 * (1 - u) ** 1.5; });
    alone.material.opacity = 0.45 + 0.08 * Math.sin(tn * 2); alone.material.color.set(due && t > SPACCA ? 0xffa850 : 0x5f8cff);
  }
  return { scene, camera, aggiorna };
}
