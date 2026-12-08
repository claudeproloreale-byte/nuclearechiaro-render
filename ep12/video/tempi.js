// Puntata 12 — tempi comuni a tutto il video (secondi "di scaletta", bozza 1 dell'animazione dalla scaletta dell'app di
// produzione, scalette/p12 versione 5 del 07/12/2026). I tempi dei singoli eventi stanno nel file della scena che li usa.
import { creaWarp } from '/comune/base.js';

// battute (id della scaletta → [inizio, fine]), mezzo secondo di pausa fra una e l'altra.
// La B1 parte a 0,3 s: il primo fotogramma ha già la scritta «Chernobyl / 26 aprile 1986 · ore 1.20».
export const B = {
  b1: [0.3, 4.8], b3: [5.3, 11.8], b4: [12.3, 19.3], b13: [19.8, 27.3], b5: [27.8, 35.8], b6: [36.3, 42.8], b7: [43.3, 49.8],
  b8: [50.3, 57.8], b9: [58.3, 64.8], b14: [65.3, 69.8], b10: [70.3, 77.3], b12: [77.8, 84.8],   // v5: tolta la b11 (indovinello); b12 nuova, 7 s
};
export const ORDINE = Object.keys(B);
// paesaggio pulito da EXIT alla fine
export const EXIT = 85.3, END = 86.8;
// senza voce la WARP è l'identità; con la voce arriverà da audio/voice_ep12.py
export const WARP = [[0, 0], [END, END]];
export const { unwarp, fwarp, rt } = creaWarp(WARP, END);

// mondi: [tempo, mondo, forza del lampo chiaro, durata del lampo]
//   notte (centrale di Chernobyl, B1) → sala controllo (orologio 1:20) → impianto in sezione (B2–B3) → atomi con lo xeno (B4)
//   → impianto (B5) → sala (1:23) → impianto (B6) → sala (pulsante, B7) → impianto (B7–B9) → notte, edificio squarciato
//   (B9–B10) → Pripyat (B11) → mappamondo (B12) → collina con la centrale italiana (B13)
export const SWITCH = [
  [3.9, 'sala', 0, 0.2], [5.1, 'turb', 1, 0.3], [8.6, 'imp', 1, 0.3], [19.6, 'atomi', 1, 0.3], [27.6, 'imp', 1, 0.3], [36.05, 'sala', 1, 0.3], [37.9, 'imp', 1, 0.3],
  [43.1, 'sala', 1, 0.3], [46.0, 'imp', 1, 0.3], [61.5, 'notte', 0, 0.2], [70.1, 'prip', 1, 0.3], [77.6, 'globo', 1, 0.3],
];
export const START_WORLD = 'notte';
