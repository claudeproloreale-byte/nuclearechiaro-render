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
// tabella WARP [[t scaletta, t video], ...] dalla voce dell'autore (29/11/2026, seconda registrazione, pause 0,7 s; audio/voice_ep8.py -> audio/warp8.json)
export const WARP = [[0.0, 0.0], [0.5, 0.5], [3.0, 2.33], [3.5, 2.62], [6.8, 8.31], [10.0, 10.55], [10.5, 10.75], [14.5, 13.59], [15.0, 14.29], [18.6, 18.33], [19.7, 19.22], [22.0, 21.05], [22.5, 21.75], [22.9, 22.02], [27.0, 27.51], [28.1, 28.05], [29.0, 28.68], [29.5, 29.0], [33.1, 33.38], [36.0, 36.02], [36.5, 36.72], [38.3, 38.95], [42.0, 41.95], [42.5, 42.65], [45.0, 45.8], [48.5, 48.71], [49.0, 49.41], [51.7, 52.9], [56.0, 55.91], [56.5, 56.14], [58.4, 57.54], [60.3, 60.49], [61.8, 61.67], [64.0, 65.99], [64.5, 66.69], [68.9, 74.92], [71.0, 76.39], [71.5, 76.77], [72.0, 78.52], [75.5, 80.97], [76.0, 81.17], [80.5, 85.67], [81.0, 86.37], [81.9, 87.96], [83.9, 89.92], [85.4, 91.42]];
export const VIDEO_END = WARP[WARP.length - 1][1];   // durata del video con la voce
export const { unwarp, fwarp, rt } = creaWarp(WARP, END);
