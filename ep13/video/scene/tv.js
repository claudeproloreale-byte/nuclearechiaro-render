// Puntata 13 — IL TELEVISORE (B3, 12,1–19,6). Sera del 28 aprile 1986, appartamento sovietico al buio: carta da parati,
// tavolo con il centrino, televisore a tubo con la cassa di legno, le manopole e l'antenna. Sullo schermo il telegiornale
// stilizzato (fondo blu, mezzobusto senza volto, nessun logo vero), con le righe del tubo e lo sfarfallio. La luce dello
// schermo illumina la stanza; sul vetro si riflette un bagliore arancione (il reattore). La camera si avvicina piano.
// Scala: 1 unità = 1 m.
import { THREE, W, H, V, clamp01, smooth, ramp, lerp, hash, track, setSeed, rnd, std, basic, mesh, glow, gradientBg, addFade } from '/comune/base.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { ambiente } from './materiali.js';

const tex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };

export function creaTv(renderer) {
  setSeed(1304);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, W / H, 0.02, 60); scene.add(camera); addFade(camera);
  gradientBg(scene, 0x05060a, 0x0b0d14);
  if (renderer) { scene.environment = ambiente(renderer); scene.environmentIntensity = 0.08; }
  scene.add(new THREE.HemisphereLight(0x50607a, 0x1a1410, 0.35));
  const lampada = new THREE.PointLight(0xffb060, 2.2, 6, 1.6); lampada.position.set(-1.6, 1.5, 0.6); scene.add(lampada);
  const schermoL = new THREE.PointLight(0x8ab0ff, 2.2, 5, 1.5); schermoL.position.set(0, 1.05, 0.55); scene.add(schermoL);
  // carta da parati (motivo a rombi, anni '70) e pavimento di legno
  const carta = tex(512, 512, (g, w, h) => { g.fillStyle = '#6a5a44'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) { g.fillStyle = (x + y) % 128 ? '#5c4d3a' : '#77664c'; g.beginPath(); g.moveTo(x + 32, y + 4); g.lineTo(x + 60, y + 32); g.lineTo(x + 32, y + 60); g.lineTo(x + 4, y + 32); g.closePath(); g.fill();
      g.fillStyle = 'rgba(200,180,130,0.25)'; g.beginPath(); g.arc(x + 32, y + 32, 6, 0, 6.29); g.fill(); } }, [6, 3]);
  mesh(new THREE.PlaneGeometry(8, 3), std(0xffffff, { map: carta, roughness: 0.95 }), scene, V(0, 1.5, -0.6));
  const legno = tex(512, 512, (g, w, h) => { g.fillStyle = '#4a2e1c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { g.strokeStyle = `rgba(${rnd() < 0.5 ? '30,16,8' : '110,70,40'},${0.15 + rnd() * 0.2})`; g.lineWidth = 1 + rnd() * 3; g.beginPath(); const y = rnd() * h; g.moveTo(0, y); g.bezierCurveTo(w / 3, y + (rnd() - 0.5) * 20, 2 * w / 3, y + (rnd() - 0.5) * 20, w, y + (rnd() - 0.5) * 10); g.stroke(); } }, [3, 3]);
  const pav = mesh(new THREE.PlaneGeometry(8, 6), std(0xffffff, { map: legno, roughness: 0.6 }), scene, V(0, 0, 2)); pav.rotation.x = -Math.PI / 2;
  // mobile basso di legno scuro con il centrino
  const mobM = std(0xffffff, { map: legno, roughness: 0.5 });
  mesh(new RoundedBoxGeometry(1.5, 0.62, 0.55, 2, 0.02), mobM, scene, V(0, 0.31, -0.25));
  const centrino = mesh(new THREE.CircleGeometry(0.42, 40), std(0xf0ece0, { roughness: 1, transparent: true, opacity: 0.92 }), scene, V(0, 0.625, -0.22)); centrino.rotation.x = -Math.PI / 2; centrino.scale.set(1.3, 0.75, 1);
  // televisore: cassa di legno, cornice nera, schermo curvo, pannello delle manopole, antenna a V
  const tvG = new THREE.Group(); tvG.position.set(0, 0.63, -0.25); scene.add(tvG);
  const cassaM = std(0xffffff, { map: tex(256, 256, (g, w, h) => { g.fillStyle = '#5c3a22'; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(30,16,8,${0.1 + rnd() * 0.2})`; g.lineWidth = 1 + rnd() * 2; g.beginPath(); const y = rnd() * h; g.moveTo(0, y); g.lineTo(w, y + (rnd() - 0.5) * 8); g.stroke(); } }), roughness: 0.45 });
  mesh(new RoundedBoxGeometry(0.74, 0.56, 0.5, 3, 0.03), cassaM, tvG, V(0, 0.28, 0));
  mesh(new RoundedBoxGeometry(0.52, 0.44, 0.04, 3, 0.04), std(0x141414, { roughness: 0.4 }), tvG, V(-0.08, 0.29, 0.24));
  // schermo: texture del telegiornale ridisegnata
  const SW = 512, SH = 400, sc = document.createElement('canvas'); sc.width = SW; sc.height = SH; const sg = sc.getContext('2d'); const stx = new THREE.CanvasTexture(sc); stx.colorSpace = THREE.SRGBColorSpace;
  const schermoGeo = new THREE.PlaneGeometry(0.44, 0.34, 16, 12); { const p = schermoGeo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, 0.03 - (x * x + y * y) * 0.35); } }
  const schermo = mesh(schermoGeo, new THREE.MeshBasicMaterial({ map: stx }), tvG, V(-0.08, 0.29, 0.255));
  // vetro con il riflesso arancione
  const riflesso = glow(0xff7a2a, tvG, 0.2); riflesso.position.set(0.0, 0.36, 0.3);
  const vetro = mesh(schermoGeo.clone(), new THREE.MeshPhysicalMaterial({ color: 0x223040, transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0.2, clearcoat: 1 }), tvG, V(-0.08, 0.29, 0.262));
  // pannello delle manopole
  mesh(new THREE.BoxGeometry(0.12, 0.44, 0.02), std(0x2a2a2a, { roughness: 0.5 }), tvG, V(0.27, 0.29, 0.25));
  [0.42, 0.3, 0.2].forEach((y, i) => { const k = mesh(new THREE.CylinderGeometry(0.03, 0.032, 0.03, 18), std(0xc8c4b8, { metalness: 0.6, roughness: 0.3 }), tvG, V(0.27, y, 0.27)); k.rotation.x = Math.PI / 2; });
  for (let k = 0; k < 6; k++) mesh(new THREE.BoxGeometry(0.08, 0.006, 0.01), std(0x111111), tvG, V(0.27, 0.11 - k * 0.012, 0.262));
  const ant = std(0xbfbfbf, { metalness: 0.8, roughness: 0.25 });
  [-0.45, 0.4].forEach(a => { const m = mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.6, 6), ant, tvG, V(Math.sin(a) * 0.3, 0.56 + Math.cos(a) * 0.3, -0.05)); m.rotation.z = -a; });
  mesh(new THREE.SphereGeometry(0.04, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), std(0x2a2a2a), tvG, V(0, 0.56, -0.05));
  // a sinistra la lampada da tavolo con il paralume; a destra un vaso e una foto incorniciata (sagome)
  mesh(new THREE.CylinderGeometry(0.03, 0.08, 0.32, 16), std(0x8a6a3a, { metalness: 0.4, roughness: 0.4 }), scene, V(-0.6, 0.79, -0.3));
  mesh(new THREE.CylinderGeometry(0.1, 0.17, 0.2, 24, 1, true), std(0xe8c890, { emissive: 0xffa040, emissiveIntensity: 0.55, side: THREE.DoubleSide, roughness: 0.9 }), scene, V(-0.6, 1.02, -0.3));
  mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.2, 16), std(0x3a6a8a, { roughness: 0.25, metalness: 0.2 }), scene, V(0.58, 0.73, -0.3));
  mesh(new THREE.BoxGeometry(0.16, 0.2, 0.02), std(0x6a4a2a), scene, V(0.52, 0.73, -0.42)).rotation.x = -0.15;
  // finestra a destra: notte, lontano un bagliore arancione basso
  const fin = new THREE.Group(); fin.position.set(1.6, 1.45, -0.58); scene.add(fin);
  mesh(new THREE.PlaneGeometry(0.9, 1.2), basic(0x0a1020), fin);
  const bF = glow(0xff6a20, fin, 0.5); bF.position.set(-0.1, -0.42, 0.02); bF.material.opacity = 0.5;
  mesh(new THREE.BoxGeometry(0.95, 0.05, 0.05), std(0xd8d4c8), fin, V(0, 0, 0.03)); mesh(new THREE.BoxGeometry(0.05, 1.25, 0.05), std(0xd8d4c8), fin, V(0, 0, 0.03));
  const tenda = mesh(new THREE.PlaneGeometry(0.5, 1.4, 12, 1), std(0x8a7a5a, { roughness: 1, side: THREE.DoubleSide }), fin, V(-0.5, 0, 0.08)); { const p = tenda.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 40) * 0.025); }

  // il telegiornale: fondo blu con il globo a linee, mezzobusto scuro senza volto, scrivania, righe del tubo
  const disegna = (tn, t) => {
    const g = sg;
    const gr = g.createLinearGradient(0, 0, 0, SH); gr.addColorStop(0, '#1e3c78'); gr.addColorStop(1, '#0c1a3c'); g.fillStyle = gr; g.fillRect(0, 0, SW, SH);
    g.strokeStyle = 'rgba(150,190,255,0.35)'; g.lineWidth = 2; const gx = 395, gy = 120, R = 80;
    g.beginPath(); g.arc(gx, gy, R, 0, 6.29); g.stroke(); for (let k = -2; k <= 2; k++) { g.beginPath(); g.ellipse(gx, gy, Math.abs(k) * R / 2.5 + 2, R, 0, 0, 6.29); g.stroke(); g.beginPath(); g.moveTo(gx - Math.sqrt(R * R - (k * R / 2.6) ** 2), gy + k * R / 2.6); g.lineTo(gx + Math.sqrt(R * R - (k * R / 2.6) ** 2), gy + k * R / 2.6); g.stroke(); }
    // mezzobusto (si muove appena: parla)
    const dy = Math.sin(tn * 3.1) * 1.5;
    g.fillStyle = '#1a1c24'; g.beginPath(); g.moveTo(90, SH); g.quadraticCurveTo(100, 250 + dy, 180, 238 + dy); g.lineTo(260, 238 + dy); g.quadraticCurveTo(340, 250 + dy, 350, SH); g.closePath(); g.fill();
    g.fillStyle = '#e8e8ea'; g.beginPath(); g.moveTo(200, 238 + dy); g.lineTo(220, 290 + dy); g.lineTo(240, 238 + dy); g.closePath(); g.fill();
    g.fillStyle = '#7a1a1a'; g.fillRect(214, 252 + dy, 12, 40);
    g.fillStyle = '#c8a890'; g.beginPath(); g.ellipse(220, 175 + dy, 44, 56, 0, 0, 6.29); g.fill();
    g.fillStyle = '#3a2a20'; g.beginPath(); g.ellipse(220, 140 + dy, 46, 30, 0, Math.PI, 0); g.fill();
    // scrivania
    g.fillStyle = '#5a3a24'; g.fillRect(0, 330, SW, 70); g.fillStyle = '#7a5234'; g.fillRect(0, 326, SW, 8);
    g.fillStyle = '#e8e4da'; g.save(); g.translate(140, 340); g.rotate(-0.05); g.fillRect(0, 0, 90, 30); g.restore();
    // righe del tubo, vignetta, sfarfallio
    g.fillStyle = 'rgba(0,0,0,0.18)'; for (let y = 0; y < SH; y += 4) g.fillRect(0, y, SW, 2);
    const vg = g.createRadialGradient(SW / 2, SH / 2, SH * 0.3, SW / 2, SH / 2, SW * 0.7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.6)'); g.fillStyle = vg; g.fillRect(0, 0, SW, SH);
    g.fillStyle = `rgba(255,255,255,${0.03 + 0.03 * hash(Math.floor(tn * 30))})`; g.fillRect(0, 0, SW, SH);
    stx.needsUpdate = true;
  };
  const CAM = track([[12.1, [0.55, 1.05, 2.4, 0.0, 0.92, -0.3]], [19.6, [0.25, 0.98, 1.35, -0.04, 0.92, -0.3]]]);

  function aggiorna(tn, t) {
    const c = CAM(t); camera.position.set(c[0] + Math.sin(tn * 0.35) * 0.006, c[1] + Math.sin(tn * 0.27) * 0.004, c[2]); camera.lookAt(c[3], c[4], c[5]);
    disegna(tn, t);
    const fl = 0.85 + 0.15 * hash(Math.floor(tn * 24));
    schermoL.intensity = 2.2 * fl;
    riflesso.material.opacity = 0.22 + 0.05 * Math.sin(tn * 2.3); riflesso.scale.set(0.3, 0.2, 1);
    bF.material.opacity = 0.45 + 0.1 * Math.sin(tn * 1.7);
  }
  return { scene, camera, aggiorna };
}
