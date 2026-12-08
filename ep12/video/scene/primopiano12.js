// Puntata 12 — PRIMO PIANO (sopra il mondo, camera fissa). Stile del canale: dischi bianchi con il bordo blu.
//   B1  (0–3,2)       scritta «Chernobyl» / «26 aprile 1986 · ore 1.20» (eccezione alla regola delle scritte, chiesta
//                     dall'autore): Poppins grassetto bianco con il contorno #0c1c4a, seconda riga gialla
//   B3  (12,6–19,4)   a destra la lancetta dell'RBMK (modellino: blocco di grafite con i canali) che SALE con le bolle;
//                     dal 14,6 a sinistra il vessel delle nostre centrali (puntata 5), la sua lancetta SCENDE
//   B5–B8             la stessa lancetta dell'RBMK segue la potenza (scene/impianto.js, potenza)
//   B5  (28,0–35,8)   a sinistra il contatore delle barre: numero da 30 a 8, scala con la zona rossa sotto il 15
//   B6  (38,1–42,8)   a sinistra l'anello di tre frecce che gira sempre più veloce, con il termometro che sale
//   B4  (19,9–27,4)   in alto a sinistra un orologio che corre veloce di 10 ore (atomi con lo xeno)
//   B8  (54,6) lampo chiaro · B9 (61,5) lampo giallo
//   B13 (84,0–87,8)   freccia bianca verso il pulsante dei commenti
import { THREE, V, clamp01, smooth, ramp, lerp, hash, pop, win, track, std, basic, mesh, glow, backOut } from '/comune/base.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { potenza, T_LID } from './curve.js';
import { T_BOOM2 } from './notte.js';

export const TITOLO = [0, 3.2], GAUGE = [[12.6, 19.4], [27.9, 35.9], [38.1, 43.0], [46.2, 50.0], [50.3, 54.7]], VESSEL = [14.6, 19.4];
export const CRONO = [9.2, 12.2], CONTA = [28.0, 35.8], ANELLO = [38.1, 42.9], OROLOGIO = [19.9, 27.4], FRECCIA = [81.6, 84.9];   // v5: indica il tasto «Segui» (in basso a sinistra, accanto al nome)
const edgeM = std(0x2f5fb0, { roughness: 0.5 });

// testo su canvas con il contorno (stile dei sottotitoli e della copertina)
function scritta(txt, h, col = '#ffffff') {
  const FS = 140, c = document.createElement('canvas'), k0 = c.getContext('2d'); k0.font = `700 ${FS}px Poppins`;
  const tw = Math.ceil(k0.measureText(txt).width), pad = 40; c.width = tw + 2 * pad; c.height = Math.ceil(FS * 1.45);
  const g = c.getContext('2d'); g.font = `700 ${FS}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = 18; g.shadowOffsetY = 6; g.lineWidth = FS * 0.16; g.strokeStyle = '#0c1c4a'; g.strokeText(txt, c.width / 2, c.height / 2);
  g.shadowColor = 'transparent'; g.fillStyle = col; g.fillText(txt, c.width / 2, c.height / 2);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const hh = h * c.height / FS; return new THREE.Mesh(new THREE.PlaneGeometry(hh * c.width / c.height, hh), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }));
}
// quadrante con la lancetta: arco dal verde al rosso, lancetta blu scuro; set(u), u da 0 a 1
function makeDial(parent, r = 0.24) {
  const g = new THREE.Group(); parent.add(g);
  const N = 24; for (let i = 0; i < N; i++) { const a0 = Math.PI * (1 - i / N), a1 = Math.PI * (1 - (i + 1) / N), u = i / (N - 1);
    const col = new THREE.Color(0x4cc85a).lerp(new THREE.Color(0xffc040), clamp01(u * 2)).lerp(new THREE.Color(0xe8403a), clamp01(u * 2 - 1));
    mesh(new THREE.RingGeometry(r * 0.78, r, 4, 1, a1, a0 - a1 + 0.01), basic(col), g, V(0, 0, 0)); }
  mesh(new THREE.RingGeometry(r * 0.99, r * 1.06, 48, 1, 0, Math.PI), basic(0x2f5fb0), g, V(0, 0, 0.001));
  const ago = new THREE.Group(); ago.position.z = 0.02; g.add(ago);
  const agoGeo = new THREE.BoxGeometry(0.025, r * 0.92, 0.01); agoGeo.translate(0, r * 0.46, 0);
  mesh(agoGeo, basic(0x0c1c4a), ago); mesh(new THREE.CircleGeometry(0.035, 16), basic(0x0c1c4a), g, V(0, 0, 0.03));
  return { g, set(u) { ago.rotation.z = Math.PI / 2 - Math.PI * clamp01(u); } };
}
// vessel delle nostre centrali (come la puntata 5): capsula d'acciaio con la finestra, acqua e bolle
function makeVessel(parent) {
  const g = new THREE.Group(); parent.add(g);
  mesh(new THREE.CapsuleGeometry(0.13, 0.2, 8, 20), std(0x9fb0c8, { metalness: 0.4, roughness: 0.35 }), g);
  mesh(new THREE.PlaneGeometry(0.15, 0.24), basic(0x4aa8f0), g, V(0, 0, 0.135));
  for (let i = 0; i < 3; i++) mesh(new THREE.BoxGeometry(0.025, 0.18, 0.01), basic(0xff8a3a), g, V(-0.04 + i * 0.04, -0.01, 0.14));
  const bol = Array.from({ length: 8 }, (_, i) => mesh(new THREE.SphereGeometry(0.014, 8, 6), basic(0xffffff), g, V(-0.055 + (i % 4) * 0.035, 0, 0.145)));
  return { g, set(n, tn) { bol.forEach((b, i) => { const u = (tn * 0.6 + i * 0.13) % 1; b.position.y = -0.11 + u * 0.22; b.visible = i < n * 8; }); } };
}
// modellino RBMK: blocco di grafite con i canali azzurri e le barrette arancioni, bolle
function makeRBMK(parent) {
  const g = new THREE.Group(); parent.add(g);
  mesh(new RoundedBoxGeometry(0.34, 0.26, 0.12, 2, 0.02), std(0x2b2d33, { roughness: 0.7 }), g);
  for (let i = 0; i < 4; i++) { mesh(new THREE.BoxGeometry(0.035, 0.24, 0.01), basic(0x4aa8f0), g, V(-0.12 + i * 0.08, 0, 0.065)); mesh(new THREE.BoxGeometry(0.012, 0.22, 0.01), basic(0xff8a3a), g, V(-0.12 + i * 0.08, 0, 0.07)); }
  const bol = Array.from({ length: 12 }, (_, i) => mesh(new THREE.SphereGeometry(0.011, 8, 6), basic(0xffffff), g, V(-0.12 + (i % 4) * 0.08, 0, 0.075)));
  return { g, set(n, tn) { bol.forEach((b, i) => { const u = (tn * 0.7 + i * 0.29) % 1; b.position.y = -0.11 + u * 0.22; b.visible = i < n * 12; }); } };
}
// freccia curva (arco di toro + punta), per l'anello
function freccia(a0, r, mat, sp = 0.035, arco = 1.6) {
  const g = new THREE.Group();
  const m = mesh(new THREE.TorusGeometry(r, sp, 8, 32, arco), mat, g); m.rotation.z = a0;
  const ap = a0 + arco, punta = mesh(new THREE.ConeGeometry(sp * 2.4, sp * 4.5, 16), mat, g, V(Math.cos(ap) * r, Math.sin(ap) * r, 0)); punta.rotation.z = ap;
  return g;
}

export function creaPrimoPiano12(I, hud) {
  const icone = [];
  // ---------------- titolo (B1)
  const tit = new THREE.Group(); tit.position.set(0, 1.35, 0.5); hud.add(tit);
  const t1 = scritta('Chernobyl', 0.5); t1.position.y = 0.33; tit.add(t1);
  const t2 = scritta('26 aprile 1986 · ore 1.20', 0.2, '#ffd23a'); t2.position.y = -0.18; tit.add(t2);
  // ---------------- lancette (B3, B5–B8)
  // v5 (nota dell'autore): cerchi più grandi, modellino sopra e quadrante sotto senza toccarsi
  const icR = I.icon(0.88, 1.98, 0.58); icone.push(icR);
  const rb = makeRBMK(icR.c); rb.g.position.set(0, 0.24, 0); rb.g.rotation.set(0.25, -0.3, 0); rb.g.scale.setScalar(1.1);
  const dR = makeDial(icR.c, 0.24); dR.g.position.set(0, -0.32, 0.05);
  const icV = I.icon(-0.88, 1.98, 0.58); icone.push(icV);
  const ve = makeVessel(icV.c); ve.g.position.set(0, 0.25, 0); ve.g.rotation.set(0.2, 0.3, 0); ve.g.scale.setScalar(0.78);
  const dV = makeDial(icV.c, 0.24); dV.g.position.set(0, -0.32, 0.05);
  const pwr = track([[14.6, 0.55], [15.6, 0.55], [18.0, 0.2], [19.4, 0.2]]);
  const pwrB = track([[14.6, 0.1], [18.0, 0.8]]), rbB = track([[12.6, 0.15], [14.2, 0.15], [17.0, 0.8], [19.4, 0.8], [27.6, 0.15], [38.4, 0.15], [42.8, 0.75], [49.8, 0.9]]);
  // ---------------- cronometro (B2): il minuto che serve ai diesel per partire
  const icW = I.icon(-0.88, 1.98, 0.58); icone.push(icW); const crono = I.makeWatch(icW.c);
  // ---------------- contatore delle barre (B5)
  const icK = I.icon(-0.88, 1.98, 0.58); icone.push(icK);
  const kc = document.createElement('canvas'); kc.width = 256; kc.height = 256; const kg = kc.getContext('2d');
  const ktx = new THREE.CanvasTexture(kc); ktx.colorSpace = THREE.SRGBColorSpace;
  mesh(new THREE.PlaneGeometry(0.6, 0.6), new THREE.MeshBasicMaterial({ map: ktx, transparent: true, depthWrite: false }), icK.c, V(0, 0, 0.05));
  let kVal = -1;
  const disegnaK = v => { if (v === kVal) return; kVal = v; kg.clearRect(0, 0, 256, 256);
    // barra piccola grigia con la fascia gialla (una barra di controllo) a sinistra del numero
    kg.fillStyle = '#50555e'; kg.fillRect(34, 40, 22, 120); kg.fillStyle = '#f2c230'; kg.fillRect(32, 52, 26, 12); kg.fillStyle = '#111216'; kg.fillRect(36, 160, 18, 26);
    kg.font = '700 118px Poppins'; kg.textAlign = 'center'; kg.textBaseline = 'middle'; kg.fillStyle = v < 15 ? '#d8302a' : '#0c1c4a'; kg.fillText(String(v), 150, 104);
    // scala 0–30 con la zona rossa sotto il 15 e il segno del valore
    const x0 = 30, x1 = 226, y = 205, X = n => x0 + (x1 - x0) * n / 30;
    kg.fillStyle = '#f6c8c4'; kg.fillRect(x0, y - 10, X(15) - x0, 20); kg.fillStyle = '#d6e6f8'; kg.fillRect(X(15), y - 10, x1 - X(15), 20);
    kg.fillStyle = '#d8302a'; kg.fillRect(X(15) - 3, y - 20, 6, 40);
    kg.fillStyle = '#0c1c4a'; kg.beginPath(); kg.moveTo(X(v), y - 14); kg.lineTo(X(v) - 13, y - 34); kg.lineTo(X(v) + 13, y - 34); kg.closePath(); kg.fill();
    ktx.needsUpdate = true; };
  const conta = track([[28.0, 30], [31.4, 30], [34.4, 8]]);
  // ---------------- anello vapore → potenza → calore (B6)
  const icA = I.icon(-0.88, 1.98, 0.58); icone.push(icA);
  const anello = new THREE.Group(); icA.c.add(anello);
  const fM = std(0xff7a3a, { roughness: 0.4, emissive: 0xa03a10, emissiveIntensity: 0.3 });
  [0.35, 0.35 + 2.094, 0.35 + 4.189].forEach(a => anello.add(freccia(a, 0.3, fM, 0.03, 1.55)));
  const th = I.makeThermo(icA.c); th.g.scale.setScalar(0.62); th.g.position.set(-0.03, -0.01, 0.05);
  let giroA = 0, tPrec = null;
  // ---------------- orologio che corre (B4, atomi)
  const icO = I.icon(-0.88, 1.98, 0.54); icone.push(icO);
  const quad = new THREE.Group(); icO.c.add(quad);
  mesh(new THREE.CircleGeometry(0.28, 48), basic(0xf4f7fc), quad); mesh(new THREE.TorusGeometry(0.28, 0.03, 10, 48), edgeM, quad);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, m = mesh(new THREE.BoxGeometry(0.016, i % 3 ? 0.03 : 0.06, 0.01), edgeM, quad, V(Math.sin(a) * 0.22, Math.cos(a) * 0.22, 0.01)); m.rotation.z = -a; }
  const lanH = new THREE.Group(), lanM = new THREE.Group(); quad.add(lanH, lanM); lanH.position.z = 0.02; lanM.position.z = 0.025;
  { const gh = new THREE.BoxGeometry(0.03, 0.13, 0.01); gh.translate(0, 0.065, 0); mesh(gh, basic(0x0c1c4a), lanH);
    const gm = new THREE.BoxGeometry(0.02, 0.2, 0.01); gm.translate(0, 0.1, 0); mesh(gm, basic(0xe8604a), lanM); }
  mesh(new THREE.CircleGeometry(0.025, 12), basic(0x0c1c4a), quad, V(0, 0, 0.03));
  // ---------------- freccia verso i commenti (B13)
  const frec = new THREE.Group(); hud.add(frec);
  { const sh = new THREE.Shape([[-0.38, 0.07], [0.08, 0.07], [0.08, 0.17], [0.32, 0], [0.08, -0.17], [0.08, -0.07], [-0.38, -0.07]].map(([x, y]) => new THREE.Vector2(x, y)));
    mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2 }), std(0xffffff, { roughness: 0.4, emissive: 0xffffff, emissiveIntensity: 0.25 }), frec);
    const bordo = mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.05, bevelSegments: 1 }), basic(0x0c1c4a), frec, V(0, 0, -0.03)); }
  // ---------------- lampo giallo (B9) davanti a tutto
  const giallo = mesh(new THREE.PlaneGeometry(8, 12), basic(0xffd66a, { transparent: true, opacity: 0, depthTest: false, depthWrite: false }), hud, V(0, 0.2, 2)); giallo.renderOrder = 999;

  function aggiorna(t, tn) {
    // titolo
    const ta = 1 - smooth(ramp(t, TITOLO[1] - 0.7, TITOLO[1]));
    tit.visible = ta > 0.001; t1.material.opacity = t2.material.opacity = ta; tit.position.y = 1.35 + 0.08 * (1 - ta);
    // lancette
    const g = Math.max(...GAUGE.map(([a, b]) => pop(t, a, b, 0.35, 0.3)));
    I.showIcon(icR, g); const P = t < 20 ? lerp(0.3, 0.62, smooth(ramp(t, 14.2, 17.2))) : potenza(t);
    dR.set(P + (P > 0.98 ? 0.015 * Math.sin(tn * 40) : 0)); rb.set(rbB(t), tn); rb.g.rotation.y = -0.3 + 0.15 * Math.sin(tn * 0.8);
    I.showIcon(icV, pop(t, ...VESSEL, 0.35, 0.3)); dV.set(pwr(t)); ve.set(pwrB(t), tn); ve.g.rotation.y = 0.3 + 0.15 * Math.sin(tn * 0.8);
    // cronometro
    I.showIcon(icW, pop(t, ...CRONO)); crono.set(smooth(ramp(t, CRONO[0] + 0.3, CRONO[1] - 0.2)));
    // contatore
    I.showIcon(icK, pop(t, ...CONTA)); disegnaK(Math.round(conta(t)));
    // anello
    I.showIcon(icA, pop(t, ...ANELLO));
    const vel = lerp(1.0, 5.0, smooth(ramp(t, 38.4, 42.8)));
    if (tPrec !== null) giroA += (tn - tPrec) * vel; tPrec = tn; anello.rotation.z = giroA;   // v5: senso antiorario, come le punte delle frecce
    th.set(smooth(ramp(t, 38.6, 42.6)));
    // orologio: 10 ore in 6,5 s
    I.showIcon(icO, pop(t, ...OROLOGIO)); const ore = 10 * smooth(ramp(t, 20.3, 26.8));
    lanH.rotation.z = -(ore / 12) * Math.PI * 2 - 0.4; lanM.rotation.z = -ore * Math.PI * 2;
    // freccia
    const fa = pop(t, ...FRECCIA, 0.4, 0.4); frec.visible = fa > 0.001; frec.scale.setScalar(Math.max(0.001, fa));
    frec.position.set(0.55 + 0.08 * Math.sin(tn * 5), -1.98, 0.6); frec.rotation.z = Math.PI;
    // lampo giallo
    giallo.material.opacity = t > T_BOOM2 - 0.05 && t < T_BOOM2 + 1 ? 0.75 * Math.max(0, 1 - (t - T_BOOM2 + 0.05) / 0.8) : 0;
    I.centerIcons(icone);
  }
  // lampo bianco a tutto schermo: debole sul salto del coperchio (B8), più forte sulla seconda esplosione (B9)
  const lampo = t => Math.max(t > T_LID - 0.03 ? 0.5 * Math.max(0, 1 - (t - T_LID + 0.03) / 0.55) : 0, t > T_BOOM2 - 0.05 ? 0.55 * Math.max(0, 1 - (t - T_BOOM2 + 0.05) / 0.4) : 0);
  return { aggiorna, lampo };
}
