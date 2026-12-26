// Puntata 17 — «L'Italia era terza al mondo nel nucleare» (storia del nucleare in Italia) — MONTAGGIO.
//  PODIO (B1–B2): scene/podio.js · ITALIA in rilievo (B3–B5, B8–B11): scene/italia.js · SEGGIO (B6–B7): scene/seggio.js
//  SMR che si monta (B12): scene/smr.js · EUROPA (B14): scene/italia.js · di nuovo il PODIO (B15–B16)
//  primo piano (titolo, contatore degli anni, schede): scene/primopiano17.js · mascotte: mascotte17.js · tempi: tempi.js
import { THREE, clamp01, fadeMat } from '/comune/base.js';
import { creaMascotte } from '/comune/mascotte.js';
import { creaRenderer, creaPrimoPiano, creaPalco } from '/comune/palco.js';
import { END, SWITCH, START_WORLD } from './tempi.js';
import { creaPodio } from './scene/podio.js';
import { creaItalia } from './scene/italia.js';
import { creaSeggio } from './scene/seggio.js';
import { creaSmr } from './scene/smr.js';
import { creaPrimoPiano17 } from './scene/primopiano17.js';
import { posa } from './mascotte17.js';

await document.fonts.load('700 64px Poppins');
const renderer = creaRenderer(); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const MONDI = { podio: creaPodio(), italia: creaItalia(), seggio: creaSeggio(), smr: creaSmr() };
const { hud, hudCam } = creaPrimoPiano(), M = creaMascotte(hud);
const PP = creaPrimoPiano17(hud, hudCam, MONDI), S = creaPalco(renderer, hud, hudCam, MONDI.podio.scene, MONDI.podio.camera);
const mondo = t => { let w = START_WORLD; for (const [s, n] of SWITCH) if (t >= s) w = n; return w; };
const lampo = t => { let f = 0; for (const [s, , k, d] of SWITCH) f = Math.max(f, k * clamp01(1 - Math.abs(t - s) / d) ** 0.8); return f; };
fadeMat.blending = THREE.AdditiveBlending; fadeMat.color.set(0xfff6e4);
const cover = new URLSearchParams(location.search).get('cover') === '1';
window.renderFrame = function (t) {
  const w = MONDI[mondo(t)]; fadeMat.opacity = cover ? 0 : lampo(t); S.mondo(w.scene, w.camera); w.aggiorna(t); PP.aggiorna(t, mondo(t), cover);
  const s = posa(t); M.update(t, t, s); M.group.rotation.set(0, 0, s.rot || 0); if (cover) M.group.visible = false;
  S.lampo.opacity = 0; S.inizio.opacity = 0; S.render();
};
window.DURATION = END; window.renderFrame(0); window.ready = true;
