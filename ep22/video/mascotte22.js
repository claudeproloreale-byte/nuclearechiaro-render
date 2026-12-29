// Puntata 22 — MASCOTTE: angolo basso standard; durante le clip guarda il filmato (in alto a sinistra) e ascolta, senza commentare. B14: indica Segui, saluta ed esce.
import { track, smooth, ramp, lerp, win } from '/comune/base.js';
import { CORNER, R0, WAVE, angoloBasso, creaLabiale, creaBlink } from '/comune/mascotte.js';
import LIP from './lip22.js';
import { B, P, EV, CLIP, EXIT, END, SPEECH } from './tempi.js';
const lip = creaLabiale(SPEECH, LIP), blink = creaBlink(END), [ax, ay, as] = angoloBasso(CORNER, 100), m = (a, b, k) => a.map((v, i) => lerp(v, b[i], k)), CL = Object.values(CLIP);
const smile = track([[0, 0.8], [EV.imbuca, 0.9], [EV.ripensa - 0.2, 0.3], [EV.ripensa + 0.3, -0.2], [B.b2[0], 0.2], [B.b3[0], 0.4], [B.b4[0], 0.7], [CLIP.c3[0], 0.3], [EV.sparisce, 0.1], [CLIP.c4[0], 0.3], [EV.tutte, 0.9], [CLIP.c5[0], 0.4], [B.b8[0], 0.6], [B.b9[0], 0.5], [EV.uk, 0.8], [B.b11[0], 0.7], [EV.dati, 0.5], [B.b13[0], 0.4], [B.b14[0], 0.9], [END, 1]]);
export function posa(t) {
  const clip = CL.reduce((a, [q, z]) => Math.max(a, win(t, q - 0.35, z + 0.3, 0.3)), 0), esce = smooth(ramp(t, EXIT, EXIT + 0.5)), indica = win(t, B.b14[0] - 0.1, P('b14', 'nucleare') - 0.05, 0.25), sal = win(t, P('b14', 'nucleare') - 0.05, EXIT + 0.6, 0.25);
  const stupore = Math.max(win(t, EV.sparisce, EV.sparisce + 0.9, 0.12), win(t, EV.costosa, EV.costosa + 0.7, 0.12), win(t, EV.notte, EV.notte + 0.7, 0.12)); let hl = m([-R0[0], R0[1], R0[2]], [-1.75, 0.12 + 0.08 * Math.sin(t * 12), 0.3], indica);
  return { pos: [ax, ay, as * (1 - esce)], lift: -0.3 * esce, visible: as * (1 - esce) > 0.004, lip: lip(t, t), gaze: m(m([-0.45, 0.6], [-0.7, 1.0], clip), [-0.6, 0], Math.max(indica, sal * 0.4)), blink: blink(t), smile: smile(t), browY: 0.07 + 0.09 * stupore, wide: 1 + 0.1 * stupore, handR: m(R0, WAVE, sal), handL: hl, wave: sal, point: 0 };
}
