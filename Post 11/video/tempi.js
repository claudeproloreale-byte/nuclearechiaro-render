// Puntata 11 — tempi comuni a tutto il video (secondi "di scaletta", bozza 1 dell'animazione dalla scaletta dell'app di
// produzione, scalette/p11 versione 1 dell'01/12/2026). I tempi dei singoli eventi stanno nel file della scena che li usa.
import { creaWarp } from '/comune/base.js';
import LIP11 from './lip11.js';

// battute (id della scaletta → [inizio, fine]), mezzo secondo di pausa fra una e l'altra.
// La B1 parte a 0,2 s (gancio: la voce comincia subito, il primo fotogramma ha già la lampadina accesa).
export const B = {
  b1: [0.2, 2.7], b2: [3.2, 7.7], b3: [8.2, 12.7], b4: [13.2, 19.2], b5: [19.7, 24.7], b6: [25.2, 29.7], b7: [30.2, 34.7],
  b8: [35.2, 41.7], b9: [42.2, 48.7], b10: [49.2, 53.7], b11: [54.2, 59.2], b12: [59.7, 64.2], b13: [64.7, 71.7], b14: [72.2, 75.7],
};
export const ORDINE = Object.keys(B);
// paesaggio pulito da EXIT alla fine
export const EXIT = 76.2, END = 77.7;
// labiale simulato finché non c'è la voce
export const SPEECH = Object.values(B);
export const LIP = LIP11;   // labiale dalla voce vera (audio/voice_ep11.py), 30 fps, letto con il tempo del video
// v3 (04/12/2026): voce dell'autore (p11-voce-mejorada-v2.mp3). Le scene restano sui tempi della scaletta v1 (B qui sopra);
// la WARP [t scaletta v1, t video] viene da audio/voice_ep11.py (audio/warp11.json): pause di 0,85 s fra le battute, la B3
// della v1 (7,9–12,85) saltata dentro il lampo verso la piscina, eventi agganciati alle parole. 05/12: raccordo B2→B3 versione 6
// (B1–B2 col timbro abbinato, B3 più veloce del 6%).
export const WARP = [[0.0, 0.0], [0.2, 0.2], [2.7, 2.66], [3.2, 3.055], [6.4, 7.795], [7.7, 8.9], [7.9, 9.1], [12.85, 9.101], [13.2, 9.45], [16.9, 15.04], [19.2, 17.36], [19.7, 18.21], [20.8, 20.1], [23.5, 21.78], [24.7, 22.85], [25.2, 23.7], [27.6, 28.25], [29.7, 30.16], [30.2, 31.01], [31.6, 36.27], [33.8, 37.44], [34.7, 39.07], [35.2, 39.92], [37.4, 40.8], [41.7, 44.455], [42.2, 45.24], [45.4, 49.35], [48.7, 52.24], [49.2, 53.09], [53.7, 57.95], [54.2, 58.8], [56.0, 61.56], [59.2, 64.28], [59.7, 64.69], [64.2, 68.515], [64.7, 68.715], [67.9, 73.665], [69.2, 75.005], [69.9, 75.595], [70.6, 76.345], [71.7, 77.28], [72.2, 77.48], [72.6, 78.65], [76.2, 82.46], [77.7, 83.96]];
export const { unwarp, fwarp, rt } = creaWarp(WARP, END);

// mondi: [tempo, mondo, forza del lampo chiaro, durata del lampo]
//   lampadine (B1–B3) → piscina con la torta (B4) → impianto di riciclo (B5–B8) → deposito in Finlandia (B9–B10)
//   → mappa (B11–B12) → collina con la centrale (B13–B14)
export const SWITCH = [[13.0, 'pool', 1, 0.3], [19.5, 'plant', 1, 0.3], [42.0, 'depo', 1, 0.3], [54.0, 'map', 1, 0.3], [64.5, 'hill', 1, 0.3]];
export const START_WORLD = 'lamp';
