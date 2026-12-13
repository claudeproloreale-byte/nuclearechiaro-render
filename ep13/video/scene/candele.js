// Puntata 13 — LE VITTIME (B11, 64,6–75,1). Fondo nero, tono sobrio: su una lastra di pietra scura, tre file di dieci
// candele bianche si accendono una alla volta (64,9–66,7: le 30 vittime dirette). Poi restano accese, più in basso
// nell'inquadratura, mentre nel primo piano passano la scheda della tiroide e quella delle stime.
import { THREE, W, H, V, clamp01, smooth, ramp, lerp, hash, track, setSeed, rnd, std, basic, mesh, glow, gradientBg, addFade } from '/comune/base.js';

export const ACCENDI = [64.9, 66.7];

export function creaCandele() {
  setSeed(1309);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, W / H, 0.02, 100); scene.add(camera); addFade(camera);
  gradientBg(scene, 0x020203, 0x0a0806);
  const amb = new THREE.HemisphereLight(0x302820, 0x000000, 0.25); scene.add(amb);
  const calda = new THREE.PointLight(0xffa050, 0, 6, 1.4); calda.position.set(0, 0.6, 0.3); scene.add(calda);
  const calda2 = new THREE.PointLight(0xffa050, 0, 5, 1.6); calda2.position.set(0, 0.35, 1.0); scene.add(calda2);
  // lastra di pietra
  const pietra = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#2a2826'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2000; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '10,10,10' : '90,86,80'},${0.05 + rnd() * 0.08})`; g.beginPath(); g.arc(rnd() * 512, rnd() * 512, 1 + rnd() * 6, 0, 6.29); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  mesh(new THREE.BoxGeometry(3.4, 0.1, 1.8), std(0xffffff, { map: pietra, roughness: 0.35, metalness: 0.1 }), scene, V(0, -0.05, 0.3));
  // candele: cilindro di cera, colatura, stoppino, fiamma (sprite) con il bagliore
  const ceraM = std(0xc8c0b4, { roughness: 0.5, emissive: 0xffa040, emissiveIntensity: 0 });
  const fiammaTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 84, 2, 32, 72, 52);
    gr.addColorStop(0, 'rgba(255,255,240,1)'); gr.addColorStop(0.3, 'rgba(255,210,120,0.95)'); gr.addColorStop(0.7, 'rgba(255,120,30,0.5)'); gr.addColorStop(1, 'rgba(255,80,0,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(32, 4); g.bezierCurveTo(52, 50, 58, 90, 32, 120); g.bezierCurveTo(6, 90, 12, 50, 32, 4); g.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const CAND = [];
  for (let r = 0; r < 3; r++) for (let k = 0; k < 10; k++) {
    const i = r * 10 + k, x = -1.26 + k * 0.28 + (r % 2) * 0.14, z = -0.25 + r * 0.32, h = 0.2 + hash(i * 3.1) * 0.12;
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    const cera = mesh(new THREE.CylinderGeometry(0.045, 0.048, h, 20), ceraM.clone(), g, V(0, h / 2, 0));
    mesh(new THREE.SphereGeometry(0.02, 8, 6), cera.material, g, V(0.035, h - 0.02, 0.02)).scale.set(0.6, 1.6, 0.6);
    mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.02, 4), std(0x1a1a1a), g, V(0, h + 0.01, 0));
    const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: fiammaTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); f.scale.set(0.05, 0.1, 1); f.position.set(0, h + 0.05, 0); g.add(f);
    const a = glow(0xffa040, g, 0.4); a.position.set(0, h + 0.04, 0);
    CAND.push({ g, cera, f, a, h, t0: ACCENDI[0] + (ACCENDI[1] - ACCENDI[0]) * (i / 29) + (hash(i) - 0.5) * 0.05, ph: hash(i * 7) * 6 });
  }
  const CAM = track([[64.6, [0, 0.95, 3.6, 0, 0.12, 0.1]], [66.8, [0, 0.95, 3.3, 0, 0.14, 0.1]], [68.0, [0, 1.5, 3.6, 0, 0.62, 0.1]], [75.1, [0, 1.5, 3.4, 0, 0.66, 0.1]]]);

  function aggiorna(tn, t) {
    const c = CAM(t); camera.position.set(c[0] + Math.sin(tn * 0.25) * 0.01, c[1], c[2]); camera.lookAt(c[3], c[4], c[5]);
    let accese = 0;
    CAND.forEach((cd, i) => { const k = smooth(ramp(t, cd.t0, cd.t0 + 0.2)); accese += k;
      const fl = 1 + 0.12 * Math.sin(tn * 13 + cd.ph) + 0.06 * Math.sin(tn * 23 + cd.ph * 2);
      cd.f.visible = k > 0.01; cd.f.scale.set(0.05 * k * fl, 0.1 * k * (2 - fl), 1); cd.f.material.opacity = k;
      cd.a.material.opacity = 0.22 * k * fl; cd.cera.material.emissiveIntensity = 0.03 * k; });
    calda.intensity = 0.05 * accese * (1 + 0.04 * Math.sin(tn * 9)); calda2.intensity = 0.02 * accese;
  }
  return { scene, camera, aggiorna };
}
