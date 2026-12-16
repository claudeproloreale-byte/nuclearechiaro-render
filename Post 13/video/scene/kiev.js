// Puntata 13 — KIEV, 1° MAGGIO 1986 (B4, 19,6–27,1). Il grande viale fra i palazzi di stile staliniano (facciate chiare a
// finestre ad arco, piani bassi in pietra), bandiere rosse senza simboli sui pennoni e sulle facciate. La folla sfila verso
// la camera in colonne ordinate: adulti con i cappotti di primavera, bambini con la camicia bianca e il fazzoletto rosso,
// palloncini, bandiere portate a mano. Cielo velato, giallastro: la luce è un po' malata. Scala: 1 unità = 1 m.
import { THREE, W, H, V, clamp01, smooth, ramp, lerp, hash, track, setSeed, rnd, std, basic, mesh, glow, gradientBg, addFade } from '/comune/base.js';
import { ambiente } from './materiali.js';
import { folla } from './figure.js';
import { semplici } from './sagome.js';

const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// facciata staliniana: F piani × B campate; zoccolo di pietra, finestre ad arco al piano nobile, cornicione
function facciata(F, B, col) {
  const S = 48;
  return tex(B * S, F * S + 24, (g, w, h) => {
    g.fillStyle = col; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '80,70,60' : '255,250,240'},${0.03 + rnd() * 0.04})`; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 6, 2 + rnd() * 20); }
    g.fillStyle = 'rgba(90,80,70,0.55)'; g.fillRect(0, 0, w, 24); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(0, 20, w, 4);
    for (let f = 0; f < F; f++) for (let b = 0; b < B; b++) {
      const x = b * S, y = 24 + f * S, base = f >= F - 2;
      if (base) { g.fillStyle = 'rgba(120,100,80,0.55)'; g.fillRect(x, y, S, S); g.strokeStyle = 'rgba(60,50,40,0.4)'; g.strokeRect(x + 1, y + 1, S - 2, S / 2); g.strokeRect(x + 1, y + S / 2, S - 2, S / 2 - 1); }
      const ww = S - 22, wh = S - 16, wx = x + 11, wy = y + 8, arco = f === F - 3;
      g.fillStyle = '#2a3038'; g.beginPath(); if (arco) { g.moveTo(wx, wy + wh); g.lineTo(wx, wy + ww / 2); g.arc(wx + ww / 2, wy + ww / 2, ww / 2, Math.PI, 0); g.lineTo(wx + ww, wy + wh); } else g.rect(wx, wy, ww, wh); g.fill();
      g.fillStyle = 'rgba(160,180,200,0.35)'; g.fillRect(wx + 2, wy + 2, ww / 2 - 3, wh - 4);
      g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(wx - 3, wy + wh, ww + 6, 3);
      if (!base && f % 3 === 0 && b % 5 === 2) { g.fillStyle = 'rgba(80,70,60,0.5)'; g.fillRect(x + 6, y + S - 6, S - 12, 6); }   // balconcini
    }
    // lesene verticali ogni 5 campate
    for (let b = 0; b < B; b += 5) { g.fillStyle = 'rgba(255,255,255,0.14)'; g.fillRect(b * S - 4, 24, 8, h); }
  });
}
// bandiera rossa senza simboli che sventola (piano suddiviso, vertici mossi a ogni fotogramma)
function bandiera(parent, w, h, pos) {
  const geo = new THREE.PlaneGeometry(w, h, 10, 4); geo.translate(w / 2, 0, 0);
  const m = mesh(geo, std(0xc81e1e, { roughness: 0.75, side: THREE.DoubleSide }), parent, pos); m.castShadow = true;
  const x0 = Float32Array.from(geo.attributes.position.array);
  return { m, aggiorna: (tn, k) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = x0[i * 3], y = x0[i * 3 + 1]; p.setZ(i, Math.sin(x * 3.0 - tn * 5 + k) * 0.12 * (x / w) + Math.sin(y * 4 + tn * 3) * 0.03 * (x / w)); } p.needsUpdate = true; geo.computeVertexNormals(); } };
}

export function creaKiev(renderer) {
  setSeed(1305);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, W / H, 0.3, 700); scene.add(camera); addFade(camera);
  const bg = gradientBg(scene, 0xa49a7c, 0xd6ceb0);
  scene.fog = new THREE.Fog(0xcfc6a6, 90, 380);
  if (renderer) { scene.environment = ambiente(renderer); scene.environmentIntensity = 0.3; }
  scene.add(new THREE.HemisphereLight(0xe8e0c8, 0x5a5448, 1.35));
  const sole = new THREE.DirectionalLight(0xffe8c0, 1.5); sole.position.set(60, 120, 40); sole.castShadow = true;
  sole.shadow.mapSize.set(2048, 2048); Object.assign(sole.shadow.camera, { left: -60, right: 60, top: 90, bottom: -90, near: 10, far: 400 }); sole.shadow.bias = -0.0004; sole.shadow.radius = 4;
  scene.add(sole); scene.add(sole.target); sole.target.position.set(0, 0, -30);
  const ombra = (m, c = true, r = true) => { m.castShadow = c; m.receiveShadow = r; return m; };
  // viale: asfalto largo con le corsie, marciapiedi, aiuole con i castagni (ancora spogli, primi germogli)
  const asfM = std(0x55575a, { roughness: 0.95 }), marcM = std(0xaaa59a, { roughness: 0.95 });
  const piano = (w, l, mat, x, z, y = 0.02) => { const m = ombra(mesh(new THREE.PlaneGeometry(w, l), mat, scene, V(x, y, z)), false); m.rotation.x = -Math.PI / 2; return m; };
  piano(400, 600, std(0x6a6a5e, { roughness: 1 }), 0, -150, 0);
  piano(30, 400, asfM, 0, -120); [-1, 1].forEach(s => piano(10, 400, marcM, s * 20, -120, 0.03));
  for (let z = 60; z > -300; z -= 6) piano(0.25, 3, basic(0xd8d6cc), 0, z, 0.04);
  const troncoM = std(0x4a3a2e, { roughness: 1 }), chiomaM = std(0x6f8a4c, { roughness: 1, transparent: true, opacity: 0.85 });
  for (let z = 40; z > -260; z -= 9) [-1, 1].forEach(s => { const x = s * 17.5; ombra(mesh(new THREE.CylinderGeometry(0.18, 0.25, 5, 8), troncoM, scene, V(x, 2.5, z)));
    for (let k = 0; k < 4; k++) ombra(mesh(new THREE.SphereGeometry(1.2 + hash(z + k) * 0.6, 10, 8), chiomaM, scene, V(x + (hash(z * 3 + k) - 0.5) * 1.6, 5.2 + hash(z * 7 + k) * 1.4, z + (hash(z * 5 + k) - 0.5) * 1.6))); });
  // palazzi lungo il viale (due file continue con interruzioni), con torrette in fondo
  const COL = ['#ddd2bc', '#e6dcc6', '#d4c6aa', '#e0d6c4'];
  const palazzo = (x, z, lx, lz, F, col) => { const B = Math.round(lx / 4.0), h = F * 3.6 + 1.2;
    const mF = new THREE.MeshStandardMaterial({ map: facciata(F, B, col), roughness: 0.85 }), mL = new THREE.MeshStandardMaterial({ map: facciata(F, Math.round(lz / 4), col), roughness: 0.85 }), tet = std(0x6e5e52, { roughness: 0.9 });
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    ombra(mesh(new THREE.BoxGeometry(lz, h, lx), [mF, mF, tet, tet, mL, mL], g, V(0, h / 2, 0)));
    ombra(mesh(new THREE.BoxGeometry(lz + 0.8, 0.9, lx + 0.8), std(0xcfc4ac, { roughness: 0.9 }), g, V(0, h + 0.2, 0)));
    return { g, h }; };
  for (let z = 30, i = 0; z > -330; i++) { const lx = 40 + hash(i * 3.1) * 30, F = 7 + Math.floor(hash(i * 5.7) * 3);
    [-1, 1].forEach(s => { const p = palazzo(s * 36, z - lx / 2, lx, 22, F, COL[(i + (s > 0 ? 1 : 0)) % 4]);
      // bandierone rosso appeso alla facciata
      if (hash(i * 9 + s) < 0.7) { const b = ombra(mesh(new THREE.PlaneGeometry(4, 10), std(0xb81c1c, { roughness: 0.8, side: THREE.DoubleSide }), scene, V(s * 24.9, p.h - 8, z - lx / 2))); b.rotation.y = -s * Math.PI / 2; } });
    z -= lx + 8; }
  // torre a gradoni in fondo al viale (sullo sfondo, velata)
  ombra(mesh(new THREE.BoxGeometry(30, 40, 20), std(0xd8ccb2, { roughness: 0.9 }), scene, V(0, 20, -360)));
  ombra(mesh(new THREE.BoxGeometry(16, 20, 14), std(0xd8ccb2, { roughness: 0.9 }), scene, V(0, 50, -360)));
  mesh(new THREE.ConeGeometry(4, 18, 8), std(0xc8bc9c), scene, V(0, 69, -360));
  // pennoni con le bandiere lungo il viale
  const paloM = std(0xc8c4b8, { metalness: 0.6, roughness: 0.35 });
  const BANDIERE = [];
  for (let z = 30; z > -240; z -= 24) [-1, 1].forEach(s => { ombra(mesh(new THREE.CylinderGeometry(0.08, 0.1, 11, 8), paloM, scene, V(s * 15.5, 5.5, z))); BANDIERE.push(bandiera(scene, 2.6, 1.6, V(s * 15.5, 10, z))); });
  // ---------------- la folla: file da 12 persone ogni 1,5 m. Le prime 56 file con le figure vere (adulti uomini e donne,
  // bambini con la camicia bianca e il fazzoletto rosso), dietro, lontane e piccole, sagome semplici
  const FILE = 56, PERFILA = 12, N = FILE * PERFILA;
  const F = folla(N, scene, [{}, { donna: true }, { bambino: true }]);
  const CAPPOTTI = [0x3a3c44, 0x5a4a3a, 0x6a6458, 0x2e3a4a, 0x7a6a52, 0x4a4040, 0x8a7a62, 0x3c4a3c, 0x6a5a6a, 0x9a8a70, 0x7a3a34, 0x2a3a5a];
  const PERS = []; for (let f = 0; f < FILE; f++) for (let k = 0; k < PERFILA; k++) { const i = f * PERFILA + k, r = hash(i * 1.7), v = r < 0.2 ? 2 : (r < 0.6 ? 1 : 0), x = -11 + k * (22 / (PERFILA - 1)) + (hash(i * 2.3) - 0.5) * 0.5;
    PERS.push({ f, x, v, ph: hash(i * 3.9) * 6.28, z0: 24 - f * 1.5 + (hash(i * 4.1) - 0.5) * 0.4, s: v === 2 ? 1 : 0.95 + hash(i * 5.3) * 0.1 });
    F.colore(i, v === 2 ? 0xf2f2ee : CAPPOTTI[Math.floor(hash(i * 6.1) * CAPPOTTI.length)]); }
  const LONTANI = 900, SL = semplici(LONTANI, scene);
  const PL = Array.from({ length: LONTANI }, (_, i) => ({ x: -11 + (i % 14) * (22 / 13) + (hash(i * 2.9) - 0.5) * 0.5, z0: 24 - FILE * 1.5 - Math.floor(i / 14) * 1.5, ph: hash(i * 7.3) * 6.28, s: 0.9 + hash(i * 8.1) * 0.15 }));
  PL.forEach((p, i) => SL.mettiPersona(i, p.x, 0, p.z0, p.s, CAPPOTTI[i % CAPPOTTI.length], 0xd8b49a));
  // fazzoletti rossi dei bambini e palloncini
  const BIMBI = PERS.filter(p => p.v === 2);
  const faz = new THREE.InstancedMesh(new THREE.ConeGeometry(0.075, 0.1, 8).translate(0, 1.0, 0.07), std(0xd8221c, { roughness: 0.7 }), BIMBI.length); scene.add(faz);
  const PALL = PERS.filter((p, i) => hash(i * 8.7) < 0.14);
  const pallG = new THREE.SphereGeometry(0.24, 16, 12); pallG.scale(1, 1.18, 1);
  const pall = new THREE.InstancedMesh(pallG, std(0xffffff, { roughness: 0.25, metalness: 0.05 }), PALL.length); scene.add(pall);
  const PCOL = [0xe8403a, 0xffd23a, 0x3a8ae8, 0xf2f2ee, 0xe8403a, 0x4cc85a];
  PALL.forEach((p, i) => pall.setColorAt(i, new THREE.Color(PCOL[i % PCOL.length])));
  const fili = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xdddddd, transparent: true, opacity: 0.7 })); fili.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PALL.length * 6), 3)); fili.frustumCulled = false; scene.add(fili);
  // bandiere portate a mano dentro il corteo
  const PORTATE = Array.from({ length: 10 }, (_, i) => { const f = 3 + i * 5, k = i % 2 ? 2 : PERFILA - 3; const p = PERS[f * PERFILA + k];
    const g = new THREE.Group(); scene.add(g); mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.8, 6), std(0x8a6a44), g, V(0, 1.4, 0)); const b = bandiera(g, 1.3, 0.85, V(0, 2.4, 0)); return { g, b, p }; });
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), PV = new THREE.Vector3();
  const CAM = track([[19.6, [9, 13, 44, -2, 3, -10]], [27.1, [7, 11.5, 37, -2, 3.2, -14]]]);
  const VEL = 1.1;   // m/s

  function aggiorna(tn, t) {
    const c = CAM(t); camera.position.set(c[0] + Math.sin(tn * 0.3) * 0.08, c[1] + Math.sin(tn * 0.23) * 0.05, c[2]); camera.lookAt(c[3], c[4], c[5]);
    const avanti = (tn - 19.6) * VEL;
    PERS.forEach((p, i) => { const z = p.z0 + avanti, fase = tn * 6.0 + p.ph;
      Q.setFromAxisAngle(V(0, 1, 0), Math.sin(tn * 0.9 + p.ph) * 0.06); S.set(p.s, p.s, p.s); PV.set(p.x, 0, z); M4.compose(PV, Q, S);
      F.metti(i, M4, p.v, fase); p.z = z; });
    PL.forEach((p, i) => SL.mettiPersona(i, p.x, Math.abs(Math.sin(tn * 6 + p.ph)) * 0.04, p.z0 + avanti, p.s));
    SL.fine();
    BIMBI.forEach((p, i) => { Q.identity(); S.set(1, 1, 1); PV.set(p.x, 0, p.z); M4.compose(PV, Q, S); faz.setMatrixAt(i, M4); });
    const fp = fili.geometry.attributes.position;
    PALL.forEach((p, i) => { const h = p.v === 2 ? 1.15 : 1.75, bx = p.x + 0.25 + Math.sin(tn * 1.3 + p.ph) * 0.15, by = h + 1.1 + Math.sin(tn * 1.7 + p.ph) * 0.08, bz = p.z + Math.cos(tn * 1.1 + p.ph) * 0.1;
      Q.identity(); S.set(1, 1, 1); PV.set(bx, by, bz); M4.compose(PV, Q, S); pall.setMatrixAt(i, M4);
      fp.setXYZ(i * 2, p.x + 0.22, h * 0.5, p.z + 0.1); fp.setXYZ(i * 2 + 1, bx, by - 0.28, bz); });
    fp.needsUpdate = true; pall.instanceMatrix.needsUpdate = true; faz.instanceMatrix.needsUpdate = true;
    F.fine();
    PORTATE.forEach((q, i) => { q.g.position.set(q.p.x + 0.3, 0.9, q.p.z + 0.1); q.b.aggiorna(tn, i); });
    BANDIERE.forEach((b, i) => b.aggiorna(tn, i * 0.7));
  }
  return { scene, camera, aggiorna };
}
