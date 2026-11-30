// Puntata 9 — tempi comuni a tutto il video (secondi "di scaletta", bozza 1 dell'animazione dalla scaletta dell'app di
// produzione, scalette/p9 del 29/11/2026, versione 49). I tempi dei singoli eventi stanno nel file della scena che li usa.
import { creaWarp } from '/comune/base.js';

// battute (id della scaletta → [inizio, fine]), mezzo secondo di pausa fra una e l'altra, nell'ordine della scaletta
export const B = {
  b1: [0.5, 3.0], b2: [3.5, 9.5], b3: [10.0, 14.0], b4: [14.5, 21.5], b5: [22.0, 28.0], b8: [28.5, 35.5],
  b9: [36.0, 41.0], b10: [41.5, 45.5], b17: [46.0, 54.0], b11: [54.5, 62.5], b13: [63.0, 70.0], b14: [70.5, 75.5],
  b15: [76.0, 81.0], b16: [81.5, 83.9],
};
export const ORDINE = Object.keys(B);
// paesaggio pulito da EXIT alla fine
export const EXIT = 84.4, END = 85.9;
// labiale simulato finché non c'è la voce (la B1 «Le scorie nucleari NON sono così!» dura circa 2 s)
export const SPEECH = Object.values(B);
export const LIP = null;
// senza voce il tempo del video coincide con quello della scaletta
export const WARP = [[0, 0], [END, END]];
export const VIDEO_END = END;
export const { unwarp, fwarp, rt } = creaWarp(WARP, END);

// mondi: [tempo, mondo, forza del lampo chiaro, durata del lampo]
//   collina (B1–B2) → barrette nell'acqua (B2) → atomi dentro la pastiglia (B3–B5) → barrette (B8, torta)
//   → piscina del combustibile (B9–B10) → collina (B17–B16); sulla collina due lampi: via la centrale per le piscine, poi torna
export const SWITCH = [[5.7, 'rods', 1, 0.3], [11.2, 'atom', 1, 0.3], [28.6, 'rods', 1, 0.3], [36.0, 'pool', 1, 0.3], [46.0, 'world', 1, 0.3],
  [70.6, 'world', 1, 0.3], [76.6, 'world', 1, 0.3]];   // due lampi senza cambio di mondo: sparisce la centrale (piscine), torna accesa
export const START_WORLD = 'world';
