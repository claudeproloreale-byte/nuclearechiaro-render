// Puntata 16 — "La fissione è stata capita a Natale" — MONTAGGIO. Scaletta: app di produzione, scalette/p16.
//  BOSCO (B1, B4, B6–B8): scene/bosco.js · ALBERGO (B2): scene/albergo.js · ATOMI (B3, B5): scene/atomi16.js + nucleo.js
//  primo piano: scene/primopiano16.js · mascotte: mascotte16.js · tempi: tempi.js (+ voce16.js, generato da audio/testo16.py)
import { THREE, clamp01, fadeMat } from '/comune/base.js';
import { creaMascotte } from '/comune/mascotte.js';
import { creaRenderer, creaPrimoPiano, creaPalco } from '/comune/palco.js';
import { END, SWITCH, START_WORLD } from './tempi.js';
import { creaBosco } from './scene/bosco.js';
import { creaAlbergo } from './scene/albergo.js';
import { creaAtomi16 } from './scene/atomi16.js';
import { creaPrimoPiano16 } from './scene/primopiano16.js';
import { posa, cappello } from './mascotte16.js';

await document.fonts.load('700 64px Poppins');
const renderer = creaRenderer(); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const MONDI = { bosco: creaBosco(renderer), albergo: creaAlbergo(), atomi: creaAtomi16() };
const { hud, hudCam } = creaPrimoPiano(), M = creaMascotte(hud); cappello(M);
const PP = creaPrimoPiano16(hud), S = creaPalco(renderer, hud, hudCam, MONDI.bosco.scene, MONDI.bosco.camera);
const mondo = t => { let w = START_WORLD; for (const [s, n] of SWITCH) if (t >= s) w = n; return w; };
const lampo = t => { let f = 0; for (const [s, , k, d] of SWITCH) f = Math.max(f, k * clamp01(1 - Math.abs(t - s) / d) ** 0.8); return f; };
fadeMat.blending = THREE.AdditiveBlending; fadeMat.color.set(0xfff6e4);   // lampo di luce, non un velo grigio
const cover = new URLSearchParams(location.search).get('cover') === '1';
window.renderFrame = function (t) {
  const w = MONDI[mondo(t)]; fadeMat.opacity = cover ? 0 : lampo(t); S.mondo(w.scene, w.camera); w.aggiorna(t); PP.aggiorna(t, cover);
  const s = posa(t); M.update(t, t, s); M.group.rotation.set(0, 0, s.rot); if (cover) M.group.visible = false;
  S.lampo.opacity = 0; S.inizio.opacity = 0; S.render();
};
window.DURATION = END; window.renderFrame(0); window.ready = true;
