// Puntata 15, v8 — MONTAGGIO. Mondi: stanza → corpo umano → dentro → … (tempi.js). ?w=540&h=960 per le prove.
import { smooth, ramp, clamp01, win, H, W } from '/comune/base.js';
import { creaPrimoPiano } from '/comune/palco.js';
import { creaPalco } from './palco.js';
import { MONDI_T, SW, END } from './tempi.js';
import { creaStanza, T as TS } from './scene/stanza.js';
import { creaUomo } from './scene/uomo.js';
import { creaCorpo, TC } from './scene/corpo.js';
import { creaHud } from './scene/hud.js';
await document.fonts.load('700 64px Poppins');
const { hud, hudCam } = creaPrimoPiano(), PL = creaPalco(hud, hudCam);
const M = { stanza: await creaStanza(PL.renderer), uomo: await creaUomo(), corpo: creaCorpo(PL.renderer) }, HU = await creaHud(hud, M.uomo);
const mondo = t => { let m = 'stanza'; for (const [s, n] of MONDI_T) if (t >= s) m = n; return M[m]; };
// passaggi: scuro brevissimo al centro di un movimento veloce (niente più lampi chiari a tutto schermo)
const buio = t => { let b = 0; for (const [s, , d] of MONDI_T) if (d) b = Math.max(b, 1 - smooth(Math.abs(t - s) / d)); return b; };
// quanto va veloce la camera (in fotogrammi vicini): decide quanti sottofotogrammi mediare
const vel = t => { const m = mondo(t), q = []; for (const d of [0, 1 / 30]) { m.aggiorna(t + d); m.camera.updateMatrixWorld(); q.push([m.camera.position.clone(), m.camera.quaternion.clone()]); } return q[0][0].distanceTo(q[1][0]) * 1.6 + q[0][1].angleTo(q[1][1]) * 6; };
window.renderFrame = function (t) {
  const v = Math.max(vel(t), vel(Math.max(0, t - 1 / 30))), n = window.MOSSO === 0 ? 1 : v > 0.55 ? 6 : v > 0.3 ? 4 : v > 0.17 ? 2 : 1;
  PL.film.t.value = t; PL.film.vhs.value = win(t, TS.ma + 0.02, TS.tolta - 0.02, 0.08); PL.film.vig.value = 0.34; PL.bloom.strength = 0.34 * (1 - 0.8 * win(t, TS.ogg, TS.nuc3 + 0.1, 0.35));   // v13: niente alone sopra chiavi e moneta
 
  PL.render(k => { const tt = t + k * 0.5 / 30, m = mondo(t); if (m === M.uomo) m.aggiorna(tt); else m.aggiorna(tt); PL.film.buio.value = buio(tt); HU.aggiorna(t); return { scene: m.scene, camera: m.camera, exp: m.exp(tt) }; }, n);
};
// COPERTINE: ?cover={"m":mondo,"cam":[px,py,pz,lx,ly,lz,fov],"radio":[x,y,scala]} — stessa scena senza scritte né sottotitoli, camera a scelta (vedi copertine/fai.sh)
const CV = JSON.parse(new URLSearchParams(location.search).get('cover') || 'null');
if (CV) window.renderFrame = function (t) { PL.film.t.value = t; PL.film.vig.value = CV.vig ?? 0.3; PL.film.vhs.value = 0; PL.film.buio.value = 0; if (CV.bloom !== undefined) PL.bloom.strength = CV.bloom;
  PL.render(() => { const m = M[CV.m]; HU.aggiorna(t); m.aggiorna(t); hud.children.forEach(o => { if (!o.isLight) o.visible = !!CV.radio && o === HU.radio; }); if (CV.radio) { HU.radio.position.set(CV.radio[0], CV.radio[1], 0.5); HU.radio.scale.setScalar(CV.radio[2]); HU.radio.rotation.set(0.05, 0.35, -0.08); }
    const c = CV.cam; m.camera.position.set(c[0], c[1], c[2]); m.camera.lookAt(c[3], c[4], c[5]); m.camera.fov = c[6]; m.camera.updateProjectionMatrix(); m.camera.updateMatrixWorld(); return { scene: m.scene, camera: m.camera, exp: m.exp(t) * (CV.exp || 1) }; }, 1); };
window.DURATION = END; window.renderFrame(0); window.ready = true;
