// Puntata 11 — COLLINA con la centrale della libreria comune (B13–B14, 64,5–77,7): inquadratura larga e calma; il primo
// piano porta le tre icone dell'indovinello. Ultimo secondo e mezzo: paesaggio pulito.
import { track } from '/comune/base.js';
import { creaCentrale, CAM_WIDE } from '/comune/centrale.js';

export function creaMondo11() {
  const c = creaCentrale();
  const CAM = track([[64.5, [-1.6, 3.4, 9.0, -0.6, 2.6, -40]], [77.7, CAM_WIDE]]);
  return { scene: c.scene, camera: c.camera, aggiorna: (tn, t) => c.update(tn, CAM(t), 1) };
}
