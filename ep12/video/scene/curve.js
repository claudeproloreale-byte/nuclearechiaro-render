// Puntata 12 — curve nel tempo comuni a più scene (secondi di scaletta): potenza del reattore (lancetta del primo piano e
// bagliore del combustibile), vapore nei canali, giri di turbina e pompe, inserimento delle barre di controllo, eventi.
import { track } from '/comune/base.js';

export const T_SPINA = 7.0, T_LID = 54.6, T_H2 = [58.4, 61.4];
export const potenza = track([[0, 0.3], [14.2, 0.3], [17.2, 0.62], [19.4, 0.62], [27.6, 0.5], [28.4, 0.5], [29.7, 0.04], [31.6, 0.04], [34.8, 0.13], [35.8, 0.14],
  [41.5, 0.14], [42.8, 0.42], [46.2, 0.48], [49.8, 0.7], [50.5, 0.72], [51.5, 1.0]]);
export const vuoto = track([[0, 0.12], [13.6, 0.12], [17.0, 0.6], [19.6, 0.6], [27.6, 0.12], [38.4, 0.12], [41.4, 0.12], [42.2, 0.7], [49.8, 0.85], [51.2, 1]]);   // v8: bolle che aumentano su «inizia a bollire maggiormente»
export const giri = track([[0, 1], [7.3, 1], [11.6, 0.4], [12.2, 0.4], [27.6, 1], [38.05, 1], [39.5, 0.28], [50, 0.25]]);   // v8: le pompe rallentano mentre sono inquadrate
// barre di controllo: gruppi che escono uno dopo l'altro nella B5 (0 = fuori, 1 = dentro); nella B7 scendono tutte insieme
// (lentamente: in 3,5 s fanno meno di metà corsa, la punta di grafite arriva in fondo al nocciolo)
export const inserimento = gruppo => {
  const resta = gruppo === 3 ? 0.4 : 0, t0 = 31.4 + gruppo * 0.85;
  return track([[0, 0.75], [t0, 0.75], [t0 + 0.9, resta], [46.3, resta], [49.8, resta + 0.45]]);
};
