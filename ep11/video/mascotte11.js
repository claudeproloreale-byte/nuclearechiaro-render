// Puntata 11 — espressioni e gesti della mascotte (bozza 1, tempi di scaletta). Senza saluto: è già nell'angolo nel primo
// fotogramma (gancio). B1 occhi spalancati · B2 sorride, annuisce · B3 pensierosa, mano al mento · B4–B7 attenta
// · B8 seria, poi sorride · B9–B10 sorride · B11 sorpresa (occhi grandi, sopracciglia su) · B12 seria · B13 sorniona
// · B14 indica i commenti, saluta, esce.
import { track, smooth, ramp, win } from '/comune/base.js';
import { CORNER, R0, WAVE, POINT, angoloBasso, creaLabiale, creaBlink } from '/comune/mascotte.js';
import { END, EXIT, SPEECH, LIP } from './tempi.js';

const MENTO = [0.5, -0.82, 0.75];
const T_ = {
  smile: track([[0, 0.45], [2.8, 0.45], [3.3, 0.85], [7.9, 0.85], [8.3, 0.3], [12.7, 0.3], [13.1, 0.55], [35.2, 0.55], [35.6, 0.2], [38.6, 0.2], [39.2, 0.75], [54.0, 0.75], [54.3, 0.5], [59.3, 0.5], [59.8, 0.2], [64.3, 0.2], [64.8, 0.8], [END, 0.9]]),
  browY: track([[0, 0.12], [2.7, 0.12], [3.1, 0.07], [35.3, 0.07], [35.6, 0.14], [38.6, 0.14], [39.0, 0.07], [54.2, 0.07], [54.4, 0.16], [56.4, 0.16], [56.8, 0.07], [64.8, 0.07], [65.1, 0.1], [71.6, 0.1], [72.0, 0.07], [END, 0.07]]),
  gaze: track([[0, [-0.5, 0.6]], [8.2, [-0.5, 0.6]], [8.6, [-0.75, 0.85]], [12.6, [-0.75, 0.85]], [13.0, [-0.6, 0.55]], [64.7, [-0.6, 0.55]], [65.1, [-0.2, 0.75]], [71.7, [-0.2, 0.75]], [72.2, [0.85, 0.25]], [73.8, [0.85, 0.25]], [74.2, [-0.5, 0.6]], [75.4, [-0.5, 0.6]], [75.7, [0, 0]], [END, [0, 0]]]),
  handR: track([[0, R0], [8.4, R0], [8.8, MENTO], [12.5, MENTO], [12.9, R0], [72.2, R0], [72.6, POINT], [73.7, POINT], [74.1, R0], [75.3, R0], [75.5, WAVE], [END, WAVE]]),
};
const lip = creaLabiale(SPEECH, LIP), blink = creaBlink(END);

export function posa(tn, t) {
  // standard dalla puntata 9: finita la B1 scende all'altezza del tasto «Segui» e si rimpicciolisce del 15%
  let [mx, my, ms] = angoloBasso(CORNER, t, 2.75, 3.4);
  ms *= 1 - smooth(ramp(t, EXIT - 0.25, EXIT));
  const g = T_.gaze(t);
  // annuisce su «Non scherzo» (B2)
  const nod = 0.25 * win(t, 3.3, 4.3, 0.2) * Math.sin((t - 3.3) * 12);
  return {
    pos: [mx, my, ms], lift: smooth(ramp(t, EXIT - 0.4, EXIT)) * 0.08, visible: t > -5 && ms > 0.001 && t < EXIT,
    lip: lip(tn, t), gaze: [g[0], g[1] + nod], blink: t < 0.3 ? 0 : blink(t), smile: T_.smile(t), browY: T_.browY(t),
    wide: 1 + 0.22 * win(t, -1, 2.9, 0.3) + 0.2 * win(t, 54.2, 56.6, 0.25),
    handR: T_.handR(t), wave: win(t, 75.5, 76.1, 0.15), point: win(t, 72.6, 73.7, 0.25),
  };
}
