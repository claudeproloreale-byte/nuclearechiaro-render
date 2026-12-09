// Puntata 10 — ATOMI dentro la pastiglia usata (B10, 55,6–63,0): fondo blu notte, nuclei di uranio calmi (40 nucleoni, quasi
// tutto il combustibile) e frammenti della fissione (18–24 nucleoni) con l'alone rosa tremolante della puntata 9.
// I frammenti si calmano a metà per volta (dimezzamento, puntata 7): ognuno, quando decade, lancia un elettrone (beta) o
// un'onda (gamma), un suo neutrone diventa protone (beta) e l'alone si spegne. Alla fine resta acceso uno solo.
import { THREE, W, H, V, clamp01, smooth, ramp, lerp, hash, std, mesh, glow, gradientBg, lights, addFade, setSeed, rnd } from '/comune/base.js';

const NR = 0.075;
export const ONDATE = [57.0, 58.3, 59.6, 60.9];

export function creaAtomi10() {
  setSeed(5050);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, W / H, 0.05, 300); scene.add(cam); addFade(cam);
  gradientBg(scene, 0x24305e, 0x120f2a);
  lights(scene, 0.95);
  { const p = new THREE.PointLight(0xffffff, 60); p.position.set(2, 4, 9); scene.add(p); const f = new THREE.PointLight(0x9fc8ff, 30); f.position.set(-5, -2, 6); scene.add(f); }
  const key = new THREE.DirectionalLight(0xffffff, 1.2); key.position.set(3, 5, 10); scene.add(key);
  const cluster = (n, R, s) => { setSeed(s); const pts = []; let guard = 0; while (pts.length < n && guard++ < 20000) { const p = V(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).multiplyScalar(R); if (p.length() > R) continue; if (pts.every(o => o.distanceTo(p) > 0.098)) pts.push(p); } pts.sort((a, b) => a.length() - b.length()); return pts; };
  // posizioni: nuclei sparsi, mai sovrapposti, nessuno dietro la mascotte (in basso a destra)
  const NUCS = [];
  setSeed(5151);
  for (let k = 0; k < 8000 && NUCS.length < 24; k++) {
    const p = V(lerp(-2.1, 2.1, rnd()), lerp(-3.7, 0.7, rnd()), (rnd() - 0.5) * 0.5);   // v3: in alto c'è il contatore
    if (NUCS.some(n => Math.hypot(n.c.x - p.x, n.c.y - p.y) < 0.78)) continue;
    if (Math.hypot(p.x - 0.8, p.y + 2.45) < 0.75) continue;   // angolo della mascotte (standard dalla puntata 9: in basso, all'altezza di «Segui»)
    NUCS.push({ c: p });
  }
  // 16 frammenti, il resto uranio
  const frIdx = NUCS.map((n, i) => [Math.hypot(n.c.x * 1.4, n.c.y), i]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
  const FR = [];
  frIdx.forEach((i, r) => { if (FR.length < 16 && (r % 2 === 0 || r > 14)) FR.push(i); });
  // v5 (nota dell'autore): due nuclei d'uranio in alto, ai lati del contatore
  NUCS.push({ c: V(-1.3, 2.15, 0) }, { c: V(1.3, 2.15, 0) });
  NUCS.forEach((n, i) => {
    n.fr = FR.includes(i);
    const pts = n.fr ? cluster(18 + Math.floor(hash(i) * 7), 0.2, 900 + i) : cluster(40, 0.26, 4242 + (i % 5));
    n.parts = pts.map((p, j) => ({ p, isP: hash(i * 13 + j * 7.3) < 0.42 }));
    n.ph = hash(i) * 6.28;
  });
  // ordine di calma: 8 alla prima ondata, poi 4, 2, 1; l'ultimo resta acceso
  const frs = FR.map(i => NUCS[i]);
  const order = frs.map((n, j) => [hash(j * 3.3 + 0.7), n]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
  let cnt = 0, rest = order.length; ONDATE.forEach((T, w) => { const m = w === ONDATE.length - 1 ? rest - 1 : Math.ceil(rest / 2); for (let j = 0; j < m; j++) { const n = order[cnt++]; if (!n) break; n.calm = T + j * 0.09 + hash(cnt) * 0.12; n.beta = hash(cnt * 2.1) < 0.65; } rest -= m; });   // v3: metà per volta, quanti che siano; l'ultimo resta acceso
  // nucleoni istanziati
  let NP = 0, NN = 0; NUCS.forEach(n => n.parts.forEach(pt => { pt.idx = pt.isP ? NP++ : NN++; }));
  // il nucleone che cambia nel decadimento beta: un neutrone del frammento, che diventa protone
  NUCS.forEach(n => { if (n.fr && n.beta) { const nn = n.parts.filter(pt => !pt.isP); n.flip = nn[Math.floor(nn.length * 0.3)]; } });
  const geo = new THREE.SphereGeometry(NR, 12, 10);
  const instP = new THREE.InstancedMesh(geo, std(0xffffff, { roughness: 0.55 }), NP)   /* v7: tolte 8 istanze vuote che restavano bianche al centro (pallina bianca, nota dell'autore) */, instN = new THREE.InstancedMesh(geo, std(0xffffff, { roughness: 0.55 }), NN);
  instP.frustumCulled = instN.frustumCulled = false; scene.add(instP, instN);
  const C_P = new THREE.Color(0xf06a52), C_N = new THREE.Color(0x5aa8f0);
  NUCS.forEach(n => n.parts.forEach(pt => (pt.isP ? instP : instN).setColorAt(pt.idx, pt.isP ? C_P : C_N)));
  instP.instanceColor.needsUpdate = instN.instanceColor.needsUpdate = true;
  // aloni dei frammenti
  NUCS.forEach(n => { if (!n.fr) return; n.halo = glow(0xff7fb0, scene, 1.05); n.halo.position.copy(n.c); n.flash = glow(0xfff0f8, scene, 1.6); n.flash.position.copy(n.c); n.flash.position.z += 0.2; });
  // radiazione emessa al decadimento: elettrone con la scia o onda gamma (anello che si allarga)
  const eM = new THREE.MeshStandardMaterial({ color: 0xcfe8ff, emissive: 0x8fd0ff, emissiveIntensity: 1.6 });
  NUCS.forEach((n, i) => { if (!n.fr || n.calm === undefined) return;
    const a = hash(i * 7.7) * 6.28; n.dir = V(Math.cos(a), Math.sin(a), 0);
    if (n.beta) { n.e = new THREE.Group(); mesh(new THREE.SphereGeometry(0.055, 14, 10), eM, n.e); const h = glow(0xbfe4ff, n.e, 0.5); h.material.opacity = 0.9; n.trail = Array.from({ length: 6 }, (_, j) => { const s = glow(0x9fd4ff, scene, 0.26 - j * 0.03); s.material.opacity = 0; return s; }); scene.add(n.e); }
    else { n.ring = mesh(new THREE.RingGeometry(0.95, 1, 48), new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), scene, n.c.clone()); }
  });
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _v = new THREE.Vector3();
  function aggiorna(tn, t) {
    const d = lerp(9.6, 11.8, smooth(ramp(t, 55.6, 63.0)));
    cam.position.set(Math.sin(tn * 0.21) * 0.06, -0.3 + Math.sin(tn * 0.17) * 0.04, d); cam.lookAt(0, -0.3, 0);
    for (const n of NUCS) {
      const calm = n.calm !== undefined ? smooth(ramp(t, n.calm, n.calm + 0.5)) : 0;
      const trem = n.fr ? (1 - calm) : 0;
      if (n.flip) { const k = smooth(ramp(t, n.calm, n.calm + 0.25)); instN.setColorAt(n.flip.idx, C_N.clone().lerp(C_P, k)); }
      n.parts.forEach((pt, k) => {
        _v.copy(pt.p).multiplyScalar(1 + 0.07 * trem * Math.sin(tn * 40 + k * 1.3 + n.ph));
        _v.x += n.c.x + Math.sin(tn * 31 + k * 1.7 + n.ph) * 0.006 + trem * 0.02 * Math.sin(tn * 23 + n.ph); _v.y += n.c.y + Math.cos(tn * 27 + k * 2.3 + n.ph) * 0.006 + trem * 0.02 * Math.cos(tn * 19 + n.ph); _v.z += n.c.z;
        _s.setScalar(1); _m.compose(_v, _q.identity(), _s); (pt.isP ? instP : instN).setMatrixAt(pt.idx, _m);
      });
      if (n.halo) { n.halo.material.opacity = 0.75 * (1 - calm) * (1 + 0.25 * Math.sin(tn * 6 + n.ph)); n.halo.scale.setScalar(1.05 * (1 + 0.12 * Math.sin(tn * 9 + n.ph))); n.halo.visible = n.halo.material.opacity > 0.01; }
      if (n.flash) { const f = n.calm !== undefined ? Math.max(0, 1 - Math.abs(t - n.calm - 0.05) / 0.25) : 0; n.flash.material.opacity = 0.8 * f; n.flash.visible = f > 0.01; }
      if (n.e) { const a = t - n.calm, on = a > 0 && a < 1.6; n.e.visible = on;
        n.e.position.copy(n.c).addScaledVector(n.dir, 0.25 + a * 4.5);
        n.trail.forEach((s, j) => { s.position.copy(n.c).addScaledVector(n.dir, 0.25 + Math.max(0, a - 0.03 * (j + 1)) * 4.5); s.material.opacity = on ? 0.5 * (1 - j / 6) : 0; s.visible = on; }); }
      if (n.ring) { const a = t - n.calm, on = a > 0 && a < 1.2; n.ring.visible = on; n.ring.scale.setScalar(0.2 + a * 2.2); n.ring.material.opacity = on ? 0.9 * (1 - a / 1.2) : 0; }
    }
    instP.instanceMatrix.needsUpdate = instN.instanceMatrix.needsUpdate = true; instN.instanceColor.needsUpdate = true;
  }
  return { scene, camera: cam, aggiorna };
}
