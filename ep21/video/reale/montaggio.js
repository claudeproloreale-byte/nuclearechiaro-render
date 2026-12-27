// VERSIONI LUNGHE — MONTAGGIO comune: lungo2.html?ep=cherenkov2 | voyager2  (&cover=1 senza scritte né mascotte; &da=..&a=.. secondi: carica solo le scene del tratto)
// Ogni puntata è un file reale/<ep>.js che esporta: tempi(k), cambi(T), crea {nome: funzione}, scritte(k, T, mondi), stupore(k, T). (Oklo, la prima, ha il suo lungo.js.)
import { THREE, W, H, V, clamp01, smooth, ramp, lerp, win, backOut, easeOut, mesh } from '/comune/base.js';
import { creaMascotte, CORNER, R0, POINT, WAVE, angoloBasso, creaLabiale, creaBlink } from '/comune/mascotte.js';
import { creaPrimoPiano } from '/comune/palco.js';
import { creaPalco } from './palco.js';
const q = new URLSearchParams(location.search), ep = q.get('ep'), cover = q.get('cover') === '1';
const { BATTUTE: B, PAROLE, EXIT, END, LIP } = await import(`/dati/voce_${ep}.js`), E = await import(`./${ep}.js`);
await document.fonts.load('700 64px Poppins');
const pul = s => s.replace(/[.,:;!?]/g, '').toLowerCase();
const P = (id, p, n = 0, fine = false) => { const l = PAROLE.filter(x => x[0] === id && pul(x[1]) === pul(p)); if (!l[n]) throw new Error(`parola non trovata: ${id} ${p}`); return l[n][fine ? 3 : 2]; };
const fra = (a, b) => (B[a][1] + B[b][0]) / 2;
const { hud, hudCam } = creaPrimoPiano(), S = creaPalco(hud, hudCam), M = creaMascotte(hud), renderer = S.renderer;
const LISTA = [], GIALLO = '#ffc83a';
// ---------------- scritte: testo bianco con ombra morbida, accenti gialli
const piano = (w, h, x, y, f) => { const c = document.createElement('canvas'); c.width = w * 340; c.height = h * 340; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false }), hud, V(x, y, 0.6)); m.renderOrder = 50; m.visible = false; return { m, dis: (...a) => { g.clearRect(0, 0, c.width, c.height); f(g, c.width, c.height, ...a); t.needsUpdate = true; } }; };
const txt = (g, s, x, y, dim, col = '#ffffff', al = 'center') => { g.font = `700 ${dim}px Poppins`; g.textAlign = al; g.textBaseline = 'middle'; g.shadowColor = 'rgba(3,8,24,0.85)'; g.shadowBlur = dim * 0.28; g.shadowOffsetY = dim * 0.04; g.lineJoin = 'round'; g.lineWidth = dim * 0.09; g.strokeStyle = 'rgba(6,14,40,0.75)'; g.strokeText(s, x, y); g.shadowBlur = 0; g.shadowOffsetY = 0; g.fillStyle = col; g.fillText(s, x, y); };
const largo = (g, s, dim, L) => { g.font = `700 ${dim}px Poppins`; const w = g.measureText(s).width; return w > L ? dim * L / w : dim; };
const mostra = (p, a, b, vivo = null) => { if (!vivo) p.dis(); LISTA.push(t => { const k = smooth(ramp(t, a, a + 0.3)) * (1 - smooth(ramp(t, b - 0.25, b))); p.m.visible = !cover && k > 0.004; if (!p.m.visible) return; p.m.material.opacity = k; p.m.scale.setScalar(0.94 + 0.06 * easeOut(ramp(t, a, a + 0.45))); if (vivo) p.dis(...vivo(t)); }); };
const kit = { P, B, EXIT, END, fra, renderer, hud, cover, LISTA, GIALLO, piano, txt, largo, mostra,
  scritta(righe, y, a, b, x = 0, L = 3.0) { const h = righe.reduce((s, r) => s + r[1] * 1.22, 0.1); mostra(piano(L, h, x, y, (g, W) => { let yy = 0.05 * 340; for (const [s, d, c] of righe) { const k = d * 340; txt(g, s, W / 2, yy + k * 0.61, largo(g, s, k, W - 40), c); yy += k * 1.22; } }), a, b); },
  apertura(a, b, fine) { const p = piano(3.0, 1.35, 0, 1.98, (g, W) => { txt(g, a, W / 2, 105, largo(g, a, 150, W - 40)); txt(g, b, W / 2, 285, largo(g, b, 190, W - 40), GIALLO); }); p.dis(); LISTA.push(t => { const o = 1 - smooth(ramp(t, fine, fine + 0.35)); p.m.visible = !cover && o > 0.004; p.m.material.opacity = o; }); },
  // da un punto del mondo alle coordinate del primo piano
  proietta(p, c) { c.updateMatrixWorld(); const n = p.clone().project(c); return [n.x * 1.568, 0.2 + n.y * 2.787, n.z]; } };
const T = E.tempi(kit), CAMBI = E.cambi(T); kit.T = T;
const qualeT = t => { let w = 0; CAMBI.forEach(([s], i) => { if (t >= s) w = i; }); return w; }, da = +(q.get('da') || 0), a_ = +(q.get('a') || END), mondi = {};
for (const k of new Set(CAMBI.slice(qualeT(da), qualeT(a_) + 1).map(c => c[1]))) mondi[k] = await E.crea[k](kit);
E.scritte(kit, T, mondi);
// ---------------- mascotte: come nelle altre puntate
const lip = creaLabiale(Object.values(B), LIP), blink = creaBlink(END), ult = Object.keys(B).at(-1), T_COM = P(ult, 'Scrivimelo'), mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k)), STUP = E.stupore(kit, T);
function posa(t) { const [x, y, s0] = angoloBasso(CORNER, 100), esce = smooth(ramp(t, EXIT, EXIT + 0.4)), s = s0 * backOut(ramp(t, 0.1, 0.45)) * (1 - esce), sm = Math.max(0, ...STUP.map(([a, b]) => win(t, a, b, 0.2))), ind = win(t, T_COM, B[ult][1] + 0.15, 0.25), sal = win(t, B[ult][1] + 0.1, EXIT + 0.4, 0.2);
  return { pos: [x, y, s], lift: 0.1 * esce, visible: !cover && s > 0.004, lip: lip(t, t), gaze: mix(mix([-0.6, 0.65], [0.85, 0.2], ind), [0, 0], sal), blink: blink(t), smile: lerp(0.75, 0.25, sm) + 0.25 * sal, browY: 0.07 + 0.09 * sm, wide: 1 + 0.13 * sm, handR: mix(mix(R0, POINT, ind), WAVE, sal), wave: sal, point: ind }; }
let ultimo = null;
window.renderFrame = t => { const w = mondi[CAMBI[qualeT(t)][1]]; let f = 0; CAMBI.slice(1).forEach(([s, , k = 1]) => { f = Math.max(f, k * clamp01(1 - Math.abs(t - s) / 0.17)); });
  w.aggiorna(t); renderer.shadowMap.autoUpdate = !w.statico; if (w !== ultimo) { renderer.shadowMap.needsUpdate = true; ultimo = w; }
  S.film.t.value = t; S.film.buio.value = cover ? 0 : smooth(f) * 0.96; S.bloom.strength = w.bloom; S.bloom.highPassUniforms.luminosityThreshold.value = w.soglia; S.bloom.threshold = w.soglia; for (const l of LISTA) l(t); M.update(t, t, posa(t)); S.render(() => ({ scene: w.scene, camera: w.camera, exp: w.exp }), 1); };
window.DURATION = END; window.renderFrame(da); window.ready = true;
