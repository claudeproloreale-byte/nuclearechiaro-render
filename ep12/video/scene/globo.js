// Puntata 12 — MAPPAMONDO giocattolo (B12, 77,6–83,6): sfera azzurra con continenti verdi «a macchie» (non geografici),
// meridiano d'ottone e base. Un punto interrogativo salta sopra il globo da un punto all'altro senza fermarsi su nessun
// paese: la risposta non si vede.
import { THREE, W, H, V, clamp01, smooth, ramp, lerp, hash, track, std, basic, mesh, glow, gradientBg, lights, addFade } from '/comune/base.js';

export function creaGlobo() {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, W / H, 0.05, 100); scene.add(camera); addFade(camera);
  gradientBg(scene, 0x2f86e6, 0xc6ebff);
  lights(scene, 1.05);
  // sfera con i colori sui vertici: mare azzurro, terre verdi (rumore fatto di seni)
  const geo = new THREE.SphereGeometry(1, 96, 64), pos = geo.attributes.position, col = [];
  const mare = new THREE.Color(0x3a8ae0), terra = new THREE.Color(0x6cc070), costa = new THREE.Color(0xe8d890);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const n = Math.sin(x * 3.1 + 1.3) * Math.cos(y * 2.7 - 0.4) + Math.sin(z * 3.7 + y * 1.9) * 0.8 + Math.sin(x * 6.3 - z * 5.1) * 0.35;
    const c = n > 0.55 ? terra : n > 0.45 ? costa : mare; col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const supporto = new THREE.Group(); supporto.position.set(0, 0.9, 0); scene.add(supporto);
  const asse = new THREE.Group(); asse.rotation.z = 0.41; supporto.add(asse);
  // v6 (nota dell'autore: «troppo pixeloso»): stessa forma delle terre ma disegnata su una texture 2048×1024 con i bordi sfumati
  const tc = document.createElement('canvas'); tc.width = 2048; tc.height = 1024; const tg = tc.getContext('2d'), img = tg.createImageData(2048, 1024);
  for (let j = 0; j < 1024; j++) { const lat = Math.PI / 2 - j / 1024 * Math.PI; for (let i = 0; i < 2048; i++) { const lon = i / 2048 * Math.PI * 2 - Math.PI;
    const x = Math.cos(lat) * Math.sin(lon), y = Math.sin(lat), z = Math.cos(lat) * Math.cos(lon);
    const n = Math.sin(x * 3.1 + 1.3) * Math.cos(y * 2.7 - 0.4) + Math.sin(z * 3.7 + y * 1.9) * 0.8 + Math.sin(x * 6.3 - z * 5.1) * 0.35;
    const kT = smooth(clamp01((n - 0.5) / 0.06)), kC = smooth(clamp01((n - 0.43) / 0.05)) * (1 - kT), kM = 1 - kT - kC, p = (j * 2048 + i) * 4, prof = clamp01((0.45 - n) / 0.8);
    img.data[p] = kM * lerp(70, 40, prof) + kC * 232 + kT * lerp(108, 86, clamp01((n - 0.55) * 2)); img.data[p + 1] = kM * lerp(150, 110, prof) + kC * 216 + kT * lerp(192, 160, clamp01((n - 0.55) * 2)); img.data[p + 2] = kM * lerp(232, 200, prof) + kC * 144 + kT * lerp(112, 90, clamp01((n - 0.55) * 2)); img.data[p + 3] = 255; } }
  tg.putImageData(img, 0, 0); const gtx = new THREE.CanvasTexture(tc); gtx.colorSpace = THREE.SRGBColorSpace; gtx.anisotropy = 8;
  const globo = mesh(new THREE.SphereGeometry(1, 96, 64), new THREE.MeshStandardMaterial({ map: gtx, roughness: 0.55 }), asse);
  const ottone = std(0xd8a848, { metalness: 0.6, roughness: 0.3 });
  const mer = mesh(new THREE.TorusGeometry(1.1, 0.03, 10, 64, Math.PI * 1.25), ottone, asse); mer.rotation.z = -Math.PI * 0.62;
  mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.6, 8), ottone, scene, V(0, -0.45, 0));
  mesh(new THREE.CylinderGeometry(0.42, 0.55, 0.16, 32), std(0x7a5236, { roughness: 0.6 }), scene, V(0, -0.78, 0));
  // punto interrogativo (testo su un piano, sempre verso la camera)
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.font = '700 220px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 22; g.strokeStyle = '#0c1c4a'; g.lineJoin = 'round';
  g.strokeText('?', 128, 140); g.fillStyle = '#ffd23a'; g.fillText('?', 128, 140);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  const qm = mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }), scene);
  const qg = glow(0xffe890, scene, 0.9);
  // salti: da un punto della superficie all'altro (angoli sulla parte visibile)
  const PUNTI = [[-0.6, 0.5], [0.5, 0.75], [0.1, 0.2], [-0.4, -0.1], [0.65, 0.15], [-0.1, 0.85], [0.45, -0.2], [-0.65, 0.3], [0.2, 0.55], [-0.3, 0.6]];
  const sup = ([a, e]) => V(Math.sin(a) * Math.cos(e) * 1.0, 0.9 + Math.sin(e) * 1.0, Math.cos(a) * Math.cos(e) * 1.0);
  const CAM = track([[77.6, [0.0, 1.0, 9.6, 0, 0.75]], [86.8, [0.4, 1.0, 8.4, 0, 0.8]]]);

  function aggiorna(tn, t) {
    const cc = CAM(t); camera.position.set(cc[0] + Math.sin(tn * 0.3) * 0.03, cc[1], cc[2]); camera.lookAt(cc[3], cc[4], 0);
    globo.rotation.y = tn * 0.35;
    const T = 0.75, s = (t - 78.0) / T, k = Math.floor(s), u = s - k, a = PUNTI[((k % 10) + 10) % 10], b = PUNTI[((k + 1) % 10 + 10) % 10];
    const vis = smooth(ramp(t, 78.0, 78.4));
    const pa = sup(a), pb = sup(b), p = pa.clone().lerp(pb, smooth(u)); const n = p.clone().sub(V(0, 0.9, 0)).normalize();
    p.addScaledVector(n, 0.38 + 0.55 * Math.sin(Math.PI * u));
    qm.position.copy(p); qm.lookAt(camera.position); qm.scale.setScalar(Math.max(0.001, vis * (1 - 0.12 * Math.sin(Math.PI * u * 2))));
    qm.visible = false; qg.material.opacity = 0;   // v5: niente punto interrogativo (l'indovinello è stato tolto)
  }
  return { scene, camera, aggiorna };
}
