// Puntata 13 — IL MERCATO, ITALIA, MAGGIO 1986 (B9, 59,6–64,6). Piazza con il selciato e le facciate color ocra con le
// persiane verdi; bancarelle con il tendone a righe e le cassette di insalata e spinaci, piene e invendute; su ogni banco
// il cartello del divieto (cerchio rosso barrato sopra un cespo d'insalata, nessun testo). Luce chiara di primavera,
// la camera scorre piano lungo i banchi. Scala: 1 unità = 1 m.
import { THREE, W, H, V, clamp01, smooth, ramp, lerp, hash, track, setSeed, rnd, std, basic, mesh, glow, gradientBg, addFade } from '/comune/base.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { ambiente } from './materiali.js';

const tex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };

export function creaMercato(renderer) {
  setSeed(1308);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, W / H, 0.05, 300); scene.add(camera); addFade(camera);
  gradientBg(scene, 0x8fb0d0, 0xdfe8ee);
  if (renderer) { scene.environment = ambiente(renderer); scene.environmentIntensity = 0.15; }   // v4: meno riflessi
  scene.add(new THREE.HemisphereLight(0xe8eef4, 0x7a6a58, 1.3));
  const sole = new THREE.DirectionalLight(0xfff0d8, 1.5); sole.position.set(14, 22, 10); sole.castShadow = true;
  sole.shadow.mapSize.set(2048, 2048); Object.assign(sole.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 80 }); sole.shadow.bias = -0.0005; sole.shadow.radius = 3;
  scene.add(sole); scene.add(sole.target); sole.target.position.set(0, 0, -3);
  const ombra = (m, c = true, r = true) => { m.castShadow = c; m.receiveShadow = r; return m; };
  // selciato
  const selciato = tex(512, 512, (g, w, h) => { g.fillStyle = '#7a7268'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) for (let x = -(y / 32 % 2) * 16; x < w; x += 32) { { const v = 120 + rnd() * 30; g.fillStyle = `rgb(${v + 8},${v},${v - 10})`; } g.beginPath(); g.roundRect(x + 2, y + 2, 28, 28, 7); g.fill(); } }, [14, 14]);
  ombra(mesh(new THREE.PlaneGeometry(60, 60), std(0xffffff, { map: selciato, roughness: 0.85 }), scene, V(0, 0, -10)), false).rotation.x = -Math.PI / 2;
  // facciate sul fondo: ocra, rosa antico, giallo, con le persiane verdi
  const facciata = (col) => tex(512, 512, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '90,60,40' : '255,240,220'},${0.03 + rnd() * 0.05})`; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 10, 2 + rnd() * 30); }
    g.fillStyle = 'rgba(80,60,40,0.25)'; g.fillRect(0, h - 120, w, 120);
    for (let f = 0; f < 3; f++) for (let b = 0; b < 3; b++) { const x = 50 + b * 160, y = 40 + f * 120; g.fillStyle = '#3a4a3a'; g.fillRect(x, y, 30, 80); g.fillRect(x + 70, y, 30, 80); g.fillStyle = '#2a2a2e'; g.fillRect(x + 30, y, 40, 80);
      g.fillStyle = '#4a6a4a'; for (let k = 0; k < 8; k++) { g.fillRect(x + 2, y + 4 + k * 9, 26, 5); g.fillRect(x + 72, y + 4 + k * 9, 26, 5); } g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(x - 4, y + 80, 108, 6); }
    for (let b = 0; b < 3; b++) { g.fillStyle = '#3a2e26'; g.beginPath(); g.roundRect(55 + b * 160, 410, 90, 102, [40, 40, 0, 0]); g.fill(); } });
  const COLS = ['#d8a868', '#d89a88', '#e0c070', '#c88a5a', '#dcb488'];
  for (let i = 0; i < 6; i++) { const x = -15 + i * 6.2, hh = 11 + hash(i * 3.3) * 3; ombra(mesh(new THREE.BoxGeometry(6.2, hh, 4), [std(0xd0c0a0), std(0xd0c0a0), std(0x8a5a40), std(0x8a5a40), std(0xffffff, { map: facciata(COLS[i % 5]), roughness: 0.9 }), std(0xd0c0a0)], scene, V(x, hh / 2, -12)));
    ombra(mesh(new THREE.BoxGeometry(6.4, 0.4, 4.6), std(0x9a6a48, { roughness: 0.8 }), scene, V(x, hh + 0.2, -11.8))); }
  // bancarelle
  // v5: righe di colori diversi da un banco all'altro e bordo scuro, così le tende non si confondono con quelle dietro
  const TINTE = ['#2e6a4a', '#a83228', '#2a5a8a', '#c88a2a'];
  const tendaTex = c => tex(256, 64, (g, w, h) => { for (let x = 0; x < w; x += 32) { g.fillStyle = (x / 32) % 2 ? '#f2eee4' : c; g.fillRect(x, 0, 32, h); } g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, h - 10, w, 10); });
  const TENDE = TINTE.map(tendaTex);
  let nBanco = 0;
  const cassaM = std(0xc8a878, { roughness: 0.85 }), legnoM = std(0x7a5a3a, { roughness: 0.85 }), ferroM = std(0x5a5e62, { metalness: 0.2, roughness: 0.7 });
  const insM = [std(0x8ac85a, { roughness: 0.6 }), std(0x6aa848, { roughness: 0.6 }), std(0x4a7a30, { roughness: 0.65 }), std(0x3a6a2a, { roughness: 0.7 })];
  const foglia = new THREE.SphereGeometry(0.1, 10, 8); foglia.scale(1, 0.6, 1);
  // cartello del divieto: cerchio rosso barrato sopra un cespo d'insalata
  const divieto = tex(256, 256, (g, w, h) => { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, 128, 120, 0, 6.29); g.fill();
    g.fillStyle = '#6ab040'; for (let k = 0; k < 9; k++) { const a = k * 0.7; g.beginPath(); g.ellipse(128 + Math.cos(a) * 26, 140 + Math.sin(a) * 16, 42, 26, a, 0, 6.29); g.fill(); } g.fillStyle = '#4a8a2a'; g.beginPath(); g.arc(128, 130, 30, 0, 6.29); g.fill();
    g.strokeStyle = '#d82a22'; g.lineWidth = 26; g.beginPath(); g.arc(128, 128, 104, 0, 6.29); g.stroke(); g.beginPath(); g.moveTo(54, 54); g.lineTo(202, 202); g.stroke(); });
  const cartM = new THREE.MeshStandardMaterial({ map: divieto, roughness: 0.5, transparent: true });
  const banco = (x, z, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); const tendaT = TENDE[nBanco++ % TENDE.length], bordoM = std(0x2a2622, { roughness: 0.8 });
    ombra(mesh(new THREE.BoxGeometry(3.2, 0.08, 1.4), legnoM, g, V(0, 0.85, 0)));
    [[-1.5, -0.6], [1.5, -0.6], [-1.5, 0.6], [1.5, 0.6]].forEach(([a, b]) => mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 8), ferroM, g, V(a, 1.2, b)));
    const tenda = ombra(mesh(new THREE.PlaneGeometry(3.6, 1.9), std(0xffffff, { map: tendaT, roughness: 0.8, side: THREE.DoubleSide }), g, V(0, 2.45, 0)), true, false); tenda.rotation.x = -Math.PI / 2 + 0.22;
    mesh(new THREE.PlaneGeometry(3.6, 0.25), std(0xffffff, { map: tendaT, roughness: 0.8, side: THREE.DoubleSide }), g, V(0, 2.12, 0.94));
    // bordo: listelli scuri lungo i lati della tenda e sotto la mantovana
    mesh(new THREE.BoxGeometry(3.64, 0.035, 0.035), bordoM, g, V(0, 1.995, 0.95)); mesh(new THREE.BoxGeometry(3.64, 0.035, 0.035), bordoM, g, V(0, 2.25, 0.95));
    [-1, 1].forEach(sx => { const b = mesh(new THREE.BoxGeometry(0.035, 0.035, 1.96), bordoM, g, V(sx * 1.81, 2.45, 0)); b.rotation.x = 0.22; });
    { const b = mesh(new THREE.BoxGeometry(3.64, 0.035, 0.035), bordoM, g, V(0, 2.665, -0.93)); }
    // cassette piene (due file)
    for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) { const cx = -1.15 + k * 0.76, cz = -0.32 + r * 0.62, cy = 0.89 + r * 0.06;
      const cs = ombra(mesh(new THREE.BoxGeometry(0.68, 0.2, 0.52), cassaM, g, V(cx, cy + 0.1, cz))); cs.rotation.x = r ? -0.08 : 0;
      const n = 26, im = new THREE.InstancedMesh(foglia, insM[(k + r * 2) % 4], n), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3();
      for (let i = 0; i < n; i++) { Q.setFromEuler(new THREE.Euler(rnd() * 0.8, rnd() * 6, rnd() * 0.8)); const s = 0.8 + rnd() * 0.8; S.set(s, s, s); P.set(cx + (rnd() - 0.5) * 0.55, cy + 0.2 + rnd() * 0.1, cz + (rnd() - 0.5) * 0.42); M.compose(P, Q, S); im.setMatrixAt(i, M); }
      im.castShadow = true; g.add(im); }
    // cartello su un'asta
    mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.7, 6), ferroM, g, V(1.3, 1.25, 0.55));
    const cart = mesh(new THREE.CircleGeometry(0.24, 40), cartM, g, V(1.3, 1.62, 0.57)); cart.userData.on = true;
    return { g, cart }; };
  const BANCHI = [banco(-2.4, -3.0, 0.08), banco(1.4, -4.6, -0.12), banco(-3.6, -7.2, 0.1), banco(3.8, -8.4, -0.18)];
  // una bilancia sul primo banco e un'ape di carta? no: qualche cassetta vuota impilata accanto
  for (let k = 0; k < 4; k++) ombra(mesh(new THREE.BoxGeometry(0.68, 0.2, 0.52), cassaM, scene, V(-4.6, 0.1 + k * 0.2, -2.0))).rotation.y = hash(k) * 0.3;
  // un lampione e una fontanella
  mesh(new THREE.CylinderGeometry(0.07, 0.1, 4.2, 10), std(0x3a3e42, { metalness: 0.6, roughness: 0.4 }), scene, V(5.2, 2.1, -2.2));
  mesh(new THREE.SphereGeometry(0.22, 16, 12), std(0xe2e0d6, { roughness: 0.8 }), scene, V(5.2, 4.3, -2.2));
  const CAM = track([[59.6, [3.4, 2.3, 5.8, -1.0, 1.75, -4.2]], [64.6, [1.6, 2.2, 5.2, -1.8, 1.7, -4.4]]]);   // v5: bancarelle al centro

  function aggiorna(tn, t) {
    const c = CAM(t); camera.position.set(c[0] + Math.sin(tn * 0.3) * 0.01, c[1] + Math.sin(tn * 0.23) * 0.006, c[2]); camera.lookAt(c[3], c[4], c[5]);
    BANCHI.forEach((b, i) => { b.cart.scale.setScalar(Math.max(0.001, smooth(ramp(t, 60.2 + i * 0.25, 60.6 + i * 0.25)))); });
  }
  return { scene, camera, aggiorna };
}
