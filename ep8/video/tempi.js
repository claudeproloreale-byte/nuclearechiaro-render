// Puntata 8 — tempi comuni a tutto il video (secondi "di scaletta", bozza 1 dalla scaletta dell'app di produzione, 28/11/2026).
// I tempi dei singoli eventi stanno nel file della scena che li usa (scene/*.js).
import { creaWarp } from '/comune/base.js';
import LIP8 from './lip8.js';

// battute, mezzo secondo di pausa fra una e l'altra (durate della scaletta scalette/p8)
export const B = {
  b1: [0.5, 3.0], b2: [3.5, 10.0],   // v6: nuove battute dell'autore (B1 corta, B2 lunga)
  b3: [10.5, 14.5], b4: [15.0, 22.0], b5: [22.5, 29.0], b6: [29.5, 36.0], b7: [36.5, 42.0], b8: [42.5, 48.5],
  b9: [49.0, 56.0], b10: [56.5, 64.0], b11: [64.5, 71.0], b12: [71.5, 75.5], b14: [76.0, 80.5], b15: [81.0, 83.4],   // B13 tolta (revisione v2)
};
export const NOMI = Object.keys(B);
// paesaggio pulito da EXIT alla fine
export const EXIT = 83.9, END = 85.4;
// labiale simulato finché non c'è la voce
export const SPEECH = Object.values(B);
export const LIP = LIP8;   // labiale dalla voce vera (audio/voice_ep8.py), a 30 fps, letto con il tempo del video
// tabella WARP [[t scaletta, t video], ...] dalla voce dell'autore (29/11/2026, audio/voice_ep8.py -> audio/warp8.json)
export const WARP = [[0.0, 0.0], [0.5, 0.5], [3.0, 2.02], [3.5, 2.52], [6.8, 8.2], [10.0, 11.4], [10.5, 11.7], [14.5, 15.7], [15.0, 16.0], [18.6, 20.53], [19.7, 21.42], [22.0, 23.72], [22.5, 24.24], [22.9, 24.74], [27.0, 30.63], [28.1, 31.17], [29.0, 32.07], [29.5, 32.42], [33.1, 36.91], [36.0, 39.81], [36.5, 40.56], [38.3, 42.75], [42.0, 46.45], [42.5, 46.75], [45.0, 49.9], [48.5, 53.4], [49.0, 53.82], [51.7, 57.31], [56.0, 61.61], [56.5, 61.91], [58.4, 63.3], [60.3, 66.25], [61.8, 67.44], [64.0, 71.76], [64.5, 72.76], [68.9, 80.99], [71.0, 83.09], [71.5, 83.39], [72.0, 85.14], [75.5, 88.64], [76.0, 88.94], [80.5, 93.45], [81.0, 94.45], [81.9, 96.06], [83.9, 98.02], [85.4, 99.52]];
export const VIDEO_END = WARP[WARP.length - 1][1];   // durata del video con la voce
export const { unwarp, fwarp, rt } = creaWarp(WARP, END);
