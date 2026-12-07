// Puntata 11 — "Le scorie si possono riciclare? E il resto dove va?" — MONTAGGIO (bozza 1 dell'animazione, scaletta
// dell'app di produzione, scalette/p11 versione 1 dell'01/12/2026).
//  - LAMPADINE (B1–B3): scene/lampadine.js
//  - PISCINA del combustibile, sfondo della torta (B4): scene/piscina.js
//  - IMPIANTO DI RICICLO in sezione (B5–B8: cesoia, acido, separazione, MOX, vetro): scene/impianto.js
//  - DEPOSITO GEOLOGICO in Finlandia (B9–B10): scene/deposito.js
//  - MAPPA Italia–Francia–Gran Bretagna (B11–B12): scene/mappa.js
//  - COLLINA con la centrale (B13–B14): scene/mondo11.js
//  - PRIMO PIANO (bandiera, clessidra, Italia, torta, righelli del tempo, indovinello): scene/primopiano11.js
//  - modellini comuni: scene/oggetti.js · mascotte: mascotte11.js · tempi: tempi.js
import { clamp01, fadeMat } from '/comune/base.js';
import { creaMascotte } from '/comune/mascotte.js';
import { creaIcone } from '/comune/icone.js';
import { creaRenderer, creaPrimoPiano, creaPalco } from '/comune/palco.js';
import { WARP, unwarp, SWITCH, START_WORLD } from './tempi.js';
import { creaLampadine } from './scene/lampadine.js';
import { creaPiscina } from './scene/piscina.js';
import { creaImpianto } from './scene/impianto.js';
import { creaDeposito } from './scene/deposito.js';
import { creaMappa } from './scene/mappa.js';
import { creaMondo11 } from './scene/mondo11.js';
import { creaPrimoPiano11 } from './scene/primopiano11.js';
import { posa } from './mascotte11.js';

await document.fonts.load('700 64px Poppins');
const renderer = creaRenderer();
const MONDI = { lamp: creaLampadine(), pool: creaPiscina(), plant: creaImpianto(), depo: creaDeposito(), map: creaMappa(), hill: creaMondo11() };
const { hud, hudCam } = creaPrimoPiano();
const M = creaMascotte(hud);
const I = creaIcone(hud), PP = creaPrimoPiano11(I, hud);
const P = creaPalco(renderer, hud, hudCam, MONDI.lamp.scene, MONDI.lamp.camera);
const worldAt = t => { let w = START_WORLD; for (const [s, n] of SWITCH) if (t >= s) w = n; return w; };
const fadeAt = t => { let f = 0; for (const [s, , k, d] of SWITCH) f = Math.max(f, k * clamp01(1 - Math.abs(t - s) / d) ** 0.8); return f; };
window.WARP = WARP;
const q = new URLSearchParams(location.search), cover = q.get('cover') === '1';

window.renderFrame = function (tn) {
  const t = unwarp(tn), w = MONDI[worldAt(t)];
  fadeMat.opacity = cover ? 0 : fadeAt(t);
  P.mondo(w.scene, w.camera); w.aggiorna(tn, t);
  PP.aggiorna(cover ? -10 : t, tn);
  M.update(tn, t, posa(tn, cover ? -10 : t));
  P.lampo.opacity = PP.lampo(t);
  P.inizio.opacity = 0;   // niente dissolvenza iniziale: il primo fotogramma è già il gancio
  P.render();
};
window.DURATION = WARP[WARP.length - 1][1];
window.renderFrame(0);
window.ready = true;
