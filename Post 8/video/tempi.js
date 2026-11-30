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
// tabella WARP [[t scaletta, t video], ...] dalla voce dell'autore (29/11/2026, seconda registrazione, pause 0,85 s; audio/voice_ep8.py -> audio/warp8.json)
export const WARP = [[0.0, 0.0], [0.5, 0.5], [3.0, 2.33], [3.5, 2.725], [6.8, 8.415], [10.0, 11.135], [10.5, 11.335], [14.5, 14.735], [15.0, 15.025], [18.6, 19.065], [19.7, 19.955], [22.0, 21.91], [22.5, 22.635], [22.9, 22.905], [27.0, 28.395], [28.1, 28.935], [29.0, 29.7], [29.5, 30.035], [33.1, 34.415], [36.0, 37.055], [36.5, 37.905], [38.3, 40.135], [42.0, 43.28], [42.5, 43.985], [45.0, 47.135], [48.5, 50.11], [49.0, 50.895], [51.7, 54.385], [56.0, 58.04], [56.5, 58.24], [58.4, 59.64], [60.3, 62.59], [61.8, 63.77], [64.0, 68.09], [64.5, 68.94], [68.9, 77.17], [71.0, 78.955], [71.5, 79.17], [72.0, 80.92], [75.5, 83.895], [76.0, 84.095], [80.5, 88.595], [81.0, 89.445], [81.9, 91.035], [83.9, 92.995], [85.4, 94.495]];
export const VIDEO_END = WARP[WARP.length - 1][1];   // durata del video con la voce
export const { unwarp, fwarp, rt } = creaWarp(WARP, END);
