// Puntata 13 — PRIPYAT OGGI al tramonto (B12, 75,1–81,0), dalla scena della puntata 12 (B11).
// Nella 13: solo lo stato «oggi» (strada vuota, ruota ferma, palazzi grigi), niente autobus, luce del tramonto che cala,
// la camera si allontana piano.
// Dalla puntata 12: Giorno, cielo coperto: un viale di Pripyat con i palazzi
// sovietici a pannelli (9 e 16 piani, logge, giunti dei pannelli, locali macchine sul tetto), la ruota panoramica gialla
// del luna park, una colonna di autobus che percorre il viale, svolta a sinistra in fondo e sparisce dietro il palazzo.
// Dal 76,1 dissolvenza lenta verso oggi: strada vuota, ruota ferma, palazzi più grigi e scuri, finestre spente.
// v9 (nota dell'autore sulla v8: «le camionette spariscono nel nulla, troppo poco realistiche; anche i palazzi»):
// scena rifatta in metri, con ombre morbide, nebbia di distanza e autobus che escono dall'inquadratura dietro i palazzi.
import { THREE, V, smooth, ramp, lerp, track, setSeed, rnd, std, basic, mesh, gradientBg, addFade } from '/comune/base.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { ambiente } from './materiali.js';

export const OGGI = [76.1, 77.4];

const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// facciata a pannelli: F piani × B campate, cella 48 px; logge ogni tanto, piano terra più scuro, giunti dei pannelli
function facciata(F, B, cieca = false) {
  const S = 48;
  return tex(B * S, F * S + 20, (g, w, h) => {
    g.fillStyle = '#e6e2d8'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${90 + rnd() * 40},${90 + rnd() * 40},${80 + rnd() * 30},${0.04 + rnd() * 0.05})`; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 8, 2 + rnd() * 30); }
    g.fillStyle = '#9c9a92'; g.fillRect(0, 0, w, 20);   // parapetto
    for (let f = 0; f < F; f++) for (let b = 0; b < B; b++) {
      const x = b * S, y = 20 + f * S, terra = f === F - 1;
      g.strokeStyle = 'rgba(110,104,92,0.55)'; g.lineWidth = 1.5; g.strokeRect(x + 0.5, y + 0.5, S - 1, S - 1);   // giunti
      if (cieca) { if ((b + f) % 5 === 0) { g.fillStyle = '#3c4654'; g.fillRect(x + 20, y + 14, 9, 18); } continue; }
      if (terra) { g.fillStyle = '#8d8a82'; g.fillRect(x, y, S, S); g.fillStyle = '#2e3640'; g.fillRect(x + 8, y + 12, S - 16, S - 18); continue; }
      const loggia = (b % 4 === 1 || b % 4 === 2);
      if (loggia) {   // loggia incassata: ombra, finestra in fondo, parapetto chiaro con le righe
        g.fillStyle = '#6f6c66'; g.fillRect(x + 3, y + 4, S - 6, S - 8);
        g.fillStyle = '#34404e'; g.fillRect(x + 10, y + 8, S - 20, 22);
        g.fillStyle = '#d8d4ca'; g.fillRect(x + 3, y + 28, S - 6, S - 32);
        g.strokeStyle = 'rgba(120,116,108,0.7)'; g.lineWidth = 1; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(x + 3, y + 28 + k * 4); g.lineTo(x + S - 3, y + 28 + k * 4); g.stroke(); }
      } else {   // finestra con telaio bianco, vetro che riflette il cielo, qualche tenda
        const gx = x + 10, gy = y + 10, gw = S - 20, gh = S - 22;
        g.fillStyle = '#f4f2ec'; g.fillRect(gx - 3, gy - 3, gw + 6, gh + 6);
        const gr = g.createLinearGradient(0, gy, 0, gy + gh); gr.addColorStop(0, '#8a9cb2'); gr.addColorStop(1, '#2c3846'); g.fillStyle = gr; g.fillRect(gx, gy, gw, gh);
        if (rnd() < 0.35) { g.fillStyle = rnd() < 0.5 ? 'rgba(236,226,200,0.85)' : 'rgba(200,170,140,0.8)'; g.fillRect(gx, gy, gw * (0.3 + rnd() * 0.4), gh); }
        g.fillStyle = '#f4f2ec'; g.fillRect(gx + gw / 2 - 1.5, gy, 3, gh); g.fillRect(gx, gy + gh * 0.35, gw, 2.5);
        g.fillStyle = 'rgba(60,58,52,0.25)'; g.fillRect(gx - 3, gy + gh + 3, gw + 6, 3);   // davanzale in ombra
      }
    }
  });
}

export function creaPripyat(renderer) {
  setSeed(1204);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 9 / 16, 0.5, 900); scene.add(camera); addFade(camera);
  const bg = gradientBg(scene, 0x9ba6b4, 0xdfe3e8);
  scene.fog = new THREE.Fog(0xd6dbe1, 140, 520);
  if (renderer) { scene.environment = ambiente(renderer); scene.environmentIntensity = 0.35; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; }
  const emi = new THREE.HemisphereLight(0xdfe6f0, 0x6a7260, 1.5); scene.add(emi);
  const sole = new THREE.DirectionalLight(0xfff6ea, 1.6); sole.position.set(-90, 160, 60); sole.castShadow = true;
  sole.shadow.mapSize.set(2048, 2048); Object.assign(sole.shadow.camera, { left: -160, right: 160, top: 160, bottom: -160, near: 10, far: 500 }); sole.shadow.bias = -0.0004; sole.shadow.radius = 4;
  scene.add(sole); scene.add(sole.target); sole.target.position.set(-10, 0, -40);
  const ombra = (m, c = true, r = true) => { m.castShadow = c; m.receiveShadow = r; return m; };

  // ---------------- terreno: prato, viale con marciapiedi e la curva a sinistra in fondo
  const pratoM = std(0x7b8c62, { roughness: 1 });
  ombra(mesh(new THREE.PlaneGeometry(1200, 1200), pratoM, scene, V(0, 0, -100)), false).rotation.x = -Math.PI / 2;
  const asfM = std(0x4c4f54, { roughness: 0.95 }), marcM = std(0xa9a69e, { roughness: 0.95 }), cordM = std(0xc4c1b8, { roughness: 0.9 });
  const piano = (w, l, mat, x, z, y = 0.02) => { const m = ombra(mesh(new THREE.PlaneGeometry(w, l), mat, scene, V(x, y, z)), false); m.rotation.x = -Math.PI / 2; return m; };
  const RC = V(-14, 0, -40), RR = 14;   // centro e raggio della curva (asse della strada)
  piano(10, 150, asfM, 0, 35); piano(16, 150, marcM, 0, 35, 0.01);   // tratto dritto (da z = 110 a z = -40)
  piano(220, 10, asfM, -124, -54); piano(220, 16, marcM, -124, -54, 0.01);   // tratto verso sinistra (z = -54)
  { const ring = (r0, r1, mat, y) => { const m = mesh(new THREE.RingGeometry(r0, r1, 48, 1, 0, Math.PI / 2), mat, scene, V(RC.x, y, RC.z)); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; };
    ring(RR - 5, RR + 5, asfM, 0.021); ring(Math.max(0.1, RR - 8), RR + 8, marcM, 0.011); }
  const lineaM = basic(0xe8e6de);
  for (let z = 105; z > -38; z -= 7) piano(0.18, 3, lineaM, 0, z, 0.03);
  for (let x = -18; x > -230; x -= 7) { const m = piano(3, 0.18, lineaM, x, -54, 0.03); }
  // cordoli e lampioni lungo il viale
  [-5.1, 5.1].forEach(x => ombra(mesh(new THREE.BoxGeometry(0.25, 0.18, 148), cordM, scene, V(x, 0.09, 36))));
  const paloM = std(0x5d6268, { metalness: 0.6, roughness: 0.4 }), lampM = std(0xf0f0ea, { emissive: 0x000000 });
  for (let z = 100; z > -30; z -= 26) [-6.6, 6.6].forEach(x => { const s = Math.sign(x);
    ombra(mesh(new THREE.CylinderGeometry(0.12, 0.16, 9, 8), paloM, scene, V(x, 4.5, z)));
    const b = ombra(mesh(new THREE.BoxGeometry(2.2, 0.12, 0.14), paloM, scene, V(x - s * 1.0, 8.9, z)));
    mesh(new THREE.BoxGeometry(0.7, 0.18, 0.35), lampM, scene, V(x - s * 1.9, 8.8, z)); });

  // ---------------- palazzi a pannelli: [x, z, lunghezza lungo x, profondità lungo z, piani, rotazione]
  const PIANO = 2.8, PAL = [];
  const palazzo = (x, z, lx, lz, F, ry = 0) => {
    const B = Math.round(lx / 3.6), Bf = Math.round(lz / 3.6), h = F * PIANO + 0.8;
    const fA = facciata(F, B), fB = facciata(F, Bf, true);
    const mA = new THREE.MeshStandardMaterial({ map: fA, roughness: 0.85 }), mB = new THREE.MeshStandardMaterial({ map: fB, roughness: 0.9 }), tetto = std(0x6e6c68, { roughness: 1 });
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
    ombra(mesh(new THREE.BoxGeometry(lx, h, lz), [mB, mB, tetto, tetto, mA, mA], g, V(0, h / 2, 0)));
    ombra(mesh(new THREE.BoxGeometry(lx + 0.3, 0.6, lz + 0.3), std(0x8e8b84, { roughness: 0.95 }), g, V(0, h + 0.3, 0)));   // cornicione
    const nM = Math.max(1, Math.round(lx / 30));
    for (let k = 0; k < nM; k++) ombra(mesh(new THREE.BoxGeometry(5, 3.2, 4.5), std(0xd2cec4, { roughness: 0.9 }), g, V(-lx / 2 + (k + 0.5) * lx / nM, h + 1.6, 0)));   // locali macchine degli ascensori
    // pensiline degli ingressi
    for (let k = 0; k < nM + 1; k++) ombra(mesh(new THREE.BoxGeometry(3.6, 0.25, 1.6), std(0x9a978f), g, V(-lx / 2 + (k + 0.5) * lx / (nM + 1), 3.0, lz / 2 + 0.8)));
    PAL.push({ mA, mB }); return g;
  };
  palazzo(-30, 2, 22, 13, 9, Math.PI / 2);      // a sinistra, lungo il viale (nasconde la curva)
  palazzo(-28, -34, 14, 14, 16, 0);              // torre a sinistra, angolo della curva
  palazzo(42, -14, 60, 13, 9, Math.PI / 2);      // lungo a destra, dietro la ruota
  palazzo(-20, -100, 110, 14, 16, 0);            // fondale dietro la curva
  palazzo(58, -80, 14, 14, 16, 0);
  palazzo(-70, -22, 14, 14, 16, 0);
  palazzo(40, -150, 80, 13, 9, 0);

  // ---------------- ruota panoramica gialla (26 m) con le cabine gialle
  const giallo = std(0xe8b820, { roughness: 0.45, metalness: 0.3 });
  const ruota = new THREE.Group(); ruota.position.set(21, 15.5, 22); ruota.rotation.y = 0.45; scene.add(ruota);   // nel parco a destra del viale
  [-1, 1].forEach(sd => [-1, 1].forEach(lg => { const m = ombra(mesh(new THREE.CylinderGeometry(0.22, 0.3, 17.2, 8), giallo, ruota, V(lg * 4.2, -7.6, sd * 1.4)));
    m.rotation.z = -lg * 0.29; m.rotation.x = sd * 0.08; }));
  ombra(mesh(new THREE.CylinderGeometry(0.5, 0.5, 3.2, 16), giallo, ruota)).rotation.x = Math.PI / 2;
  const giro = new THREE.Group(); ruota.add(giro);
  [-0.9, 0.9].forEach(z => { ombra(mesh(new THREE.TorusGeometry(13, 0.16, 8, 96), giallo, giro, V(0, 0, z)));
    ombra(mesh(new THREE.TorusGeometry(9.5, 0.1, 8, 96), giallo, giro, V(0, 0, z)));
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = mesh(new THREE.CylinderGeometry(0.05, 0.05, 13, 5), giallo, giro, V(Math.cos(a) * 6.5, Math.sin(a) * 6.5, z)); r.rotation.z = a - Math.PI / 2; } });
  const cabM = std(0xf0c428, { roughness: 0.5, metalness: 0.2 }), tetM = std(0xd8a818, { roughness: 0.5 });
  const CAB = [];
  for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, c = new THREE.Group(); ruota.add(c);
    ombra(mesh(new THREE.CylinderGeometry(0.95, 0.85, 1.0, 14, 1, true), cabM, c, V(0, -1.6, 0))).material.side = THREE.DoubleSide;
    ombra(mesh(new THREE.ConeGeometry(1.05, 0.5, 14), tetM, c, V(0, -0.2, 0)));
    mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 4), giallo, c, V(0, -0.6, 0));
    CAB.push({ c, a }); }

  // ---------------- autobus (tipo LAZ / Ikarus): fianchi con finestrini e montanti, retro con lunotto e fanali
  const fianco = tex(1024, 256, (g, w, h) => {
    g.fillStyle = '#ece6d4'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f6f4ee'; g.fillRect(0, 0, w, 40);
    g.fillStyle = '#c8372e'; g.fillRect(0, 168, w, 16);
    for (let k = 0; k < 9; k++) { const x = 30 + k * 108; const gr = g.createLinearGradient(0, 46, 0, 150); gr.addColorStop(0, '#5d6c80'); gr.addColorStop(1, '#1c242e'); g.fillStyle = gr; g.fillRect(x, 48, 96, 100);
      g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.moveTo(x + 10, 48); g.lineTo(x + 40, 48); g.lineTo(x + 8, 148); g.lineTo(x, 148); g.fill(); }
    g.fillStyle = '#2a323c'; g.fillRect(250, 48, 70, 196); g.fillRect(780, 48, 70, 196);   // porte
    g.fillStyle = '#1a1a1a'; [[150, 210], [820, 210]].forEach(([x, y]) => { g.beginPath(); g.arc(x, h, 70, Math.PI, 0); g.fill(); });   // passaruota
    g.fillStyle = '#8a857a'; g.fillRect(0, h - 10, w, 10);
  });
  const retro = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#ece6d4'; g.fillRect(0, 0, w, h); g.fillStyle = '#f6f4ee'; g.fillRect(0, 0, w, 40);
    const gr = g.createLinearGradient(0, 40, 0, 120); gr.addColorStop(0, '#6a788a'); gr.addColorStop(1, '#222a34'); g.fillStyle = gr; g.beginPath(); g.roundRect(26, 44, w - 52, 78, 10); g.fill();
    g.fillStyle = '#c8372e'; g.fillRect(0, 168, w, 16);
    g.fillStyle = '#d42a20'; g.fillRect(16, 196, 34, 20); g.fillRect(w - 50, 196, 34, 20); g.fillStyle = '#f0a020'; g.fillRect(16, 218, 34, 10); g.fillRect(w - 50, 218, 34, 10);
    g.fillStyle = '#d8d6cc'; g.fillRect(w / 2 - 40, 200, 80, 22); g.fillStyle = '#3a3a3a'; g.fillRect(0, h - 16, w, 16);
  });
  const fronte = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#ece6d4'; g.fillRect(0, 0, w, h); const gr = g.createLinearGradient(0, 30, 0, 150); gr.addColorStop(0, '#7a8aa0'); gr.addColorStop(1, '#202832'); g.fillStyle = gr; g.fillRect(14, 30, w - 28, 120);
    g.fillStyle = '#c8372e'; g.fillRect(0, 168, w, 16); g.fillStyle = '#f2f0e0'; g.fillRect(18, 196, 40, 22); g.fillRect(w - 58, 196, 40, 22); g.fillStyle = '#3a3a3a'; g.fillRect(0, h - 16, w, 16);
  });
  const fM = new THREE.MeshStandardMaterial({ map: fianco, roughness: 0.45, metalness: 0.1 }), rM = new THREE.MeshStandardMaterial({ map: retro, roughness: 0.45 }), aM = new THREE.MeshStandardMaterial({ map: fronte, roughness: 0.45 });
  const tettoBus = std(0xdedcd4, { roughness: 0.7 }), gommaM = std(0x1c1c1c, { roughness: 0.9 }), cerchioM = std(0x9a9a9a, { metalness: 0.6, roughness: 0.4 });
  const BUS = Array.from({ length: 4 }, (_, i) => {
    const g = new THREE.Group(); scene.add(g); const corpo = new THREE.Group(); g.add(corpo);
    ombra(mesh(new THREE.BoxGeometry(2.5, 2.6, 10.5), [fM, fM, tettoBus, gommaM, rM, aM], corpo, V(0, 1.75, 0)));   // il retro guarda +z: gli autobus si allontanano verso -z
    ombra(mesh(new RoundedBoxGeometry(2.46, 0.35, 10.3, 2, 0.15), tettoBus, corpo, V(0, 3.1, 0)));
    [[-1.0, 3.3], [1.0, 3.3], [-1.0, -3.0], [1.0, -3.0]].forEach(([x, z]) => { const r = ombra(mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.35, 18), gommaM, g, V(x * 1.08, 0.5, z))); r.rotation.z = Math.PI / 2;
      const c = mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.37, 12), cerchioM, g, V(x * 1.08, 0.5, z)); c.rotation.z = Math.PI / 2; });
    return { g, s0: -i * 12 };
  });
  // percorso degli autobus: corsia di destra del viale (x = 2,5) verso -z, poi curva a sinistra e via lungo z = -54 (corsia z = -56,5)
  const L1 = 110 - (-40), LC = Math.PI / 2 * (RR + 2.5);
  const lungoPercorso = s => {   // s = metri dal punto di partenza (z = 110)
    if (s < L1) return { p: V(2.5, 0, 110 - s), dir: 0 };
    if (s < L1 + LC) { const a = (s - L1) / (RR + 2.5); return { p: V(RC.x + Math.cos(a) * (RR + 2.5), 0, RC.z - Math.sin(a) * (RR + 2.5)), dir: a }; }
    return { p: V(RC.x - (s - L1 - LC), 0, -40 - (RR + 2.5)), dir: Math.PI / 2 };
  };
  // v17 (nota dell'autore: gli autobus partivano lenti e poi acceleravano): velocità costante nel tempo del video, scelta perché
  // l'ultimo sia dietro la torre (235 m) quando comincia «oggi»
  

  const CAM = track([[75.1, [27, 24, 112, -9, 13, -34]], [81.0, [33, 30, 134, -9, 14, -36]]]);
  const TRAMONTO = [75.1, 81.0], SOLE0 = new THREE.Color(0xffc890), SOLE1 = new THREE.Color(0xff8a50);
  const C0 = [new THREE.Color(0x6a7088), new THREE.Color(0xe8b080)], C1 = [new THREE.Color(0x2e3248), new THREE.Color(0x9a6a5a)];
  const bianco = new THREE.Color(0xffffff), grigio = new THREE.Color(0xa8a49c), pratoOggi = new THREE.Color(0x6e8450), prato0 = new THREE.Color(0x7b8c62);

  function aggiorna(tn, t) {
    const c = CAM(t);
    camera.position.set(c[0], c[1], c[2]); camera.lookAt(c[3], c[4], c[5]);
    const k = 1, u = smooth(ramp(t, ...TRAMONTO));   // oggi; la luce del tramonto cala
    bg.uniforms.top.value.copy(C0[0]).lerp(C1[0], u); bg.uniforms.bottom.value.copy(C0[1]).lerp(C1[1], u);
    scene.fog.color.copy(C0[1]).lerp(C1[1], u).multiplyScalar(0.9);
    PAL.forEach(({ mA, mB }) => { mA.color.copy(bianco).lerp(grigio, k); mB.color.copy(bianco).lerp(grigio, k); });
    pratoM.color.copy(prato0).lerp(pratoOggi, k);
    sole.color.copy(SOLE0).lerp(SOLE1, u); sole.intensity = lerp(1.5, 0.55, u); sole.position.set(-160, lerp(60, 22, u), 40);
    emi.intensity = lerp(1.05, 0.55, u); emi.color.set(0xd8c8c0);
    giro.rotation.z = 0.05 * 76.1; CAB.forEach(({ c, a }) => c.position.set(Math.cos(a + giro.rotation.z) * 13, Math.sin(a + giro.rotation.z) * 13, 0));
    BUS.forEach(b => { b.g.visible = false; });
  }
  return { scene, camera, aggiorna };
}
