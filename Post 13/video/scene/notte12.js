// Puntata 13: copia invariata della scena notte.js della puntata 12 (v4), usata per la seconda esplosione della B1.
// Puntata 12 — CENTRALE DI CHERNOBYL di notte, blocchi 3 e 4 (B1, 0–3,9) e dopo le esplosioni (B9–B10, 61,5–70,1). v2: più
// realistica (richiesta dell'autore). Scala: 1 unità = 10 m.
//   sala turbine lunga e bassa davanti (pannelli a coste, fascia di finestre), galleria dei degasatori più alta dietro,
//   edifici dei reattori 3 (sinistra) e 4 (destra) alti circa 70 m, blocco ausiliario in mezzo con il camino VT-2 da 150 m:
//   canna a strisce bianche e rosse dentro il traliccio d'acciaio, luci rosse in cima. Lampioni gialli, finestre accese.
//   B9:  (61,55) il tetto della sala del reattore 4 salta, volano blocchetti di grafite e pezzi di combustibile
//   B10: cielo rosso, bagliore arancione dentro l'edificio, colonna di fumo; dal 67,5 cielo grigio di giorno
// v4 (10/12, nota dell'autore): edifici come nella v2 (la versione «più realistica» v3 non gli è piaciuta), ma dalla v3
// resta l'esplosione: macerie sul bordo del buco, travi piegate, fuoco sopra il buco, scintille, blocchi di grafite
// irregolari con pochi pezzi incandescenti, fumo illuminato dal basso, lampo che illumina gli edifici.
import { THREE, W, H, V, clamp01, smooth, ramp, lerp, hash, track, setSeed, rnd, std, basic, mesh, bar, glow, gradientBg, addFade } from '/comune/base.js';
import { pannelli } from './materiali.js';

export const T_BOOM2 = 61.55, T_ROSSO = [61.6, 63.0], T_GIORNO = [67.5, 69.9];
const X4 = 4.6;   // centro dell'edificio del reattore 4

export function creaNotte() {
  setSeed(1201);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 600); scene.add(camera); addFade(camera);
  const bg = gradientBg(scene, 0x0a1230, 0x273a62);
  const hemi = new THREE.HemisphereLight(0x8fa8e0, 0x1a2430, 0.75); scene.add(hemi);
  const moonL = new THREE.DirectionalLight(0xc8d8ff, 1.0); moonL.position.set(-30, 40, 30); scene.add(moonL);
  const fire = new THREE.PointLight(0xff7a2a, 0, 40, 1.3); fire.position.set(X4, 8.2, 1.8); scene.add(fire);
  const flash = new THREE.PointLight(0xffe2b0, 0, 5, 1.6); flash.position.set(X4 + 0.8, 7.2, 3.2); scene.add(flash);   // p13 v4: lampo solo sul blocco 4, non sul camino
  const moon = mesh(new THREE.SphereGeometry(2.2, 32, 24), basic(0xf4f0dc), scene, V(-30, 46, -140));
  const moonG = glow(0xdfe6ff, scene, 16); moonG.position.copy(moon.position); moonG.material.opacity = 0.35;
  const starPos = []; for (let i = 0; i < 400; i++) starPos.push((rnd() - 0.5) * 360, 10 + rnd() * 130, -170 - rnd() * 20);
  const starG = new THREE.BufferGeometry(); starG.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  const starM = new THREE.PointsMaterial({ color: 0xffffff, size: 0.55, transparent: true, opacity: 0.9, depthWrite: false });
  scene.add(new THREE.Points(starG, starM));
  // terreno, strada, alberi lontani
  const groundM = std(0x1f3232, { roughness: 1 });
  mesh(new THREE.CircleGeometry(200, 64), groundM, scene, V(0, 0, -20)).rotation.x = -Math.PI / 2;
  mesh(new THREE.PlaneGeometry(120, 1.4), std(0x30353c, { roughness: 1 }), scene, V(0, 0.01, 12)).rotation.x = -Math.PI / 2;
  const treeM = std(0x142a24, { roughness: 1 });
  for (let i = 0; i < 90; i++) { const x = -80 + i * 1.8 + rnd(), z = -30 - rnd() * 14, s = 1 + rnd() * 1.2; mesh(new THREE.ConeGeometry(0.7 * s, 2.4 * s, 7), treeM, scene, V(x, 1.2 * s, z)); }
  // ================= edifici
  const pan = (col, n, rx, ry) => std(0xffffff, { map: pannelli(col, n, [rx, ry]), roughness: 0.9 });
  const salaTM = pan('#aeb2b4', 24, 8, 1), degM = pan('#b9bcbd', 20, 6, 1), reaM = pan('#c3c5c3', 16, 2, 1), ausM = pan('#a9adb0', 16, 2, 1);
  const tettoM = std(0x5e646a, { roughness: 0.9 });
  const blocco = (x0, x1, y1, z0, z1, mat, parent = scene) => { const m = mesh(new THREE.BoxGeometry(x1 - x0, y1, z1 - z0), mat, parent, V((x0 + x1) / 2, y1 / 2, (z0 + z1) / 2)); mesh(new THREE.BoxGeometry(x1 - x0 + 0.1, 0.12, z1 - z0 + 0.1), tettoM, parent, V((x0 + x1) / 2, y1 + 0.06, (z0 + z1) / 2)); return m; };
  blocco(-40, 9.5, 3.1, 5.0, 10.0, salaTM);            // sala turbine (continua a sinistra verso i blocchi 1 e 2)
  blocco(-40, 9.5, 5.0, 2.6, 5.0, degM);               // galleria dei degasatori
  blocco(-8.2, -1.6, 7.1, -4.0, 2.6, reaM);            // edificio del reattore 3
  blocco(-1.6, 1.6, 4.6, -4.0, 2.6, ausM);              // blocco ausiliario in mezzo
  blocco(1.6, 7.6, 6.2, -4.0, 2.6, reaM);               // edificio del reattore 4 (corpo)
  const tetto4 = new THREE.Group(); scene.add(tetto4);  // parte alta: sala centrale (salta)
  mesh(new THREE.BoxGeometry(5.4, 0.9, 5.8), reaM, tetto4, V(X4, 6.65, -0.7)); mesh(new THREE.BoxGeometry(5.5, 0.12, 5.9), tettoM, tetto4, V(X4, 7.16, -0.7));
  blocco(7.6, 12.0, 3.6, -4.0, 2.6, ausM);             // corpo basso a destra
  // finestre: fasce accese sulla sala turbine e sulla galleria, qualche finestra sugli edifici dei reattori
  const winOn = basic(0xffcf6a), winOff = basic(0x26303a);
  for (let i = 0; i < 70; i++) { const x = -38 + i * 0.68; mesh(new THREE.PlaneGeometry(0.42, 0.35), hash(i * 3.3) < 0.7 ? winOn : winOff, scene, V(x, 2.3, 10.02)); }
  for (let i = 0; i < 60; i++) { const x = -38 + i * 0.78; [3.6, 4.3].forEach((y, r) => mesh(new THREE.PlaneGeometry(0.3, 0.25), hash(i * 7.1 + r) < 0.55 ? winOn : winOff, scene, V(x, y, 5.02))); }
  [[-8.2, -1.6], [1.6, 7.6]].forEach(([a, b], k) => { for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) mesh(new THREE.PlaneGeometry(0.28, 0.2), hash(k * 91 + r * 7 + c) < 0.4 ? winOn : winOff, scene, V(a + 0.6 + c * (b - a - 1.2) / 5, 4.9 + r * 0.4, 2.62)); });   // v5: file più in basso, l'ultima non tocca più il tetto (reattore 4 alto 6,2)
  // ================= camino VT-2 sul blocco ausiliario: canna a strisce e traliccio
  const cim = new THREE.Group(); cim.position.set(0, 4.6, -0.7); scene.add(cim);
  const rossoM = std(0xc8362a, { roughness: 0.6 }), biancoM = std(0xe8e6e0, { roughness: 0.6 });
  const HC = 15, NBANDE = 10;
  for (let i = 0; i < NBANDE; i++) { const y0 = i * HC / NBANDE, y1 = y0 + HC / NBANDE, r0 = lerp(0.42, 0.3, y0 / HC), r1 = lerp(0.42, 0.3, y1 / HC); mesh(new THREE.CylinderGeometry(r1, r0, HC / NBANDE, 24), i % 2 ? biancoM : rossoM, cim, V(0, (y0 + y1) / 2, 0)); }
  const travM = std(0x9aa3ab, { metalness: 0.5, roughness: 0.5 });
  const L = (y) => lerp(1.25, 0.55, y / HC), gamba = (k, y) => { const a = Math.PI / 4 + k * Math.PI / 2, r = L(y); return V(Math.cos(a) * r, y, Math.sin(a) * r); };
  for (let k = 0; k < 4; k++) bar(gamba(k, 0), gamba(k, HC), 0.05, travM, cim);
  for (let y = 0; y < HC - 0.1; y += 1.25) for (let k = 0; k < 4; k++) { const k2 = (k + 1) % 4; bar(gamba(k, y), gamba(k2, y), 0.025, travM, cim); bar(gamba(k, y), gamba(k2, y + 1.25), 0.02, travM, cim); bar(gamba(k2, y), gamba(k, y + 1.25), 0.02, travM, cim); }
  const rossi = [15.1, 10.1, 5.1].map(y => { const g = glow(0xff2a1a, cim, 0.9); g.position.set(0, y, 0.5); return g; });
  // lampioni gialli lungo la strada
  const LAMP = [];
  for (let i = 0; i < 16; i++) { const x = -30 + i * 3.2; bar(V(x, 0, 11.2), V(x, 1.1, 11.2), 0.04, travM, scene); const g = glow(0xffa040, scene, 1.4); g.position.set(x, 1.15, 11.2); g.material.opacity = 0.75; LAMP.push(g); }
  // ================= dopo l'esplosione: buco, muri rotti, bagliore, detriti, fumo
  const buco = new THREE.Group(); scene.add(buco); buco.visible = false;
  mesh(new THREE.BoxGeometry(4.6, 0.25, 4.8), basic(0x170a06), buco, V(X4, 6.3, -0.7));
  [[X4 - 2.6, 6.75, -0.7, 0.25, 1.0, 5.6, 0.1], [X4 + 2.6, 6.55, -0.7, 0.25, 0.7, 5.6, -0.12], [X4 - 0.8, 6.5, -3.45, 3.2, 0.6, 0.25, 0.08], [X4 + 1.2, 6.9, 2.15, 1.6, 1.2, 0.25, -0.2], [X4 - 1.9, 6.7, 2.15, 1.2, 0.9, 0.25, 0.25]]
    .forEach(([x, y, z, a, b, c, r]) => { const m = mesh(new THREE.BoxGeometry(a, b, c), reaM, buco, V(x, y, z)); m.rotation.z = r; });
  for (let i = 0; i < 14; i++) { const m = mesh(new THREE.DodecahedronGeometry(0.12 + rnd() * 0.18, 0), reaM, buco, V(X4 + (rnd() - 0.5) * 6, 6.3 + rnd() * 0.3, 2.3 + rnd() * 0.4)); m.scale.y = 0.5; m.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); }   // macerie sul bordo
  for (let i = 0; i < 10; i++) bar(V(X4 + (rnd() - 0.5) * 4, 6.4, -0.7 + (rnd() - 0.5) * 4), V(X4 + (rnd() - 0.5) * 5, 7.0 + rnd() * 0.6, -0.7 + (rnd() - 0.5) * 5), 0.02, travM, buco);   // travi piegate
  const brace = glow(0xff6a20, scene, 7); brace.position.set(X4, 7.0, 0.4);
  const brace2 = glow(0xffc060, scene, 3.5); brace2.position.set(X4, 6.7, 1.2);
  const azzurro = glow(0x8ab8ff, scene, 5); azzurro.position.set(X4, 9.2, -0.4);   // bagliore azzurro dell'aria ionizzata (testimoni)
  const DET = [];
  const graM = std(0x1b1c20, { roughness: 0.75 }), caldoM = std(0x241614, { emissive: 0xc03a10, emissiveIntensity: 0.7, roughness: 0.85 }), barM = std(0xff8a3a, { emissive: 0xff5a10, emissiveIntensity: 1.2 });
  for (let i = 0; i < 70; i++) {
    const tipo = i % 9 === 4 ? 2 : (i % 5 === 0 ? 1 : 0);   // pochi pezzi incandescenti, quasi tutta grafite scura
    const geo = tipo === 2 ? new THREE.CylinderGeometry(0.035, 0.035, 0.6, 6) : new THREE.DodecahedronGeometry(0.06 + rnd() * 0.1, 0);
    const m = mesh(geo, tipo === 2 ? barM : (tipo === 1 ? caldoM : graM), scene); if (tipo !== 2) m.scale.set(1, 0.7 + rnd() * 0.5, 1.3);
    const a = rnd() * Math.PI * 2, sp = 1.5 + rnd() * 4.5;
    DET.push({ m, v: V(Math.cos(a) * sp, 5 + rnd() * 9, Math.sin(a) * sp * 0.6 + 1), r: V(rnd() * 8, rnd() * 8, rnd() * 8), t0: T_BOOM2 + rnd() * 0.18 });
  }
  const NS = 600, sPos = new Float32Array(NS * 3), sCol = new Float32Array(NS * 3);   // scintille
  const sG = new THREE.BufferGeometry(); sG.setAttribute('position', new THREE.BufferAttribute(sPos, 3)); sG.setAttribute('color', new THREE.BufferAttribute(sCol, 3));
  const scint = new THREE.Points(sG, new THREE.PointsMaterial({ size: 0.09, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); scint.frustumCulled = false; scene.add(scint);
  const SC = Array.from({ length: NS }, (_, i) => { const a = hash(i * 1.7) * Math.PI * 2, sp = 1 + hash(i * 2.9) * 6;
    return { v: V(Math.cos(a) * sp, 4 + hash(i * 4.3) * 12, Math.sin(a) * sp * 0.6 + 0.8), t0: T_BOOM2 + hash(i * 6.1) * 0.5, life: 0.8 + hash(i * 8.3) * 2.2 }; });
  const smokeTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const FUMO = Array.from({ length: 60 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: 0x5a5050, transparent: true, opacity: 0, depthWrite: false })); scene.add(s); return { s, ph: i / 60, k: hash(i * 3.7) }; });
  const FUOCO = Array.from({ length: 26 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: 0xff8a30, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(s); return { s, ph: i / 26, k: hash(i * 5.3) }; });
  const boom = glow(0xffe08a, scene, 5.5); boom.position.set(X4 + 0.6, 6.9, 2.6);
  const tmpC = new THREE.Color(), FUMO_BASSO = new THREE.Color(0xc0582a);

  const NOTTE = [new THREE.Color(0x0a1230), new THREE.Color(0x273a62)], ROSSO = [new THREE.Color(0x2a0a10), new THREE.Color(0x7a2418)], GRIGIO = [new THREE.Color(0x7d848e), new THREE.Color(0xb4b9c0)];
  const GROUND = [new THREE.Color(0x1f3232), new THREE.Color(0x3a2a24), new THREE.Color(0x56644e)];
  const CAM = track([[0, [6, 7, 58, 0, 6.5, 0]], [3.9, [10, 6, 34, X4 - 0.5, 6.0, 0]],
    [61.5, [12, 9, 44, 2.5, 8.5, 0]], [64.8, [11, 10, 47, 2.0, 9.5, 0]], [70.1, [8, 11, 54, 1.5, 11, 0]]]);

  function aggiorna(tn, t) {
    const c = CAM(t), dopo = t >= T_BOOM2;
    camera.position.set(c[0] + Math.sin(tn * 0.3) * 0.06, c[1] + Math.sin(tn * 0.23) * 0.04, c[2]); camera.lookAt(c[3], c[4], c[5]);
    const kr = smooth(ramp(t, ...T_ROSSO)), kg = smooth(ramp(t, ...T_GIORNO));
    bg.uniforms.top.value.copy(NOTTE[0]).lerp(ROSSO[0], kr).lerp(GRIGIO[0], kg); bg.uniforms.bottom.value.copy(NOTTE[1]).lerp(ROSSO[1], kr).lerp(GRIGIO[1], kg);
    starM.opacity = 0.9 * (1 - kr); moon.material.transparent = true; moon.material.blending = THREE.AdditiveBlending; moon.material.depthWrite = false; moon.material.opacity = 1 - smooth(ramp(kr, 0.15, 0.9)); moon.visible = moon.material.opacity > 0.01; moonG.material.opacity = 0.35 * moon.material.opacity;   // v9: luna additiva (sfumando resta più chiara del cielo, niente disco scuro) e alone che si spengono insieme
    groundM.color.copy(GROUND[0]).lerp(GROUND[1], kr).lerp(GROUND[2], kg);
    hemi.intensity = 0.75 + 0.7 * kg; hemi.color.set(0x8fa8e0).lerp(new THREE.Color(0xffb090), kr * (1 - kg)).lerp(new THREE.Color(0xdfe4ea), kg);
    moonL.intensity = 1.0 + 1.0 * kg;
    winOn.color.set(0xffcf6a).multiplyScalar(1 - 0.75 * kg);
    LAMP.forEach(g => { g.material.opacity = 0.75 * (1 - kg); });
    rossi.forEach((g, i) => { g.material.opacity = 0.9 * (0.5 + 0.5 * Math.sin(tn * 2.5 + i)) * (1 - kg); });
    tetto4.visible = !dopo; buco.visible = dopo;
    const ard = dopo ? 0.85 + 0.15 * Math.sin(tn * 7) * Math.sin(tn * 3.1) : 0;
    brace.material.opacity = 0.75 * ard; brace.scale.setScalar(7 + 0.5 * Math.sin(tn * 5)); brace2.material.opacity = 0.6 * ard;
    fire.intensity = 70 * ard * (1 - 0.4 * kg);
    const fl = dopo ? Math.max(0, 1 - (t - T_BOOM2) / 0.6) : 0; flash.intensity = 160 * fl * fl;
    azzurro.material.opacity = dopo ? 0.22 * smooth(ramp(t, T_BOOM2 + 0.3, T_BOOM2 + 1.2)) * (1 - kg) * (0.85 + 0.15 * Math.sin(tn * 3)) : 0;
    DET.forEach(d => {
      const u = t - d.t0; d.m.visible = dopo && u > 0 && u < 3.6; if (!d.m.visible) return;
      const y = 7.0 + d.v.y * u - 4.9 * u * u; d.m.position.set(X4 + d.v.x * u, Math.max(0.08, y), -0.5 + d.v.z * u);
      if (y > 0.08) d.m.rotation.set(d.r.x * u, d.r.y * u, d.r.z * u);
    });
    for (let i = 0; i < NS; i++) { const s = SC[i], u = t - s.t0, on = dopo && u > 0 && u < s.life;
      if (!on) { sPos[i * 3 + 1] = -100; continue; }
      const y = 7.0 + s.v.y * u - 3.2 * u * u; sPos[i * 3] = X4 + s.v.x * u; sPos[i * 3 + 1] = Math.max(0.05, y); sPos[i * 3 + 2] = -0.5 + s.v.z * u;
      const f = 1 - u / s.life; sCol[i * 3] = f; sCol[i * 3 + 1] = (0.45 + 0.4 * f) * f; sCol[i * 3 + 2] = 0.12 * f * f; }
    sG.attributes.position.needsUpdate = true; sG.attributes.color.needsUpdate = true;
    FUOCO.forEach(f => {
      const age = ((tn * 0.9 + f.ph) % 1), on = dopo ? smooth(ramp(t, T_BOOM2, T_BOOM2 + 0.5)) : 0;
      f.s.visible = on > 0.01; if (!f.s.visible) return;
      f.s.position.set(X4 + (f.k - 0.5) * 2.4 * (1 - age * 0.5), 6.6 + age * 2.4, -0.4 + (f.k - 0.5) * 1.5);
      f.s.scale.setScalar(1.2 + age * 1.6); f.s.material.opacity = 0.55 * on * (1 - age) * Math.min(1, age * 5) * (1 - 0.5 * kg);
      f.s.material.color.set(0xffb050).lerp(tmpC.set(0xff4a10), age);
    });
    FUMO.forEach(f => {
      const age = ((tn * 0.08 + f.ph) % 1), on = smooth(ramp(t, T_BOOM2 + 0.1, T_BOOM2 + 1.2 + f.ph * 1.5));
      f.s.visible = dopo && on > 0.01; if (!f.s.visible) return;
      f.s.position.set(X4 + (f.k - 0.5) * 1.5 + age * 6, 7.2 + age * 28, -0.5 - age * 4);
      f.s.scale.setScalar(2.4 + age * 11); f.s.material.opacity = 0.85 * on * Math.min(1, age * 6) * (1 - age);
      const basso = (1 - smooth(ramp(age, 0.0, 0.35))) * (1 - 0.7 * kg);   // in basso illuminato dal fuoco
      f.s.material.color.set(0x5a5050).lerp(tmpC.set(0x4a4444), kg).lerp(FUMO_BASSO, 0.75 * basso);
    });
    boom.material.opacity = t > T_BOOM2 - 0.05 ? 0.95 * Math.max(0, 1 - (t - T_BOOM2) / 0.7) : 0;
  }
  return { scene, camera, aggiorna };
}
