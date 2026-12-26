// Puntata 17 — MASCOTTE: angolo basso standard; nella B12 va accanto all'urna, indica i commenti, saluta ed esce.
import { track, smooth, ramp, lerp, win } from '/comune/base.js';
import { CORNER, R0, WAVE, POINT, angoloBasso, creaLabiale, creaBlink } from '/comune/mascotte.js';
import { B, P, EV, EXIT, END, SPEECH, T_ITALIA, T_SEGGIO, T_ITALIA2, T_SEGGIO2 } from './tempi.js';
const lip = creaLabiale(SPEECH), blink = creaBlink(END), [ax, ay, as] = angoloBasso(CORNER, 100), BIG = [-0.86, -0.98, 0.33], m = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const smile = track([[0, 1], [B.b1[1], 0.8], [EV.piano0, 0.9], [EV.svanisce, 0.9], [EV.svanisce + 0.4, 0.2], [B.b5[0], 0.2], [EV.chernobyl, -0.5], [T_SEGGIO - 0.1, -0.4], [B.b6[0] + 0.3, 0.4], [B.b7[0], 0.4], [B.b8[0], 0.2], [EV.basta, -0.2], [B.b8[1], -0.3], [EV.riprova, 0.7], [EV.fukushima, 0.5], [EV.fukushima + 0.3, -0.5], [B.b10[0], 0.3], [B.b11[0], 0.7], [EV.nessuna, 0.4], [B.b12[0], 0.9], [END, 1]]);
const gaze = track([[0, [-0.2, 0.7]], [B.b1[1], [-0.5, 0.7]], [T_SEGGIO2 - 0.2, [-0.5, 0.75]], [T_SEGGIO2 + 0.2, [0, 0]], [P('b12', 'oggi'), [0, 0]], [P('b12', 'cosa'), [0.6, 0.7]], [B.b12[1] - 1.6, [0.6, 0.6]], [B.b12[1] - 1.2, [0.7, 0]], [B.b12[1], [0, 0]], [END, [0, 0]]]);
export function posa(t) {
  const g = smooth(ramp(t, T_SEGGIO2 - 0.02, T_SEGGIO2 + 0.55)), [x, y, s] = m([ax, ay, as], BIG, g), salto = 0.35 * Math.sin(g * Math.PI), esce = smooth(ramp(t, EXIT, EXIT + 0.5)), com = P('b12', 'Scrivimelo');
  const stupore = Math.max(win(t, EV.piano0, EV.svanisce, 0.2), win(t, EV.chernobyl, EV.chernobyl + 1.6, 0.12), win(t, P('b7', 'nessuno'), P('b7', 'votava') - 0.2, 0.15), win(t, EV.basta, EV.basta + 0.9, 0.12), win(t, EV.fukushima, EV.fukushima + 1.2, 0.12)), indica = win(t, com - 0.1, EXIT - 0.1, 0.25), festa = 1 - smooth(ramp(t, B.b1[1], B.b1[1] + 0.4)), sal = win(t, EXIT - 0.15, EXIT + 0.7, 0.2);
  let hr = m(R0, [0.95, 0.95, 0.4], festa); hr = m(hr, POINT, indica); hr = m(hr, WAVE, sal);
  return { pos: [x, y + salto + 0.07 * festa * Math.abs(Math.sin(t * 7)), s * (1 - esce)], lift: -0.35 * esce, visible: s * (1 - esce) > 0.004, lip: lip(t, t), gaze: gaze(t), blink: blink(t), smile: smile(t), browY: 0.07 + 0.09 * stupore, wide: 1 + 0.1 * stupore, handR: hr, handL: m([-R0[0], R0[1], R0[2]], [-0.95, 0.95, 0.4], festa), wave: sal, point: indica };
}
