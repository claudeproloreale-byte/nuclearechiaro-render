// Puntata 12 — CENTRALE DI CHERNOBYL di notte, blocchi 3 e 4 (B1, 0–3,9) e dopo le esplosioni (B9–B10, 61,5–70,1).
// v2: più realistica (richiesta dell'autore). Scala: 1 unità = 10 m.
// v3 (nota dell'autore sul finale: «rendi un po' più realistica la prima scena, la centrale vista da fuori, e quindi
// anche la seconda esplosione»): facciate disegnate su canvas come i pannelli veri (coste verticali, giunti, colature di
// sporco, nastri di finestre industriali con montanti, alcune accese al sodio e altre al neon), finestre accese come luce
// propria (emissiveMap), ombre della luna, nebbia di distanza, lampioni al sodio che illuminano davvero strada e muri,
// fari sui tetti che lavano le facciate dei reattori, parapetti e impianti sui tetti, recinzione, binario, bosco a strati.
// Esplosione: blocchi di grafite irregolari, i più caldi incandescenti con scie di scintille, colonna di fuoco sopra il
// buco, fumo illuminato dal basso in arancione, lampo che illumina le facciate, debole bagliore azzurro sopra il reattore.
//   sala turbine lunga e bassa davanti, galleria dei degasatori più alta dietro, edifici dei reattori 3 (sinistra) e 4
//   (destra) alti circa 70 m, blocco ausiliario in mezzo con il camino VT-2 da 150 m dentro il traliccio d'acciaio.
//   B9:  (61,55) il tetto della sala del reattore 4 salta, volano blocchetti di grafite e pezzi di combustibile
//   B10: cielo rosso, bagliore arancione dentro l'edificio, colonna di fumo; dal 67,5 cielo grigio di giorno
import { THREE, W, H, V, clamp01, smooth, ramp, lerp, hash, track, setSeed, rnd, std, basic, mesh, bar, glow, gradientBg, addFade } from '/comune/base.js';

export const T_BOOM2 = 61.55, T_ROSSO = [61.6, 63.0], T_GIORNO = [67.5, 69.9];
const X4 = 4.6;   // centro dell'edificio del reattore 4
const PXU = 96;   // pixel di texture per unità (10 m)

const canvasTex = (w, h, draw, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// facciata industriale sovietica: pannelli di cemento con coste verticali, giunti orizzontali, colature scure dall'alto,
// zoccolo più sporco; nastri di finestre [quota dal basso in unità, altezza] con montanti ogni 1,5 m.
// Ritorna la texture del colore e quella della luce propria (solo i vetri accesi).
function facciata(wU, hU, base, nastri, seed, accese = 0.55) {
  const w = Math.min(4096, Math.round(wU * PXU)), h = Math.round(hU * PXU), k = w / wU;
  const vetri = [];
  setSeed(seed);
  const map = canvasTex(w, h, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < w * h / 900; i++) { const l = rnd() < 0.5 ? 0 : 255; g.fillStyle = `rgba(${l},${l},${l},${0.03 + rnd() * 0.05})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 6, 1 + rnd() * 6); }
    const pan = 0.6 * k;   // coste ogni 6 m
    for (let x = 0; x < w; x += pan) { g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(x, 0, 2, h); g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(x + 2, 0, 2, h);
      g.fillStyle = 'rgba(0,0,0,0.05)'; g.fillRect(x + pan * 0.5, 0, pan * 0.5, h); }
    for (let y = h; y > 0; y -= 0.12 * k) { g.fillStyle = 'rgba(30,30,30,0.22)'; g.fillRect(0, y, w, 1.5); }   // giunti ogni 1,2 m
    for (let i = 0; i < w / 6; i++) { const x = rnd() * w, l = h * (0.1 + rnd() * 0.5), gr = g.createLinearGradient(0, 0, 0, l);   // colature
      gr.addColorStop(0, `rgba(40,36,30,${0.12 + rnd() * 0.18})`); gr.addColorStop(1, 'rgba(40,36,30,0)'); g.fillStyle = gr; g.fillRect(x, 0, 1 + rnd() * 5, l); }
    const zo = g.createLinearGradient(0, h - 0.35 * k, 0, h); zo.addColorStop(0, 'rgba(30,28,24,0)'); zo.addColorStop(1, 'rgba(30,28,24,0.45)'); g.fillStyle = zo; g.fillRect(0, h - 0.35 * k, w, 0.35 * k);
    g.fillStyle = 'rgba(20,20,20,0.35)'; g.fillRect(0, 0, w, 0.05 * k);   // scossalina in cima
    nastri.forEach(([y0, hh, x0 = 0, x1 = wU]) => {
      const yT = h - (y0 + hh) * k, yB = h - y0 * k, step = 0.15 * k;
      g.fillStyle = '#20262c'; g.fillRect(x0 * k, yT - 3, (x1 - x0) * k, yB - yT + 6);
      for (let x = x0 * k; x < x1 * k - 2; x += step) {
        const on = rnd() < accese, neon = rnd() < 0.4, f = 0.55 + rnd() * 0.45, gw = step - 5;
        const c = on ? (neon ? [215, 232, 255] : [255, 196, 110]).map(v => Math.round(v * f)) : [38 + rnd() * 14, 46 + rnd() * 14, 56 + rnd() * 14].map(Math.round);
        g.fillStyle = `rgb(${c})`; g.fillRect(x + 3, yT, gw, yB - yT);
        g.fillStyle = 'rgba(10,12,14,0.7)'; g.fillRect(x + 3, yT + (yB - yT) * 0.48, gw, 2);   // traverso
        if (on) vetri.push([x + 3, yT, gw, yB - yT, c]);
      }
      g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(x0 * k, yB + 2, (x1 - x0) * k, 3);   // davanzale
    });
  });
  const emi = canvasTex(w, h, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); vetri.forEach(([x, y, a, b, c]) => { g.fillStyle = `rgb(${c})`; g.fillRect(x, y, a, b); }); });
  return { map, emi };
}

export function creaNotte(renderer) {
  setSeed(1201);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 600); scene.add(camera); addFade(camera);
  const bg = gradientBg(scene, 0x070d22, 0x24345a);
  scene.fog = new THREE.FogExp2(0x1c2848, 0.0105);
  const hemi = new THREE.HemisphereLight(0x7d92c8, 0x141a22, 0.55); scene.add(hemi);
  const moonL = new THREE.DirectionalLight(0xb8c8f0, 0.9); moonL.position.set(-30, 40, 30); scene.add(moonL); scene.add(moonL.target);
  moonL.castShadow = true; moonL.shadow.mapSize.set(2048, 2048); Object.assign(moonL.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 140 }); moonL.shadow.bias = -0.0006; moonL.shadow.radius = 3;
  const ombra = (m, c = true, r = true) => { m.castShadow = c; m.receiveShadow = r; return m; };
  const fire = new THREE.PointLight(0xff7a2a, 0, 40, 1.3); fire.position.set(X4, 8.2, 1.8); scene.add(fire);
  const flash = new THREE.PointLight(0xffe2b0, 0, 90, 1.2); flash.position.set(X4, 10, 4); scene.add(flash);
  const moon = mesh(new THREE.SphereGeometry(1.3, 32, 24), basic(0xf2eedc, { fog: false }), scene, V(-26, 44, -150));
  const moonG = glow(0xc8d4ff, scene, 9); moonG.position.copy(moon.position); moonG.material.opacity = 0.22; moonG.material.fog = false;
  const starPos = []; for (let i = 0; i < 500; i++) starPos.push((rnd() - 0.5) * 360, 14 + rnd() * 130, -170 - rnd() * 20);
  const starG = new THREE.BufferGeometry(); starG.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  const starM = new THREE.PointsMaterial({ color: 0xffffff, size: 0.35, transparent: true, opacity: 0.75, depthWrite: false, fog: false });
  scene.add(new THREE.Points(starG, starM));

  // ================= terreno: prato scuro a macchie, piazzale d'asfalto, strada, binario, recinzione
  const terraTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#3a4438'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) { const l = rnd(); g.fillStyle = `rgba(${l < 0.5 ? '20,26,18' : '90,96,70'},${0.06 + rnd() * 0.1})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 1 + rnd() * 7, 0, 6.29); g.fill(); } });
  terraTex.wrapS = terraTex.wrapT = THREE.RepeatWrapping; terraTex.repeat.set(40, 40);
  const groundM = std(0xffffff, { map: terraTex, roughness: 1 });
  ombra(mesh(new THREE.CircleGeometry(220, 64), groundM, scene, V(0, 0, -20)), false).rotation.x = -Math.PI / 2;
  const asfTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#4a4c50'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 3000; i++) { const l = rnd() < 0.5 ? 20 : 120; g.fillStyle = `rgba(${l},${l},${l},${0.05 + rnd() * 0.08})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 3); }
    for (let i = 0; i < 6; i++) { g.strokeStyle = 'rgba(20,20,20,0.35)'; g.lineWidth = 1.5; g.beginPath(); let x = rnd() * w, y = rnd() * h; g.moveTo(x, y); for (let s = 0; s < 8; s++) { x += (rnd() - 0.5) * 40; y += (rnd() - 0.5) * 40; g.lineTo(x, y); } g.stroke(); } });
  asfTex.wrapS = asfTex.wrapT = THREE.RepeatWrapping;
  const piano = (w, l, mat, x, z, y) => { const m = ombra(mesh(new THREE.PlaneGeometry(w, l), mat, scene, V(x, y, z)), false); m.rotation.x = -Math.PI / 2; return m; };
  { const t = asfTex.clone(); t.repeat.set(30, 2); t.needsUpdate = true; piano(120, 2.6, std(0xffffff, { map: t, roughness: 0.9 }), -20, 11.7, 0.012); }   // piazzale lungo la sala turbine
  { const t = asfTex.clone(); t.repeat.set(40, 1); t.needsUpdate = true; piano(140, 1.0, std(0xffffff, { map: t, roughness: 0.85 }), -10, 14.2, 0.014); }   // strada
  const lineaM = basic(0xb8b4a8); for (let x = -60; x < 40; x += 1.2) piano(0.5, 0.04, lineaM, x, 14.2, 0.018);
  // binario di servizio
  const ghiaiaM = std(0x5a5650, { roughness: 1 }), railM = std(0x8a8e94, { metalness: 0.8, roughness: 0.35 }), traM = std(0x3a2e26, { roughness: 1 });
  piano(140, 0.45, ghiaiaM, -10, 16.2, 0.01);
  [-0.075, 0.075].forEach(dz => ombra(mesh(new THREE.BoxGeometry(140, 0.02, 0.012), railM, scene, V(-10, 0.035, 16.2 + dz)), false));
  for (let x = -60; x < 40; x += 0.12) mesh(new THREE.BoxGeometry(0.03, 0.012, 0.26), traM, scene, V(x, 0.018, 16.2));
  // recinzione: pali di cemento e rete
  const paloM = std(0x8c8a84, { roughness: 0.9 });
  const reteTex = canvasTex(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(150,155,160,0.9)'; g.lineWidth = 2; for (let i = -64; i < 128; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 64, 64); g.stroke(); g.beginPath(); g.moveTo(i + 64, 0); g.lineTo(i, 64); g.stroke(); } });
  reteTex.wrapS = reteTex.wrapT = THREE.RepeatWrapping; reteTex.repeat.set(560, 1);
  mesh(new THREE.PlaneGeometry(140, 0.22), new THREE.MeshStandardMaterial({ map: reteTex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.6, metalness: 0.4 }), scene, V(-10, 0.13, 17.4));
  for (let x = -60; x < 40; x += 0.3) mesh(new THREE.BoxGeometry(0.018, 0.26, 0.018), paloM, scene, V(x, 0.13, 17.4));
  // bosco: tre file di pini a quote diverse, la nebbia fa il resto
  const treeM = std(0x16261f, { roughness: 1 }), treeM2 = std(0x1c3026, { roughness: 1 });
  for (let f = 0; f < 3; f++) for (let i = 0; i < 120; i++) { const x = -90 + i * 1.5 + rnd() * 1.2, z = -26 - f * 7 - rnd() * 5, s = 0.8 + rnd() * 1.1;
    const tr = new THREE.Group(); tr.position.set(x, 0, z); scene.add(tr);
    mesh(new THREE.CylinderGeometry(0.04 * s, 0.06 * s, 1.0 * s, 5), traM, tr, V(0, 0.5 * s, 0));
    for (let k = 0; k < 3; k++) mesh(new THREE.ConeGeometry((0.75 - k * 0.18) * s, (1.3 - k * 0.2) * s, 7), k % 2 ? treeM2 : treeM, tr, V(0, (0.9 + k * 0.6) * s, 0)); }
  for (let i = 0; i < 26; i++) { const x = (rnd() < 0.5 ? -1 : 1) * (14 + rnd() * 30), z = 20 + rnd() * 22, s = 0.6 + rnd() * 0.7;   // qualche albero sparso davanti
    for (let k = 0; k < 3; k++) mesh(new THREE.ConeGeometry((0.7 - k * 0.17) * s, (1.2 - k * 0.2) * s, 7), treeM, scene, V(x, (0.8 + k * 0.55) * s, z)); }

  // ================= edifici
  const latoTex = (col) => { const f = facciata(6, 8, col, [], 77); f.map.wrapS = f.map.wrapT = THREE.RepeatWrapping; return f.map; };
  const tettoM = std(0x4a4f55, { roughness: 0.95 }), parM = std(0x6c7076, { roughness: 0.9 });
  const WINDOW_MATS = [];
  // blocco con facciata di finestre sul davanti (+z); i lati con i soli pannelli
  const blocco = (x0, x1, y1, z0, z1, col, nastri, seed, parent = scene) => {
    const f = facciata(x1 - x0, y1, col, nastri, seed);
    const front = new THREE.MeshStandardMaterial({ map: f.map, emissiveMap: f.emi, emissive: 0xffffff, emissiveIntensity: 1.0, roughness: 0.88 });
    WINDOW_MATS.push(front);
    const side = std(0xffffff, { map: latoTex(col), roughness: 0.9 });
    const m = ombra(mesh(new THREE.BoxGeometry(x1 - x0, y1, z1 - z0), [side, side, tettoM, tettoM, front, side], parent, V((x0 + x1) / 2, y1 / 2, (z0 + z1) / 2)));
    // parapetto e scossalina, qualche impianto sul tetto
    ombra(mesh(new THREE.BoxGeometry(x1 - x0 + 0.06, 0.1, z1 - z0 + 0.06), parM, parent, V((x0 + x1) / 2, y1 + 0.05, (z0 + z1) / 2)));
    const n = Math.max(1, Math.round((x1 - x0) / 2.5));
    for (let i = 0; i < n; i++) { const r = hash(seed + i * 3.1), cx = x0 + (i + 0.3 + r * 0.4) * (x1 - x0) / n, cz = lerp(z0 + 0.4, z1 - 0.4, hash(seed + i * 5.7));
      if (r < 0.45) ombra(mesh(new THREE.BoxGeometry(0.35 + r * 0.5, 0.25 + r * 0.2, 0.3 + r * 0.4), parM, parent, V(cx, y1 + 0.15 + r * 0.1, cz)));
      else if (r < 0.75) ombra(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.35, 10), parM, parent, V(cx, y1 + 0.27, cz))); }
    return m;
  };
  const C1 = '#a9aca9', C2 = '#b7b8b2', C3 = '#bdbdb6', C4 = '#a2a6a8';
  blocco(-40, 9.5, 3.1, 5.0, 10.0, C1, [[0.55, 0.32], [1.55, 0.55], [2.45, 0.32]], 11);          // sala turbine (continua a sinistra verso i blocchi 1 e 2)
  blocco(-40, 9.5, 5.0, 2.6, 5.0, C2, [[3.55, 0.22], [4.15, 0.22]], 13);                         // galleria dei degasatori
  blocco(-8.2, -1.6, 7.1, -4.0, 2.6, C3, [[5.2, 0.16, 0.5, 6.1], [5.75, 0.16, 0.5, 6.1], [6.3, 0.16, 0.5, 6.1]], 17);   // edificio del reattore 3
  blocco(-1.6, 1.6, 4.6, -4.0, 2.6, C4, [[3.4, 0.18, 0.3, 2.9], [3.95, 0.18, 0.3, 2.9]], 19);    // blocco ausiliario in mezzo
  blocco(1.6, 7.6, 6.2, -4.0, 2.6, C3, [[5.2, 0.16, 0.5, 5.5], [5.75, 0.16, 0.5, 5.5]], 23);     // edificio del reattore 4 (corpo)
  const tetto4 = new THREE.Group(); scene.add(tetto4);  // parte alta: sala centrale (salta)
  { const f = facciata(5.4, 0.9, C3, [[0.35, 0.16, 0.4, 5.0]], 29); const front = new THREE.MeshStandardMaterial({ map: f.map, emissiveMap: f.emi, emissive: 0xffffff, roughness: 0.88 }); WINDOW_MATS.push(front);
    const side = std(0xffffff, { map: latoTex(C3), roughness: 0.9 });
    ombra(mesh(new THREE.BoxGeometry(5.4, 0.9, 5.8), [side, side, tettoM, tettoM, front, side], tetto4, V(X4, 6.65, -0.7)));
    ombra(mesh(new THREE.BoxGeometry(5.5, 0.1, 5.9), parM, tetto4, V(X4, 7.15, -0.7)));
    [[-1.5, 0.6], [0.8, -1.2], [1.6, 1.4]].forEach(([dx, dz]) => ombra(mesh(new THREE.BoxGeometry(0.45, 0.3, 0.45), parM, tetto4, V(X4 + dx, 7.3, -0.7 + dz)))); }
  blocco(7.6, 12.0, 3.6, -4.0, 2.6, C4, [[2.6, 0.2, 0.3, 4.1]], 31);                             // corpo basso a destra
  blocco(-22, -12, 6.6, -4.0, 2.6, C3, [[5.2, 0.16, 0.5, 9.5], [5.75, 0.16, 0.5, 9.5]], 37);     // blocchi 1-2, lontani a sinistra
  // tubazioni sulla facciata dei degasatori e scale esterne
  const tuboM = std(0x8a9096, { metalness: 0.6, roughness: 0.45 });
  [2.9, 3.15].forEach(y => ombra(mesh(new THREE.CylinderGeometry(0.06, 0.06, 49.5, 10), tuboM, scene, V(-15.25, y, 5.08))).rotation.z = Math.PI / 2);
  // fari sui tetti che illuminano le facciate dei reattori
  const fari = [];
  [[-4.9, 5.1, 4.6, -4.9, 7.0, 2.6], [4.6, 5.1, 4.6, 4.6, 6.6, 2.6]].forEach(([x, y, z, tx, ty, tz]) => {   // sul tetto dei degasatori, puntati in alto
    const s = new THREE.SpotLight(0xffd9a8, 0, 8, 0.75, 1.0, 1.5); s.position.set(x, y, z); s.target.position.set(tx, ty, tz); scene.add(s, s.target); fari.push(s);
    const g = glow(0xfff0d0, scene, 0.35); g.position.set(x, y, z); g.material.opacity = 0.7; fari.push(g); });

  // ================= camino VT-2 sul blocco ausiliario: canna a strisce e traliccio, piattaforme
  const cim = new THREE.Group(); cim.position.set(0, 4.6, -0.7); scene.add(cim);
  const rossoM = std(0xb2382c, { roughness: 0.7 }), biancoM = std(0xd8d6ce, { roughness: 0.7 });
  const HC = 10.4, NBANDE = 10;   // cima a 150 m dal suolo
  for (let i = 0; i < NBANDE; i++) { const y0 = i * HC / NBANDE, y1 = y0 + HC / NBANDE, r0 = lerp(0.38, 0.3, y0 / HC), r1 = lerp(0.38, 0.3, y1 / HC); ombra(mesh(new THREE.CylinderGeometry(r1, r0, HC / NBANDE, 24), i % 2 ? biancoM : rossoM, cim, V(0, (y0 + y1) / 2, 0))); }
  mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 24), basic(0x111111), cim, V(0, HC + 0.01, 0));
  const travM = std(0x8a939b, { metalness: 0.55, roughness: 0.5 });
  const L = (y) => lerp(1.1, 0.5, y / HC), gamba = (k, y) => { const a = Math.PI / 4 + k * Math.PI / 2, r = L(y); return V(Math.cos(a) * r, y, Math.sin(a) * r); };
  for (let k = 0; k < 4; k++) ombra(bar(gamba(k, 0), gamba(k, HC), 0.045, travM, cim));
  for (let y = 0; y < HC - 0.1; y += 1.04) for (let k = 0; k < 4; k++) { const k2 = (k + 1) % 4; bar(gamba(k, y), gamba(k2, y), 0.022, travM, cim); bar(gamba(k, y), gamba(k2, y + 1.04), 0.016, travM, cim); bar(gamba(k2, y), gamba(k, y + 1.04), 0.016, travM, cim); }
  [3.12, 6.24, 9.36].forEach(y => { const r = L(y) * 1.45; ombra(mesh(new THREE.BoxGeometry(r, 0.04, r), travM, cim, V(0, y, 0))).rotation.y = 0; });   // piattaforme
  const rossi = [HC + 0.1, 6.3, 3.2].map(y => { const g = glow(0xff2a1a, cim, 0.7); g.position.set(0, y, 0.55); return g; });

  // ================= lampioni al sodio lungo la strada, con luce vera ogni tre
  const LAMP = [], LUCI = [];
  for (let i = 0; i < 16; i++) { const x = -30 + i * 3.2; ombra(bar(V(x, 0, 13.4), V(x, 1.0, 13.4), 0.02, travM, scene)); bar(V(x, 1.0, 13.4), V(x, 1.0, 13.0), 0.012, travM, scene);
    const g = glow(0xffa040, scene, 1.1); g.position.set(x, 0.98, 13.0); g.material.opacity = 0.8; LAMP.push(g);
    if (i % 3 === 1) { const p = new THREE.PointLight(0xff9a40, 4, 9, 1.6); p.position.set(x, 0.95, 13.0); scene.add(p); LUCI.push(p); } }

  // ================= dopo l'esplosione: buco, muri rotti, bagliore, detriti, fumo
  const buco = new THREE.Group(); scene.add(buco); buco.visible = false;
  const reaRottoM = std(0xffffff, { map: latoTex(C3), roughness: 0.9 });
  mesh(new THREE.BoxGeometry(4.6, 0.25, 4.8), basic(0x1a0904), buco, V(X4, 6.3, -0.7));
  [[X4 - 2.6, 6.75, -0.7, 0.25, 1.0, 5.6, 0.1], [X4 + 2.6, 6.55, -0.7, 0.25, 0.7, 5.6, -0.12], [X4 - 0.8, 6.5, -3.45, 3.2, 0.6, 0.25, 0.08], [X4 + 1.2, 6.9, 2.15, 1.6, 1.2, 0.25, -0.2], [X4 - 1.9, 6.7, 2.15, 1.2, 0.9, 0.25, 0.25]]
    .forEach(([x, y, z, a, b, c, r]) => { const m = ombra(mesh(new THREE.BoxGeometry(a, b, c), reaRottoM, buco, V(x, y, z))); m.rotation.z = r; });
  for (let i = 0; i < 14; i++) { const m = ombra(mesh(new THREE.DodecahedronGeometry(0.12 + rnd() * 0.18, 0), reaRottoM, buco, V(X4 + (rnd() - 0.5) * 6, 6.3 + rnd() * 0.3, 2.3 + rnd() * 0.4))); m.scale.y = 0.5; m.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); }   // macerie sul bordo
  for (let i = 0; i < 10; i++) { const m = bar(V(X4 + (rnd() - 0.5) * 4, 6.4, -0.7 + (rnd() - 0.5) * 4), V(X4 + (rnd() - 0.5) * 5, 7.0 + rnd() * 0.6, -0.7 + (rnd() - 0.5) * 5), 0.02, travM, buco); }   // travi piegate
  const brace = glow(0xff6a20, scene, 7); brace.position.set(X4, 7.0, 0.4);
  const brace2 = glow(0xffc060, scene, 3.5); brace2.position.set(X4, 6.7, 1.2);
  const azzurro = glow(0x8ab8ff, scene, 5); azzurro.position.set(X4, 9.2, -0.4);   // bagliore azzurro dell'aria ionizzata (testimoni)
  const DET = [];
  const graM = std(0x1b1c20, { roughness: 0.75 }), caldoM = std(0x241614, { emissive: 0xc03a10, emissiveIntensity: 0.7, roughness: 0.85 }), barM = std(0xff8a3a, { emissive: 0xff5a10, emissiveIntensity: 1.2 });
  for (let i = 0; i < 70; i++) {
    const tipo = i % 9 === 4 ? 2 : (i % 5 === 0 ? 1 : 0);   // pochi pezzi incandescenti, quasi tutta grafite scura
    const geo = tipo === 2 ? new THREE.CylinderGeometry(0.035, 0.035, 0.6, 6) : new THREE.DodecahedronGeometry(0.06 + rnd() * 0.1, 0);
    const m = ombra(mesh(geo, tipo === 2 ? barM : (tipo === 1 ? caldoM : graM), scene), true, false); if (tipo !== 2) m.scale.set(1, 0.7 + rnd() * 0.5, 1.3);
    const a = rnd() * Math.PI * 2, sp = 1.5 + rnd() * 4.5;
    DET.push({ m, caldo: tipo > 0, v: V(Math.cos(a) * sp, 5 + rnd() * 9, Math.sin(a) * sp * 0.6 + 1), r: V(rnd() * 8, rnd() * 8, rnd() * 8), t0: T_BOOM2 + rnd() * 0.18 });
  }
  // scintille: punti che seguono le traiettorie dei pezzi caldi con un piccolo ritardo (scie)
  const NS = 600, sPos = new Float32Array(NS * 3), sCol = new Float32Array(NS * 3);
  const sG = new THREE.BufferGeometry(); sG.setAttribute('position', new THREE.BufferAttribute(sPos, 3)); sG.setAttribute('color', new THREE.BufferAttribute(sCol, 3));
  const sM = new THREE.PointsMaterial({ size: 0.09, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const scint = new THREE.Points(sG, sM); scint.frustumCulled = false; scene.add(scint);
  const SC = Array.from({ length: NS }, (_, i) => { const a = hash(i * 1.7) * Math.PI * 2, sp = 1 + hash(i * 2.9) * 6;
    return { v: V(Math.cos(a) * sp, 4 + hash(i * 4.3) * 12, Math.sin(a) * sp * 0.6 + 0.8), t0: T_BOOM2 + hash(i * 6.1) * 0.5, life: 0.8 + hash(i * 8.3) * 2.2 }; });
  const smokeTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    for (let k = 0; k < 7; k++) { const x = 40 + hash(k * 3.1) * 48, y = 40 + hash(k * 5.3) * 48, r = 26 + hash(k * 7.7) * 30, gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
    return new THREE.CanvasTexture(c); })();
  const FUMO = Array.from({ length: 70 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: 0x5a5050, transparent: true, opacity: 0, depthWrite: false, rotation: hash(i * 9.1) * 6.28 })); scene.add(s); return { s, ph: i / 70, k: hash(i * 3.7) }; });
  const FUOCO = Array.from({ length: 26 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: 0xff8a30, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); scene.add(s); return { s, ph: i / 26, k: hash(i * 5.3) }; });
  const boom = glow(0xffe08a, scene, 26); boom.position.set(X4, 8, 2); boom.material.fog = false;

  const NOTTE = [new THREE.Color(0x070d22), new THREE.Color(0x24345a)], ROSSO = [new THREE.Color(0x24080c), new THREE.Color(0x6e2216)], GRIGIO = [new THREE.Color(0x7d848e), new THREE.Color(0xb4b9c0)];
  const NEB = [new THREE.Color(0x1c2848), new THREE.Color(0x4a1c16), new THREE.Color(0xa8aeb6)];
  const CAM = track([[0, [6, 7, 58, 0, 6.5, 0]], [3.9, [10, 6, 34, X4 - 0.5, 6.0, 0]],
    [61.5, [12, 9, 44, 2.5, 8.5, 0]], [64.8, [11, 10, 47, 2.0, 9.5, 0]], [70.1, [8, 11, 54, 1.5, 11, 0]]]);
  const tmpC = new THREE.Color(), FUMO_BASSO = new THREE.Color(0xc0582a);

  function aggiorna(tn, t) {
    const c = CAM(t), dopo = t >= T_BOOM2;
    camera.position.set(c[0] + Math.sin(tn * 0.3) * 0.06, c[1] + Math.sin(tn * 0.23) * 0.04, c[2]); camera.lookAt(c[3], c[4], c[5]);
    moonL.target.position.set(2, 3, 0); moonL.position.set(-28, 40, 30);
    const kr = smooth(ramp(t, ...T_ROSSO)), kg = smooth(ramp(t, ...T_GIORNO));
    bg.uniforms.top.value.copy(NOTTE[0]).lerp(ROSSO[0], kr).lerp(GRIGIO[0], kg); bg.uniforms.bottom.value.copy(NOTTE[1]).lerp(ROSSO[1], kr).lerp(GRIGIO[1], kg);
    scene.fog.color.copy(NEB[0]).lerp(NEB[1], kr).lerp(NEB[2], kg); scene.fog.density = lerp(0.0105, 0.008, kg);
    starM.opacity = 0.75 * (1 - kr); moon.visible = kr < 0.98; moonG.material.opacity = 0.22 * (1 - kr);
    hemi.intensity = 0.55 + 1.1 * kg; hemi.color.set(0x7d92c8).lerp(tmpC.set(0xffa080), kr * (1 - kg)).lerp(tmpC.set(0xdfe4ea), kg);
    moonL.intensity = 0.9 + 0.8 * kg; moonL.color.set(0xb8c8f0).lerp(tmpC.set(0xeef0f2), kg);
    WINDOW_MATS.forEach(m => { m.emissiveIntensity = 1.0 - 0.85 * kg; });
    LAMP.forEach(g => { g.material.opacity = 0.8 * (1 - kg); }); LUCI.forEach(p => { p.intensity = 4 * (1 - kg); });
    fari.forEach(f => { if (f.isSpotLight) f.intensity = 6 * (1 - kg); else f.material.opacity = 0.7 * (1 - kg); });
    rossi.forEach((g, i) => { g.material.opacity = 0.9 * (0.5 + 0.5 * Math.sin(tn * 2.5 + i)) * (1 - kg); });
    tetto4.visible = !dopo; buco.visible = dopo;
    const ard = dopo ? 0.85 + 0.15 * Math.sin(tn * 7) * Math.sin(tn * 3.1) : 0;
    brace.material.opacity = 0.75 * ard; brace.scale.setScalar(7 + 0.5 * Math.sin(tn * 5)); brace2.material.opacity = 0.6 * ard;
    azzurro.material.opacity = dopo ? 0.22 * smooth(ramp(t, T_BOOM2 + 0.3, T_BOOM2 + 1.2)) * (1 - kg) * (0.85 + 0.15 * Math.sin(tn * 3)) : 0;
    fire.intensity = 70 * ard * (1 - 0.4 * kg);
    const fl = dopo ? Math.max(0, 1 - (t - T_BOOM2) / 0.6) : 0; flash.intensity = 400 * fl * fl;
    DET.forEach(d => {
      const u = t - d.t0; d.m.visible = dopo && u > 0 && u < 3.6; if (!d.m.visible) return;
      const y = 7.0 + d.v.y * u - 4.9 * u * u; d.m.position.set(X4 + d.v.x * u, Math.max(0.08, y), -0.5 + d.v.z * u);
      if (y > 0.08) d.m.rotation.set(d.r.x * u, d.r.y * u, d.r.z * u);
    });
    for (let i = 0; i < NS; i++) { const s = SC[i], u = t - s.t0, on = dopo && u > 0 && u < s.life;
      if (!on) { sPos[i * 3 + 1] = -100; continue; }
      const y = 7.0 + s.v.y * u - 3.2 * u * u; sPos[i * 3] = X4 + s.v.x * u; sPos[i * 3 + 1] = Math.max(0.05, y); sPos[i * 3 + 2] = -0.5 + s.v.z * u;
      const f = 1 - u / s.life; sCol[i * 3] = 1.0 * f; sCol[i * 3 + 1] = (0.45 + 0.4 * f) * f; sCol[i * 3 + 2] = 0.12 * f * f; }
    sG.attributes.position.needsUpdate = true; sG.attributes.color.needsUpdate = true;
    FUMO.forEach(f => {
      const age = ((tn * 0.07 + f.ph) % 1), on = smooth(ramp(t, T_BOOM2 + 0.1, T_BOOM2 + 1.2 + f.ph * 1.5));
      f.s.visible = dopo && on > 0.01; if (!f.s.visible) return;
      f.s.position.set(X4 + (f.k - 0.5) * 1.6 + age * 7, 7.4 + age * 30, -0.5 - age * 4);
      f.s.scale.setScalar(2.2 + age * 12); f.s.material.opacity = 0.8 * on * Math.min(1, age * 6) * (1 - age);
      const basso = (1 - smooth(ramp(age, 0.0, 0.35))) * (1 - 0.7 * kg);   // in basso illuminato dal fuoco
      f.s.material.color.set(0x4a4446).lerp(tmpC.set(0x56504e), kg).lerp(FUMO_BASSO, 0.75 * basso);
    });
    FUOCO.forEach(f => {
      const age = ((tn * 0.9 + f.ph) % 1), on = dopo ? smooth(ramp(t, T_BOOM2, T_BOOM2 + 0.5)) : 0;
      f.s.visible = on > 0.01; if (!f.s.visible) return;
      f.s.position.set(X4 + (f.k - 0.5) * 2.4 * (1 - age * 0.5), 6.6 + age * 2.4, -0.4 + (f.k - 0.5) * 1.5);
      f.s.scale.setScalar(1.2 + age * 1.6); f.s.material.opacity = 0.55 * on * (1 - age) * Math.min(1, age * 5) * (1 - 0.5 * kg);
      f.s.material.color.set(0xffb050).lerp(tmpC.set(0xff4a10), age);
    });
    boom.material.opacity = t > T_BOOM2 - 0.05 ? 0.95 * Math.max(0, 1 - (t - T_BOOM2) / 0.7) : 0;
  }
  return { scene, camera, aggiorna };
}
