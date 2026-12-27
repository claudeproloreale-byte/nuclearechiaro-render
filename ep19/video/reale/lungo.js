// OKLO, versione lunga e realistica — MONTAGGIO: lungo.html (&cover=1 senza scritte né mascotte; &solo=roccia,lab carica solo quelle scene)
import { THREE, W, H, V, clamp01, smooth, ramp, lerp, win, backOut, easeOut, mesh } from '/comune/base.js';
import { creaMascotte, CORNER, R0, POINT, WAVE, angoloBasso, creaLabiale, creaBlink } from '/comune/mascotte.js';
import { creaPrimoPiano } from '/comune/palco.js';
import { creaPalco } from './palco.js';
import { creaRoccia } from './roccia.js';
import { creaTerra, creaLab, creaFusti, creaAtomi, creaProva, creaDeposito } from './altre.js';
import { BATTUTE as B, PAROLE, EXIT, END, LIP } from '/dati/voce_oklo2.js';
const q = new URLSearchParams(location.search), cover = q.get('cover') === '1', tFisso = q.get('t');
await document.fonts.load('700 64px Poppins');
const pul = s => s.replace(/[.,:;!?]/g, '').toLowerCase();
const P = (id, p, n = 0, fine = false) => { const l = PAROLE.filter(x => x[0] === id && pul(x[1]) === pul(p)); if (!l[n]) throw new Error(`parola non trovata: ${id} ${p}`); return l[n][fine ? 3 : 2]; };
const fra = (a, b) => (B[a][1] + B[b][0]) / 2;
const T = { terra: P('b2', 'sottoterra', 0, true) + 0.05, lab: fra('b2', 'b3'), fusti: P('b5', 'Ma') - 0.15, fiss: fra('b5', 'b6'), prova: fra('b6', 'b7'), cento: fra('b7', 'b8'), acqua: fra('b8', 'b9'), fineCicli: B.b11[1] + 0.2, resti: fra('b11', 'b12'), dep: fra('b12', 'b13'), fine: fra('b13', 'b14') };
// ciclo di tre ore: la prima volta segue le parole (acceso su «mezz'ora acceso», spento su «due ore e mezza spento»), poi corre
const cicA = P('b11', 'Circa') - 0.1, cicB = P('b11', 'due') - 0.05, cicC = P('b11', 'Per') - 0.05;
T.ciclo = t => t < cicB ? ramp(t, cicA, cicB) / 6 * 0.999 : t < cicC ? 1 / 6 + 0.001 + 0.832 * ramp(t, cicB, cicC) : ((t - cicC) / 0.8) % 1;
const CAMBI = [[0, 'roccia'], [T.terra, 'terra'], [T.lab, 'lab'], [T.fusti, 'fusti'], [T.fiss, 'atomi'], [T.prova, 'prova'], [T.cento, 'atomi'], [T.acqua, 'roccia'], [T.dep, 'deposito'], [T.fine, 'roccia']];
const { hud, hudCam } = creaPrimoPiano(), S = creaPalco(hud, hudCam), M = creaMascotte(hud), renderer = S.renderer;

// ---------------- scritte: testo bianco con ombra morbida, accenti gialli (stile della puntata 15)
const LISTA = [], GIALLO = '#ffc83a';
const piano = (w, h, x, y, f) => { const c = document.createElement('canvas'); c.width = w * 340; c.height = h * 340; const g = c.getContext('2d'); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false }), hud, V(x, y, 0.6)); m.renderOrder = 50; m.visible = false; return { m, g, W: c.width, H: c.height, dis: (...a) => { g.clearRect(0, 0, c.width, c.height); f(g, c.width, c.height, ...a); t.needsUpdate = true; } }; };
const txt = (g, s, x, y, dim, col = '#ffffff', al = 'center') => { g.font = `700 ${dim}px Poppins`; g.textAlign = al; g.textBaseline = 'middle'; g.shadowColor = 'rgba(3,8,24,0.85)'; g.shadowBlur = dim * 0.28; g.shadowOffsetY = dim * 0.04; g.lineJoin = 'round'; g.lineWidth = dim * 0.09; g.strokeStyle = 'rgba(6,14,40,0.75)'; g.strokeText(s, x, y); g.shadowBlur = 0; g.shadowOffsetY = 0; g.fillStyle = col; g.fillText(s, x, y); };
const largo = (g, s, dim, W) => { g.font = `700 ${dim}px Poppins`; const w = g.measureText(s).width; return w > W ? dim * W / w : dim; };
const mostra = (p, a, b, vivo = null) => { if (!vivo) p.dis(); LISTA.push(t => { const k = smooth(ramp(t, a, a + 0.3)) * (1 - smooth(ramp(t, b - 0.25, b))); p.m.visible = !cover && k > 0.004; if (!p.m.visible) return; p.m.material.opacity = k; p.m.scale.setScalar(0.94 + 0.06 * easeOut(ramp(t, a, a + 0.45))); if (vivo) p.dis(...vivo(t)); }); };
const scritta = (righe, y, a, b, x = 0) => { const h = righe.reduce((s, r) => s + r[1] * 1.22, 0.1); mostra(piano(3.0, h, x, y, (g, W) => { let yy = 0.05 * 340; for (const [s, d, c] of righe) { const k = d * 340; txt(g, s, W / 2, yy + k * 0.61, largo(g, s, k, W - 40), c); yy += k * 1.22; } }), a, b); };
// apertura (visibile dal primo fotogramma)
{ const p = piano(3.0, 1.35, 0, 2.02, (g, W) => { txt(g, "NON È OPERA", W / 2, 105, largo(g, 'NON È OPERA', 150, W - 40)); txt(g, "DELL'UOMO", W / 2, 285, largo(g, "DELL'UOMO", 190, W - 40), GIALLO); }); p.dis(); LISTA.push(t => { const o = 1 - smooth(ramp(t, B.b1[1] + 0.05, B.b1[1] + 0.4)); p.m.visible = !cover && o > 0.004; p.m.material.opacity = o; }); }
scritta([['Oklo', 0.42, GIALLO], ['Gabon', 0.24]], 1.95, P('b2', 'Africa') - 0.1, T.lab - 0.02);
scritta([['Francia', 0.26], ['1972', 0.44, GIALLO]], 2.05, P('b3', '1972') - 0.1, B.b3[1] + 0.1);
// confronto fra i due valori
{ const a = P('b4', "L'uranio"), v1 = P('b4', '0,720%') - 0.05, v2 = P('b4', '0,717') - 0.05;
  mostra(piano(3.0, 1.55, 0, 1.76, (g, W, H, t) => { g.fillStyle = 'rgba(6,14,36,0.72)'; g.beginPath(); g.roundRect(70, 8, W - 140, H - 16, 44); g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(150,190,255,0.45)'; g.stroke(); txt(g, 'Uranio 235', W / 2, 78, 62, '#9cc4ff'); const r = (y, n, s, c, k) => { g.globalAlpha = 0.35 + 0.65 * k; txt(g, n, 125, y, 56, '#ffffff', 'left'); g.globalAlpha = k; txt(g, s, W - 125, y, 112, c, 'right'); g.globalAlpha = 1; }; r(215, 'Sempre', '0,720%', '#ffffff', smooth(ramp(t, v1, v1 + 0.3))); r(385, 'Qui', '0,717%', '#ff7a4a', smooth(ramp(t, v2, v2 + 0.3))); }), a, T.fusti - 0.02, t => [t]); }
scritta([['mancano', 0.24], ['200 kg', 0.56, GIALLO], ['di uranio 235', 0.24]], 1.98, P('b5', '200') - 0.1, T.fiss - 0.02);
scritta([['Uranio 235', 0.32]], 2.2, T.fiss + 0.3, P('b6', 'consumato') - 0.1); scritta([['Fissione', 0.4, GIALLO]], 0.85, P('b6', 'fissione') - 0.1, T.prova - 0.02);
scritta([['Oggi', 0.26], ['0,7%', 0.5, GIALLO]], 2.12, P('b8', 'Oggi') + 0.1, P('b8', 'allora') - 0.05); scritta([['Quasi 2 miliardi di anni fa', 0.22], ['circa 3%', 0.5, GIALLO]], 2.12, P('b8', 'allora') + 0.05, T.acqua - 0.02);
scritta([['Reazione a catena', 0.32, GIALLO]], 2.3, P('b9', 'reazione') - 0.1, B.b9[1] + 0.4);
// ciclo di tre ore: arco che si riempie
{ mostra(piano(1.7, 1.7, 0, 1.9, (g, W, H, t) => { const m = W / 2, R = 225, u = T.ciclo(t), s = (a, b, c, l) => { g.beginPath(); g.arc(m, m, R, a * 6.2832 - 1.5708, b * 6.2832 - 1.5708); g.lineWidth = l; g.strokeStyle = c; g.stroke(); }; g.fillStyle = 'rgba(6,14,36,0.72)'; g.beginPath(); g.arc(m, m, R + 40, 0, 7); g.fill(); s(0, 1 / 6 - 0.008, 'rgba(255,140,50,0.35)', 34); s(1 / 6 + 0.008, 0.992, 'rgba(90,170,255,0.28)', 34); s(0, Math.min(u, 1 / 6 - 0.008), '#ff8c32', 34); if (u > 1 / 6 + 0.01) s(1 / 6 + 0.008, Math.min(u, 0.992), '#5aaaff', 34); const on = u < 1 / 6; txt(g, on ? 'ACCESO' : 'SPENTO', m, m - 45, 64, on ? '#ffa04a' : '#8cc4ff'); txt(g, on ? '30 min' : '2 h 30', m, m + 42, 84); }), B.b11[0], P('b11', 'centinaia') - 0.45, t => [t]); }
scritta([['centinaia di migliaia', 0.27, GIALLO], ['di anni', 0.27]], 2.1, P('b11', 'centinaia') - 0.1, T.resti - 0.02);
scritta([['In gran parte ancora qui', 0.24], ['dopo quasi 2 miliardi di anni', 0.2, GIALLO]], 2.2, P('b12', 'rimaste'), T.dep - 0.02);
scritta([['Deposito geologico', 0.31, GIALLO]], 2.35, P('b13', 'depositi') - 0.1, T.fine - 0.02);
// ---------------- mondi
const ctx = { P, B, EXIT, END, fra, renderer, T }, crea = { roccia: creaRoccia, terra: creaTerra, lab: creaLab, fusti: creaFusti, atomi: creaAtomi, prova: creaProva, deposito: creaDeposito }, mondi = {};
const qualeT = t => { let w = 0; CAMBI.forEach(([s], i) => { if (t >= s) w = i; }); return w; };
// si costruiscono solo le scene del tratto richiesto (?da=..&a=.. in secondi)
const da = +(q.get('da') || 0), a_ = +(q.get('a') || END), serve = new Set(CAMBI.slice(qualeT(da), qualeT(a_) + 1).map(c => c[1])); for (const k of serve) mondi[k] = await crea[k](ctx);
// etichette dei resti agganciate alla roccia
if (mondi.prova) mondi.prova.punti.forEach((p, i) => { const a = P('b7', 'resti') + 0.25 + i * 0.35, nome = ['Neodimio', 'Rutenio'][i], col = ['#5ff0d0', '#ffc24a'][i], e = piano(1.5, 0.34, 0, 0, (g, W, H) => txt(g, nome, W / 2, H / 2, 74, col)), li = mesh(new THREE.PlaneGeometry(1, 0.012), new THREE.MeshBasicMaterial({ color: col, transparent: true, depthTest: false }), hud); e.dis(); li.renderOrder = 49;
  LISTA.push(t => { const k = smooth(ramp(t, a, a + 0.3)) * (1 - smooth(ramp(t, T.cento - 0.25, T.cento))); e.m.visible = li.visible = !cover && k > 0.004; if (!e.m.visible) return; const c = mondi.prova.camera; c.updateMatrixWorld(); const n = p.p.clone().project(c), x = n.x * 1.568, y = 0.2 + n.y * 2.787, X = [-0.78, 0.72][i], Y = [2.15, 1.85][i]; e.m.position.set(X, Y, 0.6); e.m.material.opacity = k; const x1 = X, y1 = Y - 0.17, d = Math.hypot(x1 - x, y1 - y); li.position.set((x + x1) / 2, (y + y1) / 2, 0.59); li.scale.x = d; li.rotation.z = Math.atan2(y1 - y, x1 - x); li.material.opacity = 0.8 * k; }); });
// ---------------- mascotte: come nelle altre puntate
const lip = creaLabiale(Object.values(B), LIP), blink = creaBlink(END), T_COM = P('b14', 'Scrivimelo'), mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k)), STUP = [[P('b5', 'mancano'), T.fiss], [P('b6', 'consumato'), B.b6[1] + 0.2], [P('b11', 'centinaia'), B.b11[1] + 0.3]];
function posa(t) { const [x, y, s0] = angoloBasso(CORNER, 100), esce = smooth(ramp(t, EXIT, EXIT + 0.4)), s = s0 * backOut(ramp(t, 0.1, 0.45)) * (1 - esce), sm = Math.max(0, ...STUP.map(([a, b]) => win(t, a, b, 0.2))), ind = win(t, T_COM, B.b14[1] + 0.15, 0.25), sal = win(t, B.b14[1] + 0.1, EXIT + 0.4, 0.2);
  return { pos: [x, y, s], lift: 0.1 * esce, visible: !cover && s > 0.004, lip: lip(t, t), gaze: mix(mix([-0.6, 0.65], [0.85, 0.2], ind), [0, 0], sal), blink: blink(t), smile: lerp(0.75, 0.25, sm) + 0.25 * sal, browY: 0.07 + 0.09 * sm, wide: 1 + 0.13 * sm, handR: mix(mix(R0, POINT, ind), WAVE, sal), wave: sal, point: ind }; }
let ultimo = null;
window.renderFrame = t => { const i = qualeT(t), w = mondi[CAMBI[i][1]]; let f = 0; CAMBI.slice(1).forEach(([s]) => { f = Math.max(f, clamp01(1 - Math.abs(t - s) / 0.17)); });
  // passaggio interno alla roccia (cicli → resti): stessa scena, stacco morbido
  f = Math.max(f, clamp01(1 - Math.abs(t - T.resti) / 0.17));
  w.aggiorna(t); renderer.shadowMap.autoUpdate = !w.statico && w !== mondi.roccia; if (w !== ultimo) { renderer.shadowMap.needsUpdate = true; ultimo = w; }
  S.film.t.value = t; S.film.buio.value = cover ? 0 : smooth(f) * 0.96; S.bloom.strength = w.bloom; S.bloom.highPassUniforms.luminosityThreshold.value = w.soglia; S.bloom.threshold = w.soglia; for (const l of LISTA) l(t); M.update(t, t, posa(t)); S.render(() => ({ scene: w.scene, camera: w.camera, exp: w.exp }), 1); };
window.DURATION = END; window.TEMPI = T; window.renderFrame(da); window.ready = true;
