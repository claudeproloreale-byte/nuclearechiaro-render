// Puntata 15, v8 — tempi: TUTTO è nel tempo del video, agganciato alle parole vere (audio/allinea.py). Niente più tabella WARP.
import { B, PAR, EXIT, END } from './voce.js';
import LIP from './labiale.js';
export { B, EXIT, END, LIP };
export const SPEECH = Object.values(B);
const k = w => w.toLowerCase().replace(/[^a-zàèéìòù0-9']/g, '');
export function P(id, parola, n = 0, fine = false) { const l = PAR.filter(p => p[0] === id && k(p[1]) === k(parola)); if (!l[n]) throw new Error('parola non trovata: ' + id + ' ' + parola); return l[n][fine ? 3 : 2]; }
// mondi: [inizio, nome, durata della dissolvenza scura]
export const SW = {
  corpoUmano: P('B3', 'dei') + 0.12,
  dentro: P('B4', 'nucleo') + 0.28,
  mag: P('B7', 'Ma') - 0.08,        // v13: «il magnete della macchina… più forte di quello della Terra» si vede nella stanza
  campo: P('B7', 'ne') - 0.16,      // v13: ritorno fra i protoni, i poli arrivano e «ne fa allineare qualcuno»
  segnale: P('B9', 'Il') - 0.12,
  stanza: B.B11[0] - 0.5,
};
export const MONDI_T = [[-1, 'stanza', 0], [SW.corpoUmano, 'uomo', 0.3], [SW.dentro, 'corpo', 0.17], [SW.mag, 'stanza', 0.14], [SW.campo, 'corpo', 0.14], [SW.segnale, 'uomo', 0.17], [SW.stanza, 'stanza', 0.28]];
