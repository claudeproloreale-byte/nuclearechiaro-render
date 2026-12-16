// Puntata 12 — materiali «realistici» comuni alle scene della centrale (richiesta dell'autore sulla v1: un modello 3D vero,
// non uno schema): luce d'ambiente da RoomEnvironment per i riflessi del metallo, texture disegnate su canvas (calcestruzzo,
// pannelli, faccia tagliata della grafite con i canali).
import { THREE, hash } from '/comune/base.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

let envTex = null;
export function ambiente(renderer) {
  if (!envTex) { const pm = new THREE.PMREMGenerator(renderer); envTex = pm.fromScene(new RoomEnvironment(), 0.04).texture; }
  return envTex;
}
const canvasTex = (w, h, draw, rep = [1, 1]) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t;
};
// rumore a macchie (calcestruzzo, metallo usato)
function macchie(g, w, h, base, n, a, seed) {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) { const x = hash(seed + i * 1.13) * w, y = hash(seed + i * 2.71) * h, r = 2 + hash(seed + i * 3.3) * 18, l = hash(seed + i * 5.9) < 0.5 ? 0 : 255;
    g.fillStyle = `rgba(${l},${l},${l},${a * hash(seed + i * 7.7)})`; g.beginPath(); g.arc(x, y, r, 0, 6.29); g.fill(); }
}
export const calcestruzzo = (rep = [1, 1]) => canvasTex(512, 512, (g, w, h) => { macchie(g, w, h, '#b7b2a8', 900, 0.08, 11);
  g.strokeStyle = 'rgba(60,55,50,0.35)'; g.lineWidth = 3; for (let x = 0; x <= w; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += 256) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.fillStyle = 'rgba(40,35,30,0.25)'; for (let x = 32; x < w; x += 128) for (let y = 40; y < h; y += 128) { g.beginPath(); g.arc(x, y, 4, 0, 6.29); g.fill(); } }, rep);
export const pannelli = (col, righe, rep = [1, 1]) => canvasTex(512, 512, (g, w, h) => { macchie(g, w, h, col, 500, 0.06, 23);
  g.fillStyle = 'rgba(0,0,0,0.22)'; for (let x = 0; x < w; x += 512 / righe) g.fillRect(x, 0, 3, h); g.fillStyle = 'rgba(255,255,255,0.12)'; for (let x = 4; x < w; x += 512 / righe) g.fillRect(x, 0, 2, h); }, rep);
// faccia tagliata della grafite: colonne di 25 cm, mattoni alti 60 cm, a metà di ogni colonna il canale (foro scuro con il tubo)
export const facciaGrafite = (largM, altM) => canvasTex(Math.round(largM * 64), Math.round(altM * 64), (g, w, h) => {
  macchie(g, w, h, '#3a3c41', 1400, 0.1, 37);
  const px = 64 * 0.25 * Math.SQRT2, py = 64 * 0.6;   // il taglio a 45° passa per le diagonali del reticolo: canali ogni 35 cm
  g.strokeStyle = 'rgba(15,15,18,0.9)'; g.lineWidth = 1.5;
  for (let x = 0; x <= w; x += px) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  for (let c = 0; c * px < w; c++) for (let y = (c % 2) * py / 2; y <= h; y += py) { g.beginPath(); g.moveTo(c * px, y); g.lineTo(c * px + px, y); g.stroke(); }
  for (let x = px / 2; x < w; x += px) { g.fillStyle = '#16171a'; g.fillRect(x - 3.2, 0, 6.4, h); g.fillStyle = 'rgba(200,210,220,0.35)'; g.fillRect(x - 2.6, 0, 1.2, h); }
});
// faccia tagliata di una piastra d'acciaio riempita (piastra superiore e inferiore): acciaio con i fori dei canali
export const facciaPiastra = (largM, altM) => canvasTex(Math.round(largM * 48), Math.round(altM * 48), (g, w, h) => {
  macchie(g, w, h, '#8c939b', 900, 0.08, 51);
  g.fillStyle = 'rgba(60,66,72,0.55)'; g.fillRect(0, 0, w, 6); g.fillRect(0, h - 6, w, 6);
  for (let x = 48 * 0.354; x < w; x += 48 * 0.354) { g.fillStyle = '#2a2e33'; g.fillRect(x - 2, 6, 4, h - 12); }
});
export const facciaAcqua = () => canvasTex(256, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5f97b8'); gr.addColorStop(1, '#2f5f80'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(255,255,255,${0.05 + hash(i) * 0.08})`; g.fillRect(hash(i * 3.1) * w, hash(i * 7.3) * h, 30 + hash(i) * 60, 2); } });
export const facciaSabbia = () => canvasTex(256, 256, (g, w, h) => { macchie(g, w, h, '#c8b48a', 3000, 0.12, 71); });
