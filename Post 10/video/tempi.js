// Puntata 10 — tempi comuni a tutto il video (secondi "di scaletta", bozza 1 dell'animazione dalla scaletta dell'app di
// produzione, scalette/p10 versione 20 del 03/12/2026). I tempi dei singoli eventi stanno nel file della scena che li usa.
import { creaWarp } from '/comune/base.js';
import LIP10 from './lip10.js';

// battute (id della scaletta → [inizio, fine]), mezzo secondo di pausa fra una e l'altra.
// La B1 parte a 0,2 s (gancio: la voce comincia subito, il primo fotogramma ha già l'elica con le crepe).
export const B = {
  b1: [0.2, 3.7], b2: [4.2, 8.2], b3: [8.7, 12.2], b4: [12.7, 21.7], b5: [22.2, 29.2], b6: [29.7, 35.7],
  b7: [36.2, 43.2], b8: [43.7, 50.2], b9: [50.7, 55.2], b10: [55.7, 62.7], b11: [63.2, 68.7], b12: [69.2, 72.2],
};
export const ORDINE = Object.keys(B);
// paesaggio pulito da EXIT alla fine
export const EXIT = 72.7, END = 74.2;   // v3: B12 accorciata dall'autore (3 s, senza l'annuncio della puntata 11)
export const SPEECH = Object.values(B);
export const LIP = LIP10;   // labiale dalla voce vera (audio/voice_ep10.py), a 30 fps, letto con il tempo del video
// tabella WARP [[t scaletta, t video], ...] dalla voce dell'autore (registrazione definitiva del 04/12/2026, p10_v3-mejorada-v2.mp3, pause 0,85 s fra le battute;
// audio/voice_ep10.py -> audio/warp10.json)
export const WARP = [[0.0, 0.0], [0.2, 0.2], [2.2, 1.16], [3.7, 3.02], [4.2, 3.415], [8.2, 6.815], [8.7, 7.655], [12.2, 10.63], [12.7, 10.83], [16.6, 15.92], [21.7, 20.255], [22.2, 20.78], [26.3, 25.32], [26.75, 26.04], [29.2, 31.3], [29.7, 32.15], [31.85, 35.5], [35.7, 38.773], [36.2, 38.973], [37.1, 39.593], [40.7, 43.163], [43.2, 45.513], [43.7, 46.363], [50.2, 54.473], [50.7, 55.323], [53.2, 59.553], [53.8, 59.913], [54.4, 60.623], [55.2, 61.303], [55.7, 61.773], [62.7, 68.703], [63.2, 69.553], [68.7, 75.463], [69.2, 76.313], [69.9, 77.403], [72.7, 78.753], [74.2, 80.253]];
export const VIDEO_END = WARP[WARP.length - 1][1];   // durata del video con la voce
export const { unwarp, fwarp, rt } = creaWarp(WARP, END);

// mondi: [tempo, mondo, forza del lampo chiaro, durata del lampo]
//   DNA e cellula (B1–B5) → collina (B5, «1000 millisievert») → DNA (B6, riparazione sbagliata) → collina (B7, asta delle dosi)
//   → piscina del combustibile (B8–B9) → atomi che si calmano (B10) → collina (B11–B12)
export const SWITCH = [[26.3, 'world', 1, 0.3], [29.5, 'dna', 1, 0.3], [36.0, 'world', 1, 0.3], [43.6, 'pool', 1, 0.3], [55.6, 'atom', 1, 0.3], [63.0, 'world', 1, 0.3]];
export const START_WORLD = 'dna';
