// Puntata 13 — "Chernobyl, parte 2: e dopo?" — MONTAGGIO (v3, revisione dell'autore sulla v2). PUNTATA SENZA MASCOTTE
// (scelta dell'autore), tono cupo come la 12. La parata di Kiev (vecchia B4) è stata tolta: le scene sono chiamate con i
// tempi vecchi (vecchio(t) in tempi.js).
//  - SECONDA ESPLOSIONE, accelerata, in apertura (B1): scene/notte12.js (copia della scena della 12)
//  - CENTRALE OGGI con l'arco del nuovo confinamento (B13): scene/centrale13.js, { oggi: true }
//  - CENTRALE che brucia (B1), elicotteri (B5), liquidatori e sarcofago (B6): scene/centrale13.js
//  - MAPPA D'EUROPA (B2 Forsmark, B8 la nube, B9 l'Italia): scene/europa.js · PORTALE di Forsmark (B2): scene/forsmark.js
//  - TELEVISORE (B3): scene/tv.js · ZONA dei 30 km (B7): scene/zona.js (scene/kiev.js resta, non usata)
//  - PRATO sotto la pioggia (B8): scene/prato.js · MERCATO (B9): scene/mercato.js · CANDELE (B11): scene/candele.js
//  - PRIPYAT oggi (B12): scene/pripyat.js (scene/globo.js resta, non usata)
//  - PRIMO PIANO (titolo, schede, freccia verso i commenti): scene/primopiano13.js · tempi: tempi.js · figure: scene/figure.js
import { clamp01, fadeMat } from '/comune/base.js';
import { creaRenderer, creaPrimoPiano, creaPalco } from '/comune/palco.js';
import { WARP, unwarp, SWITCH, START_WORLD, vecchio, ESPL0 } from './tempi.js';
import { THREE } from '/comune/base.js';
import { creaNotte } from './scene/notte12.js';
import { creaCentrale13 } from './scene/centrale13.js';
import { creaEuropa } from './scene/europa.js';
import { creaForsmark } from './scene/forsmark.js';
import { creaTv } from './scene/tv.js';
import { creaZona } from './scene/zona.js';
import { creaPrato } from './scene/prato.js';
import { creaMercato } from './scene/mercato.js';
import { creaCandele } from './scene/candele.js';
import { creaPripyat } from './scene/pripyat.js';
import { creaPrimoPiano13 } from './scene/primopiano13.js';

await document.fonts.load('700 64px Poppins'); await document.fonts.load('700 64px Macchina');
const renderer = creaRenderer(); renderer.localClippingEnabled = true;
const MONDI = { centrale: creaCentrale13(renderer), europa: creaEuropa(), forsmark: creaForsmark(renderer), tv: creaTv(renderer), esplosione: creaNotte(renderer), oggi: creaCentrale13(renderer, { oggi: true }),
  zona: creaZona(), prato: creaPrato(renderer), mercato: creaMercato(renderer), candele: creaCandele(), prip: creaPripyat(renderer) };
const { hud, hudCam } = creaPrimoPiano();
const PP = creaPrimoPiano13(hud);
const P = creaPalco(renderer, hud, hudCam, MONDI.esplosione.scene, MONDI.esplosione.camera);
const worldAt = t => { let w = START_WORLD; for (const [s, n] of SWITCH) if (t >= s) w = n; return w; };
const fadeAt = t => { let f = 0; for (const [s, , k, d] of SWITCH) f = Math.max(f, k * clamp01(1 - Math.abs(t - s) / d) ** 0.8); return f; };
// v4: passaggio senza stacco fra l'esplosione e la centrale (4,0 s): la camera della centrale parte esattamente da dove
// era quella dell'esplosione e la raggiunge piano entro 5,6 s
const ATT = [4.0, 5.6];
// v8 (nota: «accelera un po' l'esplosione»): fra 0 e 2,5 s la scena dell'esplosione corre fino a 1,36 volte più veloce
const ESPL = t => ESPL0 + t + 0.6 * smooth01(Math.min(1, Math.max(0, t / 2.5)));
function smooth01(x) { return x * x * (3 - 2 * x); }
MONDI.esplosione.aggiorna(ESPL(ATT[0]), ESPL(ATT[0]));
const P0 = MONDI.esplosione.camera.position.clone(), Q0 = MONDI.esplosione.camera.quaternion.clone();
window.WARP = WARP;
const q = new URLSearchParams(location.search), cover = q.get('cover') === '1';

window.renderFrame = function (tn) {
  const tv = unwarp(tn), t = vecchio(tv), w = MONDI[worldAt(tv)];
  fadeMat.opacity = cover ? 0 : fadeAt(tv);
  renderer.shadowMap.enabled = w === MONDI.prip || w === MONDI.mercato;
  P.mondo(w.scene, w.camera);
  if (w === MONDI.esplosione) w.aggiorna(ESPL(tn), ESPL(t)); else w.aggiorna(tn, t);
  // v7 (nota: «tra questo frame e il successivo l'ambientazione cambia»): fino a 5,6 s si resta nel mondo dell'esplosione,
  // niente più cambio di modello a 4,0 s; la sua camera va piano verso quella della centrale, che si calcola e basta
  if (w === MONDI.esplosione && tv >= ATT[0] && tv < ATT[1]) { MONDI.centrale.aggiorna(tn, t); const d = MONDI.centrale.camera, c = w.camera;
    const u = clamp01((tv - ATT[0]) / (ATT[1] - ATT[0])), k = u * u * (3 - 2 * u);
    c.position.lerpVectors(P0, d.position, k); c.quaternion.slerpQuaternions(Q0, d.quaternion, k); c.updateMatrixWorld(); }
  PP.aggiorna(cover ? -10 : t, tn);
  P.lampo.opacity = 0;
  P.inizio.opacity = 0;   // niente dissolvenza iniziale: si parte dentro la scena (in medias res)
  P.render();
};
window.DURATION = WARP[WARP.length - 1][1];
window.renderFrame(0);
window.ready = true;
