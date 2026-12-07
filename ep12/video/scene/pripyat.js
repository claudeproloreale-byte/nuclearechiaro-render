// Puntata 12 — PRIPYAT giocattolo (B11, 70,1–77,6). Giorno, cielo grigio: palazzi bianchi a più piani, la ruota panoramica
// gialla, una fila di autobus che si allontana sulla strada (evacuazione). Dal 74,6, dissolvenza lenta verso oggi: gli
// autobus non ci sono più, crescono alberi fra le case, la ruota è ferma, i palazzi sono un po' più grigi.
import { THREE, W, H, V, clamp01, smooth, ramp, lerp, hash, track, setSeed, rnd, std, basic, mesh, gradientBg, lights, addFade } from '/comune/base.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const OGGI = [74.4, 76.8];

export function creaPripyat() {
  setSeed(1204);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, W / H, 0.05, 300); scene.add(camera); addFade(camera);
  const bg = gradientBg(scene, 0x8e98a6, 0xd4d8de);
  lights(scene, 0.95);
  const groundM = std(0x8aa078, { roughness: 1 });
  mesh(new THREE.CircleGeometry(90, 64), groundM, scene, V(0, 0, -20)).rotation.x = -Math.PI / 2;
  // strada che va lontano (verso -z)
  mesh(new THREE.PlaneGeometry(1.6, 70), std(0x55595f, { roughness: 1 }), scene, V(0.4, 0.01, -25)).rotation.x = -Math.PI / 2;
  for (let i = 0; i < 30; i++) mesh(new THREE.PlaneGeometry(0.08, 0.7), basic(0xe8e8e0), scene, V(0.4, 0.02, 6 - i * 2.2)).rotation.x = -Math.PI / 2;
  // palazzi: finestre con una texture a griglia
  const winTex = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, 128, 256); g.fillStyle = '#5c7088'; for (let y = 10; y < 250; y += 24) for (let x = 10; x < 120; x += 22) g.fillRect(x, y, 13, 12); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
  const palM = new THREE.MeshStandardMaterial({ map: winTex, roughness: 0.85 });
  const PAL = [[-2.6, -4, 1.6, 4.2, 1.0], [-2.4, -8.5, 1.4, 5.0, 1.0], [2.5, -5.5, 1.5, 3.6, 1.0], [2.9, -10, 2.4, 4.6, 1.0], [-3.3, -13, 2.2, 5.4, 1.0], [3.0, -15.5, 1.6, 5.8, 1.0], [-1.6, -18, 3.0, 4.8, 1.0], [-5.5, -7, 1.2, 3.4, 1.0]];
  PAL.forEach(([x, z, w, h, d]) => {
    const geo = new RoundedBoxGeometry(w, h, d, 2, 0.04); const m = mesh(geo, palM, scene, V(x, h / 2, z));
    const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w * 1.2, uv.getY(i) * h * 0.9);
    mesh(new THREE.BoxGeometry(w + 0.04, 0.06, d + 0.04), std(0x8a8e94), scene, V(x, h + 0.03, z));
  });
  // ruota panoramica gialla
  const ruota = new THREE.Group(); ruota.position.set(-1.0, 2.0, -2.2); scene.add(ruota);
  const giallo = std(0xf2c230, { roughness: 0.45, metalness: 0.2 });
  [-0.6, 0.6].forEach(dx => { const l = mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.3, 8), giallo, scene, V(-1.0 + dx * 0.6, 1.0, -2.2 + dx * 0.12)); l.rotation.z = dx * 0.32; });
  const giro = new THREE.Group(); ruota.add(giro);
  mesh(new THREE.TorusGeometry(1.25, 0.035, 8, 64), giallo, giro);
  mesh(new THREE.TorusGeometry(0.9, 0.025, 8, 64), giallo, giro);
  const CAB = [];
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const r = mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.25, 6), giallo, giro, V(Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0)); r.rotation.z = a - Math.PI / 2;
    const cab = mesh(new RoundedBoxGeometry(0.2, 0.2, 0.2, 2, 0.05), std([0xe8503a, 0x4a8ae0, 0xf2c230, 0x5ab06a][i % 4]), scene); CAB.push({ cab, a }); }
  // autobus
  const BUS = Array.from({ length: 6 }, (_, i) => {
    const g = new THREE.Group(); scene.add(g);
    mesh(new RoundedBoxGeometry(0.55, 0.5, 1.4, 3, 0.1), std([0xf2c230, 0x4a8ae0, 0xe8e2d0][i % 3], { roughness: 0.5 }), g, V(0, 0.38, 0));
    mesh(new THREE.BoxGeometry(0.57, 0.16, 1.2), basic(0x2a3a4e), g, V(0, 0.5, 0));
    [[-0.28, 0.45], [0.28, 0.45], [-0.28, -0.45], [0.28, -0.45]].forEach(([x, z]) => mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 12), std(0x202020), g, V(x, 0.12, z)).rotation.z = Math.PI / 2);
    return { g, z0: 0.5 + i * 1.9 };
  });
  // alberi che crescono (oggi)
  const trunkM = std(0x7a5236), leafM = std(0x4a8a46, { roughness: 0.9 }), leaf2M = std(0x5fa050, { roughness: 0.9 });
  const ALB = [];
  for (let i = 0; i < 46; i++) {
    const x = (rnd() - 0.5) * 11, z = -1 - rnd() * 18; if (Math.abs(x - 0.4) < 1.1) continue;
    if (PAL.some(([px, pz, w, , d]) => Math.abs(x - px) < w / 2 + 0.4 && Math.abs(z - pz) < d / 2 + 0.4)) continue;
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const s = 0.7 + rnd() * 0.9;
    mesh(new THREE.CylinderGeometry(0.08 * s, 0.12 * s, 0.9 * s, 8), trunkM, g, V(0, 0.45 * s, 0));
    mesh(new THREE.SphereGeometry(0.55 * s, 14, 10), i % 2 ? leafM : leaf2M, g, V(0, 1.1 * s, 0));
    ALB.push({ g, d: rnd() * 1.2 });
  }
  const CAM = track([[70.1, [3.2, 5.0, 13.5, 0.0, 1.6, -7]], [77.6, [2.4, 4.4, 12.0, -0.2, 1.8, -8]]]);
  const C0 = [new THREE.Color(0x8e98a6), new THREE.Color(0xd4d8de)], C1 = [new THREE.Color(0x9aa6b4), new THREE.Color(0xdde2e6)];

  function aggiorna(tn, t) {
    const c = CAM(t);
    camera.position.set(c[0] + Math.sin(tn * 0.3) * 0.03, c[1], c[2]); camera.lookAt(c[3], c[4], c[5]);
    const k = smooth(ramp(t, ...OGGI));
    bg.uniforms.top.value.copy(C0[0]).lerp(C1[0], k); bg.uniforms.bottom.value.copy(C0[1]).lerp(C1[1], k);
    palM.color.set(0xffffff).lerp(new THREE.Color(0xbab6ae), k);
    groundM.color.set(0x8aa078).lerp(new THREE.Color(0x6f9a5a), k);
    // la ruota gira piano e si ferma
    const ang = 0.12 * Math.min(t, 74.4);   // gira piano, poi resta ferma
    giro.rotation.z = ang;
    CAB.forEach(({ cab, a }) => { const p = new THREE.Vector3(Math.cos(a + ang) * 1.25, Math.sin(a + ang) * 1.25 - 0.18, 0); cab.position.copy(ruota.position).add(p); });
    // autobus in fila che si allontanano
    BUS.forEach((b, i) => { const z = b.z0 - (t - 70.1) * 3.2; b.g.position.set(0.15 + (i % 2) * 0.5, 0, z); b.g.visible = z > -40 && t < 75.0 + i * 0.1; });
    ALB.forEach(a => { const s = smooth(ramp(t, OGGI[0] + a.d, OGGI[0] + a.d + 1.2)); a.g.visible = s > 0.01; a.g.scale.setScalar(Math.max(0.001, s)); });
  }
  return { scene, camera, aggiorna };
}
