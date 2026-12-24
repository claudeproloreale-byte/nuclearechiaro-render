// Puntata 16 — PRIMO PIANO: titolo della B1, targhette «Uranio» e «Bario» (B3).
import { THREE, V, clamp01, smooth, ramp, backOut, win, mesh } from '/comune/base.js';
import { P, B, T_ALBERGO, T_ATOMI1, T_BOSCO2 } from '../tempi.js';
import { CONTINENTE, ISOLE } from './coste.js';
import { URTO1 } from './atomi16.js';
export const TITOLO = [0, P('b1', 'Nella') - 0.35];
const tav = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
export function creaPrimoPiano16(hud) {
  const piano = (tx, w, h, x, y) => { const m = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, depthTest: false }), hud, V(x, y, 0.6)); m.renderOrder = 50; return m; };
  const riga = (g, txt, y, size, col, W) => { g.font = `700 ${size}px Poppins`; while (g.measureText(txt).width > W - 80) { size -= 4; g.font = `700 ${size}px Poppins`; } g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.lineWidth = size * 0.17; g.strokeStyle = '#0c1c4a'; g.shadowColor = 'rgba(12,28,74,0.8)'; g.shadowOffsetY = 12; g.strokeText(txt, W / 2, y); g.shadowColor = 'transparent'; g.shadowOffsetY = 0; g.fillStyle = col; g.fillText(txt, W / 2, y); };
  const tit = piano(tav(1536, 640, (g, W) => { riga(g, 'È SUCCESSO', 265, 215, '#ffffff', W); riga(g, 'A NATALE', 545, 290, '#ffd23a', W); }), 3.05, 1.271, 0, 2.08);
  const targa = txt => tav(768, 256, (g, W, H) => { g.beginPath(); g.roundRect(12, 12, W - 24, H - 24, (H - 24) / 2); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 14; g.strokeStyle = '#0c1c4a'; g.stroke(); g.font = `700 ${txt.length > 8 ? 92 : 118}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#0c1c4a'; g.fillText(txt, W / 2, H / 2 + 8); });
  const U = piano(targa('Uranio'), 1.35, 0.45, 0, 2.12), BA = piano(targa('Bario'), 1.2, 0.4, 0, 2.12), NL = piano(targa('Lise Meitner'), 1.35, 0.45, -0.1, -1.02), NO = piano(targa('Otto Frisch'), 1.35, 0.45, -0.72, 2.2);
  // cartina della B2: la fuga del 1938, Berlino → Olanda → Copenaghen → Kungälv
  const CW = 1000, CH = 800, cc = document.createElement('canvas'); cc.width = CW; cc.height = CH; const g = cc.getContext('2d'), ct = new THREE.CanvasTexture(cc); ct.colorSpace = THREE.SRGBColorSpace; ct.anisotropy = 8; const carta = piano(ct, 2.6, 2.08, 0, 1.78);
  const LON0 = 0.5, KX = CW / 25.5, LAT1 = 62.3, KY = KX * 1.78, pt = ([lo, la]) => [(lo - LON0) * KX, (LAT1 - la) * KY];
  const terra = document.createElement('canvas'); terra.width = CW; terra.height = CH; { const k = terra.getContext('2d'); k.beginPath(); k.roundRect(16, 16, CW - 32, CH - 32, 46); k.clip(); k.fillStyle = '#8fc3dc'; k.fillRect(0, 0, CW, CH); k.strokeStyle = 'rgba(255,255,255,0.35)'; k.lineWidth = 5; for (let i = 0; i < 40; i++) { const x = (i * 377) % CW, y = (i * 211) % CH; k.beginPath(); k.arc(x, y, 16, 0.2 * Math.PI, 0.8 * Math.PI); k.stroke(); }
    const poli = (p, c) => { k.beginPath(); p.forEach((q, i) => { const [x, y] = pt(q); i ? k.lineTo(x, y) : k.moveTo(x, y); }); k.closePath(); k.lineJoin = 'round'; k.lineWidth = 10; k.strokeStyle = '#fffaf0'; k.stroke(); k.fillStyle = c; k.fill(); }; poli(CONTINENTE, '#f2e2bf'); ['gb', 'gotland', 'selandia', 'fionia'].forEach(n => poli(ISOLE[n], '#f2e2bf')); }
  const VIA = [[13.4, 52.5], [6.6, 53.2], [12.45, 55.7], [11.98, 57.87]].map(pt), TR = []; for (let i = 0; i < 3; i++) { const [a, b] = [VIA[i], VIA[i + 1]], n = 40, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - (i < 2 ? 46 : 0); for (let j = i ? 1 : 0; j <= n; j++) { const u = j / n; TR.push([(1 - u) ** 2 * a[0] + 2 * u * (1 - u) * mx + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * my + u * u * b[1]]); } }
  const scritta = (txt, x, y, s, col) => { g.font = `700 ${s}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = s * 0.24; g.strokeStyle = '#0c1c4a'; g.strokeText(txt, x, y); g.fillStyle = col; g.fillText(txt, x, y); };
  function disegnaCarta(t) {
    g.clearRect(0, 0, CW, CH); g.drawImage(terra, 0, 0); g.beginPath(); g.roundRect(16, 16, CW - 32, CH - 32, 46); g.lineWidth = 16; g.strokeStyle = '#ffffff'; g.stroke();
    const kS = backOut(ramp(t, T_ALBERGO + 0.45, T_ALBERGO + 0.8)), fu = P('b2', 'fuga') - 0.35, kB = backOut(ramp(t, fu, fu + 0.3)), u = smooth(ramp(t, fu + 0.15, P('b2', 'nazisti', 0, true) + 0.35)), n = Math.floor(u * (TR.length - 1)), fine = VIA[3];
    if (kS > 0) { const [x, y] = [fine[0], fine[1] - 260 * (1 - Math.min(1, kS))]; g.fillStyle = 'rgba(12,28,74,0.25)'; g.beginPath(); g.ellipse(fine[0], fine[1] + 4, 22 * kS, 9 * kS, 0, 0, 6.29); g.fill(); g.fillStyle = '#e02f2f'; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - 58, y - 62, x - 36, y - 122, x, y - 122); g.bezierCurveTo(x + 36, y - 122, x + 58, y - 62, x, y); g.fill(); g.lineWidth = 7; g.strokeStyle = '#ffffff'; g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y - 78, 16, 0, 6.29); g.fill(); g.save(); g.translate(690, 135); g.scale(kS, kS); scritta('SVEZIA', 0, 0, 86, '#ffd23a'); g.restore(); }
    { const k9 = backOut(ramp(t, P('b2', '1938') - 0.05, P('b2', '1938') + 0.3)); if (k9 > 0) { g.save(); g.translate(170, 150); g.rotate(-0.1); g.scale(k9, k9); scritta('1938', 0, 0, 96, '#ffffff'); g.restore(); } }
    if (kB > 0) { g.setLineDash([26, 18]); g.lineCap = 'round'; g.lineWidth = 13; g.strokeStyle = '#0c1c4a'; g.beginPath(); for (let i = 0; i <= n; i++) i ? g.lineTo(...TR[i]) : g.moveTo(...TR[i]); g.stroke(); g.setLineDash([]); const [bx, by] = VIA[0]; g.save(); g.translate(bx, by); g.scale(kB, kB); g.fillStyle = '#0c1c4a'; g.beginPath(); g.arc(0, 0, 21, 0, 6.29); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, 0, 9, 0, 6.29); g.fill(); scritta('Berlino', 175, 8, 62, '#ffffff'); g.restore();
      // la valigia
      const [x, y] = TR[n], s = 1 + 0.06 * Math.sin(t * 22) * (u < 1 ? 1 : 0); if (u < 0.995) { g.save(); g.translate(x, y - 24); g.rotate(0.1 * Math.sin(t * 15)); g.scale(s, s); g.fillStyle = '#8a4b2a'; g.strokeStyle = '#ffffff'; g.lineWidth = 7; g.beginPath(); g.roundRect(-44, -30, 88, 60, 12); g.stroke(); g.fill(); g.lineWidth = 8; g.strokeStyle = '#8a4b2a'; g.beginPath(); g.arc(0, -32, 16, Math.PI, 0); g.stroke(); g.fillStyle = '#f0c36a'; g.fillRect(-28, -30, 9, 60); g.fillRect(19, -30, 9, 60); g.restore(); } }
    ct.needsUpdate = true;
  }
  function aggiorna(t, cover) {
    { const a = T_ALBERGO + 0.12, b = P('b2', 'riceve') - 0.15, k = backOut(ramp(t, a, a + 0.4)), v = smooth(ramp(t, b, b + 0.4)); carta.visible = !cover && t > a && v < 1; if (carta.visible) { disegnaCarta(t); carta.scale.setScalar(Math.max(0.001, k)); carta.position.y = 1.78 + 2.6 * v; carta.rotation.z = -0.035 + 0.012 * Math.sin(t * 1.8) + 0.2 * v; } }
    const o = cover ? 0 : 1 - smooth(ramp(t, TITOLO[1], TITOLO[1] + 0.35)); tit.visible = o > 0.003; tit.material.opacity = o; tit.scale.setScalar(1 + 0.035 * Math.sin(Math.min(1, t / 0.35) * Math.PI) + 0.15 * (1 - o));
    const m = (q, a, b) => { const k = backOut(ramp(t, a, a + 0.3)) * (1 - smooth(ramp(t, b - 0.2, b))); q.visible = !cover && k > 0.01 && t >= a && t <= b; q.scale.setScalar(Math.max(0.001, k)); };
    m(U, T_ATOMI1 + 0.35, URTO1 + 0.3); m(NL, P('b2', 'Lise') - 0.05, P('b2', 'riceve') - 0.1); m(NO, P('b4', 'nipote') - 0.05, B.b4[1] + 0.1); m(BA, P('b3', 'bario') - 0.05, T_BOSCO2);
  }
  return { aggiorna };
}
