// Puntata 10 — "Perché le radiazioni possono fare male?" — MONTAGGIO (bozza 1 dell'animazione, scaletta dell'app di
// produzione, scalette/p10 versione 2 del 30/11/2026).
//  - DNA e CELLULA (B1–B5, B6): scene/dna.js
//  - PRATO senza centrale (B5 «1000 millisievert», B7 asta delle dosi): scene/prato.js
//  - PISCINA del combustibile (B8–B9): scene/piscina.js
//  - ATOMI dentro la pastiglia usata che si calmano (B10): scene/atomi10.js
//  - COLLINA con la centrale (B11–B12): scene/mondo10.js
//  - PRIMO PIANO (bilance, asta delle dosi, scudi, fusto del riciclo): scene/primopiano10.js
//  - modellini comuni (fusto, omino): scene/oggetti.js · mascotte: mascotte10.js · tempi: tempi.js
import { clamp01, fadeMat } from '/comune/base.js';
import { creaMascotte } from '/comune/mascotte.js';
import { creaIcone } from '/comune/icone.js';
import { creaRenderer, creaPrimoPiano, creaPalco } from '/comune/palco.js';
import { WARP, unwarp, SWITCH, START_WORLD } from './tempi.js';
import { creaDNA } from './scene/dna.js';
import { creaPrato } from './scene/prato.js';
import { creaPiscina } from './scene/piscina.js';
import { creaAtomi10 } from './scene/atomi10.js';
import { creaMondo10 } from './scene/mondo10.js';
import { creaPrimoPiano10 } from './scene/primopiano10.js';
import { posa } from './mascotte10.js';

await document.fonts.load('700 64px Poppins');
const renderer = creaRenderer();
const MONDI = { dna: creaDNA(), world: null, pool: creaPiscina(), atom: creaAtomi10(), hill: creaMondo10(), prato: creaPrato() };
// «world» nei SWITCH: prima della B11 è il prato, dopo è la collina con la centrale
const { hud, hudCam } = creaPrimoPiano();
const M = creaMascotte(hud);
const I = creaIcone(hud), PP = creaPrimoPiano10(I, hud);
const P = creaPalco(renderer, hud, hudCam, MONDI.dna.scene, MONDI.dna.camera);
const worldAt = t => { let w = START_WORLD; for (const [s, n] of SWITCH) if (t >= s) w = n; return w === 'world' ? (t < 60 ? 'prato' : 'hill') : w; };
const fadeAt = t => { let f = 0; for (const [s, , k, d] of SWITCH) f = Math.max(f, k * clamp01(1 - Math.abs(t - s) / d) ** 0.8); return f; };
window.WARP = WARP;
const cover = new URLSearchParams(location.search).get('cover') === '1';

window.renderFrame = function (tn) {
  const t = unwarp(tn), w = MONDI[worldAt(t)];
  fadeMat.opacity = fadeAt(t);
  P.mondo(w.scene, w.camera); w.aggiorna(tn, t);
  PP.aggiorna(cover ? -10 : t, tn);
  { const ps = posa(tn, cover ? -10 : t); if (cover) ps.visible = false; M.update(tn, t, ps); }   // copertina: senza mascotte (in questa puntata c'è già nel primo fotogramma)
  P.lampo.opacity = PP.lampo(t);
  P.inizio.opacity = 0;   // niente dissolvenza iniziale: il primo fotogramma è già il gancio
  P.render();
};
window.DURATION = WARP[WARP.length - 1][1];
window.renderFrame(0);
window.ready = true;
