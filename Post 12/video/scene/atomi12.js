// Puntata 12 — ATOMI con lo XENO (B4, 19,6–27,6). Mondo degli atomi della libreria comune (regole.md, "Atomi"): nuclei di
// 40 nucleoni sparsi e mai sovrapposti, U-235 con l'alone giallo, niente fissioni spontanee, niente sparisce senza motivo.
// Novità: lo XENO, nuclei più piccoli VIOLA (22 nucleoni, alone viola), che compaiono uno alla volta. Un neutrone che tocca
// uno xeno viene assorbito (lo xeno si gonfia un attimo): all'inizio due neutroni spaccano due U-235, poi i neutroni finiscono
// tutti negli xeni e gli U-235 dietro restano interi.
import { THREE, V, clamp01, smooth, ramp, lerp, hash, track, setSeed, rnd, backOut, std, mesh, glow } from '/comune/base.js';
import { creaAtomi } from '/comune/atomi.js';

const VN = 2.4;
export function creaAtomi12() {
  const A = creaAtomi();
  // ---- protagonisti
  const U1 = A.special(V(-0.75, 1.35, 0), true, 'a'), U2 = A.special(V(0.95, -1.15, 0), true, 'a');
  const XENO = [[0.15, 0.25, 20.4], [-1.05, -0.55, 21.0], [1.0, 1.75, 21.6], [-1.15, 2.75, 22.2], [0.55, -2.45, 22.8], [-0.45, -1.85, 23.4], [1.35, 0.5, 24.0]]
    .map(([x, y, t]) => ({ c: V(x, y, 0.05), t }));
  // U-235 «dietro» gli xeni: restano interi
  const U3 = A.special(V(1.75, -0.05, 0), true, 'a'), U4 = A.special(V(-0.35, 3.6, 0), true, 'a'), U5 = A.special(V(-2.0, -0.15, 0), true, 'a');
  // ---- neutroni: due fissioni all'inizio
  const n1a = V(-4.6, 2.3, 0.15), n2a = V(4.6, -3.2, 0.15);
  A.neutron(A.seg(n1a, U1.c.clone().add(V(-0.3, 0.06, 0.15)), 20.6 - n1a.distanceTo(U1.c) / VN, VN), 'hit', { trail: 7 });
  A.neutron(A.seg(n2a, U2.c.clone().add(V(0.28, -0.14, 0.15)), 21.4 - n2a.distanceTo(U2.c) / VN, VN), 'hit', { trail: 7 });
  // ---- poi i neutroni finiscono negli xeni
  const ASS = [[V(-4.6, 0.6, 0.15), 0, 23.0], [V(4.4, 3.4, 0.15), 2, 24.0], [V(-4.4, -1.6, 0.15), 1, 24.8], [V(2.6, -5.6, 0.15), 4, 25.6], [V(-4.2, 4.6, 0.15), 3, 26.3], [V(-3.6, -4.2, 0.15), 5, 26.8]];
  ASS.forEach(([a, k, tA]) => { const x = XENO[k], end = x.c.clone().addScaledVector(a.clone().sub(x.c).setZ(0).normalize(), 0.24).setZ(0.15); A.neutron(A.seg(a, end, tA - a.distanceTo(end) / VN, VN), 'abs', { trail: 7 }); x.absT = (x.absT || []).concat(tA); });
  // ---- campo di nuclei sparsi, lontano da protagonisti, xeni e percorsi
  const caps = [[n1a, U1.c], [n2a, U2.c], ...ASS.map(([a, k]) => [a, XENO[k].c])];
  const vicino = p => XENO.some(x => Math.hypot(x.c.x - p.x, x.c.y - p.y) < 1.05);
  A.sparsi(1212, [{ zone: 'a', x0: -6, x1: 6, y0: -8, y1: 8, tries: 6000, md: 1.3, caps, capDist: 0.55, fu: 0.1, avoid: vicino }]);
  A.completa();
  A.fission(U1, 20.6, V(0.3, 1, 0), 0.7, 1.4, 0.6); A.fission(U2, 21.4, V(1, -0.2, 0), 0.7, 1.4, 0.6);
  U1.hitAt = 20.6; U2.hitAt = 21.4;
  A.emitOthers(U1, 20.6, 2, VN, [], false, 7); A.emitOthers(U2, 21.4, 2, VN, [], false, 7);
  A.segnaAssorbiti();
  // ---- xeni: 22 nucleoni viola e lilla, alone viola
  setSeed(5401);
  const pts = []; while (pts.length < 22) { const p = V(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).multiplyScalar(0.2); if (p.length() > 0.2) continue; if (pts.every(o => o.distanceTo(p) > 0.094)) pts.push(p); }
  const vM = std(0x9a5ad8, { roughness: 0.55 }), lM = std(0xc9a6f2, { roughness: 0.55 }), ng = new THREE.SphereGeometry(0.075, 12, 10);
  XENO.forEach((x, k) => {
    x.g = new THREE.Group(); x.g.position.copy(x.c); A.scene.add(x.g);
    pts.forEach((p, i) => mesh(ng, hash(i * 3.1 + k) < 0.42 ? vM : lM, x.g, p));
    x.halo = glow(0xb070ff, A.scene, 1.1); x.halo.position.copy(x.c); x.ph = hash(k) * 6;
  });
  const CAM = track([[19.6, [0, 0.4, 10.5, 0, 0.4]], [27.6, [0, 0.4, 13.2, 0, 0.4]]]);

  function aggiorna(tn, t) {
    const zk = A.camera(tn, CAM(t));
    A.placeNucs('a', t, tn, zk); A.placeNeutrons(t, zk);
    XENO.forEach(x => {
      const a = backOut(ramp(t, x.t, x.t + 0.45)), gonf = (x.absT || []).reduce((m, ta) => Math.max(m, ramp(t, ta, ta + 0.1) * (1 - ramp(t, ta + 0.1, ta + 0.7))), 0);
      x.g.visible = a > 0.001; x.g.scale.setScalar(Math.max(0.001, a * (1 + 0.3 * gonf)));
      x.g.rotation.set(tn * 0.3 + x.ph, tn * 0.4, 0);
      x.halo.material.opacity = 0.55 * clamp01(a) * (1 + 0.15 * Math.sin(tn * 4 + x.ph) + 0.8 * gonf); x.halo.scale.setScalar(1.1 * Math.min(zk, 2) * (1 + 0.3 * gonf));
    });
  }
  return { scene: A.scene, camera: A.cam, aggiorna };
}
