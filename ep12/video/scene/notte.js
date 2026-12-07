// Puntata 12 — CENTRALE DI CHERNOBYL di notte (B1, 0–3,9) e dopo le esplosioni (B9–B10, 61,5–70,1).
// Stile giocattolo: quattro blocchi grigi in fila con la sala turbine lunga dietro, il ciminiero a strisce bianche e rosse
// fra il blocco 3 e il blocco 4, niente torri di raffreddamento (Chernobyl usava un bacino), niente bandiera.
//   B1:  la camera avanza lenta verso il blocco 4 (luci gialle alle finestre, luna, stelle)
//   B9:  (61,5) seconda esplosione: il tetto del blocco 4 salta, volano blocchetti neri di grafite e qualche barretta arancione
//   B10: scena «paura»: cielo rosso scuro, bagliore arancione dentro l'edificio, colonna di fumo scuro (niente fiamme alte);
//        dal 67,5 il cielo passa piano a un giorno grigio (i 10 giorni)
import { THREE, W, H, V, clamp01, smooth, ramp, lerp, hash, track, setSeed, rnd, easeOut, std, basic, mesh, glow, gradientBg, addFade } from '/comune/base.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const T_BOOM2 = 61.55, T_ROSSO = [61.6, 63.0], T_GIORNO = [67.5, 69.9];

export function creaNotte() {
  setSeed(1201);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, W / H, 0.05, 400); scene.add(camera); addFade(camera);
  const bg = gradientBg(scene, 0x0b1636, 0x2a3f6e);
  const hemi = new THREE.HemisphereLight(0x8fa8e0, 0x1a2430, 0.9); scene.add(hemi);
  const moonL = new THREE.DirectionalLight(0xc8d8ff, 1.3); moonL.position.set(-8, 12, 10); scene.add(moonL);
  const fire = new THREE.PointLight(0xff7a2a, 0, 14, 1.6); fire.position.set(2.75, 2.6, 0.6); scene.add(fire);
  // luna e stelle
  const moon = mesh(new THREE.SphereGeometry(1.2, 32, 24), basic(0xf4f0dc), scene, V(-9, 17, -60));
  const moonG = glow(0xdfe6ff, scene, 9); moonG.position.copy(moon.position); moonG.material.opacity = 0.35;
  const starPos = []; for (let i = 0; i < 260; i++) starPos.push((rnd() - 0.5) * 140, 4 + rnd() * 50, -70 - rnd() * 10);
  const starG = new THREE.BufferGeometry(); starG.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  const starM = new THREE.PointsMaterial({ color: 0xffffff, size: 0.28, transparent: true, opacity: 0.9, depthWrite: false });
  scene.add(new THREE.Points(starG, starM));
  // terreno
  const groundM = std(0x23383a, { roughness: 1 });
  mesh(new THREE.CircleGeometry(80, 64), groundM, scene, V(0, 0, -10)).rotation.x = -Math.PI / 2;
  const roadM = std(0x3a4048, { roughness: 1 });
  mesh(new THREE.PlaneGeometry(26, 1.4), roadM, scene, V(0, 0.01, 3.2)).rotation.x = -Math.PI / 2;
  // alberelli scuri lontani
  const treeM = std(0x16302a, { roughness: 1 });
  for (let i = 0; i < 40; i++) { const x = -22 + i * 1.15 + rnd() * 0.5, z = -9 - rnd() * 4, s = 0.6 + rnd() * 0.6; mesh(new THREE.ConeGeometry(0.45 * s, 1.5 * s, 8), treeM, scene, V(x, 0.75 * s, z)); }
  // edifici
  const wallM = std(0xb9bfc6, { roughness: 0.85 }), wall2M = std(0x9aa2ac, { roughness: 0.85 }), roofM = std(0x6e747c, { roughness: 0.9 });
  const winM = basic(0xffd36a), winOffM = basic(0x2a3440);
  const sala = mesh(new RoundedBoxGeometry(11.5, 1.5, 1.6, 2, 0.05), wall2M, scene, V(0, 0.75, -1.9));   // sala turbine, lunga, dietro
  mesh(new THREE.BoxGeometry(11.6, 0.08, 1.7), roofM, scene, V(0, 1.52, -1.9));
  const XB = [-3.15, -1.15, 1.0, 2.75];
  const blocchi = XB.map((x, k) => {
    const g = new THREE.Group(); g.position.set(x, 0, 0); scene.add(g);
    mesh(new RoundedBoxGeometry(1.5, 1.9, 1.7, 2, 0.05), wallM, g, V(0, 0.95, 0));           // corpo
    const tetto = new THREE.Group(); tetto.position.set(0, 1.9, 0); g.add(tetto);              // parte alta (sala reattore)
    mesh(new RoundedBoxGeometry(1.1, 0.7, 1.3, 2, 0.05), wallM, tetto, V(0, 0.35, 0));
    mesh(new THREE.BoxGeometry(1.16, 0.06, 1.36), roofM, tetto, V(0, 0.72, 0));
    // finestre (strisce verticali e qualche quadratino acceso)
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      const on = hash(k * 31 + r * 7 + c) < 0.55;
      mesh(new THREE.PlaneGeometry(0.16, 0.12), on ? winM : winOffM, g, V(-0.48 + c * 0.32, 0.45 + r * 0.45, 0.86));
    }
    return { g, tetto };
  });
  // blocco 4: dentro (si vede dopo l'esplosione) un buco scuro con il bagliore arancione
  const B4 = blocchi[3];
  const buco = mesh(new THREE.BoxGeometry(1.0, 0.25, 1.15), basic(0x1a0c08), B4.g, V(0, 1.82, 0)); buco.visible = false;
  const brace = glow(0xff7a2a, B4.g, 2.6); brace.position.set(0, 2.1, 0.2);
  const brace2 = glow(0xffc060, B4.g, 1.2); brace2.position.set(0, 1.95, 0.4);
  // pezzi di muro rotti che restano in piedi dopo l'esplosione
  const rotti = new THREE.Group(); B4.g.add(rotti); rotti.visible = false;
  [[-0.5, 2.15, 0, 0.12, 0.55, 1.3, 0.1], [0.5, 2.05, 0, 0.12, 0.35, 1.3, -0.15], [0, 2.0, -0.62, 1.05, 0.3, 0.1, 0.05], [-0.25, 2.25, -0.6, 0.45, 0.25, 0.1, 0.3]]
    .forEach(([x, y, z, a, b, c, r]) => { const m = mesh(new THREE.BoxGeometry(a, b, c), wallM, rotti, V(x, y, z)); m.rotation.z = r; });
  // ciminiero a strisce fra il blocco 3 e il blocco 4
  const cim = new THREE.Group(); cim.position.set(1.88, 0, -0.6); scene.add(cim);
  const rossoM = std(0xd8382c, { roughness: 0.6 }), biancoM = std(0xf2f2ee, { roughness: 0.6 });
  for (let i = 0; i < 8; i++) mesh(new THREE.CylinderGeometry(0.17 - i * 0.008, 0.17 - (i - 1) * 0.008, 0.55, 20), i % 2 ? biancoM : rossoM, cim, V(0, 1.9 + 0.275 + i * 0.55, 0));
  const lampada = glow(0xff3020, cim, 0.5); lampada.position.set(0, 6.4, 0);
  // detriti della seconda esplosione: blocchetti di grafite e qualche barretta arancione, in parabola
  const DET = [];
  const graM = std(0x1d1f24, { roughness: 0.7 }), barM = std(0xff8a3a, { emissive: 0xff5a10, emissiveIntensity: 0.8 });
  for (let i = 0; i < 34; i++) {
    const bar = i % 7 === 3, m = mesh(bar ? new THREE.CylinderGeometry(0.025, 0.025, 0.34, 8) : new THREE.BoxGeometry(0.13, 0.13, 0.2), bar ? barM : graM, scene);
    const a = rnd() * Math.PI * 2, sp = 1.0 + rnd() * 2.0;
    DET.push({ m, v: V(Math.cos(a) * sp, 3.2 + rnd() * 3.5, Math.sin(a) * sp * 0.7 + 0.4), r: V(rnd() * 8, rnd() * 8, rnd() * 8), t0: T_BOOM2 + rnd() * 0.15 });
  }
  // fumo: sprite scuri che salgono e si allargano
  const smokeTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const FUMO = Array.from({ length: 46 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: 0x5a5050, transparent: true, opacity: 0, depthWrite: false })); scene.add(s); return { s, ph: i / 46, k: hash(i * 3.7) }; });
  // flash della seconda esplosione (giallo)
  const boom = glow(0xffe08a, scene, 9); boom.position.set(2.75, 2.6, 1.0);

  const NOTTE = [new THREE.Color(0x0b1636), new THREE.Color(0x2a3f6e)], ROSSO = [new THREE.Color(0x2a0a10), new THREE.Color(0x7a2418)], GRIGIO = [new THREE.Color(0x7d848e), new THREE.Color(0xb4b9c0)];
  const GROUND = [new THREE.Color(0x23383a), new THREE.Color(0x3a2a24), new THREE.Color(0x56644e)];
  const CAM = track([[0, [0.3, 3.0, 22.0, 0.4, 1.9]], [3.9, [2.1, 2.2, 11.0, 2.45, 1.75]],
    [61.5, [1.5, 3.2, 15.5, 2.1, 2.7]], [64.8, [1.3, 3.4, 16.5, 2.0, 3.0]], [70.1, [0.8, 3.7, 18.0, 1.7, 3.5]]]);

  function aggiorna(tn, t) {
    const c = CAM(t), dopo = t >= T_BOOM2;
    camera.position.set(c[0] + Math.sin(tn * 0.3) * 0.03, c[1] + Math.sin(tn * 0.23) * 0.02, c[2]); camera.lookAt(c[3], c[4], 0);
    // cielo: notte → rosso (dopo l'esplosione) → giorno grigio
    const kr = smooth(ramp(t, ...T_ROSSO)), kg = smooth(ramp(t, ...T_GIORNO));
    const top = NOTTE[0].clone().lerp(ROSSO[0], kr).lerp(GRIGIO[0], kg), bot = NOTTE[1].clone().lerp(ROSSO[1], kr).lerp(GRIGIO[1], kg);
    bg.uniforms.top.value.copy(top); bg.uniforms.bottom.value.copy(bot);
    starM.opacity = 0.9 * (1 - kr); moon.material.opacity = 1; moon.visible = kr < 0.98; moonG.material.opacity = 0.35 * (1 - kr);
    groundM.color.copy(GROUND[0]).lerp(GROUND[1], kr).lerp(GROUND[2], kg);
    hemi.intensity = 0.9 + 0.5 * kg; hemi.color.set(0x8fa8e0).lerp(new THREE.Color(0xffb090), kr * (1 - kg)).lerp(new THREE.Color(0xdfe4ea), kg);
    moonL.intensity = 1.3 + 0.6 * kg;
    winM.color.set(0xffd36a).multiplyScalar(1 - 0.7 * kg);
    lampada.material.opacity = 0.8 * (0.5 + 0.5 * Math.sin(tn * 3)) * (1 - kg);
    // blocco 4
    B4.tetto.visible = !dopo; rotti.visible = buco.visible = dopo;
    const ard = dopo ? 0.85 + 0.15 * Math.sin(tn * 7) * Math.sin(tn * 3.1) : 0;
    brace.material.opacity = 0.8 * ard; brace.scale.setScalar(2.6 + 0.2 * Math.sin(tn * 5)); brace2.material.opacity = 0.6 * ard;
    fire.intensity = 24 * ard * (1 - 0.4 * kg);
    // detriti
    DET.forEach(d => {
      const u = t - d.t0; d.m.visible = dopo && u > 0 && u < 3.2;
      if (!d.m.visible) return;
      const y = 2.5 + d.v.y * u - 4.9 * u * u * 0.55; d.m.position.set(2.75 + d.v.x * u, Math.max(0.08, y), 0.2 + d.v.z * u);
      if (y > 0.08) d.m.rotation.set(d.r.x * u, d.r.y * u, d.r.z * u);
    });
    // fumo
    FUMO.forEach(f => {
      const age = ((tn * 0.11 + f.ph) % 1), on = smooth(ramp(t, T_BOOM2 + 0.1, T_BOOM2 + 1.2 + f.ph * 1.5));
      f.s.visible = dopo && on > 0.01; if (!f.s.visible) return;
      f.s.position.set(2.75 + (f.k - 0.5) * 0.5 + age * 1.6, 2.3 + age * 8.5, 0.1 - age * 1.2);
      f.s.scale.setScalar(0.9 + age * 3.4); f.s.material.opacity = 0.85 * on * Math.min(1, age * 6) * (1 - age);
      f.s.material.color.set(0x5a5050).lerp(new THREE.Color(0x4a4444), kg);
    });
    boom.material.opacity = t > T_BOOM2 - 0.05 ? 0.95 * Math.max(0, 1 - (t - T_BOOM2) / 0.7) : 0;
  }
  return { scene, camera, aggiorna };
}
