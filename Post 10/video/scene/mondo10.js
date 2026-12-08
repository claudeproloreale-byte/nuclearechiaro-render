// Puntata 10 — COLLINA con la centrale della libreria comune (B11–B12, 63,0–74,2): inquadratura larga e calma; il primo
// piano porta la bilancia dell'indovinello e poi il fusto del riciclo. Ultimo secondo e mezzo: paesaggio pulito.
import { track } from '/comune/base.js';
import { creaCentrale, CAM_WIDE } from '/comune/centrale.js';
import { END } from '../tempi.js';

export function creaMondo10() {
  const c = creaCentrale();
  const CAM = track([[63.0, [-1.6, 3.4, 9.0, -0.6, 2.6, -40]], [END, CAM_WIDE]]);
  return { scene: c.scene, camera: c.camera, aggiorna: (tn, t) => c.update(tn, CAM(t), 1) };
}
