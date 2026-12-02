// Puntata 9 — "Da dove arrivano le scorie?" — MONTAGGIO (bozza 1 dell'animazione, scaletta dell'app di produzione del 29/11/2026).
//  - COLLINA (B1–B2, B17–B16): centrale della libreria comune con fusti, rifiuti, omino e piscine olimpiche: scene/mondo9.js
//  - BARRETTE nell'acqua, pastiglia che esce (B2–B3, B8): scene/barrette.js
//  - ATOMI dentro la pastiglia: fissione, frammenti che restano e diventano radioattivi (B3–B5): scene/atomi9.js
//  - PISCINA del combustibile in sezione (B9–B10): scene/piscina.js
//  - PRIMO PIANO (torta, mattone, bilancia, ospedale, fabbrica, provette, fusto): scene/primopiano9.js
//  - modellini comuni alle scene (fusto, pastiglia, omino, rifiuti, simbolo): scene/oggetti.js
//  - mascotte: mascotte9.js; tempi comuni: tempi.js
import { clamp01, ramp, fadeMat } from '/comune/base.js';
import { creaMascotte } from '/comune/mascotte.js';
import { creaIcone } from '/comune/icone.js';
import { creaRenderer, creaPrimoPiano, creaPalco } from '/comune/palco.js';
import { WARP, unwarp, SWITCH, START_WORLD } from './tempi.js';
import { creaMondo9 } from './scene/mondo9.js';
import { creaBarrette } from './scene/barrette.js';
import { creaAtomi9 } from './scene/atomi9.js';
import { creaPiscina } from './scene/piscina.js';
import { creaPrimoPiano9 } from './scene/primopiano9.js';
import { posa } from './mascotte9.js';

await document.fonts.load('700 64px Poppins');
const renderer = creaRenderer();
const MONDI = { world: creaMondo9(), rods: creaBarrette(), atom: creaAtomi9(), pool: creaPiscina() };
const { hud, hudCam } = creaPrimoPiano();
const M = creaMascotte(hud);
const I = creaIcone(hud), PP = creaPrimoPiano9(I, hud);
const P = creaPalco(renderer, hud, hudCam, MONDI.world.scene, MONDI.world.camera);
const worldAt = t => { let w = START_WORLD; for (const [s, n] of SWITCH) if (t >= s) w = n; return w; };
const fadeAt = t => { let f = 0; for (const [s, , k, d] of SWITCH) f = Math.max(f, k * clamp01(1 - Math.abs(t - s) / d) ** 0.8); return f; };
window.WARP = WARP;
const cover = new URLSearchParams(location.search).get('cover') === '1';

window.renderFrame = function (tn) {
  const t = unwarp(tn), w = MONDI[worldAt(t)];
  fadeMat.opacity = fadeAt(t);
  P.mondo(w.scene, w.camera); w.aggiorna(tn, t);
  PP.aggiorna(cover ? -10 : t, tn);
  M.update(tn, t, posa(tn, cover ? -10 : t));
  P.lampo.opacity = PP.lampo(t);
  P.inizio.opacity = cover ? 0 : 1 - ramp(t, 0, 0.3);
  P.render();
};
window.DURATION = WARP[WARP.length - 1][1];
window.renderFrame(0);
window.ready = true;
