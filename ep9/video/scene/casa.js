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

// ---------------- casa a due piani: larghezza 3,2 (x), profondità 2,3 (z), due piani alti 1,5; facciata verso +z
//   piano terra: soggiorno (divano, TV) a sinistra, lavanderia (lavatrice) a destra; primo piano: camera (letto) e studio (computer).
//   Facciata: porta a destra con la pensilina su due colonnine, finestre con le persiane verdi e le fioriere, balcone al centro sopra,
//   cantonali di pietra, fascia marcapiano, tetto di tegole con le grondaie e il comignolo.
export const CASA = { W: 3.8, D: 2.3, H: 3.0, PIANO: 1.5 };   // v4: più larga (e in scena più grande), porta al centro
export function creaCasa() {
  const { W, D, H, PIANO } = CASA, g = new THREE.Group(), T = 0.09, Y0 = 0.2;   // Y0: altezza del pavimento sopra lo zoccolo
  const muroM = std(0xf5e6c8, { roughness: 0.85 }), pietra = std(0xc9bba4, { roughness: 0.9 }), interno = std(0xfaf4ea, { roughness: 0.9, side: THREE.DoubleSide });
  const cartaS = std(0xcfe4f2, { roughness: 0.9, side: THREE.DoubleSide }), cartaC = std(0xf6d8d0, { roughness: 0.9, side: THREE.DoubleSide }), cartaB = std(0xe0ecd2, { roughness: 0.9, side: THREE.DoubleSide });
  const legnoM = std(0xb98a5a, { roughness: 0.7 }), parquet = std(0xc89a62, { roughness: 0.75 }), tegM = std(0xc2543a, { roughness: 0.75 }), tegM2 = std(0xa94530, { roughness: 0.75 });
  const telaioM = std(0xffffff, { roughness: 0.5 }), persM = std(0x4f8a5a, { roughness: 0.6 }), ferro = std(0x2f3540, { roughness: 0.5, metalness: 0.4 });
  // zoccolo di pietra alto: scende nel terreno, così la casa non tocca mai il prato con il pavimento
  mesh(new THREE.BoxGeometry(W + 0.16, 1.2, D + 0.16), pietra, g, V(0, Y0 - 0.6, 0));
  [0, 1].forEach(p => mesh(new THREE.BoxGeometry(W - 2 * T, 0.03, D - 2 * T), parquet, g, V(0, Y0 + p * PIANO + 0.015, 0)));
  // muri: fondo (con la carta da parati diversa in ogni stanza), lati, tramezzi, solaio, soffitto
  mesh(new THREE.BoxGeometry(W, H, T), muroM, g, V(0, Y0 + H / 2, -D / 2 + T / 2));
  [[-W / 4 - 0.1, 0, cartaS], [W / 4 - 0.1, 0, interno], [-W / 4 - 0.1, 1, cartaC], [W / 4 - 0.1, 1, cartaB]].forEach(([x, p, m]) => mesh(new THREE.PlaneGeometry(W / 2 - T, PIANO - 0.08), m, g, V(x + 0.1, Y0 + p * PIANO + PIANO / 2, -D / 2 + T + 0.003)));
  [-1, 1].forEach(sd => mesh(new THREE.BoxGeometry(T, H, D), muroM, g, V(sd * (W / 2 - T / 2), Y0 + H / 2, 0)));
  [0, 1].forEach(p => mesh(new THREE.BoxGeometry(0.06, PIANO - 0.06, D - 2 * T), interno, g, V(0.45, Y0 + p * PIANO + PIANO / 2, 0)));
  mesh(new THREE.BoxGeometry(W, 0.08, D), interno, g, V(0, Y0 + PIANO, 0)); mesh(new THREE.BoxGeometry(W, 0.08, D), interno, g, V(0, Y0 + H, 0));
  // cantonali di pietra sugli spigoli davanti
  [-1, 1].forEach(sd => { for (let k = 0; k < 8; k++) mesh(new THREE.BoxGeometry(k % 2 ? 0.2 : 0.3, 0.2, 0.04), pietra, g, V(sd * (W / 2 - (k % 2 ? 0.1 : 0.15)), Y0 + 0.17 + k * 0.37, D / 2 + 0.02)); });
  // tetto a due falde con le file di tegole, colmo, grondaie, timpani e comignolo
  const RH = 1.15, RD = D / 2 + 0.3, roofL = Math.hypot(RD, RH), YT = Y0 + H + 0.04;
  [-1, 1].forEach(sd => {
    const falda = new THREE.Group(); falda.position.set(0, YT + RH / 2 + 0.03, sd * RD / 2); falda.rotation.x = sd * Math.atan2(RH, RD); g.add(falda);
    for (let k = 0; k < 7; k++) { const row = mesh(new THREE.BoxGeometry(W + 0.45, 0.055, roofL / 7 + 0.03), k % 2 ? tegM : tegM2, falda, V(0, 0.012 * (k % 2), sd * (-roofL / 2 + (k + 0.5) * roofL / 7))); row.rotation.x = sd * 0.04; }
    const gr = mesh(new THREE.CylinderGeometry(0.045, 0.045, W + 0.5, 12, 1, true, 0, Math.PI), std(0x8a96a8, { metalness: 0.5, roughness: 0.4, side: THREE.DoubleSide }), g, V(0, YT - 0.02, sd * (RD + 0.02))); gr.rotation.set(0, 0, Math.PI / 2);
  });
  mesh(new THREE.CylinderGeometry(0.07, 0.07, W + 0.48, 12), tegM2, g, V(0, YT + RH + 0.02, 0)).rotation.z = Math.PI / 2;
  [-1, 1].forEach(sd => { const sh = new THREE.Shape(); sh.moveTo(-D / 2, 0); sh.lineTo(D / 2, 0); sh.lineTo(0, RH * D / 2 / RD); sh.closePath(); const m = mesh(new THREE.ExtrudeGeometry(sh, { depth: T, bevelEnabled: false }), muroM, g, V(sd > 0 ? W / 2 - T : -W / 2, YT - 0.04, 0)); m.rotation.y = Math.PI / 2; m.position.x = sd > 0 ? W / 2 - T : -W / 2; });
  const chim = new THREE.Group(); chim.position.set(-0.9, YT + RH * 0.6, -0.35); g.add(chim);
  mesh(new THREE.BoxGeometry(0.3, 1.0, 0.3), std(0xb0563f, { roughness: 0.85 }), chim); mesh(new THREE.BoxGeometry(0.38, 0.07, 0.38), std(0x8a8a90), chim, V(0, 0.52, 0));
  // ---- piano terra, soggiorno: divano, tappeto, mobile con la TV
  const sofaM = std(0x3a7a6a, { roughness: 0.85 });
  const sofa = new THREE.Group(); sofa.position.set(-1.15, Y0, -0.65); g.add(sofa);
  mesh(new RoundedBoxGeometry(0.9, 0.2, 0.38, 3, 0.04), sofaM, sofa, V(0, 0.16, 0)); mesh(new RoundedBoxGeometry(0.9, 0.32, 0.1, 3, 0.04), sofaM, sofa, V(0, 0.37, -0.15));
  [-1, 1].forEach(sd => mesh(new RoundedBoxGeometry(0.1, 0.27, 0.38, 3, 0.04), sofaM, sofa, V(sd * 0.47, 0.22, 0)));
  [-0.22, 0.22].forEach(x => mesh(new RoundedBoxGeometry(0.38, 0.06, 0.3, 3, 0.025), std(0x4f9a86, { roughness: 0.85 }), sofa, V(x, 0.29, 0.02)));
  mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.01, 32), std(0xe8b04a, { roughness: 0.9 }), g, V(-1.05, Y0 + 0.035, 0.1)).scale.set(1.2, 1, 0.8);
  const tvG = new THREE.Group(); tvG.position.set(-1.65, Y0, 0.15); tvG.rotation.y = Math.PI / 2 - 0.3; g.add(tvG);
  mesh(new THREE.BoxGeometry(0.66, 0.28, 0.26), legnoM, tvG, V(0, 0.14, 0));
  mesh(new THREE.BoxGeometry(0.66, 0.4, 0.03), std(0x1a1d24, { roughness: 0.3 }), tvG, V(0, 0.52, 0)); mesh(new THREE.BoxGeometry(0.06, 0.08, 0.06), std(0x1a1d24), tvG, V(0, 0.31, 0));
  const tvScreen = mesh(new THREE.PlaneGeometry(0.6, 0.34), new THREE.MeshBasicMaterial({ color: 0x223040 }), tvG, V(0, 0.52, 0.017));
  const tvGlow = glow(0x9fd0ff, tvG, 0.9); tvGlow.position.set(0, 0.52, 0.1);
  // ---- piano terra, lavanderia: lavatrice con l'oblò e il cestello che gira, cesto dei panni, mensola
  const lav = new THREE.Group(); lav.position.set(1.25, Y0, -0.75); g.add(lav);
  mesh(new RoundedBoxGeometry(0.52, 0.58, 0.5, 4, 0.03), std(0xf4f6f8, { roughness: 0.35 }), lav, V(0, 0.29, 0));
  mesh(new THREE.BoxGeometry(0.52, 0.07, 0.01), std(0xdfe4ea), lav, V(0, 0.52, 0.252));
  [-0.16, 0.12, 0.19].forEach((x, i) => mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 12), std(i ? 0x8a96a8 : 0x3a64b8), lav, V(x, 0.52, 0.26)).rotation.x = Math.PI / 2);
  mesh(new THREE.TorusGeometry(0.155, 0.026, 10, 32), std(0xc8d0da, { metalness: 0.6, roughness: 0.25 }), lav, V(0, 0.25, 0.255));
  const cestello = new THREE.Group(); cestello.position.set(0, 0.25, 0.245); lav.add(cestello);
  mesh(new THREE.CircleGeometry(0.14, 32), std(0x2a3a5a, { roughness: 0.4 }), cestello);
  [[0.06, 0.02, 0xe8504a], [-0.05, -0.05, 0xffc928], [-0.02, 0.07, 0x3fd46a], [0.04, -0.07, 0xffffff]].forEach(([x, y, c]) => { const q = mesh(new THREE.SphereGeometry(0.045, 12, 10), std(c, { roughness: 0.9 }), cestello, V(x, y, 0.005)); q.scale.set(1.3, 0.8, 0.3); });
  mesh(new THREE.CircleGeometry(0.135, 32), new THREE.MeshStandardMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.3, roughness: 0.05 }), lav, V(0, 0.25, 0.265));
  const cesto = new THREE.Group(); cesto.position.set(1.6, Y0, -0.2); g.add(cesto);
  mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.26, 20, 1, true), std(0xd9b26a, { roughness: 0.9, side: THREE.DoubleSide }), cesto, V(0, 0.13, 0));
  [[0, 0x6fb4ee], [0.05, 0xf4a0b0]].forEach(([y, c]) => mesh(new THREE.SphereGeometry(0.13, 12, 8), std(c, { roughness: 0.9 }), cesto, V(0.02 - y, 0.24 + y, 0)).scale.set(1, 0.45, 0.9));
  mesh(new THREE.BoxGeometry(0.75, 0.03, 0.2), legnoM, g, V(1.3, Y0 + 1.05, -D / 2 + T + 0.1));
  [[1.1, 0x3a64b8], [1.27, 0xe8b04a], [1.47, 0xffffff]].forEach(([x, c]) => mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.16, 16), std(c, { roughness: 0.5 }), g, V(x, Y0 + 1.15, -D / 2 + T + 0.1)));
  // ---- primo piano, camera: letto con la coperta e i cuscini, comodino con l'abat-jour
  const YP = Y0 + PIANO + 0.03, letto = new THREE.Group(); letto.position.set(-1.1, YP, -0.4); g.add(letto);
  mesh(new THREE.BoxGeometry(1.0, 0.22, 0.75), legnoM, letto, V(0, 0.11, 0)); mesh(new THREE.BoxGeometry(0.06, 0.55, 0.75), legnoM, letto, V(-0.53, 0.27, 0));
  mesh(new RoundedBoxGeometry(0.98, 0.12, 0.73, 3, 0.04), std(0xffffff, { roughness: 0.9 }), letto, V(0, 0.27, 0));
  mesh(new RoundedBoxGeometry(0.66, 0.06, 0.76, 3, 0.03), std(0x6a8fd8, { roughness: 0.85 }), letto, V(0.17, 0.34, 0));
  [-0.18, 0.18].forEach(z => mesh(new RoundedBoxGeometry(0.2, 0.08, 0.28, 3, 0.035), std(0xf6f0e0, { roughness: 0.9 }), letto, V(-0.38, 0.37, z)));
  const comod = new THREE.Group(); comod.position.set(-0.45, YP, -0.85); g.add(comod);
  mesh(new THREE.BoxGeometry(0.26, 0.3, 0.24), legnoM, comod, V(0, 0.15, 0));
  mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.18, 10), std(0xd8c8a0), comod, V(0, 0.39, 0));
  const abat = mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.12, 20, 1, true), std(0xf8ecc8, { roughness: 0.7, side: THREE.DoubleSide, emissive: 0xffd890, emissiveIntensity: 0 }), comod, V(0, 0.52, 0));
  // ---- primo piano, studio: scrivania con il computer (schermo acceso), sedia, libreria
  const studio = new THREE.Group(); studio.position.set(1.25, YP, -0.75); g.add(studio);
  mesh(new THREE.BoxGeometry(0.85, 0.04, 0.42), legnoM, studio, V(0, 0.48, 0)); [-0.38, 0.38].forEach(x => mesh(new THREE.BoxGeometry(0.04, 0.48, 0.4), legnoM, studio, V(x, 0.24, 0)));
  mesh(new THREE.BoxGeometry(0.44, 0.28, 0.025), std(0x1a1d24, { roughness: 0.3 }), studio, V(0, 0.7, -0.08)); mesh(new THREE.BoxGeometry(0.05, 0.12, 0.04), std(0x1a1d24), studio, V(0, 0.54, -0.1));
  const pcScreen = mesh(new THREE.PlaneGeometry(0.4, 0.24), new THREE.MeshBasicMaterial({ color: 0x223040 }), studio, V(0, 0.7, -0.066));
  mesh(new THREE.BoxGeometry(0.3, 0.015, 0.1), std(0xdfe4ea), studio, V(0, 0.505, 0.08));
  const sedia = new THREE.Group(); sedia.position.set(0.0, 0, 0.42); studio.add(sedia);
  mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 20), std(0x3a64b8), sedia, V(0, 0.32, 0)); mesh(new THREE.BoxGeometry(0.3, 0.32, 0.04), std(0x3a64b8), sedia, V(0, 0.52, 0.15)); mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 8), ferro, sedia, V(0, 0.16, 0));
  for (let r = 0; r < 3; r++) { mesh(new THREE.BoxGeometry(0.5, 0.025, 0.2), legnoM, g, V(1.6, YP + 0.35 + r * 0.33, -0.2 - 0.0)).rotation.y = Math.PI / 2;
    for (let k = 0; k < 6; k++) mesh(new THREE.BoxGeometry(0.15, 0.22 - 0.03 * (k % 3), 0.05), std([0xe8504a, 0x3a64b8, 0xffc928, 0x3fd46a, 0xffffff, 0x8a6a4a][k]), g, V(1.6, YP + 0.47 + r * 0.33 - 0.015 * (k % 3), -0.42 + k * 0.08)); }
  // lampade al soffitto nelle quattro stanze: filo, paralume, lampadina, bagliore e luce
  const lampade = [[-1.1, 0], [1.25, 0], [-1.1, 1], [1.25, 1]].map(([x, p]) => { const l = new THREE.Group(); l.position.set(x, Y0 + (p + 1) * PIANO - 0.04, 0.1); g.add(l);
    mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.26, 6), std(0x2a2f3a), l, V(0, -0.13, 0));
    mesh(new THREE.ConeGeometry(0.17, 0.13, 24, 1, true), std(p ? 0xf6c8a0 : 0xf4f0e0, { roughness: 0.6, side: THREE.DoubleSide }), l, V(0, -0.31, 0));
    const bulbM = new THREE.MeshStandardMaterial({ color: 0xfff6d0, emissive: 0xffe08a, emissiveIntensity: 0 }); mesh(new THREE.SphereGeometry(0.045, 14, 10), bulbM, l, V(0, -0.38, 0));
    const gl = glow(0xffe8a8, l, 0.7); gl.position.set(0, -0.43, 0.05); gl.material.opacity = 0;
    const pl = new THREE.PointLight(0xffe0a0, 0, 3, 1.5); pl.position.set(0, -0.45, 0); l.add(pl);
    return { bulbM, gl, pl }; });
  // ---- facciata con i fori: porta (destra), due finestre sotto, due finestre e la portafinestra del balcone sopra
  const PORTA = { x: 0, w: 0.62, h: 1.25 };
  const FIN = [[-1.25, 0.55, 0.62, 0.62], [1.25, 0.55, 0.62, 0.62], [-1.25, PIANO + 0.45, 0.62, 0.68], [1.25, PIANO + 0.45, 0.62, 0.68]];
  const BALC = { x: 0.0, w: 0.5, h: 1.05, y: PIANO };
  const fs = new THREE.Shape(); fs.moveTo(-W / 2, 0); fs.lineTo(W / 2, 0); fs.lineTo(W / 2, H); fs.lineTo(-W / 2, H); fs.closePath();
  const hole = (x, y, w, h) => { const q = new THREE.Path(); q.moveTo(x - w / 2, y); q.lineTo(x - w / 2, y + h); q.lineTo(x + w / 2, y + h); q.lineTo(x + w / 2, y); q.closePath(); fs.holes.push(q); };
  hole(PORTA.x, 0.0, PORTA.w, PORTA.h); FIN.forEach(f => hole(...f)); hole(BALC.x, BALC.y, BALC.w, BALC.h);
  const facM = std(0xf5e6c8, { roughness: 0.85, transparent: true }), vetroM = new THREE.MeshStandardMaterial({ color: 0xbfe2ff, transparent: true, opacity: 0.45, roughness: 0.05, emissive: 0xffe0a0, emissiveIntensity: 0 });
  const fac = new THREE.Group(); fac.position.set(0, Y0, D / 2 - T / 2); g.add(fac);
  const facMesh = mesh(new THREE.ExtrudeGeometry(fs, { depth: T, bevelEnabled: false }), facM, fac, V(0, 0, -T / 2));
  const facPezzi = [];   // tutto quello che sta sulla facciata e sbiadisce con lei
  const P = (geo, m, pos) => { const o = mesh(geo, m, fac, pos); facPezzi.push(o); return o; };
  // fascia marcapiano e cornicione
  P(new THREE.BoxGeometry(W + 0.06, 0.08, T + 0.06), pietra.clone(), V(0, PIANO, 0)); P(new THREE.BoxGeometry(W + 0.1, 0.1, T + 0.1), pietra.clone(), V(0, H - 0.05, 0));
  const vetri = [];
  [...FIN, [BALC.x, BALC.y, BALC.w, BALC.h]].forEach(([x, y, w, h], i) => {
    const vm = mesh(new THREE.PlaneGeometry(w, h), vetroM, fac, V(x, y + h / 2, 0)); vm.renderOrder = 3; vetri.push(vm);
    [[0, y, w + 0.07, 0.05], [0, y + h, w + 0.07, 0.05]].forEach(([dx, yy, ww, hh]) => P(new THREE.BoxGeometry(ww, hh, T + 0.03), telaioM, V(x + dx, yy, 0)));
    [-1, 1].forEach(sd => P(new THREE.BoxGeometry(0.045, h, T + 0.03), telaioM, V(x + sd * w / 2, y + h / 2, 0)));
    P(new THREE.BoxGeometry(0.035, h, 0.02), telaioM, V(x, y + h / 2, 0.012));
    if (i < 4) {
      P(new THREE.BoxGeometry(w + 0.16, 0.045, 0.14), pietra.clone(), V(x, y - 0.02, 0.07));   // davanzale
      // persiane aperte ai lati, con le stecche
      [-1, 1].forEach(sd => { const ps = P(new THREE.BoxGeometry(w / 2, h, 0.03), persM, V(x + sd * (w * 0.75 + 0.03), y + h / 2, 0.06));
        for (let k = 1; k < 8; k++) P(new THREE.BoxGeometry(w / 2 - 0.04, 0.012, 0.012), std(0x3f7449), V(x + sd * (w * 0.75 + 0.03), y + k * h / 8, 0.08)); });
      // fioriera con i fiori sotto le finestre
      P(new THREE.BoxGeometry(w + 0.04, 0.1, 0.1), std(0x8a5a3a, { roughness: 0.8 }), V(x, y - 0.1, 0.13));
      for (let k = 0; k < 6; k++) { P(new THREE.SphereGeometry(0.045, 10, 8), std([0xe8403a, 0xff8ab0, 0xffd23a][k % 3], { roughness: 0.6 }), V(x - w / 2 + 0.06 + k * (w - 0.08) / 5, y - 0.02, 0.13)); P(new THREE.SphereGeometry(0.05, 10, 8), std(0x3f9a4a, { roughness: 0.8 }), V(x - w / 2 + 0.03 + k * (w - 0.04) / 5, y - 0.06, 0.14)); }
    }
  });
  // balcone: soletta e ringhiera di ferro
  P(new THREE.BoxGeometry(1.0, 0.07, 0.42), pietra.clone(), V(BALC.x, BALC.y - 0.02, 0.24));
  P(new THREE.BoxGeometry(1.0, 0.03, 0.03), ferro, V(BALC.x, BALC.y + 0.48, 0.44));
  [-1, 1].forEach(sd => P(new THREE.BoxGeometry(0.03, 0.03, 0.4), ferro, V(BALC.x + sd * 0.49, BALC.y + 0.48, 0.25)));
  for (let k = 0; k <= 12; k++) P(new THREE.BoxGeometry(0.014, 0.48, 0.014), ferro, V(BALC.x - 0.49 + k * 0.98 / 12, BALC.y + 0.24, 0.44));
  // porta: telaio, anta aperta verso l'interno (così non copre chi è sulla soglia), gradino, pensilina su due colonnine
  [[PORTA.x - PORTA.w / 2, PORTA.h / 2, 0.06, PORTA.h], [PORTA.x + PORTA.w / 2, PORTA.h / 2, 0.06, PORTA.h], [PORTA.x, PORTA.h, PORTA.w + 0.12, 0.06]].forEach(([x, y, w, h]) => P(new THREE.BoxGeometry(w, h, T + 0.04), telaioM, V(x, y, 0)));
  const portaM = std(0x2f6fb8, { roughness: 0.6, transparent: true }), anta = new THREE.Group(); anta.position.set(PORTA.x + PORTA.w / 2 - 0.03, 0, -0.02); fac.add(anta);
  mesh(new THREE.BoxGeometry(PORTA.w - 0.05, PORTA.h - 0.03, 0.045), portaM, anta, V(-(PORTA.w - 0.05) / 2, (PORTA.h - 0.03) / 2, 0));
  mesh(new THREE.SphereGeometry(0.025, 10, 8), std(0xe0c060, { metalness: 0.7, roughness: 0.3 }), anta, V(-PORTA.w + 0.12, 0.6, -0.035));
  anta.rotation.y = 1.35;
  // tre scalini di pietra fino alla porta (scendono nel terreno)
  // v5: quattro scalini più profondi (gradinata più lunga)
  for (let k = 0; k < 4; k++) { const top = Y0 - k * 0.15; mesh(new THREE.BoxGeometry(PORTA.w + 0.42 + k * 0.1, 1.0, 0.44), pietra, g, V(PORTA.x, top - 0.5, D / 2 + 0.22 + k * 0.42)); }
  const pens = new THREE.Group(); pens.position.set(PORTA.x, Y0 + PORTA.h + 0.12, D / 2 + 0.22); g.add(pens);
  mesh(new THREE.BoxGeometry(PORTA.w + 0.5, 0.05, 0.5), tegM, pens).rotation.x = 0.18;
  [-1, 1].forEach(sd => mesh(new THREE.CylinderGeometry(0.035, 0.04, PORTA.h + 0.12, 12), telaioM, g, V(PORTA.x + sd * (PORTA.w / 2 + 0.18), Y0 + (PORTA.h + 0.12) / 2, D / 2 + 0.42)));
  // lampioncino accanto alla porta
  const lamp = mesh(new THREE.BoxGeometry(0.08, 0.12, 0.08), std(0xfff2c0, { emissive: 0xffd890, emissiveIntensity: 0 }), g, V(PORTA.x + PORTA.w / 2 + 0.3, Y0 + 1.0, D / 2 + 0.06));
  // presa dei cavi sul muro di sinistra, in alto (la linea arriva da sinistra, dalla centrale)
  const isolatore = V(-W / 2 - 0.06, Y0 + H - 0.2, 0.3);
  mesh(new THREE.BoxGeometry(0.06, 0.06, 0.2), std(0x5a6270), g, V(-W / 2 - 0.03, Y0 + H - 0.2, 0.3));
  mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.06, 10), isoM, g, isolatore.clone().add(V(-0.02, 0.04, 0)));
  const pezziM = new Set(); facPezzi.forEach(o => { o.material = o.material.clone(); o.material.transparent = true; pezziM.add(o.material); });
  function facciata(op) {   // op: 1 = muro pieno, ~0,12 = quasi trasparente (si vedono le stanze)
    facM.opacity = op; pezziM.forEach(m => { m.opacity = 0.25 + 0.75 * op; m.depthWrite = true; m.visible = true; }); /* v5: i pezzi scrivono sempre la profondità (niente sfarfallii) */ portaM.opacity = 0.3 + 0.7 * op; vetroM.opacity = 0.45 * op;
    facM.depthWrite = op > 0.99; facMesh.renderOrder = op < 0.99 ? 5 : 0;
  }
  function accendi(on, tn) {   // luci, TV, computer, lavatrice
    lampade.forEach(l => { l.bulbM.emissiveIntensity = 2.2 * on; l.gl.material.opacity = 0.3 * on; l.pl.intensity = 1.3 * on; });
    abat.material.emissiveIntensity = 0.8 * on; lamp.material.emissiveIntensity = 1.2 * on;
    vetroM.emissiveIntensity = 0.35 * on;
    const c = new THREE.Color().setHSL((tn * 0.15) % 1, 0.55, 0.55); tvScreen.material.color.copy(new THREE.Color(0x223040).lerp(c, on));
    pcScreen.material.color.copy(new THREE.Color(0x223040).lerp(new THREE.Color(0x6fb4ee), on));
    tvGlow.material.opacity = 0.3 * on * (0.85 + 0.15 * Math.sin(tn * 5));
    cestello.rotation.z = -tn * 9 * on; lav.position.x = 1.25 + 0.004 * Math.sin(tn * 60) * on;
  }
  facciata(1); accendi(0, 0);
  return { g, facciata, accendi, PORTA, isolatore, Y0 };
}

// ---------------- bilancia da negozio sul prato: base con il display grande davanti, colonnina, piatto d'acciaio curvo (a conca)
export function creaBilancia() {
  const g = new THREE.Group(), bodyM = std(0xf2f4f7, { roughness: 0.35 }), acciaio = std(0xd6dde6, { metalness: 0.85, roughness: 0.18 });
  mesh(new RoundedBoxGeometry(0.78, 0.22, 0.56, 4, 0.05), bodyM, g, V(0, 0.13, 0));
  [-1, 1].forEach(a => [-1, 1].forEach(b => mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.03, 12), std(0x2a2f3a), g, V(a * 0.32, 0.015, b * 0.22))));
  // display grande, inclinato verso chi guarda, con la cornice scura e due tasti
  const disp = new THREE.Group(); disp.position.set(0, 0.2, 0.3); disp.rotation.x = -0.55; g.add(disp);
  mesh(new RoundedBoxGeometry(0.6, 0.24, 0.08, 3, 0.02), std(0x2a2f3a, { roughness: 0.4 }), disp);
  const c = document.createElement('canvas'); c.width = 384; c.height = 144; const k = c.getContext('2d');
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  mesh(new THREE.PlaneGeometry(0.44, 0.165), new THREE.MeshBasicMaterial({ map: tx }), disp, V(-0.05, 0, 0.041));
  [0.2, 0.2].forEach((x, i) => mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 14), std(i ? 0x3fd46a : 0xe8403a), disp, V(0.235, i ? -0.05 : 0.05, 0.045)).rotation.x = Math.PI / 2);
  mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.14, 20), acciaio, g, V(0, 0.31, -0.04));
  // piatto a conca: profilo tornito con il bordo rialzato e arrotolato
  const prof = [[0.001, 0], [0.12, 0.004], [0.22, 0.02], [0.29, 0.05], [0.33, 0.085], [0.345, 0.1], [0.338, 0.108], [0.32, 0.096], [0.28, 0.064], [0.21, 0.035], [0.12, 0.02], [0.001, 0.016]].map(([r, y]) => new THREE.Vector2(r, y));
  const piatto = mesh(new THREE.LatheGeometry(prof, 64), new THREE.MeshStandardMaterial({ color: 0xe8eef5, metalness: 0.55, roughness: 0.3, side: THREE.DoubleSide }), g, V(0, 0.38, -0.04));
  let last = null;
  function display(testo, luce = 1) {
    const key = testo + '|' + luce.toFixed(2); if (key === last) return; last = key;
    k.fillStyle = `rgb(${Math.round(120 + 70 * luce)},${Math.round(170 + 50 * luce)},${Math.round(120 + 40 * luce)})`; k.fillRect(0, 0, 384, 144);
    k.fillStyle = '#16200f'; k.font = '700 118px Poppins'; k.textAlign = 'right'; k.textBaseline = 'middle'; k.fillText(testo, 360, 80);
    tx.needsUpdate = true;
  }
  display('0g', 0);
  return { g, display, piatto, fondo: V(0, 0.38 + 0.02, -0.04) };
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
