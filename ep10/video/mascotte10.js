// Puntata 10 — espressioni e gesti della mascotte (bozza 1, tempi di scaletta). Senza saluto: è già nell'angolo nel primo
// fotogramma (gancio). B1 occhi spalancati · B2 sorride · B3 pensierosa, mano al mento · B4 occhi grandi sul colpo
// · B5 preoccupata · B8 seria (sopracciglia decise) · B10 sorride sollevata · B11 sorniona · B12 indica i commenti, saluta, esce.
import { track, smooth, ramp, win } from '/comune/base.js';
import { CORNER, R0, WAVE, POINT, angoloBasso, creaLabiale, creaBlink } from '/comune/mascotte.js';
import { END, EXIT, SPEECH, LIP } from './tempi.js';

const MENTO = [0.5, -0.82, 0.75];
const T_ = {
  smile: track([[0, 0.25], [3.9, 0.25], [4.6, 0.9], [8.6, 0.9], [9.0, 0.35], [12.3, 0.35], [12.8, 0.6], [21.8, 0.6], [22.4, 0.1], [29.4, 0.1], [29.8, 0.3], [35.8, 0.3], [36.3, 0.6], [43.5, 0.6], [43.9, 0.2], [50.5, 0.2], [51.0, 0.75], [55.6, 0.75], [56.2, 1.0], [62.9, 1.0], [63.3, 0.8], [END, 0.9]]),
  browY: track([[0, 0.11], [3.8, 0.11], [4.3, 0.07], [43.8, 0.07], [44.1, 0.15], [50.4, 0.15], [50.7, 0.07], [63.3, 0.07], [63.6, 0.1], [68.8, 0.1], [69.1, 0.07], [END, 0.07]]),
  gaze: track([[0, [-0.5, 0.5]], [8.7, [-0.5, 0.5]], [9.1, [-0.75, 0.85]], [12.2, [-0.75, 0.85]], [12.6, [-0.6, 0.5]], [63.2, [-0.6, 0.5]], [63.6, [-0.2, 0.7]], [68.9, [-0.2, 0.7]], [69.5, [0.85, 0.25]], [71.2, [0.85, 0.25]], [71.5, [0, 0]], [END, [0, 0]]]),
  handR: track([[0, R0], [8.9, R0], [9.3, MENTO], [12.1, MENTO], [12.5, R0], [69.5, R0], [69.9, POINT], [71.1, POINT], [71.4, WAVE], [END, WAVE]]),
};
const lip = creaLabiale(SPEECH, LIP), blink = creaBlink(END);

export function posa(tn, t) {
  // standard dalla puntata 9 (comune/mascotte.js): finita la prima battuta scende all'altezza del tasto «Segui» e si rimpicciolisce un po'
  let [mx, my, ms] = angoloBasso(CORNER, t, 3.7, 4.4);
  ms *= 1 - smooth(ramp(t, EXIT - 0.25, EXIT));
  const g = T_.gaze(t);
  return {
    pos: [mx, my, ms], lift: smooth(ramp(t, EXIT - 0.4, EXIT)) * 0.08, visible: ms > 0.001 && t < EXIT,
    lip: lip(tn, t), gaze: g, blink: t < 0.3 ? 0 : blink(t), smile: T_.smile(t), browY: T_.browY(t),
    wide: 1 + 0.08 * win(t, 2.2, 3.6, 0.3) +   /* v4: occhi normali in apertura, appena più aperti su «rompe» */ 0.15 * win(t, 16.4, 17.6, 0.25) + 0.08 * win(t, 22.3, 26.0, 0.3),
    handR: T_.handR(t), wave: win(t, 71.5, 72.3, 0.15), point: win(t, 69.9, 71.1, 0.25),
  };
}
