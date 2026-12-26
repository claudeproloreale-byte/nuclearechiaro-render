// Puntata 17 — tempi. Tutto si aggancia alle parole: P('b5', 'Chernobyl') = inizio della parola nel video.
// voce17.js è generato da audio/testo17.py (tempi stimati) o, con la registrazione, dai tempi veri: le scene si spostano da sole.
import { BATTUTE, PAROLE, EXIT, END } from './voce17.js';
export { EXIT, END };
export const B = BATTUTE, SPEECH = Object.values(B);
export function P(id, parola, n = 0, fine = false) {
  const l = PAROLE.filter(p => p[0] === id && p[1].toLowerCase() === parola.toLowerCase());
  if (!l[n]) throw new Error('parola non trovata: ' + id + ' ' + parola);
  return l[n][fine ? 3 : 2];
}
const fra = (a, b) => (B[a][1] + B[b][0]) / 2;
export const T_ITALIA = fra('b2', 'b3'), T_SEGGIO = fra('b5', 'b6'), T_ITALIA2 = fra('b7', 'b8'), T_SEGGIO2 = fra('b11', 'b12');
// eventi usati da più scene
export const EV = {
  latina: P('b3', 'Latina') + 0.05, garigliano: P('b3', 'Garigliano') + 0.05, trino: P('b3', 'Trino') + 0.05,
  piano0: P('b4', 'altre') - 0.1, piano1: P('b4', 'centrali', 0, true) + 0.1, svanisce: P('b4', 'accende') - 0.35, caorso: P('b4', 'Caorso'),
  chernobyl: P('b5', 'esplode'),
  basta: P('b8', 'basta'), garOff: B.b8[0] - 0.1, spegni: [P('b8', 'chiudono'), P('b8', 'ultime')],
  riprova: P('b9', 'riproviamo') - 0.5, fukushima: P('b9', 'Fukushima'), rivota: P('b9', 'rivota') - 0.1, contro: P('b9', '94'),
  quindici: P('b10', '15'), francia: P('b10', 'Francia'), terzi: P('b10', 'due'),
  legge: P('b11', 'legge'), nessuna: P('b11', 'nessuna'), luogo: P('b11', 'nessun'),
};
// [tempo, mondo, forza del lampo, durata]
export const SWITCH = [[T_ITALIA, 'italia', 1, 0.24], [T_SEGGIO, 'seggio', 1, 0.24], [T_ITALIA2, 'italia', 1, 0.24], [T_SEGGIO2, 'seggio', 1, 0.24]];
export const START_WORLD = 'podio';
