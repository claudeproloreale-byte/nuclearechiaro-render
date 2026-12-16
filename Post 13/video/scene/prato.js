// Puntata 13 — IL PRATO SOTTO LA PIOGGIA (B8, 54,6–57,1). Cielo coperto, pioggia fitta: una mucca frisona (mucca.js, v2) bruca l'erba
// bagnata, in primo piano su una cassetta di legno una bottiglia di latte di vetro e un cespo d'insalata. Le gocce che
// toccano terra lasciano piccoli bagliori gialli appena visibili (la radioattività che scende con la pioggia).
// Scala: 1 unità = 1 m.
import { THREE, W, H, V, clamp01, smooth, ramp, lerp, hash, track, setSeed, rnd, std, basic, mesh, glow, gradientBg, addFade } from '/comune/base.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { ambiente } from './materiali.js';
import { creaMucca } from './mucca.js';

export function creaPrato(renderer) {
  setSeed(1307);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, W / H, 0.05, 400); scene.add(camera); addFade(camera);
  gradientBg(scene, 0x6a7078, 0xa8adb2);
  scene.fog = new THREE.Fog(0x9aa0a6, 12, 70);
  if (renderer) { scene.environment = ambiente(renderer); scene.environmentIntensity = 0.4; }
  scene.add(new THREE.HemisphereLight(0xd0d6de, 0x4a5440, 1.4));
  const luce = new THREE.DirectionalLight(0xe8ecf0, 0.9); luce.position.set(-6, 10, 8); scene.add(luce);
  // terreno ondulato e colline lontane
  const terG = new THREE.PlaneGeometry(120, 120, 60, 60); { const p = terG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin(x * 0.12) * 0.4 + Math.cos(y * 0.09) * 0.5 + (y > 20 ? (y - 20) * 0.08 : 0)); } terG.computeVertexNormals(); }
  const ter = mesh(terG, std(0x4e6a34, { roughness: 0.75 }), scene, V(0, 0, -30)); ter.rotation.x = -Math.PI / 2;
  // erba: ciuffi a lame (instanced)
  const lama = new THREE.ConeGeometry(0.02, 0.28, 3); lama.translate(0, 0.14, 0);
  const NE = 32000, erba = new THREE.InstancedMesh(lama, std(0x5a7a3a, { roughness: 0.6 }), NE); scene.add(erba);
  { const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), C = new THREE.Color();
    for (let i = 0; i < NE; i++) { const x = (rnd() - 0.5) * 26, z = 8 - Math.pow(rnd(), 0.7) * 32; Q.setFromEuler(new THREE.Euler((rnd() - 0.5) * 0.5, rnd() * 6, (rnd() - 0.5) * 0.5)); const s = 0.6 + rnd() * 0.9; S.set(s, s, s); P.set(x, Math.sin(x * 0.12) * 0.4 + Math.cos(-(z + 30) * 0.09) * 0.5 - 0.05, z); M.compose(P, Q, S); erba.setMatrixAt(i, M); erba.setColorAt(i, C.setHSL(0.24 + rnd() * 0.05, 0.4, 0.25 + rnd() * 0.12)); } }
  const yT = (x, z) => Math.sin(x * 0.12) * 0.4 + Math.cos(-(z + 30) * 0.09) * 0.5;
  // recinto di legno sullo sfondo
  const legM = std(0x6a5a46, { roughness: 0.9 });
  for (let x = -18; x <= 18; x += 2.2) { mesh(new THREE.BoxGeometry(0.1, 1.2, 0.1), legM, scene, V(x, yT(x, -22) + 0.6, -22)); }
  [0.5, 0.95].forEach(y => mesh(new THREE.BoxGeometry(38, 0.08, 0.05), legM, scene, V(0, yT(0, -22) + y, -22)));
  // v5 (nota dell'autore): non più una mucca da vicino ma una mandria che pascola, vista da più lontano
  // v6: alcune con la testa alzata
  const MANDRIA = [[-1.6, -8.0, 0.55, 'su'], [1.3, -10.8, 2.4, 'bruca'],   // v9: la prima a testa alta, la seconda bruca
     [-2.6, -14.0, -0.4, 'bruca'], [2.5, -16.2, 1.1, 'bruca'], [-0.4, -19.0, 3.6, 'su'], [3.6, -21.5, 0.9, 'bruca'], [-3.6, -21.0, -2.6, 'su']].map(([x, z, r, posa], i) => {
    const M = creaMucca(i + 1, posa); M.g.position.set(x, yT(x, z) - 0.02, z); M.g.rotation.y = r; scene.add(M.g); return M; });
  // primo piano: cassetta di legno con la bottiglia di latte e l'insalata
  const tav = new THREE.Group(); tav.position.set(0.95, yT(0.95, 2.8), 2.8); tav.rotation.y = -0.3; scene.add(tav);
  mesh(new RoundedBoxGeometry(1.0, 0.36, 0.6, 2, 0.02), std(0x8a6a44, { roughness: 0.85 }), tav, V(0, 0.18, 0));
  for (let k = 0; k < 3; k++) mesh(new THREE.BoxGeometry(1.01, 0.02, 0.61), std(0x5a4430), tav, V(0, 0.08 + k * 0.12, 0));
  // bottiglia di latte (vetro + latte dentro + tappo)
  const prof = [[0, 0], [0.085, 0], [0.09, 0.02], [0.09, 0.2], [0.07, 0.26], [0.045, 0.3], [0.042, 0.34], [0.046, 0.36], [0, 0.36]].map(([x, y]) => new THREE.Vector2(x, y));
  const vetroM = new THREE.MeshPhysicalMaterial({ color: 0xe8f0f4, transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0, clearcoat: 1 });
  mesh(new THREE.LatheGeometry(prof, 32), vetroM, tav, V(0.25, 0.36, 0.05));
  const latte = [[0, 0.01], [0.08, 0.01], [0.084, 0.03], [0.084, 0.2], [0.066, 0.25], [0, 0.25]].map(([x, y]) => new THREE.Vector2(x, y));
  mesh(new THREE.LatheGeometry(latte, 32), std(0xfbfaf4, { roughness: 0.3 }), tav, V(0.25, 0.36, 0.05));
  mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.02, 24), std(0xc0c4c8, { metalness: 0.8, roughness: 0.3 }), tav, V(0.25, 0.73, 0.05));
  // cespo d'insalata: foglie a conchiglia attorno a un centro
  const fogliaM = std(0x8ac85a, { roughness: 0.55, side: THREE.DoubleSide }), fogliaS = std(0x5a9a3a, { roughness: 0.6, side: THREE.DoubleSide });
  const ins = new THREE.Group(); ins.position.set(-0.22, 0.36, 0.02); tav.add(ins);
  for (let k = 0; k < 22; k++) { const a = k * 2.4, liv = k / 22, f = mesh(new THREE.SphereGeometry(0.14, 14, 10, 0, Math.PI, 0, Math.PI * 0.7), k % 3 ? fogliaM : fogliaS, ins);
    f.position.set(Math.cos(a) * 0.07 * (1 - liv), 0.06 + liv * 0.06, Math.sin(a) * 0.07 * (1 - liv)); f.rotation.set(-0.9 + liv * 0.7, -a, 0); f.scale.set(1 - liv * 0.4, 1 - liv * 0.3, 0.8 - liv * 0.3); }
  // pioggia: linee che cadono (un po' inclinate) e spruzzi/bagliori a terra
  const NG = 1400, gp = new Float32Array(NG * 6), gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(gp, 3));
  const pioggia = new THREE.LineSegments(gg, new THREE.LineBasicMaterial({ color: 0xd8e2ec, transparent: true, opacity: 0.5, depthWrite: false })); pioggia.frustumCulled = false; scene.add(pioggia);
  const GOCCE = Array.from({ length: NG }, (_, i) => ({ x: (hash(i * 1.1) - 0.5) * 14, z: 7.5 - hash(i * 2.3) * 24, ph: hash(i * 3.7), v: 0.9 + hash(i * 4.1) * 0.3 }));
  const NB = 180, bp = new Float32Array(NB * 3), bc = new Float32Array(NB * 3), bgeo = new THREE.BufferGeometry(); bgeo.setAttribute('position', new THREE.BufferAttribute(bp, 3)); bgeo.setAttribute('color', new THREE.BufferAttribute(bc, 3));
  const bagl = new THREE.Points(bgeo, new THREE.PointsMaterial({ size: 0.05, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); bagl.frustumCulled = false; scene.add(bagl);
  const CAM = track([[54.6, [1.8, 3.2, 10.5, 0.0, 0.3, -13]], [57.1, [1.5, 3.1, 9.6, 0.0, 0.3, -13]]]);   // v6: più lontano

  function aggiorna(tn, t) {
    const c = CAM(t); camera.position.set(c[0] + Math.sin(tn * 0.3) * 0.01, c[1], c[2]); camera.lookAt(c[3], c[4], c[5]);
    MANDRIA.forEach((M, i) => M.aggiorna(tn + i * 1.3));
    for (let i = 0; i < NG; i++) { const d = GOCCE[i], u = (tn * d.v * 1.3 + d.ph) % 1, y = 4.5 - u * 4.8, x = d.x - u * 0.5;
      gp.set([x, y, d.z, x - 0.04, y - 0.32, d.z], i * 6); }
    gg.attributes.position.needsUpdate = true;
    for (let i = 0; i < NB; i++) { const u = (tn * 1.4 + hash(i * 5.1)) % 1, x = (hash(i * 6.3 + Math.floor(tn * 1.4 + hash(i * 5.1))) - 0.5) * 6, z = 2.5 - hash(i * 7.9 + Math.floor(tn * 1.4)) * 8;
      bp.set([x, yT(x, z) + 0.03, z], i * 3); const f = (1 - u) * (1 - u) * 0.8; bc.set([f, f * 0.85, f * 0.3], i * 3); }
    bgeo.attributes.position.needsUpdate = true; bgeo.attributes.color.needsUpdate = true;
  }
  return { scene, camera, aggiorna };
}
