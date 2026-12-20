// Puntata 14 — mascotte del PRIMO PIANO: c'è solo mentre siamo dentro il corpo (dal lampo della B3 a quello della B10).
// Nelle scene della stanza la mascotte è un'altra, dentro il mondo (scene/stanza.js), così entra davvero nel tubo.
//   B3–B5 nell'angolo (posizione standard bassa), curiosa sulla radiolina · B6 grande al centro con il suo ago: gira come
//   una trottola e perde l'equilibrio, poi torna nell'angolo · B7 a bocca aperta su «bastano» · B9 balla con la radio.
import { track, smooth, ramp, win } from '/comune/base.js';
import { CORNER, R0, angoloBasso, creaLabiale, creaBlink } from '/comune/mascotte.js';
import { B, P, END, SPEECH, LIP, T_DENTRO, T_FUORI } from './tempi.js';

const [cx, cy, cs] = angoloBasso(CORNER, 100);
const GRANDE = [0, -0.35, 0.5];
const pos = track([[T_DENTRO, [cx, cy, cs]], [B.b5[0] - 0.55, [cx, cy, cs]], [B.b5[0] - 0.05, GRANDE], [B.b5[1] + 0.15, GRANDE], [B.b5[1] + 0.7, [cx, cy, cs]], [END, [cx, cy, cs]]]);
const T_ = {
  smile: track([[0, 0.6], [P('b3', 'radio'), 0.6], [P('b3', 'radio') + 0.3, 0.35], [B.b4[0] + 0.5, 0.6], [B.b5[0], 0.9], [B.b5[1] + 0.5, 0.6], [P('b6', 'bastano'), 0.6], [P('b6', 'bastano') + 0.2, 0.15], [B.b7[0] + 0.6, 0.15], [B.b7[0] + 1.0, 0.6], [P('mxnpugll7c6os4', 'Il'), 0.9], [END, 0.9]]),
  gaze: track([[0, [-0.5, 0.6]], [P('b3', 'radio'), [-0.5, 0.6]], [P('b3', 'radio') + 0.3, [-0.85, 0.8]], [B.b4[0] + 0.5, [-0.85, 0.8]], [B.b4[0] + 0.9, [-0.5, 0.6]],
    [B.b5[0] - 0.3, [-0.5, 0.6]], [B.b5[0], [0, 0]], [B.b5[1] + 0.4, [0, 0]], [B.b5[1] + 0.7, [-0.5, 0.6]], [P('mxnpugll7c6os4', 'Il') - 0.2, [-0.5, 0.6]], [P('mxnpugll7c6os4', 'Il'), [-0.55, 0.9]], [END, [-0.55, 0.9]]]),
};
const lip = creaLabiale(SPEECH, LIP), blink = creaBlink(END);
const AGO = [1.3, 0.25, 0.4];   // braccio aperto, fiero della sua freccia

export function posa(tn, t) {
  const [mx, my, ms] = pos(t);
  const dentro = t > T_DENTRO && t < T_FUORI;
  const vis = smooth(ramp(t, T_DENTRO + 0.05, T_DENTRO + 0.4)) * (1 - smooth(ramp(t, T_FUORI - 0.35, T_FUORI)));
  const balla = win(t, P('mxnpugll7c6os4', 'Il'), T_FUORI, 0.3);
  return {
    pos: [mx, my + 0.05 * balla * Math.abs(Math.sin(tn * 6)), ms * vis], lift: 0, visible: dentro && vis > 0.01,
    lip: lip(tn, t), gaze: T_.gaze(t), blink: blink(t), smile: T_.smile(t), browY: 0.07 + 0.08 * win(t, P('b6', 'bastano'), B.b7[0] + 0.8, 0.2),
    wide: 1 + 0.08 * win(t, P('b6', 'bastano'), B.b7[0] + 0.8, 0.2) + 0.05 * win(t, P('b3', 'radio'), B.b4[0] + 0.6, 0.2),
    handR: t > B.b5[0] - 0.3 && t < B.b5[1] + 0.4 ? AGO : R0, wave: 0, point: 0,
    // giro da trottola e perdita d'equilibrio (B6)
    spin: 6.283 * smooth(ramp(t, P('b5', 'neutroni') - 0.1, P('b5', 'uno', 0, true) - 0.1)), barcolla: win(t, P('b5', 'hanno'), B.b5[1] + 0.6, 0.2), balla,
  };
}
