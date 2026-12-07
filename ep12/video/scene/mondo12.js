// Puntata 12 — COLLINA con la centrale italiana della libreria comune (B13, 83,6–90,8): inquadratura larga e calma.
// La freccia verso i commenti sta nel primo piano; ultimo secondo e mezzo: paesaggio pulito.
import { track } from '/comune/base.js';
import { creaCentrale, CAM_WIDE } from '/comune/centrale.js';

export function creaMondo12() {
  const c = creaCentrale();
  const CAM = track([[83.6, [-1.6, 3.4, 9.0, -0.6, 2.6, -40]], [90.8, CAM_WIDE]]);
  return { scene: c.scene, camera: c.camera, aggiorna: (tn, t) => c.update(tn, CAM(t), 1) };
}
