// Puntata 17 — L'SMR CHE SI MONTA (B12): officina giocattolo. A sinistra una centrale classica, a destra i moduli arrivano sul nastro,
// saltano e si incastrano uno sull'altro (EV.pezzi), poi il piccolo reattore si accende (EV.completo). Pezzi generici, senza marchi.
import { THREE, W, H, V, clamp01, smooth, ramp, lerp, std, basic, mesh, glow, gradientBg, addFade } from '/comune/base.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { fluido } from './fluido.js';
import { centralina, ombre } from './modelli.js';
import { EV, T_SMR, T_EUROPA } from '../tempi.js';
export function creaSmr() {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, W / H, 0.1, 100); scene.add(cam); addFade(cam);
  gradientBg(scene, 0x9fc4ee, 0xf3ead8); scene.add(new THREE.HemisphereLight(0xeaf3ff, 0xc8b49a, 1.2)); ombre(scene, V(-5, 11, 9), V(0, 1, 0), 6.5, 2.4, 0xfff0d8);
  // officina: pavimento con linee gialle, parete con finestroni, travi
  const pav = mesh(new THREE.PlaneGeometry(40, 30), std(0xc3ccd8, { roughness: 0.85 }), scene, V(0, 0, 0)); pav.rotation.x = -Math.PI / 2; pav.receiveShadow = true;
  const gi = std(0xffc93a, { roughness: 0.8 }); [[0, 3.1, 30, 0.12], [0, 3.45, 30, 0.12]].forEach(([x, z, w, d]) => { const q = mesh(new THREE.PlaneGeometry(w, d), gi, scene, V(x, 0.006, z)); q.rotation.x = -Math.PI / 2; q.receiveShadow = true; });
  const muro = mesh(new THREE.BoxGeometry(24, 12, 0.3), std(0xe7ddca, { roughness: 1 }), scene, V(0, 6, -5)); muro.receiveShadow = true; mesh(new THREE.BoxGeometry(24, 1.5, 0.1), std(0x5a86b8, { roughness: 0.9 }), scene, V(0, 0.75, -4.82));
  const vet = std(0xbfe4ff, { emissive: 0xa8d8ff, emissiveIntensity: 0.55, roughness: 0.3 }), tel = std(0x46618c, { roughness: 0.7 }); [-3.6, 0, 3.6].forEach(x => { mesh(new RoundedBoxGeometry(2.7, 3.4, 0.16, 3, 0.06), tel, scene, V(x, 4.4, -4.82)); [-1, 0, 1].forEach(i => [-1, 0, 1].forEach(j => mesh(new THREE.BoxGeometry(0.74, 0.96, 0.06), vet, scene, V(x + i * 0.84, 4.4 + j * 1.06, -4.72)))); });
  const tr = std(0xe07a4a, { roughness: 0.7 }); const tv = mesh(new THREE.BoxGeometry(24, 0.35, 0.4), tr, scene, V(0, 7.2, -3.6)); tv.castShadow = true;
  // centrale classica
  const C = centralina({ scala: 1.12, fascia: 0x3f8fe0 }); C.luce(1, 0.14); C.g.position.set(-1.1, 0.02, -1.7); scene.add(C.g);
  // nastro trasportatore da destra
  const N = new THREE.Group(); N.position.set(4.35, 0, 1.0); scene.add(N); const scu = std(0x39465c, { roughness: 0.8 }), nT = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 32; const g = c.getContext('2d'); g.fillStyle = '#39465c'; g.fillRect(0, 0, 128, 32); g.fillStyle = '#55657f'; g.fillRect(0, 0, 12, 32); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(16, 1); return t; })();
  const cor = mesh(new RoundedBoxGeometry(5.4, 0.2, 1.05, 4, 0.09), scu, N, V(0, 0.5, 0)); cor.castShadow = cor.receiveShadow = true; const su = mesh(new THREE.PlaneGeometry(5.2, 0.9), std(0xffffff, { map: nT, roughness: 0.8 }), N, V(0, 0.603, 0)); su.rotation.x = -Math.PI / 2; su.receiveShadow = true; [-2.4, -0.8, 0.8, 2.4].forEach(x => { const q = mesh(new THREE.BoxGeometry(0.14, 0.42, 0.85), gi, N, V(x, 0.21, 0)); q.castShadow = true; });
  // base e moduli dell'SMR
  const X0 = 0.75, Z0 = 1.0, pad = mesh(new THREE.CylinderGeometry(0.8, 0.86, 0.12, 48), std(0x8796ac, { roughness: 0.8 }), scene, V(X0, 0.06, Z0)); pad.castShadow = pad.receiveShadow = true;
  const coro = std(0xdfe5ee, { roughness: 0.6 }), HM = 0.36, luci = [];
  const MOD = [0x2fb0a0, 0xf09a4a, 0x5a8fe0, 0xf4f6fa].map((c, i) => { const g = new THREE.Group(), m = std(c, { roughness: 0.5 }); scene.add(g);
    if (i < 3) { mesh(new THREE.CylinderGeometry(0.52, 0.52, HM, 40), m, g, V(0, HM / 2, 0)); [0.03, HM - 0.03].forEach(y => mesh(new THREE.CylinderGeometry(0.555, 0.555, 0.05, 40), coro, g, V(0, y, 0))); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.2832; const b = mesh(new THREE.BoxGeometry(0.13, 0.07, 0.09), coro, g, V(Math.sin(a) * 0.4, HM + 0.03, Math.cos(a) * 0.4)); b.rotation.y = a; }
      if (i > 0) for (let k = -2; k <= 2; k++) { const w = new THREE.MeshStandardMaterial({ color: 0x39465c, emissive: 0xffc540, emissiveIntensity: 0, roughness: 0.5 }), a = k * 0.42; const b = mesh(new THREE.BoxGeometry(0.11, 0.15, 0.03), w, g, V(Math.sin(a) * 0.52, HM / 2, Math.cos(a) * 0.52)); b.rotation.y = a; luci.push(w); } }
    else { mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.14, 40), m, g, V(0, 0.07, 0)); mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.06, 40), std(0x2fa45a, { roughness: 0.5 }), g, V(0, 0.13, 0)); mesh(new THREE.SphereGeometry(0.52, 40, 20, 0, 6.2832, 0, Math.PI / 2), m, g, V(0, 0.15, 0)); }
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; });
  const al = glow(0xffd070, scene, 4.2); al.position.set(X0, 0.9, Z0 + 0.6); const anM = basic(0xffe9a8, { transparent: true, opacity: 0, depthWrite: false }), an = mesh(new THREE.RingGeometry(0.93, 1, 64).rotateX(-Math.PI / 2), anM, scene, V(X0, 0.14, Z0));
  const CAM = fluido([[T_SMR - 0.3, [0.7, 3.6, 19.4, -0.3, 1.75, 0]], [EV.completo, [0.1, 3.3, 17.4, -0.28, 1.62, 0]], [T_EUROPA + 0.3, [-0.05, 3.25, 17.0, -0.28, 1.6, 0]]]);
  function aggiorna(t) {
    const c = CAM(t); cam.position.set(c[0], c[1], c[2]); cam.lookAt(c[3], c[4], c[5]); nT.offset.x = (t * 1.1) % 1;
    MOD.forEach((g, i) => { const T = EV.pezzi[i], sal = T - 0.42, y1 = 0.12 + i * HM, xf = 2.25; let x = X0, y = y1, z = Z0, sq = 0, r = 0;
      if (t < sal) x = xf + Math.max(0, sal - t) * 1.9, y = 0.61; else if (t < T) { const u = ramp(t, sal, T); x = lerp(xf, X0, smooth(u)); y = lerp(0.61, y1, u) + (0.75 + 0.28 * i) * Math.sin(u * Math.PI); r = (1 - u) * -0.5; } else sq = Math.sin(Math.min(1, (t - T) / 0.28) * Math.PI) * 0.12;
      g.visible = x < 7.5; g.position.set(x, y, z); g.rotation.set(0, r * 2, r * 0.5); g.scale.set(1 + sq * 0.6, 1 - sq, 1 + sq * 0.6); });
    const k = smooth(ramp(t, EV.completo, EV.completo + 0.3)); luci.forEach(m => { m.emissiveIntensity = 1.05 * k; m.color.set(k > 0.1 ? 0xfff0b0 : 0x39465c); }); al.material.opacity = 0.2 * k; const e = ramp(t, EV.completo, EV.completo + 0.9); an.visible = e > 0 && e < 1; an.scale.setScalar(0.6 + 1.6 * e); anM.opacity = 0.9 * (1 - e);
  }
  return { scene, camera: cam, aggiorna, CLASSICA: V(-1.15, 3.2, -1.7), PICCOLO: V(X0 + 0.1, 2.35, Z0) };
}
