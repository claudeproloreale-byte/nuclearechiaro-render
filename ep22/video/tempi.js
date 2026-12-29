// Puntata 22 — tempi. Tutto si aggancia alle parole (audio/voce22.py). CLIP = finestre dei filmati dei politici, montati sopra da video/monta.py.
import { BATTUTE, PAROLE, CLIP, EXIT, END } from './voce22.js';
export { EXIT, END, CLIP };
export const B = BATTUTE, SPEECH = Object.values(B);
export function P(id, parola, n = 0, fine = false) {
  const l = PAROLE.filter(p => p[0] === id && p[1].toLowerCase() === parola.toLowerCase());
  if (!l[n]) throw new Error('parola non trovata: ' + id + ' ' + parola);
  return l[n][fine ? 3 : 2];
}
const fra = (a, b) => (B[a][1] + B[b][0]) / 2;
export const T_AULA = fra('b1', 'b2'), T_CANT = CLIP.c2[1] + 0.25, T_SMR = fra('b3', 'b4'), T_FUS = CLIP.c3[1] + 0.25, T_PRATO = CLIP.c4[1] + 0.25, T_EUR = fra('b9', 'b10'), T_CAMPO = fra('b10', 'b11'), T_SEGGIO2 = fra('b12', 'b13');
export const T_EUROPA = T_FUS;   // nome usato da scene/smr.js (fine dell'officina)
export const EV = {
  imbuca: P('b1', 'votato') + 0.25, ripensa: P('b1', 'perdendo') - 0.1, contro: P('b2', 'contro') - 0.1,
  anni0: P('b3', 'Finlandia'), anni1: P('b3', 'voluti'), motivo: P('b3', 'motivo'),
  pezzi: ['gli', 'tempi', 'dovrebbero', 'essere'].map(w => P('b4', w) + 0.15), completo: P('b4', 'ridotti') + 0.1,
  sparisce: P('b5', 'esista') - 0.05, solo: P('b5', 'fusione', 1) - 0.1, no: P('b5', 'no') - 0.1,
  rinn: P('b6', 'rinnovabili') - 0.3, tutte: P('b6', 'tutte') - 0.05,
  sicura: P('b8', 'Sicura'), pulita: P('b8', 'pulita'), costosa: P('b8', 'costosa'),
  cara: P('b9', 'cara') - 0.25, costante: P('b9', 'costante'), notte: P('b9', 'notte') - 0.35, nubi: P('b9', 'nelle') + 0.05,
  uk: P('b10', 'Inghilterra'), due: P('b10', 'due'), fi: P('b10', 'Finlandia'), verdi: P('b10', 'Verdi'),
  icone: ['Clima', 'lavoro', 'bollette'].map(w => P('b11', w) - 0.05), tre: P('b11', 'tutti') - 0.1,
  largo: P('b12', 'campo') - 0.5, dati: P('b12', 'dati') - 0.1, tutti: P('b12', 'tutti') - 0.05, scomodi: P('b12', 'scomodi') - 0.1, ricons: P('b12', 'riconsiderare'),
  alza: P('b13', 'votare') - 0.3, mano: P('b13', 'dovete'),
};
export const SWITCH = [[T_AULA, 'aula'], [T_CANT, 'cantiere'], [T_SMR, 'smr'], [T_FUS, 'fusione'], [T_PRATO, 'prato'], [T_EUR, 'europa'], [T_CAMPO, 'prato'], [T_SEGGIO2, 'seggio']].map(([t, n]) => [t, n, 1, 0.24]);
export const START_WORLD = 'seggio';
