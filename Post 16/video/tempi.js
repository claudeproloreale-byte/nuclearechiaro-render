// Puntata 16 — tempi. Tutto si aggancia alle parole: P('b5', 'spaccare') = inizio della parola nel video.
// voce16.js è generato da audio/testo16.py (tempi stimati) o, con la registrazione, dai tempi veri: le scene si spostano da sole.
import { BATTUTE, PAROLE, EXIT, END } from './voce16.js';
export { EXIT, END };
export const B = BATTUTE, SPEECH = Object.values(B);
export function P(id, parola, n = 0, fine = false) {
  const l = PAROLE.filter(p => p[0] === id && p[1].toLowerCase() === parola.toLowerCase());
  if (!l[n]) throw new Error('parola non trovata: ' + id + ' ' + parola);
  return l[n][fine ? 3 : 2];
}
const fra = (a, b) => (B[a][1] + B[b][0]) / 2 + 0.1;
export const T_ALBERGO = fra('b1', 'b2'), T_ATOMI1 = fra('b2', 'b3'), T_BOSCO2 = fra('b3', 'b4'), T_ATOMI2 = fra('b4', 'b5'), T_BOSCO3 = fra('b5', 'b6');
export const SPACCA = P('b5', 'spaccare') + 0.12;
// [tempo, mondo, forza del lampo, durata]
export const SWITCH = [[T_ALBERGO, 'albergo', 1, 0.24], [T_ATOMI1, 'atomi', 1, 0.24], [T_BOSCO2, 'bosco', 1, 0.24], [T_ATOMI2, 'atomi', 1, 0.24], [T_BOSCO3, 'bosco', 1, 0.36]];
export const START_WORLD = 'bosco';
