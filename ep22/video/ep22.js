// Puntata 22, v2 — MONTAGGIO delle scene fotografiche. I filmati dei politici li mette monta.py. v3: via di mezzo fra giocattolo e realistico, mascotte nell'angolo (nota dell'autore 29/12/2026).
import { THREE, clamp01, env, smooth, ramp, hash } from './reale/att.js';
import { creaPalco } from './reale/palco.js';
import { creaMascotte } from '/comune/mascotte.js'; import { creaPrimoPiano } from '/comune/palco.js'; import { posa } from './mascotte22.js';
import { END, SWITCH, START_WORLD } from './tempi.js';
import { scritte } from './reale/grafiche.js';
import { scheda } from './reale/scheda.js'; import { aula } from './reale/aula.js'; import { cantiere } from './reale/cantiere.js'; import { officina } from './reale/officina.js'; import { fusione } from './reale/fusione.js'; import { campo } from './reale/campo.js'; import { mappa } from './reale/mappa.js';
await Promise.all([600, 700].map(w => document.fonts.load(`${w} 64px Poppins`)));
const Q = new URLSearchParams(location.search), cover = Q.get('cover') === '1', solo = Q.get('solo'); const cont = { prog: null }, SC = scritte(t => cont.prog ? cont.prog(t) : 0), PP = creaPrimoPiano(), MA = creaMascotte(PP.hud), PA = creaPalco(SC.hud, SC.hc, [[PP.hud, PP.hudCam]]), r = PA.renderer;
const [giorno, coperto, tramonto, officinaH, sala, interno] = await Promise.all(['kloofendal_48d_partly_cloudy_puresky', 'kloofendal_overcast_puresky', 'industrial_sunset_02_puresky', 'industrial_workshop_foundry', 'music_hall_01', 'peppermint_powerplant_2'].map(k => env(k, r))); const hdr = { giorno, coperto, tramonto, officina: officinaH, sala, interno };
const FA = { seggio: scheda, aula, cantiere, smr: officina, fusione, prato: campo, europa: mappa }, MO = {}; for (const k in FA) if (!solo || solo.split(',').includes(k)) MO[k] = await FA[k](r, hdr); if (MO.cantiere) cont.prog = MO.cantiere.prog;
const qui = t => { let w = START_WORLD, a = 0; for (const [s, n] of SWITCH) if (t >= s) { w = n; a = s; } return [w, a]; };
window.renderFrame = function (t) {
  const [n, a] = qui(t), s = MO[n]; if (!s) return; const NN = +(Q.get('camp') || (s.fuoco ? 6 : 1)); SC.aggiorna(t, cover); { const p = posa(t); MA.update(t, t, p); MA.group.rotation.set(0, 0, p.rot || 0); if (cover) MA.group.visible = false; }
  // stacchi al nero brevissimi fra una scena e l'altra, dissolvenza finale
  let bu = 0; for (const [q] of SWITCH) bu = Math.max(bu, 1 - Math.abs(t - q) / 0.12); if (t > END - 0.7) bu = Math.max(bu, ramp(t, END - 0.7, END - 0.05)); PA.film.buio.value = cover ? 0 : smooth(clamp01(bu)); PA.film.t.value = t; PA.film.vig.value = 0.12; PA.bloom.strength = s.bloom ?? 0.1;
  PA.render(i => { s.aggiorna(t, s.fuoco ? [Math.cos(i * 6.2832 + 0.4) * Math.sqrt(0.35 + 0.65 * ((i * NN) % 2)), Math.sin(i * 6.2832 + 0.4) * Math.sqrt(0.35 + 0.65 * ((i * NN) % 2))] : null); return { scene: s.sc, camera: s.c, exp: s.exp }; }, NN);
};
window.DURATION = END; window.renderFrame(0.01); window.ready = true;
