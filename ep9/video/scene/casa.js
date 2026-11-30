// Puntata 9 — modellini della seconda parte (revisione della v1):
//   traliccio(s)        traliccio dell'alta tensione (come quello della libreria comune) con gli isolatori
//   palo()              palo della luce con il trasformatore, accanto alla casa
//   creaCasa()          casetta giocattolo a un piano con due stanze (soggiorno con la TV, lavanderia con la lavatrice), luci al soffitto,
//                       tetto di tegole, comignolo, porta aperta; la facciata può diventare trasparente → { g, facciata(op), accendi(on, tn), PORTA }
//   creaBilancia()      bilancia digitale su uno sgabello, con il display a cristalli liquidi → { g, display(testo, luce), piatto }
//   creaCartello(testo) cartello su due paletti, bianco con il bordo rosso e la scritta rossa
import { THREE, V, std, basic, mesh, bar, glow, smooth, clamp01 } from '/comune/base.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const pylonM = std(0x6f7c93, { roughness: 0.5, metalness: 0.3 }), isoM = std(0xdfe6f0, { roughness: 0.3 });
export function traliccio(s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); const P = (x, y) => V(x, y, 0), r = 0.05;
  [-1, 1].forEach(sd => {
    bar(P(sd * 0.6, 0), P(sd * 0.16, 2.3), 0.065, pylonM, g); bar(P(sd * 0.16, 2.3), P(0, 3.3), 0.055, pylonM, g);
    bar(P(sd * 0.6, 0), P(-sd * 0.38, 1.15), r * 0.8, pylonM, g); bar(P(sd * 0.38, 1.15), P(-sd * 0.16, 2.3), r * 0.8, pylonM, g);
    [[2.3, 0.95], [2.85, 0.62]].forEach(([y, w]) => { for (let k = 0; k < 3; k++) mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 12), isoM, g, P(sd * w, y - 0.06 - k * 0.05)); });
  });
  bar(P(-0.38, 1.15), P(0.38, 1.15), r * 0.8, pylonM, g); bar(P(-0.95, 2.3), P(0.95, 2.3), r, pylonM, g); bar(P(-0.62, 2.85), P(0.62, 2.85), r, pylonM, g);
  // ganci dei cavi (in coordinate del traliccio)
  g.userData.ganci = [P(-0.95, 2.16), P(0.95, 2.16), P(-0.62, 2.71), P(0.62, 2.71)];
  return g;
}
export function palo() {
  const g = new THREE.Group(), wood = std(0x8a6a4a, { roughness: 0.9 });
  mesh(new THREE.CylinderGeometry(0.045, 0.06, 2.6, 12), wood, g, V(0, 1.3, 0));
  mesh(new THREE.BoxGeometry(0.6, 0.05, 0.06), wood, g, V(0, 2.45, 0));
  [-0.25, 0, 0.25].forEach(x => mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.08, 10), isoM, g, V(x, 2.51, 0)));
  const tr = new THREE.Group(); tr.position.set(0, 1.85, 0.12); g.add(tr);   // trasformatore
  mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.32, 20), std(0x8f9aa8, { roughness: 0.5, metalness: 0.3 }), tr);
  for (let k = 0; k < 4; k++) mesh(new THREE.TorusGeometry(0.135, 0.008, 6, 20), std(0x6f7c93), tr, V(0, -0.12 + k * 0.08, 0)).rotation.x = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.03, 20), std(0x5a6270), tr, V(0, 0.17, 0));
  g.userData.ganci = [V(-0.25, 2.55, 0), V(0, 2.55, 0), V(0.25, 2.55, 0)];
  return g;
}

// ---------------- casa: larghezza 2,6 (x), profondità 1,8 (z), muri alti 1,7; facciata verso +z
export const CASA = { W: 2.6, D: 1.8, H: 1.7 };
export function creaCasa() {
  const { W, D, H } = CASA, g = new THREE.Group();
  const muroM = std(0xf3e2c4, { roughness: 0.85 }), interno = std(0xfaf4ea, { roughness: 0.9, side: THREE.DoubleSide }), carta = std(0xcfe4f2, { roughness: 0.9, side: THREE.DoubleSide });
  const legnoM = std(0xb98a5a, { roughness: 0.7 }), tegM = std(0xc2543a, { roughness: 0.75 }), tegM2 = std(0xa94530, { roughness: 0.75 }), telaioM = std(0xffffff, { roughness: 0.5 });
  const T = 0.08;
  // pavimento, muri di fondo e di lato, tramezzo; soffitto
  mesh(new THREE.BoxGeometry(W + 0.2, 0.12, D + 0.2), std(0xb8b2a8, { roughness: 0.9 }), g, V(0, 0.06, 0));   // zoccolo
  mesh(new THREE.BoxGeometry(W - 2 * T, 0.02, D - 2 * T), legnoM, g, V(0, 0.13, 0));
  mesh(new THREE.BoxGeometry(W, H, T), muroM, g, V(0, H / 2 + 0.12, -D / 2 + T / 2));
  mesh(new THREE.PlaneGeometry(W / 2 - T, H - 0.05), carta, g, V(-W / 4, H / 2 + 0.12, -D / 2 + T + 0.002));
  mesh(new THREE.PlaneGeometry(W / 2 - T, H - 0.05), interno, g, V(W / 4, H / 2 + 0.12, -D / 2 + T + 0.002));
  [-1, 1].forEach(sd => mesh(new THREE.BoxGeometry(T, H, D), muroM, g, V(sd * (W / 2 - T / 2), H / 2 + 0.12, 0)));
  mesh(new THREE.BoxGeometry(0.06, H, D - 2 * T), interno, g, V(0.15, H / 2 + 0.12, 0));
  mesh(new THREE.BoxGeometry(W, 0.06, D), interno, g, V(0, H + 0.12 + 0.03, 0));
  // tetto a due falde con le file di tegole, colmo e comignolo
  const RH = 0.95, roofL = Math.hypot(D / 2 + 0.25, RH);
  [-1, 1].forEach(sd => {
    const falda = new THREE.Group(); falda.position.set(0, H + 0.15 + RH / 2 + 0.03, sd * (D / 2 + 0.25) / 2); falda.rotation.x = sd * Math.atan2(RH, D / 2 + 0.25); g.add(falda);
    for (let k = 0; k < 6; k++) { const row = mesh(new THREE.BoxGeometry(W + 0.35, 0.05, roofL / 6 + 0.03), k % 2 ? tegM : tegM2, falda, V(0, 0.012 * (k % 2), sd * (-roofL / 2 + (k + 0.5) * roofL / 6))); row.rotation.x = sd * 0.04; }
  });
  mesh(new THREE.CylinderGeometry(0.06, 0.06, W + 0.38, 12), tegM2, g, V(0, H + 0.15 + RH, 0)).rotation.z = Math.PI / 2;
  // timpani (triangoli) ai lati
  [-1, 1].forEach(sd => { const s = new THREE.Shape(); s.moveTo(-D / 2, 0); s.lineTo(D / 2, 0); s.lineTo(0, RH); s.closePath(); const m = mesh(new THREE.ExtrudeGeometry(s, { depth: T, bevelEnabled: false }), muroM, g, V(sd * (W / 2 - T / 2) - T / 2, H + 0.12, 0)); m.rotation.y = Math.PI / 2; m.position.x = sd * (W / 2) - (sd > 0 ? T : 0); });
  const chim = new THREE.Group(); chim.position.set(0.75, H + 0.15 + RH * 0.55, -0.25); g.add(chim);
  mesh(new THREE.BoxGeometry(0.26, 0.9, 0.26), std(0xb0563f, { roughness: 0.85 }), chim); mesh(new THREE.BoxGeometry(0.32, 0.06, 0.32), std(0x8a8a90), chim, V(0, 0.46, 0));
  // stanza di sinistra (soggiorno): divano, tappeto, mobile con la TV, lampada al soffitto
  const sofaM = std(0x3a7a6a, { roughness: 0.85 });
  const sofa = new THREE.Group(); sofa.position.set(-0.75, 0.14, -0.45); g.add(sofa);
  mesh(new RoundedBoxGeometry(0.8, 0.2, 0.36, 3, 0.04), sofaM, sofa, V(0, 0.16, 0)); mesh(new RoundedBoxGeometry(0.8, 0.3, 0.1, 3, 0.04), sofaM, sofa, V(0, 0.36, -0.14));
  [-1, 1].forEach(sd => mesh(new RoundedBoxGeometry(0.1, 0.26, 0.36, 3, 0.04), sofaM, sofa, V(sd * 0.42, 0.22, 0)));
  [-0.2, 0.2].forEach(x => mesh(new RoundedBoxGeometry(0.34, 0.06, 0.3, 3, 0.025), std(0x4f9a86, { roughness: 0.85 }), sofa, V(x, 0.29, 0.02)));
  mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.01, 32), std(0xe8b04a, { roughness: 0.9 }), g, V(-0.65, 0.145, 0.15)).scale.set(1.2, 1, 0.8);
  const tvG = new THREE.Group(); tvG.position.set(-1.12, 0.14, 0.2); tvG.rotation.y = Math.PI / 2 - 0.35; g.add(tvG);
  mesh(new THREE.BoxGeometry(0.62, 0.26, 0.24), legnoM, tvG, V(0, 0.13, 0));
  mesh(new THREE.BoxGeometry(0.62, 0.36, 0.03), std(0x1a1d24, { roughness: 0.3 }), tvG, V(0, 0.48, 0));
  mesh(new THREE.BoxGeometry(0.06, 0.08, 0.06), std(0x1a1d24), tvG, V(0, 0.29, 0));
  const tvScreen = mesh(new THREE.PlaneGeometry(0.56, 0.3), new THREE.MeshBasicMaterial({ color: 0x223040 }), tvG, V(0, 0.48, 0.017));
  const tvGlow = glow(0x9fd0ff, tvG, 0.9); tvGlow.position.set(0, 0.48, 0.1);
  // stanza di destra (lavanderia): lavatrice con l'oblò e il cestello che gira, mensola, cesto dei panni
  const lav = new THREE.Group(); lav.position.set(0.75, 0.14, -0.6); g.add(lav);
  mesh(new RoundedBoxGeometry(0.5, 0.56, 0.48, 4, 0.03), std(0xf4f6f8, { roughness: 0.35 }), lav, V(0, 0.28, 0));
  mesh(new THREE.BoxGeometry(0.5, 0.07, 0.01), std(0xdfe4ea), lav, V(0, 0.5, 0.242));
  [-0.15, 0.12, 0.18].forEach((x, i) => mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 12), std(i ? 0x8a96a8 : 0x3a64b8), lav, V(x, 0.5, 0.25)).rotation.x = Math.PI / 2);
  mesh(new THREE.TorusGeometry(0.15, 0.025, 10, 32), std(0xc8d0da, { metalness: 0.6, roughness: 0.25 }), lav, V(0, 0.24, 0.245));
  const cestello = new THREE.Group(); cestello.position.set(0, 0.24, 0.235); lav.add(cestello);
  mesh(new THREE.CircleGeometry(0.135, 32), std(0x2a3a5a, { roughness: 0.4 }), cestello);
  [[0.06, 0.02, 0xe8504a], [-0.05, -0.05, 0xffc928], [-0.02, 0.07, 0x3fd46a], [0.04, -0.07, 0xffffff]].forEach(([x, y, c]) => { const p = mesh(new THREE.SphereGeometry(0.045, 12, 10), std(c, { roughness: 0.9 }), cestello, V(x, y, 0.005)); p.scale.set(1.3, 0.8, 0.3); });
  mesh(new THREE.CircleGeometry(0.13, 32), new THREE.MeshStandardMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.3, roughness: 0.05 }), lav, V(0, 0.24, 0.255));
  const cesto = new THREE.Group(); cesto.position.set(1.05, 0.14, -0.1); g.add(cesto);
  mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.24, 20, 1, true), std(0xd9b26a, { roughness: 0.9, side: THREE.DoubleSide }), cesto, V(0, 0.12, 0));
  [[0, 0x6fb4ee], [0.05, 0xf4a0b0]].forEach(([y, c]) => mesh(new THREE.SphereGeometry(0.12, 12, 8), std(c, { roughness: 0.9 }), cesto, V(0.02 - y, 0.22 + y, 0)).scale.set(1, 0.45, 0.9));
  mesh(new THREE.BoxGeometry(0.7, 0.03, 0.2), legnoM, g, V(0.8, 1.2, -D / 2 + T + 0.1));
  [[0.6, 0x3a64b8], [0.75, 0xe8b04a], [0.95, 0xffffff]].forEach(([x, c]) => mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.16, 16), std(c, { roughness: 0.5 }), g, V(x, 1.3, -D / 2 + T + 0.1)));
  // lampade al soffitto: filo, paralume, lampadina e bagliore
  const lampade = [-0.7, 0.75].map(x => { const l = new THREE.Group(); l.position.set(x, H + 0.12, 0.05); g.add(l);
    mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.28, 6), std(0x2a2f3a), l, V(0, -0.14, 0));
    mesh(new THREE.ConeGeometry(0.16, 0.13, 24, 1, true), std(0xf4f0e0, { roughness: 0.6, side: THREE.DoubleSide }), l, V(0, -0.33, 0));
    const bulbM = new THREE.MeshStandardMaterial({ color: 0xfff6d0, emissive: 0xffe08a, emissiveIntensity: 0 }), bulb = mesh(new THREE.SphereGeometry(0.045, 14, 10), bulbM, l, V(0, -0.4, 0));
    const gl = glow(0xffe8a8, l, 0.8); gl.position.set(0, -0.45, 0.05); gl.material.opacity = 0;
    const pl = new THREE.PointLight(0xffe0a0, 0, 3, 1.5); pl.position.set(0, -0.45, 0); l.add(pl);
    return { bulbM, gl, pl }; });
  // facciata: muro con il foro della porta (a sinistra) e due finestre; telai, davanzali, porta aperta, gradino
  const PORTA = { x: -0.55, w: 0.48, h: 1.15 };
  const fs = new THREE.Shape(); fs.moveTo(-W / 2, 0); fs.lineTo(W / 2, 0); fs.lineTo(W / 2, H); fs.lineTo(-W / 2, H); fs.closePath();
  const hole = (x, y, w, h) => { const p = new THREE.Path(); p.moveTo(x - w / 2, y); p.lineTo(x - w / 2, y + h); p.lineTo(x + w / 2, y + h); p.lineTo(x + w / 2, y); p.closePath(); fs.holes.push(p); };
  hole(PORTA.x, 0.0, PORTA.w, PORTA.h); hole(-1.0, 0.65, 0.34, 0.5); hole(0.75, 0.65, 0.6, 0.5);
  const facM = std(0xf3e2c4, { roughness: 0.85, transparent: true }), vetroM = new THREE.MeshStandardMaterial({ color: 0xbfe2ff, transparent: true, opacity: 0.45, roughness: 0.05, emissive: 0xffe0a0, emissiveIntensity: 0 });
  const fac = new THREE.Group(); fac.position.set(0, 0.12, D / 2 - T / 2); g.add(fac);
  const facMesh = mesh(new THREE.ExtrudeGeometry(fs, { depth: T, bevelEnabled: false }), facM, fac, V(0, 0, -T / 2));
  const telai = [];
  [[-1.0, 0.65, 0.34, 0.5], [0.75, 0.65, 0.6, 0.5]].forEach(([x, y, w, h]) => {
    const tm = mesh(new THREE.PlaneGeometry(w, h), vetroM, fac, V(x, y + h / 2, 0)); tm.renderOrder = 3; telai.push(tm);
    [[0, y, w + 0.06, 0.04], [0, y + h, w + 0.06, 0.04]].forEach(([dx, yy, ww, hh]) => telai.push(mesh(new THREE.BoxGeometry(ww, hh, T + 0.03), telaioM, fac, V(x + dx, yy, 0))));
    [-1, 1].forEach(sd => telai.push(mesh(new THREE.BoxGeometry(0.04, h, T + 0.03), telaioM, fac, V(x + sd * w / 2, y + h / 2, 0))));
    telai.push(mesh(new THREE.BoxGeometry(0.035, h, 0.02), telaioM, fac, V(x, y + h / 2, 0.01)));
    telai.push(mesh(new THREE.BoxGeometry(w + 0.14, 0.04, 0.12), std(0xd8d0c4), fac, V(x, y - 0.02, 0.06)));   // davanzale
  });
  [[PORTA.x - PORTA.w / 2, PORTA.h / 2, 0.05, PORTA.h], [PORTA.x + PORTA.w / 2, PORTA.h / 2, 0.05, PORTA.h], [PORTA.x, PORTA.h, PORTA.w + 0.1, 0.05]].forEach(([x, y, w, h]) => telai.push(mesh(new THREE.BoxGeometry(w, h, T + 0.03), telaioM, fac, V(x, y, 0))));
  const portaM = std(0x2f6fb8, { roughness: 0.6 }), anta = new THREE.Group(); anta.position.set(PORTA.x - PORTA.w / 2 + 0.02, 0, 0.0); fac.add(anta);
  mesh(new THREE.BoxGeometry(PORTA.w - 0.04, PORTA.h - 0.03, 0.04), portaM, anta, V((PORTA.w - 0.04) / 2, (PORTA.h - 0.03) / 2, 0));
  mesh(new THREE.SphereGeometry(0.025, 10, 8), std(0xe0c060, { metalness: 0.7, roughness: 0.3 }), anta, V(PORTA.w - 0.1, 0.55, 0.035));
  anta.rotation.y = -1.25;   // porta aperta verso l'esterno
  mesh(new THREE.BoxGeometry(PORTA.w + 0.3, 0.08, 0.3), std(0xc8c0b4), g, V(PORTA.x, 0.08, D / 2 + 0.16));   // gradino
  // tettoia sopra la porta
  mesh(new THREE.BoxGeometry(PORTA.w + 0.3, 0.04, 0.32), tegM, g, V(PORTA.x, 0.12 + PORTA.h + 0.14, D / 2 + 0.14)).rotation.x = 0.2;
  // presa dei cavi sul muro di lato
  const isolatore = V(W / 2 + 0.06, H + 0.0, 0.3);
  mesh(new THREE.BoxGeometry(0.06, 0.06, 0.2), std(0x5a6270), g, V(W / 2 + 0.03, H, 0.3));
  mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.06, 10), isoM, g, isolatore.clone().add(V(0.02, 0.04, 0)));
  const facMats = [facM, telaioM, portaM];
  facMats.forEach(m => { m.transparent = true; });
  function facciata(op) {   // op: 1 = muro pieno, ~0,12 = quasi trasparente (si vedono le stanze)
    facM.opacity = op; telaioM.opacity = 0.35 + 0.65 * op; portaM.opacity = 0.35 + 0.65 * op; vetroM.opacity = 0.45 * op;
    facM.depthWrite = op > 0.99; facMesh.renderOrder = op < 0.99 ? 5 : 0;
  }
  function accendi(on, tn) {   // luci, TV, lavatrice
    lampade.forEach(l => { l.bulbM.emissiveIntensity = 2.2 * on; l.gl.material.opacity = 0.35 * on; l.pl.intensity = 1.4 * on; });
    vetroM.emissiveIntensity = 0.35 * on;
    const c = new THREE.Color().setHSL((tn * 0.15) % 1, 0.55, 0.55); tvScreen.material.color.copy(new THREE.Color(0x223040).lerp(c, on));
    tvGlow.material.opacity = 0.35 * on * (0.8 + 0.2 * Math.sin(tn * 11));
    cestello.rotation.z = -tn * 9 * on; lav.position.x = 0.75 + 0.004 * Math.sin(tn * 60) * on;
  }
  facciata(1); accendi(0, 0);
  return { g, facciata, accendi, PORTA, isolatore };
}

// ---------------- bilancia digitale su uno sgabello: piatto d'acciaio, display LCD con le cifre (canvas)
export function creaBilancia() {
  const g = new THREE.Group();
  const legno = std(0xc89a62, { roughness: 0.7 });
  mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 28), legno, g, V(0, 0.5, 0));
  for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2 + 0.3; bar(V(Math.cos(a) * 0.12, 0.48, Math.sin(a) * 0.12), V(Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2), 0.022, legno, g); }
  mesh(new THREE.TorusGeometry(0.155, 0.012, 6, 24), legno, g, V(0, 0.2, 0)).rotation.x = Math.PI / 2;
  const corpo = new THREE.Group(); corpo.position.y = 0.525; g.add(corpo);
  mesh(new RoundedBoxGeometry(0.34, 0.07, 0.3, 3, 0.02), std(0xf4f6f8, { roughness: 0.35 }), corpo, V(0, 0.035, 0));
  const piatto = mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.015, 32), std(0xc8d0da, { metalness: 0.7, roughness: 0.2 }), corpo, V(-0.03, 0.078, -0.02));
  const c = document.createElement('canvas'); c.width = 256; c.height = 96; const k = c.getContext('2d');
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  const lcdM = new THREE.MeshBasicMaterial({ map: tx }); mesh(new THREE.PlaneGeometry(0.2, 0.075), lcdM, corpo, V(0.0, 0.036, 0.152));
  mesh(new THREE.BoxGeometry(0.22, 0.085, 0.004), std(0x2a2f3a), corpo, V(0.0, 0.036, 0.15));
  let last = null;
  function display(testo, luce = 1) {
    const key = testo + '|' + luce.toFixed(2); if (key === last) return; last = key;
    k.fillStyle = `rgb(${Math.round(150 + 40 * luce)},${Math.round(190 + 30 * luce)},${Math.round(150 + 20 * luce)})`; k.fillRect(0, 0, 256, 96);
    k.fillStyle = '#1a2418'; k.font = '700 78px Poppins'; k.textAlign = 'right'; k.textBaseline = 'middle'; k.fillText(testo, 236, 52);
    tx.needsUpdate = true;
  }
  display('0g', 0);
  return { g, display, piatto, alto: 0.525 + 0.086 };
}

// ---------------- cartello su due paletti
export function creaCartello(testo = 'CHIUSO') {
  const g = new THREE.Group(), W = 1.5, Hh = 0.6;
  const c = document.createElement('canvas'); c.width = 600; c.height = 240; const k = c.getContext('2d');
  k.fillStyle = '#ffffff'; k.fillRect(0, 0, 600, 240); k.strokeStyle = '#e02a2a'; k.lineWidth = 22; k.strokeRect(16, 16, 568, 208);
  k.fillStyle = '#e02a2a'; k.font = '700 132px Poppins'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(testo, 300, 128);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const pal = std(0x8a96a8, { metalness: 0.5, roughness: 0.4 });
  [-1, 1].forEach(sd => mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.3, 12), pal, g, V(sd * (W / 2 - 0.12), 0.65, -0.03)));
  mesh(new THREE.BoxGeometry(W + 0.04, Hh + 0.04, 0.04), std(0xdfe4ea), g, V(0, 1.0, 0));
  mesh(new THREE.PlaneGeometry(W, Hh), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.5, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: 0.15 }), g, V(0, 1.0, 0.021));
  return g;
}
