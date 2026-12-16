// Puntata 13 — PRIMO PIANO (sopra il mondo, camera fissa). Stesse schede «di vetro» della puntata 12 (rettangoli
// arrotondati blu notte semitrasparenti, bordo chiaro sottile), disegnate su canvas e ridisegnate a ogni fotogramma.
//   B1  (0–3,9)       titolo battuto a macchina: «Chernobyl» / «26 aprile 1986» (Liberation Serif grassetto, come la 12)
//   B2  (6,3–9,2)     a sinistra i km che salgono fino a 1.200; a destra il calendario che va dal 26 al 28 aprile
//   B3  (15,4–19,3)   cronometro: 20 secondi
//   B4  (22,2–26,9)   simbolo della radioattività e lancetta che sale piano durante la parata
//   B5  (28,6–34,4)   tonnellate sganciate: da 0 a 5.000
//   B9  (60,9–64,4)   a sinistra il bicchiere di latte barrato, a destra il calendario che sfoglia 15 giorni di maggio
//   B11 (66,9–70,6)   sagoma di bambino con la tiroide accesa, poi la spunta verde («quasi tutti curati»)
//       (70,7–74,9)   barra «fino a 4.000» e, dietro, una nebbia grigia che si allunga (l'incertezza)
//   B13 (84,0–88,8)   freccia bianca verso i commenti (colonna dei pulsanti a destra)
import { THREE, V, clamp01, smooth, ramp, lerp, pop, basic, mesh } from '/comune/base.js';

// v3: niente titolo (in medias res); i tempi qui sono quelli vecchi (vecchio(t) in tempi.js)
// v14: di nuovo il titolo, già scritto dal primo fotogramma, che sparisce poco dopo (scelta dell'autore: aiuta il gancio)
export const TITOLO = [0, 2.3], KM = [6.3, 9.25], CAL = [6.7, 9.25], CRONO = [15.4, 19.35], RADIO = [22.2, 26.9], TONN = [28.6, 34.4];
export const B6A = [41.0, 45.4], B6B = [40.4, 45.6, 43.0];   // tempi vecchi. v15: la scheda arriva prima (40,4, sulla fine di «grafite radioattiva»), giro finito a 43,0, poi pulsa fino a 45,6
export const PULS = (typeof location !== 'undefined' && new URLSearchParams(location.search).get('puls')) || '5';   // v15: scelta la 5 (onde + bordi rossi)
export const OPZ_B6 = (typeof location !== 'undefined' && new URLSearchParams(location.search).get('b6')) || 'b';   // v14: scelta la B (le altre restano provabili con ?b6=a|c)
export const LATTE = [60.9, 64.4], CAL2 = [61.2, 64.4], TIROIDE = [66.9, 70.6], STIME = [70.7, 74.9], FRECCIA = [84.0, 88.8];
const PX = 512;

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
function testo(g, txt, x, y, size, col = '#ffffff', align = 'center') { g.font = `700 ${size}px Poppins`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(txt, x, y); }
const migliaia = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
// trifoglio della radioattività (giallo e nero)
function trifoglio(g, cx, cy, R) {
  g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(cx, cy, R, 0, 6.29); g.fill();
  g.fillStyle = '#1a1a1a';
  for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + k * 2.094; g.beginPath(); g.moveTo(cx + Math.cos(a - 0.52) * R * 0.27, cy + Math.sin(a - 0.52) * R * 0.27); g.arc(cx, cy, R * 0.82, a - 0.52, a + 0.52); g.arc(cx, cy, R * 0.27, a + 0.52, a - 0.52, true); g.fill(); }
  g.beginPath(); g.arc(cx, cy, R * 0.17, 0, 6.29); g.fill();
}
// pagina di calendario: mese in alto (fascia rossa), giorno grande
function paginaCal(g, cx, cy, w, h, mese, giorno, piega = 0) {
  // piega > 0: la pagina si stacca verso l'alto e sparisce
  g.save(); g.translate(cx, cy - piega * h * 0.45); g.globalAlpha = 1 - piega; g.scale(1, 1 - 0.35 * piega);
  g.fillStyle = '#f4f2ec'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 18); g.fill();
  g.fillStyle = '#c8372e'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h * 0.27, [18, 18, 0, 0]); g.fill();
  g.font = '700 50px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff'; g.fillText(mese, 0, -h / 2 + h * 0.135);
  g.font = '700 150px Poppins'; g.fillStyle = '#1c2430'; g.fillText(String(giorno), 0, h * 0.13);
  [-0.25, 0.25].forEach(f => { g.fillStyle = '#5a5f66'; g.beginPath(); g.arc(w * f, -h / 2 + 4, 10, 0, 6.29); g.fill(); });
  g.restore(); g.globalAlpha = 1;
}

export function creaPrimoPiano13(hud) {
  // ---------------- titolo battuto a macchina (B1)
  const tit = scheda(hud, 0, 1.38, 3.2, 1.2); tit.m.position.z = 0.6;
  const RIGA1 = 'Chernobyl', RIGA2 = '26 aprile 1986';
  const disegnaTitolo = (t) => { const { g, W, H } = tit; g.clearRect(0, 0, W, H);
    const n1 = RIGA1.length, n2 = RIGA2.length, cur = false;   // v14: tutto scritto subito, senza cursore
    g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    const riga = (txt, n, size, y, col, conCursore) => { g.font = `700 ${size}px Macchina`; const full = g.measureText(txt).width, x0 = (W - full) / 2, s = txt.slice(0, n);
      g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 26; g.shadowOffsetY = 4; g.lineWidth = size * 0.05; g.strokeStyle = 'rgba(12,28,74,0.8)'; g.strokeText(s, x0, y);
      g.shadowColor = 'transparent'; g.fillStyle = col; g.fillText(s, x0, y);
      if (conCursore && cur) { const xc = x0 + g.measureText(s).width + 6; g.fillStyle = col; g.fillRect(xc, y - size * 0.1, size * 0.5, size * 0.1); } };
    riga(RIGA1, n1, 230, 300, '#ffffff', n2 === 0);
    riga(RIGA2, n2, 110, 470, '#ffd23a', false);
    tit.tx.needsUpdate = true; };
  // ---------------- schede piccole (come la 12) e scheda grande al centro (B11)
  const sL = scheda(hud, -0.9, 1.92, 1.18, 1.18), sR = scheda(hud, 0.9, 1.92, 1.18, 1.18), sC = scheda(hud, 0, 1.92, 1.18, 1.18), sG = scheda(hud, 0, 1.62, 2.7, 1.62);
  const mostra = (s, a) => { s.m.visible = a > 0.002; s.m.material.opacity = clamp01(a); s.m.scale.setScalar(0.92 + 0.08 * clamp01(a)); s.m.position.y = s.y - 0.06 * (1 - clamp01(a)); return s.m.visible; };
  // ---------------- v15, prova 4: bordi dello schermo rossi che pulsano
  const vc = document.createElement('canvas'); vc.width = 256; vc.height = 512; { const q = vc.getContext('2d'), gr = q.createRadialGradient(128, 256, 60, 128, 256, 300);
    gr.addColorStop(0, 'rgba(200,0,0,0)'); gr.addColorStop(0.55, 'rgba(200,0,0,0)'); gr.addColorStop(1, 'rgba(220,10,0,0.85)'); q.fillStyle = gr; q.fillRect(0, 0, 256, 512); }
  const vt = new THREE.CanvasTexture(vc); vt.colorSpace = THREE.SRGBColorSpace;
  const vig = mesh(new THREE.PlaneGeometry(3.3, 5.9), new THREE.MeshBasicMaterial({ map: vt, transparent: true, depthWrite: false, opacity: 0 }), hud, V(0, 0.2, 0.3)); vig.visible = false;
  const vignetta = a => { vig.visible = a > 0.003; vig.material.opacity = a * 0.8; };
  // ---------------- freccia verso i commenti
  const frec = new THREE.Group(); hud.add(frec);
  { const sh = new THREE.Shape([[-0.38, 0.07], [0.08, 0.07], [0.08, 0.17], [0.32, 0], [0.08, -0.17], [0.08, -0.07], [-0.38, -0.07]].map(([x, y]) => new THREE.Vector2(x, y)));
    mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2 }), basic(0xffffff), frec);
    mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.05, bevelSegments: 1 }), basic(0x0c1c4a), frec, V(0, 0, -0.03)); }

  function aggiorna(t, tn) {
    const ta = t < 0 ? 0 : 1 - smooth(ramp(t, TITOLO[1] - 0.6, TITOLO[1]));
    if (mostra(tit, ta)) { tit.m.scale.setScalar(1); tit.m.position.y = tit.y; disegnaTitolo(t); }
    // ---- scheda di sinistra
    const aKm = pop(t, ...KM), aLa = pop(t, ...LATTE);
    if (mostra(sL, Math.max(aKm, aLa))) { const g = sL.g, cx = sL.W / 2; fondo(sL);
      if (aKm > 0) { const km = Math.round(1200 * smooth(ramp(t, 6.5, 7.9)) / 10) * 10;
        testo(g, migliaia(km), cx, 270, 160); testo(g, 'km', cx, 430, 96, '#ffd23a'); }
      else { // bicchiere di latte barrato
        g.save(); g.translate(cx, 320);
        g.fillStyle = 'rgba(230,240,255,0.35)'; g.beginPath(); g.moveTo(-95, -150); g.lineTo(95, -150); g.lineTo(75, 150); g.lineTo(-75, 150); g.closePath(); g.fill();
        g.fillStyle = '#f8f8f4'; g.beginPath(); g.moveTo(-88, -90); g.lineTo(88, -90); g.lineTo(75, 142); g.lineTo(-75, 142); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 6; g.beginPath(); g.moveTo(-95, -150); g.lineTo(-75, 150); g.lineTo(75, 150); g.lineTo(95, -150); g.stroke();
        const k = smooth(ramp(t, LATTE[0] + 0.5, LATTE[0] + 0.9));
        g.strokeStyle = '#e8403a'; g.lineWidth = 26; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 200, 0, 6.29 * k); g.stroke();
        if (k > 0.99) { g.beginPath(); g.moveTo(-141, -141); g.lineTo(141, 141); g.stroke(); }
        g.restore(); }
      sL.tx.needsUpdate = true; }
    // ---- scheda di destra
    const aCa = pop(t, ...CAL), aC2 = pop(t, ...CAL2);
    if (mostra(sR, Math.max(aCa, aC2))) { const g = sR.g, cx = sR.W / 2; fondo(sR);
      if (aCa > 0) { const u = clamp01((t - 7.0) / 1.6) * 2, gi = Math.floor(u), f = u - gi;
        paginaCal(g, cx, 310, 380, 380, 'APRILE', 26 + Math.min(2, gi + 1)); if (gi < 2) paginaCal(g, cx, 310, 380, 380, 'APRILE', 26 + gi, smooth(f)); }
      else { const u = clamp01((t - 61.6) / 2.4) * 14, gi = Math.floor(u), f = u - gi;
        paginaCal(g, cx, 310, 380, 380, 'MAGGIO', 2 + Math.min(14, gi + 1)); if (gi < 14) paginaCal(g, cx, 310, 380, 380, 'MAGGIO', 2 + gi, smooth(f)); }
      sR.tx.needsUpdate = true; }
    // ---- scheda in mezzo: cronometro (B3), radioattività (B4), tonnellate (B5)
    const aCr = pop(t, ...CRONO), aRa = pop(t, ...RADIO), aTo = pop(t, ...TONN);
    // v14: tre proposte per la B6 («turni di pochi secondi»), scelte con ?b6=a|b|c (c è nella scena della centrale)
    const aB6a = OPZ_B6 === 'a' ? pop(t, ...B6A) : 0, aB6b = OPZ_B6 === 'b' ? pop(t, B6B[0], B6B[1]) : 0;
    sC.m.position.x = aTo > 0 ? -0.9 : 0; sC.x = sC.m.position.x;
    if (mostra(sC, Math.max(aCr, aRa, aTo, aB6a, aB6b))) { const g = sC.g, cx = sC.W / 2; fondo(sC);
      if (aB6a > 0) {   // A: il cronometro del turno, da 40 s a zero (i turni sul tetto duravano da 40 s a un minuto e mezzo)
        const u = smooth(ramp(t, B6A[0] + 0.4, B6A[1] - 0.5)), R = 175, cy = 300, rest = 1 - u;
        g.lineWidth = 34; g.strokeStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.arc(cx, cy, R, 0, 6.29); g.stroke();
        g.strokeStyle = `rgb(${mix([76, 200, 90], [232, 64, 58], u)})`; g.lineCap = 'round';
        if (rest > 0.005) { g.beginPath(); g.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * rest); g.stroke(); }
        testo(g, `${Math.ceil(40 * rest)} s`, cx, cy + 50, 140, rest < 0.25 && Math.floor(tn * 6) % 2 ? '#e8403a' : '#ffffff');
        testo(g, 'a turno', cx, 470, 62, '#ffd23a'); }
      else if (aB6b > 0) {   // B6 (scelta dell'autore, proposta B modificata): al centro il simbolo della radioattività, intorno
        // un anello che si riempie girando, da verde a rosso; a giro finito il simbolo lampeggia
        const u = smooth(ramp(t, B6B[0] + 0.35, B6B[2])), R = 196, cy = 300;
        g.lineCap = 'butt'; g.lineWidth = 34; g.strokeStyle = 'rgba(255,255,255,0.16)'; g.beginPath(); g.arc(cx, cy, R, 0, 6.29); g.stroke();
        // tutto l'anello cambia colore insieme mentre gira (come gli anelli della proposta C): verde, giallo, rosso
        const col = u < 0.5 ? mix([76, 200, 90], [255, 200, 64], u * 2) : mix([255, 200, 64], [232, 64, 58], (u - 0.5) * 2);
        g.lineCap = 'round'; g.strokeStyle = `rgb(${col})`;
        if (u > 0.003) { g.beginPath(); g.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * u); g.stroke(); }
        // v15 (nota: «quando il dial fa un giro intero vorrei che quasi pulsasse invece che lampeggiare: urgenza e pericolo»):
        // prove scelte con ?puls=1..4 (d = tempo dal giro finito)
        const d = t - B6B[2], P = PULS;
        if (d <= 0) trifoglio(g, cx, cy, 120);
        else if (P === '1') {   // 1: battito cardiaco (doppio colpo «tum-tum»), simbolo e anello si gonfiano, alone rosso
          const f = (d * 1.6) % 1, b1 = Math.exp(-(((f - 0.0) / 0.07) ** 2)) + 0.7 * Math.exp(-(((f - 0.22) / 0.07) ** 2)), k = Math.min(1, d / 0.15);
          g.save(); g.translate(cx, cy); g.scale(1 + 0.1 * b1 * k, 1 + 0.1 * b1 * k); g.translate(-cx, -cy);
          g.shadowColor = `rgba(255,40,30,${0.9 * b1})`; g.shadowBlur = 60 * b1; g.lineWidth = 34; g.strokeStyle = 'rgb(232,64,58)'; g.beginPath(); g.arc(cx, cy, R, 0, 6.29); g.stroke();
          g.shadowBlur = 0; trifoglio(g, cx, cy, 120); g.restore(); }
        else if (P === '2') {   // 2: onde rosse che partono dall'anello e si allargano (come un allarme), simbolo che respira
          for (let w = 0; w < 3; w++) { const f = ((d * 1.8) + w / 3) % 1; g.lineWidth = 14 * (1 - f) + 2; g.strokeStyle = `rgba(255,60,45,${0.85 * (1 - f)})`;
            g.beginPath(); g.arc(cx, cy, R + 8 + f * 78, 0, 6.29); g.stroke(); }
          const sc = 1 + 0.07 * (0.5 + 0.5 * Math.sin(d * Math.PI * 2 * 1.8));
          g.save(); g.translate(cx, cy); g.scale(sc, sc); g.translate(-cx, -cy); trifoglio(g, cx, cy, 120); g.restore(); }
        else if (P === '3') {   // 3: il simbolo si scalda: da giallo a rosso acceso e ritorno, con un bagliore che pulsa (3 al secondo)
          const s3 = 0.5 + 0.5 * Math.sin(d * Math.PI * 2 * 3 - Math.PI / 2), k = Math.min(1, d / 0.2);
          g.save(); g.translate(cx, cy); g.scale(1 + 0.08 * s3 * k, 1 + 0.08 * s3 * k); g.translate(-cx, -cy);
          g.shadowColor = 'rgba(255,50,30,0.95)'; g.shadowBlur = 70 * s3 * k; g.fillStyle = `rgb(${mix([255, 210, 58], [240, 50, 35], s3 * k)})`;
          g.beginPath(); g.arc(cx, cy, 120, 0, 6.29); g.fill(); g.shadowBlur = 0;
          g.fillStyle = '#1a1a1a'; for (let q = 0; q < 3; q++) { const a = -Math.PI / 2 + q * 2.094, Rr = 120; g.beginPath(); g.moveTo(cx + Math.cos(a - 0.52) * Rr * 0.27, cy + Math.sin(a - 0.52) * Rr * 0.27); g.arc(cx, cy, Rr * 0.82, a - 0.52, a + 0.52); g.arc(cx, cy, Rr * 0.27, a + 0.52, a - 0.52, true); g.fill(); }
          g.beginPath(); g.arc(cx, cy, 120 * 0.17, 0, 6.29); g.fill(); g.restore(); }
        else if (P === '5') {   // 5 (scelta dell'autore: mix di 2 e 4): onde rosse dall'anello e bordi dello schermo rossi, sullo stesso battito
          const F = 1.5, ph = d * F, s5 = Math.pow(0.5 + 0.5 * Math.sin(ph * Math.PI * 2 - Math.PI / 2), 2), k = Math.min(1, d / 0.2);
          for (let w = 0; w < 2; w++) { const f = (ph + w / 2) % 1; g.lineWidth = 16 * (1 - f) + 2; g.strokeStyle = `rgba(255,60,45,${0.9 * (1 - f) * k})`;
            g.beginPath(); g.arc(cx, cy, R + 8 + f * 80, 0, 6.29); g.stroke(); }
          g.save(); g.translate(cx, cy); g.scale(1 + 0.08 * s5 * k, 1 + 0.08 * s5 * k); g.translate(-cx, -cy); trifoglio(g, cx, cy, 120); g.restore(); }
        else {   // 4: simbolo che pulsa piano e tutto lo schermo che si tinge di rosso ai bordi a ogni battito
          const s4 = Math.pow(0.5 + 0.5 * Math.sin(d * Math.PI * 2 * 1.5 - Math.PI / 2), 2);
          g.save(); g.translate(cx, cy); g.scale(1 + 0.08 * s4, 1 + 0.08 * s4); g.translate(-cx, -cy); trifoglio(g, cx, cy, 120); g.restore(); }
        vignetta((P === '4' || P === '5') && d > 0 && t < B6B[1] ? Math.pow(0.5 + 0.5 * Math.sin(d * Math.PI * 2 * 1.5 - Math.PI / 2), 2) * Math.min(1, d / 0.2) * (1 - smooth(ramp(t, B6B[1] - 0.35, B6B[1]))) : 0); }
      else {
      if (aCr > 0) { const u = smooth(ramp(t, CRONO[0] + 0.5, CRONO[1] - 0.6)), R = 190, cy = 320;
        g.fillStyle = '#dfe6f0'; g.fillRect(cx - 18, cy - R - 34, 36, 30); g.beginPath(); g.roundRect(cx - 34, cy - R - 48, 68, 20, 8); g.fill();
        g.fillStyle = '#f4f7fc'; g.beginPath(); g.arc(cx, cy, R, 0, 6.29); g.fill();
        g.fillStyle = 'rgba(232,64,58,0.25)'; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R - 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * u / 3); g.closePath(); g.fill();
        g.strokeStyle = '#0c1c4a'; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, r2 = R - (k % 3 ? 26 : 36); g.lineWidth = k % 3 ? 4 : 8; g.beginPath(); g.moveTo(cx + Math.sin(a) * (R - 12), cy - Math.cos(a) * (R - 12)); g.lineTo(cx + Math.sin(a) * r2, cy - Math.cos(a) * r2); g.stroke(); }
        const a = Math.PI * 2 * u / 3; g.strokeStyle = '#e8403a'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(a) * (R - 22), cy - Math.cos(a) * (R - 22)); g.stroke();
        g.fillStyle = '#0c1c4a'; g.beginPath(); g.arc(cx, cy, 11, 0, 6.29); g.fill();
        testo(g, `${Math.round(20 * u)} s`, cx, cy + 92, 64, '#0c1c4a'); }
      else if (aRa > 0) { trifoglio(g, cx, 175, 92); quadrante(g, cx, 430, 150, lerp(0.12, 0.62, smooth(ramp(t, 23.0, 26.6))) + 0.01 * Math.sin(tn * 9)); }
      else { const v = Math.round(5000 * smooth(ramp(t, TONN[0] + 0.6, 33.6)) / 50) * 50;
        // sacco
        g.save(); g.translate(cx, 175); g.fillStyle = '#d6c8a4'; g.beginPath(); g.moveTo(-70, -40); g.quadraticCurveTo(0, -70, 70, -40); g.lineTo(85, 60); g.quadraticCurveTo(0, 85, -85, 60); g.closePath(); g.fill();
        g.strokeStyle = '#5a5040'; g.lineWidth = 5; g.beginPath(); g.moveTo(-30, -58); g.lineTo(0, -95); g.lineTo(30, -58); g.stroke(); g.restore();
        testo(g, migliaia(v), cx, 360, 140); testo(g, 'tonnellate', cx, 480, 58, '#ffd23a'); }
      }
      sC.tx.needsUpdate = true; }
    // ---- scheda grande (B11)
    const aTi = pop(t, ...TIROIDE, 0.4, 0.35), aSt = pop(t, ...STIME, 0.4, 0.35);
    if (mostra(sG, Math.max(aTi, aSt))) { const g = sG.g, W = sG.W, H = sG.H; fondo(sG);
      if (aTi > 0) { // v4: bambino più grande, che riempie la scheda, collo corto; la tiroide prima è rossa e gonfia (malata),
        // poi torna normale (più piccola, del colore della pelle) al posto della spunta verde
        g.save(); g.translate(W * 0.5, H * 1.02); g.scale(1.32, 1.32);
        const pelle = g.createLinearGradient(-120, -560, 120, -300); pelle.addColorStop(0, '#f2d2bc'); pelle.addColorStop(1, '#d9aa8e');
        const mag = g.createLinearGradient(0, -300, 0, 0); mag.addColorStop(0, '#6fa8dc'); mag.addColorStop(1, '#3f78b4');
        g.fillStyle = mag; g.beginPath(); g.moveTo(-300, 0); g.bezierCurveTo(-300, -150, -250, -235, -140, -262); g.quadraticCurveTo(-70, -280, -52, -288);
        g.quadraticCurveTo(0, -246, 52, -288); g.quadraticCurveTo(70, -280, 140, -262); g.bezierCurveTo(250, -235, 300, -150, 300, 0); g.closePath(); g.fill();
        g.fillStyle = pelle; g.beginPath(); g.moveTo(-50, -350); g.lineTo(50, -350); g.lineTo(54, -284); g.quadraticCurveTo(0, -246, -54, -284); g.closePath(); g.fill();
        g.strokeStyle = '#2f5f94'; g.lineWidth = 10; g.beginPath(); g.moveTo(-56, -286); g.quadraticCurveTo(0, -242, 56, -286); g.stroke();
        g.beginPath(); g.ellipse(-102, -450, 20, 32, 0, 0, 6.29); g.ellipse(102, -450, 20, 32, 0, 0, 6.29); g.fill();
        g.beginPath(); g.ellipse(0, -455, 100, 118, 0, 0, 6.29); g.fill();
        g.fillStyle = '#6a4630'; g.beginPath(); g.moveTo(-104, -450); g.bezierCurveTo(-116, -566, -40, -596, 0, -594); g.bezierCurveTo(60, -596, 118, -561, 104, -450);
        g.bezierCurveTo(88, -508, 40, -523, 20, -508); g.bezierCurveTo(-10, -533, -70, -523, -104, -450); g.closePath(); g.fill();
        const lu = g.createRadialGradient(-30, -490, 10, -30, -490, 120); lu.addColorStop(0, 'rgba(255,255,255,0.22)'); lu.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = lu; g.beginPath(); g.ellipse(0, -455, 100, 118, 0, 0, 6.29); g.fill();
        // tiroide: rossa e gonfia che pulsa → normale
        const k = smooth(ramp(t, TIROIDE[0] + 0.4, TIROIDE[0] + 1.0)), guar = smooth(ramp(t, 68.9, 69.8)), pul = 1 + 0.08 * Math.sin(tn * 6) * (1 - guar);
        const sc = (1.35 - 0.4 * guar) * pul, rr = Math.round(lerp(230, 214, guar)), gg = Math.round(lerp(60, 150, guar)), bb = Math.round(lerp(50, 130, guar));
        g.save(); g.translate(0, -318); g.scale(sc, sc);
        g.shadowColor = `rgba(255,60,40,${0.9 * (1 - guar)})`; g.shadowBlur = 36 * k * (1 - guar); g.fillStyle = `rgba(${rr},${gg},${bb},${0.25 + 0.75 * k})`;
        [-1, 1].forEach(sg => { g.beginPath(); g.ellipse(sg * 18, 0, 15, 24, sg * 0.35, 0, 6.29); g.fill(); }); g.fillRect(-10, -2, 20, 11);
        g.restore(); g.shadowColor = 'transparent';
        // v8 (nota): quando la tiroide guarisce compare una croce verde sul busto (guarito)
        const kc = smooth(ramp(t, 69.5, 69.95)); if (kc > 0) { const e = kc * (1 + 0.18 * Math.sin(Math.PI * kc)), L = 66 * e, s2 = 22 * e;
          g.save(); g.translate(0, -140); g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 14; g.fillStyle = '#ffffff';
          g.beginPath(); g.roundRect(-s2 - 8, -L - 8, 2 * s2 + 16, 2 * L + 16, 12); g.roundRect(-L - 8, -s2 - 8, 2 * L + 16, 2 * s2 + 16, 12); g.fill();
          g.shadowColor = 'transparent'; g.fillStyle = '#2fb35a'; g.beginPath(); g.roundRect(-s2, -L, 2 * s2, 2 * L, 8); g.roundRect(-L, -s2, 2 * L, 2 * s2, 8); g.fill(); g.restore(); }
        g.restore(); }
      else { // barra «fino a 4.000», poi la continuazione dritta e semitrasparente fino in fondo, con il punto di domanda
        const x0 = 110, y = H * 0.6, hb = 120, xmax = W - 110, x4 = lerp(x0, x0 + (xmax - x0) * 0.42, smooth(ramp(t, STIME[0] + 0.3, STIME[0] + 1.3)));
        const k = smooth(ramp(t, 72.9, 74.0)), xe = lerp(x4, xmax, k);
        if (k > 0) { g.fillStyle = 'rgba(232,238,246,0.28)'; g.beginPath(); g.roundRect(x4 - 20, y - hb / 2, xe - x4 + 20, hb, 20); g.fill();
          g.setLineDash([22, 16]); g.lineWidth = 5; g.strokeStyle = 'rgba(232,238,246,0.7)'; g.stroke(); g.setLineDash([]);
          const kq = smooth(ramp(t, 73.6, 74.2)); if (kq > 0) { g.globalAlpha = kq; testo(g, '?', (x4 + xmax) / 2 + 40, y + 6, 130); g.globalAlpha = 1; } }
        g.fillStyle = '#e8eef6'; g.beginPath(); g.roundRect(x0, y - hb / 2, x4 - x0, hb, 20); g.fill();
        testo(g, 'fino a 4.000', W / 2, H * 0.27, 120); }
      sG.tx.needsUpdate = true; }
    // ---- freccia verso i commenti (B13)
    const fa = pop(t, ...FRECCIA, 0.4, 0.4); frec.visible = fa > 0.001; frec.scale.setScalar(Math.max(0.001, fa));
    frec.position.set(0.66 + 0.08 * Math.sin(tn * 5), -0.92, 0.6); frec.rotation.z = 0;
  }
  return { aggiorna };
}
