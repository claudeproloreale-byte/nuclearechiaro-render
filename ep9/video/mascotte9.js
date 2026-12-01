// Puntata 9 — espressioni e gesti della mascotte (bozza 1, tempi di scaletta). Senza saluto, come nelle puntate 5–8:
// compare nell'angolo con un piccolo "pop".
//   B1 dito alzato e sopracciglia decise (v7: dito alzato fino a «E invece no», su «no» scuote il dito e annuisce) · B4 occhi grandi sulla fissione · B10 sorride (l'acqua protegge)
//   piscina (36–45,8): più in alto · B15 pensierosa (guarda in alto a sinistra, sorriso giù) · B16 indica i commenti, saluta, esce
import { track, backOut, smooth, ramp, win } from '/comune/base.js';
import { CORNER, R0, WAVE, POINT, creaLabiale, creaBlink } from '/comune/mascotte.js';
import { END, EXIT, SPEECH, LIP } from './tempi.js';

const DITO = [1.12, 0.62, 0.3];
const T_ = {
  smile: track([[0, 0.7], [0.5, 0.7], [0.8, 0.3], [4.3, 0.3], [4.8, 0.8], [43.0, 0.8], [43.5, 1], [45.5, 1], [46.0, 0.8], [76.6, 0.8], [77.1, 0.35], [80.8, 0.35], [81.3, 0.85], [END, 1]]),
  browY: track([[0, 0.07], [0.5, 0.07], [0.8, 0.15], [4.3, 0.15], [4.7, 0.07], [76.6, 0.07], [77.1, 0.11], [80.8, 0.11], [81.2, 0.07], [END, 0.07]]),
  gaze: track([[0, [-0.6, 0.6]], [76.6, [-0.6, 0.6]], [77.1, [-0.8, 0.9]], [80.8, [-0.8, 0.9]], [81.2, [-0.6, 0.6]], [81.9, [-0.6, 0.6]], [82.3, [0.85, 0.25]], [83.2, [0.85, 0.25]], [83.5, [0, 0]], [END, [0, 0]]]),
  handR: track([[0, R0], [0.5, R0], [0.85, DITO], [4.3, DITO], [4.7, R0], [81.9, R0], [82.3, POINT], [83.2, POINT], [83.5, R0], [83.7, WAVE], [END, WAVE]]),
};
const lip = creaLabiale(SPEECH, LIP), blink = creaBlink(END);

export function posa(tn, t) {
  let [mx, my, ms] = CORNER;
  // nella piscina (B7–B8) la mascotte sale un po', per non coprire la rastrelliera (nota dell'autore sulla v1)
  // v10 (prova chiesta dall'autore, per un video meno infantile): dopo la prima battuta la mascotte scende all'altezza del tasto
  //      «Segui» (circa 87% dell'altezza) e si rimpicciolisce un po'; così non serve più alzarla nella piscina
  const giu = smooth(ramp(t, 3.0, 3.7));
  my -= 1.0 * giu; ms *= 1 - 0.15 * giu;
  ms *= backOut(ramp(t, 0.2, 0.55)) * (1 - smooth(ramp(t, EXIT - 0.25, EXIT)));
  const g = T_.gaze(t), nod = win(t, 3.6, 4.3, 0.15);
  return {
    pos: [mx, my, ms], lift: smooth(ramp(t, EXIT - 0.4, EXIT)) * 0.08, visible: ms > 0.001 && t < EXIT,
    lip: lip(tn, t), gaze: [g[0], g[1] - nod * 0.35 * Math.sin((t - 3.6) * 9)], blink: blink(t), smile: T_.smile(t), browY: T_.browY(t),
    wide: 1 + 0.12 * win(t, 0.7, 4.3, 0.3) + 0.15 * win(t, 15.6, 17.4, 0.3),
    handR: (h => [h[0], h[1] + win(t, 3.5, 4.4, 0.2) * Math.abs(Math.sin(t * 6.5)) * 0.06, h[2]])(T_.handR(t)),
    wave: win(t, 83.7, 84.25, 0.15), point: win(t, 82.3, 83.2, 0.25),
  };
}
