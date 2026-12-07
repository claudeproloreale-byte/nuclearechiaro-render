// Puntata 12 — SALA CONTROLLO giocattolo (3,9–5,1: orologio 1:20; 36,05–37,9: orologio 1:23; 43,1–46,0: il pulsante).
// Pannelli grigio-verdi con il muro di lucine, il quadro circolare del nocciolo, l'orologio digitale rosso sulla parete,
// il banco dei comandi. B7: primo piano sul grande pulsante rotondo sotto il coperchio (senza scritte), una mano giocattolo lo preme.
import { THREE, W, H, V, clamp01, smooth, ramp, lerp, hash, track, setSeed, rnd, std, basic, mesh, glow, gradientBg, lights, addFade } from '/comune/base.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { ambiente } from './materiali.js';

export const T_PREME = 44.35;

export function creaSala(renderer) {
  setSeed(1202);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, W / H, 0.05, 100); scene.add(camera); addFade(camera);
  gradientBg(scene, 0x3a4a46, 0x1c2624);
  lights(scene, 0.6); scene.environment = ambiente(renderer); scene.environmentIntensity = 0.15;
  { const p = new THREE.PointLight(0xfff2dc, 30, 12); p.position.set(0, 3.2, 2.5); scene.add(p); }
  // pareti e pavimento
  const panM = std(0x8aa596, { roughness: 0.7 }), panDarkM = std(0x6c8678, { roughness: 0.7 }), floorM = std(0x4a4e52, { roughness: 0.9 });
  mesh(new THREE.PlaneGeometry(12, 6), panM, scene, V(0, 2.2, -2.05));
  mesh(new THREE.PlaneGeometry(12, 8), floorM, scene, V(0, -0.8, 1)).rotation.x = -Math.PI / 2;
  // file di pannelli con il muro di lucine
  const LUCI = [];
  const lampM = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const lampGeo = new THREE.PlaneGeometry(0.07, 0.05);
  const inst = new THREE.InstancedMesh(lampGeo, lampM, 900); inst.frustumCulled = false; scene.add(inst);
  const COL = [0xf4f0d0, 0xf4f0d0, 0xf4f0d0, 0x7ad08a, 0xff6a50, 0xf4f0d0].map(c => new THREE.Color(c));
  let k = 0; const mtx = new THREE.Matrix4();
  for (const [x0, x1, y0, y1] of [[-3.2, -1.25, 0.6, 3.4], [1.25, 3.2, 0.6, 3.4], [-1.2, 1.2, 3.0, 3.6]]) {
    mesh(new RoundedBoxGeometry(x1 - x0 + 0.12, y1 - y0 + 0.12, 0.06, 2, 0.02), panDarkM, scene, V((x0 + x1) / 2, (y0 + y1) / 2, -2.0));
    for (let y = y0 + 0.06; y < y1 - 0.03 && k < 900; y += 0.11) for (let x = x0 + 0.06; x < x1 - 0.03 && k < 900; x += 0.12) {
      mtx.makeTranslation(x, y, -1.96); inst.setMatrixAt(k, mtx); LUCI.push({ c: COL[Math.floor(rnd() * COL.length)], ph: rnd() * 10, sp: 0.3 + rnd() * 1.2, on: rnd() }); k++;
    }
  }
  inst.count = k;
  // file di strumenti a lancetta (quadranti bianchi con la lancetta nera) sopra i pannelli
  { const qg = new THREE.CircleGeometry(0.075, 20), nIn = new THREE.InstancedMesh(qg, new THREE.MeshBasicMaterial({ color: 0xf2f0e6 }), 120); scene.add(nIn);
    const ag = new THREE.PlaneGeometry(0.008, 0.06); ag.translate(0, 0.03, 0); const aIn = new THREE.InstancedMesh(ag, new THREE.MeshBasicMaterial({ color: 0x111111 }), 120); scene.add(aIn);
    const bezel = new THREE.InstancedMesh(new THREE.RingGeometry(0.075, 0.092, 20), std(0x2a2f33, { metalness: 0.5, roughness: 0.4 }), 120); scene.add(bezel);
    let n = 0; const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (const [x0, x1, y] of [[-3.1, -1.3, 3.6], [-3.1, -1.3, 3.83], [1.3, 3.1, 3.6], [1.3, 3.1, 3.83], [-1.1, 1.1, 3.85]]) for (let x = x0; x <= x1 && n < 120; x += 0.21) {
      m.makeTranslation(x, y, -1.955); nIn.setMatrixAt(n, m); bezel.setMatrixAt(n, m);
      q.setFromEuler(e.set(0, 0, (hash(n * 2.3) - 0.5) * 2)); m.compose(V(x, y, -1.95), q, V(1, 1, 1)); aIn.setMatrixAt(n, m); n++; }
    nIn.count = aIn.count = bezel.count = n; }
  // tubi fluorescenti sul soffitto
  for (let i = 0; i < 5; i++) for (let k = 0; k < 4; k++) { mesh(new THREE.BoxGeometry(1.2, 0.05, 0.12), basic(0xf4f6ff), scene, V(-3 + k * 2, 5.2, -1.6 + i * 1.0)); }
  mesh(new THREE.PlaneGeometry(12, 6), std(0xd8dcd6, { roughness: 0.9 }), scene, V(0, 5.25, 1)).rotation.x = Math.PI / 2;
  // quadro circolare del nocciolo (al centro): tanti quadratini nel cerchio
  const quadro = new THREE.Group(); quadro.position.set(0, 1.75, -1.98); scene.add(quadro);
  mesh(new THREE.CircleGeometry(1.05, 64), std(0x3c4a46, { roughness: 0.6 }), quadro, V(0, 0, 0));
  mesh(new THREE.TorusGeometry(1.05, 0.05, 10, 64), std(0xb8c4c0, { metalness: 0.5, roughness: 0.4 }), quadro, V(0, 0, 0.01));
  const qInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.075, 0.075), new THREE.MeshBasicMaterial({ color: 0xffffff }), 700); qInst.frustumCulled = false; quadro.add(qInst);
  let q = 0; const QD = [];
  for (let y = -0.95; y <= 0.95; y += 0.09) for (let x = -0.95; x <= 0.95; x += 0.09) if (Math.hypot(x, y) < 0.96 && q < 700) { mtx.makeTranslation(x, y, 0.02); qInst.setMatrixAt(q, mtx); QD.push({ ctrl: hash(q * 1.7) < 0.12, ph: rnd() * 10 }); q++; }
  qInst.count = q;
  // orologio digitale rosso sulla parete
  const clk = document.createElement('canvas'); clk.width = 512; clk.height = 220; const cg = clk.getContext('2d');
  const clkTex = new THREE.CanvasTexture(clk); clkTex.colorSpace = THREE.SRGBColorSpace;
  const orologio = new THREE.Group(); orologio.position.set(1.85, 3.95, -1.9); scene.add(orologio);
  mesh(new RoundedBoxGeometry(1.25, 0.58, 0.12, 2, 0.04), std(0x22262a, { roughness: 0.5 }), orologio);
  mesh(new THREE.PlaneGeometry(1.1, 0.47), new THREE.MeshBasicMaterial({ map: clkTex }), orologio, V(0, 0, 0.065));
  const clkG = glow(0xff3020, orologio, 1.6); clkG.position.z = 0.1; clkG.material.opacity = 0.35;
  let clkTxt = '';
  const scriviOra = s => { if (s === clkTxt) return; clkTxt = s; cg.fillStyle = '#120606'; cg.fillRect(0, 0, 512, 220); cg.font = '700 170px Poppins'; cg.textAlign = 'center'; cg.textBaseline = 'middle'; cg.shadowColor = '#ff2a1a'; cg.shadowBlur = 24; cg.fillStyle = '#ff3a26'; cg.fillText(s, 256, 118); clkTex.needsUpdate = true; };
  // banco dei comandi, inclinato
  const banco = new THREE.Group(); banco.position.set(0, -0.1, 0.4); scene.add(banco);
  const bancoM = std(0x9cb3a6, { roughness: 0.6 });
  mesh(new RoundedBoxGeometry(5.6, 0.9, 1.0, 2, 0.06), bancoM, banco, V(0, -0.2, 0));
  const piano = new THREE.Group(); piano.position.set(0, 0.28, 0); piano.rotation.x = 0.35; banco.add(piano);
  mesh(new RoundedBoxGeometry(5.6, 0.08, 1.1, 2, 0.03), panDarkM, piano);
  // file di tasti e levette sul piano
  const tastoGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.04, 12);
  for (let i = 0; i < 70; i++) { const x = -2.6 + (i % 35) * 0.15, z = -0.35 + Math.floor(i / 35) * 0.22; if (Math.abs(x - 0.35) < 0.45) continue; mesh(tastoGeo, std([0xe8e2d0, 0x3a3a3a, 0xd84a3a, 0x4a8a5a][i % 4]), piano, V(x, 0.06, z)); }
  // il PULSANTE di emergenza: rosso, grande, sotto un coperchio trasparente aperto (senza scritte)
  const puls = new THREE.Group(); puls.position.set(0.35, 0.05, 0.12); piano.add(puls);
  mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.05, 32), std(0xf0c838, { roughness: 0.5 }), puls, V(0, 0.02, 0));   // base gialla
  const bottone = mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.1, 32), std(0xe0301e, { roughness: 0.35, emissive: 0x801008, emissiveIntensity: 0.3 }), puls, V(0, 0.09, 0));
  const coperchio = new THREE.Group(); coperchio.position.set(0, 0.05, -0.24); puls.add(coperchio);
  mesh(new RoundedBoxGeometry(0.5, 0.2, 0.48, 3, 0.04), new THREE.MeshStandardMaterial({ color: 0xdff0ff, transparent: true, opacity: 0.3, roughness: 0.05, depthWrite: false }), coperchio, V(0, 0.1, 0.24));
  coperchio.rotation.x = -1.6;
  const pulsG = glow(0xff4030, puls, 0.9); pulsG.position.y = 0.2;
  // la mano giocattolo: palmo arrotondato e un dito che preme
  const mano = new THREE.Group(); mano.scale.setScalar(0.75); scene.add(mano);
  const manoM = std(0xf2c8a8, { roughness: 0.65 });
  mesh(new RoundedBoxGeometry(0.34, 0.16, 0.4, 4, 0.07), manoM, mano, V(0, 0.18, -0.02));
  const dito = mesh(new THREE.CapsuleGeometry(0.05, 0.16, 6, 12), manoM, mano, V(0, 0.07, 0.12)); dito.rotation.x = 0.5;
  mesh(new THREE.CapsuleGeometry(0.045, 0.1, 6, 12), manoM, mano, V(0.17, 0.14, 0.04)).rotation.z = 0.8;
  mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.5, 20), std(0x4a6a8a, { roughness: 0.8 }), mano, V(0, 0.38, -0.3)).rotation.x = -0.9;   // manica
  // camera: larga sulla parete con l'orologio; nella B7 primo piano sul pulsante
  const CAM = track([[3.9, [1.0, 2.9, 6.4, 1.25, 2.95, -2]], [5.1, [1.15, 3.0, 5.9, 1.4, 3.05, -2]],
    [36.0, [1.0, 2.9, 6.4, 1.25, 2.95, -2]], [37.9, [1.15, 3.0, 5.9, 1.4, 3.05, -2]],
    [43.1, [1.0, 2.2, 4.0, 0.35, 0.4, 0.4]], [46.0, [0.8, 1.9, 3.3, 0.35, 0.33, 0.4]]]);
  const posPuls = () => puls.getWorldPosition(new THREE.Vector3());

  function aggiorna(tn, t) {
    const c = CAM(t);
    camera.position.set(c[0] + Math.sin(tn * 0.3) * 0.02, c[1] + Math.sin(tn * 0.23) * 0.015, c[2]); camera.lookAt(c[3], c[4], c[5]);
    scriviOra(t < 20 ? '1:20' : '1:23');
    // lucine che cambiano piano (più agitate dopo l'1:23)
    const agit = t > 36 ? 2.5 : 1;
    LUCI.forEach((l, i) => { const on = Math.sin(tn * l.sp * agit + l.ph) > -0.2 + 0.6 * l.on - 0.3; inst.setColorAt(i, on ? l.c : _scuro); });
    inst.instanceColor.needsUpdate = true;
    QD.forEach((d, i) => qInst.setColorAt(i, d.ctrl ? _ctrl : (Math.sin(tn * 0.7 + d.ph) > 0.85 ? _gial : _verde)));
    qInst.instanceColor.needsUpdate = true;
    clkG.material.opacity = 0.3 + 0.08 * Math.sin(tn * 2);
    // la mano scende e preme il pulsante (B7)
    const P = posPuls(), scesa = smooth(ramp(t, 43.3, T_PREME)), su = smooth(ramp(t, T_PREME + 0.5, T_PREME + 1.4));
    mano.visible = false;
    mano.position.set(P.x + 0.05, P.y + 0.05 + lerp(0.75, 0, scesa) + 0.5 * su, P.z + lerp(0.5, 0.06, scesa));
    mano.rotation.set(0.35, 0, 0);
    const press = ramp(t, T_PREME - 0.08, T_PREME) * (1 - ramp(t, T_PREME + 0.4, T_PREME + 0.6));
    bottone.position.y = 0.09 - 0.045 * press;
    pulsG.material.opacity = t > T_PREME ? 0.9 * (0.6 + 0.4 * Math.sin(tn * 9)) * (1 - ramp(t, 45.5, 46.0)) : 0.12;
  }
  const _scuro = new THREE.Color(0x3a4440), _ctrl = new THREE.Color(0xf4f0d0), _verde = new THREE.Color(0x4aa060), _gial = new THREE.Color(0xffd040);
  return { scene, camera, aggiorna };
}
