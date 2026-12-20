// Puntata 14 — "La parola cancellata (risonanza magnetica)" — MONTAGGIO (v1 dell'animazione, scaletta dell'app
// scalette/p14, voce dell'autore del 14/12/2026: l'animazione segue direttamente i tempi della voce, niente WARP).
//  - STANZA della risonanza (B1–B3, B10–B14): scene/stanza.js (con la mascotte dentro il mondo)
//  - DENTRO IL CORPO: molecole, protone, calamita, campo di protoni, onda radio (B3 fine – B9): scene/corpo.js
//  - PRIMO PIANO: titolo, radiolina, protoni con gli occhietti, icone: scene/primopiano14.js
//  - mascotte del primo piano (solo dentro il corpo): mascotte14.js · tempi: tempi.js (+ voce14.js, lip14.js)
import { clamp01, fadeMat } from '/comune/base.js';
import { creaMascotte } from '/comune/mascotte.js';
import { creaIcone } from '/comune/icone.js';
import { creaRenderer, creaPrimoPiano, creaPalco } from '/comune/palco.js';
import { END, SWITCH, START_WORLD } from './tempi.js';
import { creaStanza } from './scene/stanza.js';
import { creaCorpo } from './scene/corpo.js';
import { creaPrimoPiano14 } from './scene/primopiano14.js';
import { posa } from './mascotte14.js';
import { WARP, END_VIDEO } from './warp14.js';
// v5: B1 e B2 registrate di nuovo (15/12). Le scene restano scritte sul tempo della voce vecchia (voce14.js = tempo di scena);
// WARP (da audio/warp14.py) porta il tempo del video tn al tempo di scena t, parola per parola. Il labiale (lip14.js) è già
// della voce nuova e si legge con tn.
const scena = tn => { if (tn <= WARP[0][0]) return tn; for (let i = 1; i < WARP.length; i++) if (tn <= WARP[i][0]) { const [a0, b0] = WARP[i - 1], [a1, b1] = WARP[i]; return b0 + (b1 - b0) * (tn - a0) / (a1 - a0); } const [a, b] = WARP[WARP.length - 1]; return b + tn - a; };

await document.fonts.load('700 64px Poppins');
const renderer = creaRenderer();
const MONDI = { stanza: creaStanza(renderer), corpo: creaCorpo() };
const { hud, hudCam } = creaPrimoPiano();
const M = creaMascotte(hud);
const I = creaIcone(hud), PP = creaPrimoPiano14(I, hud, M, () => MONDI.corpo.puntoAcqua());
const P = creaPalco(renderer, hud, hudCam, MONDI.stanza.scene, MONDI.stanza.camera);
const worldAt = t => { let w = START_WORLD; for (const [s, n] of SWITCH) if (t >= s) w = n; return w; };
const fadeAt = t => { let f = 0; for (const [s, , k, d] of SWITCH) f = Math.max(f, k * clamp01(1 - Math.abs(t - s) / d) ** 0.8); return f; };
const q = new URLSearchParams(location.search), cover = q.get('cover') === '1';

window.renderFrame = function (tn) {
  const t = scena(tn), w = MONDI[worldAt(t)];
  fadeMat.opacity = cover ? 0 : fadeAt(t);
  P.mondo(w.scene, w.camera); w.aggiorna(tn, t);
  PP.aggiorna(cover ? -10 : t, tn);
  const s = posa(tn, cover ? -10 : t);
  M.update(tn, t, s);
  M.group.rotation.set(0.12 * Math.sin(tn * 9) * s.barcolla, s.spin, 0.25 * Math.sin(tn * 7) * s.barcolla + 0.12 * Math.sin(tn * 6) * s.balla);
  P.lampo.opacity = 0;
  P.inizio.opacity = 0;   // niente dissolvenza iniziale: il primo fotogramma è già il gancio
  P.render();
};
window.DURATION = END_VIDEO;
window.renderFrame(0);
window.ready = true;
