// Puntata 14 — tempi comuni (secondi del VIDEO). Novità della 14: l'animazione è costruita direttamente sulla voce registrata
// (audio/voice_ep14.py → voce14.js), quindi non c'è WARP: tempo della scena = tempo del video.
// I tempi dei singoli eventi stanno nel file della scena che li usa e si agganciano alle parole con P('b2', 'tolta').
import { BATTUTE, PAROLE, EXIT, END } from './voce14.js';
import LIP14 from './lip14.js';
export { EXIT, END };
export const B = BATTUTE;
export const SPEECH = Object.values(B);
export const LIP = LIP14;
// inizio di una parola della battuta id (n = quale occorrenza, da 0); fine = true per la fine della parola
export function P(id, parola, n = 0, fine = false) {
  const l = PAROLE.filter(p => p[0] === id && p[1].toLowerCase() === parola.toLowerCase());
  if (!l[n]) throw new Error('parola non trovata: ' + id + ' ' + parola);
  return l[n][fine ? 3 : 2];
}
// mondi: [tempo, mondo, forza del lampo, durata del lampo]
//   stanza della risonanza (B1–B3) → dentro il corpo: molecole, protoni, magnete, onda radio (B3 fine – B9 «segnale»)
//   → di nuovo la stanza (B10 schermo, B11 rumore, B12 chiavi, B13 targhetta, B14 commenti)
export const T_DENTRO = 17.05, T_FUORI = 55.05;
export const SWITCH = [[T_DENTRO, 'corpo', 1, 0.35], [T_FUORI, 'stanza', 1, 0.35]];
export const START_WORLD = 'stanza';
