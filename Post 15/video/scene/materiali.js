// Puntata 15 — materiali «realistici» (stile della puntata 12, richiesta dell'autore del 20/12/2026: meno giocattolo, più serio):
// luce d'ambiente da RoomEnvironment per i riflessi delle superfici lucide e texture disegnate su canvas.
import { THREE, hash } from '/comune/base.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

let envTex = null;
export function ambiente(renderer) {
  if (!envTex) { const pm = new THREE.PMREMGenerator(renderer); envTex = pm.fromScene(new RoomEnvironment(), 0.04).texture; }
  return envTex;
}
export const canvasTex = (w, h, draw, rep = [1, 1], srgb = true) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t;
};
// rumore a macchie (superfici usate)
export function macchie(g, w, h, base, n, a, seed, rmax = 18) {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) { const x = hash(seed + i * 1.13) * w, y = hash(seed + i * 2.71) * h, r = 1 + hash(seed + i * 3.3) * rmax, l = hash(seed + i * 5.9) < 0.5 ? 0 : 255;
    g.fillStyle = `rgba(${l},${l},${l},${a * hash(seed + i * 7.7)})`; g.beginPath(); g.arc(x, y, r, 0, 6.29); g.fill(); }
}
// vinile da ospedale: grigio caldo con il granulato fine e le giunture dei teli ogni 2 m
export const vinile = rep => canvasTex(1024, 1024, (g, w, h) => {
  macchie(g, w, h, '#b9b6b0', 6000, 0.07, 3, 3);
  for (let i = 0; i < 2500; i++) { const v = 120 + 90 * hash(i * 1.7); g.fillStyle = `rgba(${v},${v - 4},${v - 10},0.35)`; g.fillRect(w * hash(i * 3.1), h * hash(i * 7.3), 2, 2); }
  g.fillStyle = 'rgba(70,66,60,0.35)'; g.fillRect(0, 0, w, 2); g.fillRect(0, 0, 2, h);
}, rep);
// parete a pannelli fonoassorbenti: grigio chiaro caldo, giunti verticali e una fuga orizzontale
export const pareteTex = rep => canvasTex(512, 512, (g, w, h) => {
  macchie(g, w, h, '#dcd9d3', 1600, 0.035, 9, 6);
  g.fillStyle = 'rgba(80,76,70,0.28)'; g.fillRect(0, 0, 3, h); g.fillRect(0, 0, w, 2);
  g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(3, 0, 2, h);
}, rep);
// controsoffitto a quadrotti 60 × 60
export const soffittoTex = rep => canvasTex(256, 256, (g, w, h) => {
  macchie(g, w, h, '#e6e5e1', 1800, 0.06, 17, 1.5);
  g.fillStyle = '#b7b9bc'; g.fillRect(0, 0, w, 5); g.fillRect(0, 0, 5, h);
}, rep);
// doghe di legno (rovere) con le venature
export const legnoTex = rep => canvasTex(256, 1024, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#9c7550'); gr.addColorStop(0.5, '#b38a62'); gr.addColorStop(1, '#987150'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 140; i++) { const x = w * hash(i * 1.7); g.strokeStyle = `rgba(${70 + 30 * hash(i)},${45 + 20 * hash(i * 2)},25,${0.1 + 0.15 * hash(i * 3)})`; g.lineWidth = 0.6 + 2 * hash(i * 5);
    g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 8 * (hash(i * 7) - 0.5), h * 0.33, x - 8 * (hash(i * 9) - 0.5), h * 0.66, x + 5 * (hash(i * 11) - 0.5), h); g.stroke(); }
}, rep);
// rugosità leggermente irregolare per le vernici (niente riflessi perfetti da plastica)
export const rugosita = rep => canvasTex(256, 256, (g, w, h) => { macchie(g, w, h, '#7a7a7a', 900, 0.08, 29, 10); }, rep, false);
