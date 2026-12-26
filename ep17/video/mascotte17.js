// Puntata 17 — MASCOTTE: angolo basso standard; nella B16 indica il tasto Segui (a sinistra), saluta ed esce.
import { track, smooth, ramp, lerp, win } from '/comune/base.js';
import { CORNER, R0, WAVE, angoloBasso, creaLabiale, creaBlink } from '/comune/mascotte.js';
import LIP from './lip17.js';
import { B, P, EV, EXIT, END, SPEECH, T_SEGGIO, T_PODIO2 } from './tempi.js';
const lip = creaLabiale(SPEECH, LIP), blink = creaBlink(END), [ax, ay, as] = angoloBasso(CORNER, 100), m = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const smile = track([[0, 1], [B.b1[1], 0.8], [EV.piano0, 0.9], [EV.svanisce, 0.9], [EV.svanisce + 0.4, 0.2], [B.b5[0], 0.2], [EV.chernobyl, -0.5], [T_SEGGIO - 0.1, -0.4], [B.b6[0] + 0.3, 0.4], [B.b7[0], 0.4], [B.b8[0], 0.2], [EV.basta, -0.2], [B.b8[1], -0.3], [EV.riprova, 0.7], [EV.fukushima - 0.05, 0.5], [EV.fukushima + 0.3, -0.5], [B.b10[0], 0.3], [B.b11[0], 0.7], [EV.nessuna, 0.3], [B.b12[0], 0.7], [EV.accendersi, 0.9], [B.b15[0], 0.9], [EV.oggi, 0.5], [EV.zero, 0.2], [B.b16[0], 0.9], [END, 1]]);
const gaze = track([[0, [-0.2, 0.7]], [B.b1[1], [-0.5, 0.7]], [B.b16[0] - 0.2, [-0.5, 0.7]], [B.b16[0] + 0.1, [-0.8, 0]], [P('b16', 'verità'), [-0.7, 0]], [P('b16', 'nucleare'), [0, 0]], [END, [0, 0]]]);
export function posa(t) {
  const esce = smooth(ramp(t, EXIT, EXIT + 0.5)), festa = 1 - smooth(ramp(t, B.b1[1], B.b1[1] + 0.4)), indica = win(t, B.b16[0] - 0.1, P('b16', 'nucleare') - 0.05, 0.25), sal = win(t, P('b16', 'nucleare') - 0.05, EXIT + 0.6, 0.25);
  const stupore = Math.max(win(t, EV.piano0, EV.svanisce, 0.2), win(t, EV.chernobyl, EV.chernobyl + 1.4, 0.12), win(t, P('b7', 'nessuna'), P('b7', 'votava') - 0.2, 0.15), win(t, EV.basta, EV.basta + 0.9, 0.12), win(t, EV.fukushima, EV.fukushima + 1.0, 0.12), win(t, EV.zero - 0.1, EV.zero + 0.5, 0.12));
  let hl = m([-R0[0], R0[1], R0[2]], [-0.95, 0.95, 0.4], festa); hl = m(hl, [-1.75, 0.12 + 0.08 * Math.sin(t * 12), 0.3], indica);
  return { pos: [ax, ay + 0.07 * festa * Math.abs(Math.sin(t * 7)), as * (1 - esce)], lift: -0.3 * esce, visible: as * (1 - esce) > 0.004, lip: lip(t, t), gaze: gaze(t), blink: blink(t), smile: smile(t), browY: 0.07 + 0.09 * stupore, wide: 1 + 0.1 * stupore, handR: m(m(R0, [0.95, 0.95, 0.4], festa), WAVE, sal), handL: hl, wave: sal, point: 0 };
}
