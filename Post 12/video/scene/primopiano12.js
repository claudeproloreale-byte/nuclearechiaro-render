// Puntata 12 — PRIMO PIANO (sopra il mondo, camera fissa).
// v6 (note dell'autore sulla v5: «i cerchi sono ancora brutti, trova una soluzione più estetica»): al posto dei dischi
// bianchi con i modellini 3D, schede piatte «di vetro» (rettangoli arrotondati blu notte semitrasparenti, bordo chiaro
// sottile) disegnate su canvas e ridisegnate a ogni fotogramma: grafica vettoriale pulita, senza parti che si toccano.
//   B1  (0–3,2)       titolo battuto a macchina lettera per lettera (Anonymous Pro grassetto) con il cursore che lampeggia
//   B2  (9,2–12,2)    cronometro: il minuto che serve ai diesel
//   B3  (12,6–19,4)   a destra la lancetta dell'RBMK (pittogramma: grafite con i canali) che SALE con le bolle;
//                     dal 14,6 a sinistra il vessel delle nostre centrali, la sua lancetta SCENDE
//   B4  (19,9–27,4)   orologio che corre di 10 ore · B5 (28,0–35,8) contatore delle barre da 30 a 8, zona rossa sotto il 15
//   B5–B8             la lancetta dell'RBMK segue la potenza (curve.js) · B6 (38,1–42,9) anello vapore → potenza → calore
//   B8  (54,6) lampo chiaro · B9 (61,5) lampo giallo · B12 (81,6–84,9) freccia bianca verso il tasto «Segui»
import { THREE, V, clamp01, smooth, ramp, lerp, pop, track, basic, mesh } from '/comune/base.js';
import { potenza, T_LID } from './curve.js';
import { T_BOOM2 } from './notte.js';

export const TITOLO = [0, 3.9], GAUGE = [[15.0, 19.4], [27.9, 35.9], [41.4, 43.0], [46.2, 50.0], [50.3, 54.7]], BOLLE = [15.0, 19.4];   // v7: «BOLLE» con la freccia in su (sinistra) e «POTENZA» con la lancetta (destra)
export const CRONO = [9.2, 12.2], CONTA = [28.0, 35.8], ANELLO = [41.95, 42.9], OROLOGIO = [19.9, 27.4], FRECCIA = [81.6, 85.3]   /* v12: con la voce resta fino al paesaggio pulito */;
const PX = 512;   // pixel per unità del primo piano

// scheda: piano con una texture canvas da ridisegnare
function scheda(hud, x, y, w = 1.0, h = 1.0) {
  const c = document.createElement('canvas'); c.width = Math.round(w * PX); c.height = Math.round(h * PX);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const m = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }), hud, V(x, y, 0.5));
  return { m, g: c.getContext('2d'), W: c.width, H: c.height, tx, x, y };
}
function fondo(s) {
  const { g, W, H } = s, r = 70; g.clearRect(0, 0, W, H);
  g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 24; g.shadowOffsetY = 8;
  g.beginPath(); g.roundRect(14, 14, W - 28, H - 28, r); g.fillStyle = 'rgba(12,28,74,0.66)'; g.fill(); g.shadowColor = 'transparent';
  g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,0.38)'; g.stroke();
}
const mix = (a, b, f) => a.map((v, i) => Math.round(v + (b[i] - v) * clamp01(f))).join(',');
// quadrante ad arco: verde → giallo → rosso, lancetta bianca
function quadrante(g, cx, cy, R, u) {
  const a0 = Math.PI * 0.85, a1 = Math.PI * 2.15, N = 60;
  g.lineCap = 'butt'; g.lineWidth = 30;
  for (let i = 0; i < N; i++) { const f = i / N, col = f < 0.5 ? mix([76, 200, 90], [255, 200, 64], f * 2) : mix([255, 200, 64], [232, 64, 58], (f - 0.5) * 2);
    g.strokeStyle = `rgb(${col})`; g.beginPath(); g.arc(cx, cy, R, a0 + (a1 - a0) * f, a0 + (a1 - a0) * (f + 1 / N) + 0.01); g.stroke(); }
  g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 3;
  for (let k = 0; k <= 10; k++) { const a = a0 + (a1 - a0) * k / 10, r2 = R - (k % 5 ? 36 : 46); g.beginPath(); g.moveTo(cx + Math.cos(a) * (R - 26), cy + Math.sin(a) * (R - 26)); g.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2); g.stroke(); }
  const a = a0 + (a1 - a0) * clamp01(u);
  g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 10; g.strokeStyle = '#ffffff'; g.lineCap = 'round'; g.lineWidth = 10;
  g.beginPath(); g.moveTo(cx - Math.cos(a) * 14, cy - Math.sin(a) * 14); g.lineTo(cx + Math.cos(a) * (R - 18), cy + Math.sin(a) * (R - 18)); g.stroke();
  g.shadowColor = 'transparent'; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx, cy, 16, 0, 6.29); g.fill();
}
// parola in alto nella scheda (Poppins grassetto bianco)
function etichetta(g, cx, cy, txt) { g.font = '700 82px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff'; g.fillText(txt, cx, cy); }
// grande freccia in su circondata da bolle che salgono (più bolle con u)
function frecciaBolle(g, cx, cy, u, tn) {
  for (let b = 0; b < 22; b++) { if (b / 22 > 0.25 + 0.75 * u) continue; const side = b % 2 ? 1 : -1, x = cx + side * (95 + (b * 37 % 60)), y = cy + 150 - ((tn * (70 + b * 3) + b * 41) % 300), r = 8 + (b * 13 % 12);
    g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 4; g.fillStyle = 'rgba(160,210,255,0.35)'; g.beginPath(); g.arc(x, y, r, 0, 6.29); g.fill(); g.stroke(); }
  const h = 40 + 150 * u; g.fillStyle = `rgb(${mix([74, 168, 240], [232, 64, 58], u)})`; g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.lineJoin = 'round';   // v10: corta e azzurra, poi lunga e rossa
  g.beginPath(); g.moveTo(cx, cy - h); g.lineTo(cx + 70, cy - h + 75); g.lineTo(cx + 28, cy - h + 75); g.lineTo(cx + 28, cy + 150); g.lineTo(cx - 28, cy + 150); g.lineTo(cx - 28, cy - h + 75); g.lineTo(cx - 70, cy - h + 75); g.closePath(); g.fill(); g.stroke();
}
// pittogrammi piatti
function pittRBMK(g, cx, cy, bolle, tn) {
  g.fillStyle = '#2b2e35'; g.beginPath(); g.roundRect(cx - 120, cy - 62, 240, 124, 16); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 3; g.stroke();
  for (let i = 0; i < 5; i++) { const x = cx - 88 + i * 44; g.fillStyle = '#4aa8f0'; g.fillRect(x - 9, cy - 54, 18, 108); g.fillStyle = '#ff8a3a'; g.fillRect(x - 3, cy - 50, 6, 100);
    for (let b = 0; b < 4; b++) if ((i * 4 + b) / 20 < bolle) { const y = cy + 50 - ((tn * 60 + b * 27 + i * 13) % 100); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x + (b % 2 ? 5 : -5), y, 4.5, 0, 6.29); g.fill(); } }
}
function pittVessel(g, cx, cy, bolle, tn) {
  g.fillStyle = '#9fb0c8'; g.beginPath(); g.roundRect(cx - 62, cy - 70, 124, 140, 60); g.fill();
  g.fillStyle = '#4aa8f0'; g.beginPath(); g.roundRect(cx - 44, cy - 50, 88, 100, 36); g.fill();
  for (let i = 0; i < 4; i++) { g.fillStyle = '#ff8a3a'; g.fillRect(cx - 27 + i * 18 - 3, cy - 30, 6, 64); }
  for (let b = 0; b < 8; b++) if (b / 8 < bolle) { const y = cy + 40 - ((tn * 50 + b * 19) % 80); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx - 30 + (b % 4) * 20, y, 4.5, 0, 6.29); g.fill(); }
}
// tre frecce arancioni in cerchio, in senso antiorario (sullo schermo)
function freccePittura(g, cx, cy, R, ang) {
  g.strokeStyle = '#ff8a3a'; g.fillStyle = '#ff8a3a'; g.lineWidth = 16; g.lineCap = 'round';
  for (let k = 0; k < 3; k++) { const s0 = -(ang + k * 2.094), s1 = s0 - 1.55;   // da s0 a s1 andando in senso antiorario
    g.beginPath(); g.arc(cx, cy, R, s1, s0); g.stroke();
    const px = cx + Math.cos(s1) * R, py = cy + Math.sin(s1) * R, tx = Math.sin(s1), ty = -Math.cos(s1);   // tangente verso cui va la freccia
    g.beginPath(); g.moveTo(px + tx * 26, py + ty * 26); g.lineTo(px - ty * 20 - tx * 6, py + tx * 20 - ty * 6); g.lineTo(px + ty * 20 - tx * 6, py - tx * 20 - ty * 6); g.closePath(); g.fill(); }
}
function termometro(g, cx, cy, u) {
  g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(cx - 16, cy - 80, 32, 130, 16); g.fill(); g.beginPath(); g.arc(cx, cy + 62, 30, 0, 6.29); g.fill();
  g.fillStyle = '#e8403a'; g.beginPath(); g.arc(cx, cy + 62, 21, 0, 6.29); g.fill(); const hh = 20 + 105 * clamp01(u); g.fillRect(cx - 8, cy + 55 - hh, 16, hh);
}
function quadranteOrologio(g, cx, cy, R, ore, cronometro) {
  if (cronometro) { g.fillStyle = '#dfe6f0'; g.fillRect(cx - 18, cy - R - 34, 36, 30); g.beginPath(); g.roundRect(cx - 34, cy - R - 48, 68, 20, 8); g.fill(); }
  g.fillStyle = '#f4f7fc'; g.beginPath(); g.arc(cx, cy, R, 0, 6.29); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 6; g.stroke();
  g.strokeStyle = '#0c1c4a'; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, r2 = R - (k % 3 ? 28 : 38); g.lineWidth = k % 3 ? 4 : 8; g.beginPath(); g.moveTo(cx + Math.sin(a) * (R - 14), cy - Math.cos(a) * (R - 14)); g.lineTo(cx + Math.sin(a) * r2, cy - Math.cos(a) * r2); g.stroke(); }
  g.lineCap = 'round';
  const lan = (a, l, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(a) * l, cy - Math.cos(a) * l); g.stroke(); };
  if (cronometro) lan(ore * Math.PI * 2, R - 22, 7, '#e8403a');
  else { lan((ore / 12) * Math.PI * 2 + 0.4, R * 0.5, 12, '#0c1c4a'); lan(ore * Math.PI * 2, R * 0.78, 7, '#e8604a'); }
  g.fillStyle = '#0c1c4a'; g.beginPath(); g.arc(cx, cy, 11, 0, 6.29); g.fill();
}

export function creaPrimoPiano12(I, hud) {
  // ---------------- titolo battuto a macchina (B1)
  const tit = scheda(hud, 0, 1.38, 3.2, 1.2); tit.m.position.z = 0.6;
  const RIGA1 = 'Chernobyl', RIGA2 = '26 aprile 1986 · h 1:20';   // v15 (nota dell'autore)
  const disegnaTitolo = (t) => { const { g, W, H } = tit; g.clearRect(0, 0, W, H);
    const n1 = Math.floor(clamp01((t - 0.05) / 0.95) * RIGA1.length), n2 = Math.floor(clamp01((t - 1.15) / 1.95) * RIGA2.length);   // v7: più lento
    const cur = Math.floor(t * 2.6) % 2 === 0;
    g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    const riga = (txt, n, size, y, col, conCursore) => { g.font = `700 ${size}px Macchina`; const full = g.measureText(txt).width, x0 = (W - full) / 2, s = txt.slice(0, n);
      g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 26; g.shadowOffsetY = 4; g.lineWidth = size * 0.05; g.strokeStyle = 'rgba(12,28,74,0.8)'; g.strokeText(s, x0, y);   // v10: carattere più sobrio (Liberation Mono), contorno sottile
      g.shadowColor = 'transparent'; g.fillStyle = col; g.fillText(s, x0, y);   // v15: carattere con grazie in grassetto (Liberation Serif), più ufficiale
      if (conCursore && cur) { const xc = x0 + g.measureText(s).width + 6; g.fillStyle = col; g.fillRect(xc, y - size * 0.1, size * 0.5, size * 0.1); } };
    riga(RIGA1, n1, 230, 300, '#ffffff', n2 === 0);
    if (t > 1.15) riga(RIGA2, n2, 96, 470, '#ffd23a', n2 > 0);
    tit.tx.needsUpdate = true; };
  // ---------------- schede
  const sR = scheda(hud, -0.9, 1.92, 1.18, 1.18), sL = scheda(hud, 0.9, 1.92, 1.18, 1.18);   // v9 (note dell'autore): la POTENZA a sinistra, l'altra scheda a destra
  const pwr = track([[14.6, 0.55], [15.6, 0.55], [18.0, 0.2], [19.4, 0.2]]);
  const pwrB = track([[14.6, 0.1], [18.0, 0.8]]), rbB = track([[12.6, 0.15], [14.2, 0.15], [17.0, 0.8], [19.4, 0.8], [27.6, 0.15], [38.4, 0.15], [42.8, 0.75], [49.8, 0.9]]);
  const conta = track([[28.0, 30], [31.4, 30], [34.4, 8]]);
  let giroA = 0, tPrec = null;
  const mostra = (s, a) => { s.m.visible = a > 0.002; s.m.material.opacity = clamp01(a); s.m.scale.setScalar(0.92 + 0.08 * clamp01(a)); s.m.position.y = s.y - 0.06 * (1 - clamp01(a)); return s.m.visible; };
  // ---------------- freccia verso «Segui»
  const frec = new THREE.Group(); hud.add(frec);
  { const sh = new THREE.Shape([[-0.38, 0.07], [0.08, 0.07], [0.08, 0.17], [0.32, 0], [0.08, -0.17], [0.08, -0.07], [-0.38, -0.07]].map(([x, y]) => new THREE.Vector2(x, y)));
    mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2 }), basic(0xffffff), frec);
    mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.05, bevelSegments: 1 }), basic(0x0c1c4a), frec, V(0, 0, -0.03)); }
  // ---------------- lampo giallo (B9)
  const giallo = mesh(new THREE.PlaneGeometry(8, 12), basic(0xffd66a, { transparent: true, opacity: 0, depthTest: false, depthWrite: false }), hud, V(0, 0.2, 2)); giallo.renderOrder = 999;

  function aggiorna(t, tn) {
    const ta = t < 0 ? 0 : 1 - smooth(ramp(t, TITOLO[1] - 0.35, TITOLO[1]));   // per la copertina (t < 0) niente titolo né cursore
    if (mostra(tit, ta)) { tit.m.scale.setScalar(1); tit.m.position.y = tit.y; disegnaTitolo(t); }
    // scheda di destra: lancetta della potenza dell'RBMK
    const bolleSx = t < 19.75;   /* v13: la scheda dell'orologio (dal 19,9) compare subito a destra */   // v10 (nota dell'autore): nella B3 BOLLE a sinistra e POTENZA a destra; dalla B5 in poi POTENZA a sinistra
    sR.m.position.x = bolleSx ? 0.9 : -0.9; sL.m.position.x = bolleSx ? -0.9 : 0.9;
    const aR = Math.max(...GAUGE.map(([a, b]) => pop(t, a, b, 0.35, 0.3)));
    if (mostra(sR, aR)) { fondo(sR); const P = t < 20 ? lerp(0.3, 0.9, smooth(ramp(t, 16.6, 18.2))) : potenza(t);   // v7: nella B3 la lancetta va verso il rosso
      sR.g.save(); sR.g.translate(sR.W / 2, 165); sR.g.scale(1.45, 1.45); sR.g.restore(); etichetta(sR.g, sR.W / 2, 120, 'POTENZA'); quadrante(sR.g, sR.W / 2, 400, 160, P + (P > 0.98 ? 0.015 * Math.sin(tn * 40) : 0)); sR.tx.needsUpdate = true; }
    // scheda di sinistra: una cosa per volta
    const aV = pop(t, ...BOLLE, 0.35, 0.3), aW = pop(t, ...CRONO), aK = pop(t, ...CONTA), aA = pop(t, ...ANELLO, 0.05, 0.1), aO = pop(t, ...OROLOGIO);
    if (tPrec !== null) giroA += (tn - tPrec) * lerp(1.0, 5.0, smooth(ramp(t, 41.9, 42.8))); tPrec = tn;
    if (mostra(sL, Math.max(aV, aW, aK, aA, aO))) { const g = sL.g, cx = sL.W / 2; fondo(sL);
      if (aV > 0) { etichetta(g, cx, 120, 'BOLLE'); frecciaBolle(g, cx, 375, smooth(ramp(t, 15.3, 17.0)), tn); }
      else if (aW > 0) quadranteOrologio(g, cx, 325, 200, smooth(ramp(t, CRONO[0] + 0.3, CRONO[1] - 0.2)), true);
      else if (aO > 0) quadranteOrologio(g, cx, 302, 215, 10 * smooth(ramp(t, 20.3, 26.8)), false);
      else if (aK > 0) { const v = Math.round(conta(t)); etichetta(g, cx, 120, 'BARRE');   // v9: la scritta, come «POTENZA»
        g.font = '700 170px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = v < 15 ? '#ff5a4a' : '#ffffff'; g.fillText(String(v), cx, 300);
        const x0 = 70, x1 = sL.W - 70, y = 480, X = n => x0 + (x1 - x0) * n / 30;
        g.fillStyle = 'rgba(232,64,58,0.85)'; g.beginPath(); g.roundRect(x0, y - 14, X(15) - x0, 28, 14); g.fill(); g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.roundRect(X(15), y - 14, x1 - X(15), 28, 14); g.fill();
        g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(X(v), y - 22); g.lineTo(X(v) - 16, y - 48); g.lineTo(X(v) + 16, y - 48); g.closePath(); g.fill(); g.fillRect(X(15) - 3, y - 22, 6, 44); }
      else if (aA > 0) { freccePittura(g, cx, 302, 200, giroA); g.save(); g.translate(cx, 294); g.scale(1.2, 1.2); termometro(g, 0, 0, smooth(ramp(t, 42.0, 42.8))); g.restore(); }   // v9: termometro un po' più grande
      sL.tx.needsUpdate = true; }
    const fa = pop(t, ...FRECCIA, 0.4, 0.4); frec.visible = fa > 0.001; frec.scale.setScalar(Math.max(0.001, fa));
    frec.position.set(0.55 + 0.08 * Math.sin(tn * 5), -1.8, 0.6); frec.rotation.z = Math.PI;   // v6: un po' più in alto
    giallo.material.opacity = t > T_BOOM2 - 0.05 && t < T_BOOM2 + 1 ? 0.75 * Math.max(0, 1 - (t - T_BOOM2 + 0.05) / 0.8) : 0;
  }
  const lampo = t => Math.max(t > T_LID - 0.03 ? 0.5 * Math.max(0, 1 - (t - T_LID + 0.03) / 0.55) : 0, t > T_BOOM2 - 0.05 ? 0.55 * Math.max(0, 1 - (t - T_BOOM2 + 0.05) / 0.4) : 0);
  return { aggiorna, lampo };
}
