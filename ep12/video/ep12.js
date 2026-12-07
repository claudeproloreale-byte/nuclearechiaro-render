// Puntata 12 — "Chernobyl, parte 1: cosa è successo?" — MONTAGGIO (bozza 1 dell'animazione, scaletta dell'app di
// produzione, scalette/p12 versione 5 del 07/12/2026). PUNTATA SENZA MASCOTTE (scelta dell'autore).
//  - NOTTE, centrale di Chernobyl (B1; B9–B10 dopo le esplosioni): scene/notte.js
//  - SALA CONTROLLO (orologio 1:20 e 1:23, pulsante di emergenza): scene/sala.js
//  - IMPIANTO RBMK in sezione (B2–B3, B5–B9): scene/impianto.js
//  - ATOMI con lo xeno (B4): scene/atomi12.js
//  - PRIPYAT (B11): scene/pripyat.js · MAPPAMONDO (B12): scene/globo.js · COLLINA con la centrale italiana (B13): scene/mondo12.js
//  - PRIMO PIANO (titolo, lancette, contatore, anello, orologio, freccia, lampi): scene/primopiano12.js · tempi: tempi.js
import { clamp01, fadeMat } from '/comune/base.js';
import { creaIcone } from '/comune/icone.js';
import { creaRenderer, creaPrimoPiano, creaPalco } from '/comune/palco.js';
import { WARP, unwarp, SWITCH, START_WORLD } from './tempi.js';
import { creaNotte } from './scene/notte.js';
import { creaSala } from './scene/sala.js';
import { creaRbmk } from './scene/rbmk.js';
import { creaTurbina } from './scene/turbina.js';
import { creaAtomi12 } from './scene/atomi12.js';
import { creaPripyat } from './scene/pripyat.js';
import { creaGlobo } from './scene/globo.js';
import { creaMondo12 } from './scene/mondo12.js';
import { creaPrimoPiano12 } from './scene/primopiano12.js';

await document.fonts.load('700 64px Poppins');
const renderer = creaRenderer(); renderer.localClippingEnabled = true;
const MONDI = { notte: creaNotte(), sala: creaSala(renderer), imp: creaRbmk(renderer), turb: creaTurbina(renderer), atomi: creaAtomi12(), prip: creaPripyat(), globo: creaGlobo(), collina: creaMondo12() };
const { hud, hudCam } = creaPrimoPiano();
const I = creaIcone(hud), PP = creaPrimoPiano12(I, hud);
const P = creaPalco(renderer, hud, hudCam, MONDI.notte.scene, MONDI.notte.camera);
const worldAt = t => { let w = START_WORLD; for (const [s, n] of SWITCH) if (t >= s) w = n; return w; };
const fadeAt = t => { let f = 0; for (const [s, , k, d] of SWITCH) f = Math.max(f, k * clamp01(1 - Math.abs(t - s) / d) ** 0.8); return f; };
window.WARP = WARP;
const q = new URLSearchParams(location.search), cover = q.get('cover') === '1';

window.renderFrame = function (tn) {
  const t = unwarp(tn), w = MONDI[worldAt(t)];
  fadeMat.opacity = cover ? 0 : fadeAt(t);
  P.mondo(w.scene, w.camera); w.aggiorna(tn, t);
  PP.aggiorna(cover ? -10 : t, tn);
  P.lampo.opacity = PP.lampo(t);
  P.inizio.opacity = 0;   // niente dissolvenza iniziale: il primo fotogramma è già il gancio (la scritta)
  P.render();
};
window.DURATION = WARP[WARP.length - 1][1];
window.renderFrame(0);
window.ready = true;
