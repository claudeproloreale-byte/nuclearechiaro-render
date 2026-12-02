// Puntata 9 — tempi comuni a tutto il video (secondi "di scaletta", bozza 1 dell'animazione dalla scaletta dell'app di
// produzione, scalette/p9 del 29/11/2026, versione 49). I tempi dei singoli eventi stanno nel file della scena che li usa.
import { creaWarp } from '/comune/base.js';
import LIP9 from './lip9.js';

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
export const LIP = LIP9;   // labiale dalla voce vera (audio/voice_ep9.py), a 30 fps, letto con il tempo del video
// tabella WARP [[t scaletta, t video], ...] dalla voce dell'autore (02/12/2026, p9-voce-mejorada-v2.mp3, pause 0,85 s fra le battute;
// audio/voice_ep9.py -> audio/warp9.json)
export const WARP = [[0.0, 0.0], [0.5, 0.5], [3.0, 2.93], [3.5, 3.325], [3.85, 3.735], [7.5, 8.415], [9.5, 10.685], [10.0, 11.535], [14.0, 14.935], [14.5, 15.135], [15.75, 15.925], [21.5, 20.812], [22.0, 21.175], [22.2, 21.865], [28.0, 26.795], [28.5, 26.995], [30.6, 31.885], [35.5, 36.05], [36.0, 36.295], [41.0, 41.175], [41.5, 42.025], [45.5, 45.425], [46.0, 45.625], [48.0, 48.435], [50.4, 51.215], [52.1, 53.075], [54.0, 54.905], [54.5, 55.755], [59.0, 62.795], [61.4, 66.605], [62.5, 67.925], [63.0, 68.775], [64.6, 71.055], [68.2, 75.735], [68.9, 76.385], [69.5, 77.025], [70.0, 77.465], [70.5, 78.315], [75.5, 83.285], [76.0, 84.135], [81.0, 88.385], [81.5, 89.005], [82.3, 90.365], [84.4, 92.445], [85.9, 93.945]];
export const VIDEO_END = WARP[WARP.length - 1][1];   // durata del video con la voce
export const { unwarp, fwarp, rt } = creaWarp(WARP, END);

// mondi: [tempo, mondo, forza del lampo chiaro, durata del lampo]
//   collina (B1–B2) → barrette nell'acqua (B2) → atomi dentro la pastiglia (B3–B5) → barrette (B8, torta)
//   → piscina del combustibile (B9–B10) → collina (B17–B16); sulla collina due lampi: via la centrale per le piscine, poi torna
export const SWITCH = [[7.0, 'rods', 1, 0.3], [11.2, 'atom', 1, 0.3], [28.6, 'rods', 1, 0.3], [36.0, 'pool', 1, 0.3], [46.0, 'world', 1, 0.3]];   // v4: tolti i lampi delle piscine   // due lampi senza cambio di mondo: sparisce la centrale (piscine), torna accesa
export const START_WORLD = 'world';
