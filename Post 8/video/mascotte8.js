// Puntata 8 — espressioni e gesti della mascotte (bozza 1, tempi di scaletta). Senza saluto, come nelle puntate 5–7:
// compare nell'angolo con un piccolo "pop".
//   B1 su «non è fumo» sopracciglia alzate e dito alzato · B2 sorride · B3 pensierosa (guarda in alto a sinistra)
//   B7 annuisce · B14 soddisfatta · B15 indica i commenti, saluta, esce
import { track, backOut, smooth, ramp, win } from '/comune/base.js';
import { CORNER, R0, WAVE, POINT, creaLabiale, creaBlink } from '/comune/mascotte.js';
import { END, EXIT, SPEECH, LIP } from './tempi.js';

const DITO = [1.12, 0.62, 0.3];
// v6 (nota): con la mano sinistra indica la nuvola, in alto a sinistra
const L0 = [-R0[0], R0[1], R0[2]], NUVOLA = [-1.72, 0.98, 0.3];
const T_ = {
  smile: track([[0, 0.7], [0.6, 0.7], [0.9, 0.45], [3.1, 0.45], [3.6, 0.8], [6.0, 0.8], [6.5, 1], [10.0, 1], [10.6, 0.35], [14.4, 0.35], [15.0, 0.75], [75.8, 0.75], [76.6, 1], [END, 1]]),
  browY: track([[0, 0.07], [0.6, 0.07], [0.9, 0.15], [3.1, 0.15], [3.5, 0.07], [10.6, 0.07], [11.0, 0.11], [14.4, 0.11], [14.8, 0.07], [END, 0.07]]),
  gaze: track([[0, [-0.6, 0.6]], [0.6, [-0.6, 0.6]], [0.9, [-0.85, 0.9]], [3.1, [-0.85, 0.9]], [3.5, [-0.6, 0.6]], [10.5, [-0.6, 0.6]], [10.9, [-0.75, 0.85]], [14.3, [-0.75, 0.85]], [14.7, [-0.6, 0.6]], [81.5, [-0.6, 0.6]], [81.9, [0.85, 0.25]], [82.8, [0.85, 0.25]], [83.1, [0, 0]], [END, [0, 0]]]),
  handL: track([[0, L0], [0.6, L0], [0.95, NUVOLA], [3.1, NUVOLA], [3.5, L0], [END, L0]]),
  handR: track([[0, R0], [0.6, R0], [0.95, DITO], [3.1, DITO], [3.5, R0], [81.5, R0], [81.9, POINT], [82.8, POINT], [83.1, R0], [83.3, WAVE], [END, WAVE]]),
};
const lip = creaLabiale(SPEECH, LIP), blink = creaBlink(END);

export function posa(tn, t) {
  let [mx, my, ms] = CORNER;
  ms *= backOut(ramp(t, 0.2, 0.55)) * (1 - smooth(ramp(t, EXIT - 0.25, EXIT)));
  const g = T_.gaze(t), nod = win(t, 37.4, 39.6, 0.3);
  return {
    pos: [mx, my, ms], lift: smooth(ramp(t, EXIT - 0.4, EXIT)) * 0.08, visible: ms > 0.001 && t < EXIT,
    lip: lip(tn, t), gaze: [g[0], g[1] - nod * (0.35 + 0.35 * Math.sin(t * 7.5))], blink: blink(t), smile: T_.smile(t), browY: T_.browY(t),
    wide: 1 + 0.12 * win(t, 0.8, 3.2, 0.3),
    handR: T_.handR(t), handL: (h => [h[0] - win(t, 1.0, 3.0, 0.2) * Math.abs(Math.sin(t * 6.5)) * 0.1, h[1] + win(t, 1.0, 3.0, 0.2) * Math.abs(Math.sin(t * 6.5)) * 0.06, h[2]])(T_.handL(t)), wave: win(t, 83.3, 83.85, 0.15), point: win(t, 81.9, 82.8, 0.25) ,
  };
}
