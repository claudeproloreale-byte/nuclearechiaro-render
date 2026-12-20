// Puntata 14 — PRIMO PIANO (sopra il mondo, camera fissa).
//   B1  titolo «MACCHINA / NUCLEARE?» già scritto dal primo fotogramma (eccezione, stile della copertina), via verso 3 s
//   B3  su «radio» una radiolina giocattolo fa capolino da sinistra e gracchia una nota (secondo gancio)
//   B4  etichetta «acqua · H₂O» con una lineetta verso una molecola, per due secondi (nota v3)
//   B5  «MOMENTO MAGNETICO» grande in alto: MOMENTO da sinistra, MAGNETICO da destra, si attirano e si agganciano con un
//       lampo; resta fino alla fine della battuta del neutrone (nota v3; questa riga non va nei sottotitoli)
//   B6  la mascotte grande: dal suo centro esce una freccia che punta in basso (il momento magnetico del neutrone ha il
//       segno opposto al suo spin; nota v2, al posto della bussola e dei protoni con la faccia)
//   B9  su «Il tuo corpo» la radiolina torna a pieno volume, con le note
//   B12 icone del canale: osso (più realistico dalla v3) dei raggi X e simbolo della radioattività, barrati in rosso
import { THREE, V, clamp01, smooth, ramp, lerp, hash, win, pop, backOut, std, basic, mesh, glow } from '/comune/base.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { B, P } from '../tempi.js';

export const T = {
  titolo: [0, 3.25], radio1: P('b3', 'radio') - 0.15, radio2: P('mxnpugll7c6os4', 'Il'),
  osso: P('b10', 'raggi') - 0.1, rad: P('b10', 'radioattività'), iconeFine: P('b10', 'Il') + 0.3,
  momento: P('mxnq0be85h865m', 'MOMENTO') - 0.12, momentoFine: B.b5[1] - 0.2,   // resta fino alla fine della battuta del neutrone (nota v3)
  acqua: [18.2, 20.3],
};

function testoTex(righe, w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  righe.forEach(([s, size, col, y]) => {
    g.font = `700 ${size}px Poppins`;
    g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = 18; g.shadowOffsetY = 8; g.lineWidth = size * 0.2; g.strokeStyle = '#0c1c4a'; g.strokeText(s, w / 2, y);
    g.shadowColor = 'transparent'; g.fillStyle = col; g.fillText(s, w / 2, y);
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function nota(parent) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#ffffff'; g.strokeStyle = '#0c1c4a'; g.lineWidth = 6;
  g.beginPath(); g.ellipse(46, 96, 22, 16, -0.4, 0, 7); g.fill(); g.stroke();
  g.fillRect(62, 22, 9, 76); g.strokeRect(62, 22, 9, 76);
  g.beginPath(); g.moveTo(71, 22); g.quadraticCurveTo(100, 34, 98, 62); g.quadraticCurveTo(92, 44, 71, 42); g.closePath(); g.fill(); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false })); parent.add(s); return s;
}
function creaRadio(hud) {
  const g = new THREE.Group(); hud.add(g); const k = new THREE.Group(); g.add(k);
  mesh(new RoundedBoxGeometry(1.0, 0.66, 0.34, 4, 0.1), std(0xe8604a, { roughness: 0.5 }), k);
  mesh(new RoundedBoxGeometry(0.9, 0.52, 0.05, 3, 0.04), std(0xfbf1dc, { roughness: 0.6 }), k, V(0, -0.01, 0.17));
  mesh(new THREE.CircleGeometry(0.2, 32), basic(0x3a3f4a), k, V(-0.18, -0.02, 0.2));
  for (let r = 0.05; r < 0.2; r += 0.05) mesh(new THREE.RingGeometry(r, r + 0.018, 32), basic(0x8a90a0), k, V(-0.18, -0.02, 0.205));
  mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 20), std(0x2f5fb0), k, V(0.24, 0.07, 0.2)).rotation.x = Math.PI / 2;
  mesh(new THREE.BoxGeometry(0.26, 0.05, 0.02), basic(0xffc93a), k, V(0.24, -0.14, 0.2));
  const ant = mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.75, 8), std(0xc9ccd3, { metalness: 0.8, roughness: 0.25 }), k, V(0.28, 0.62, -0.05)); ant.rotation.z = -0.45;
  mesh(new THREE.SphereGeometry(0.035, 10, 8), std(0xc9ccd3, { metalness: 0.8 }), k, V(0.44, 0.95, -0.05));
  const note = [0, 1, 2, 3].map(() => nota(g));
  return { g, k, note };
}
// «MOMENTO MAGNETICO» (nota v3: nuovo effetto e nuova disposizione, più a lungo): le due parole in alto, sopra il protone e
// la calamita, una sotto l'altra e allineate al centro. MOMENTO entra da sinistra, MAGNETICO da destra, come due calamite che
// si attirano: accelerano, si «agganciano» con un piccolo rimbalzo e un lampo, poi restano con un contorno che pulsa.
function creaParole(hud) {
  const mk = (s_, col, size) => { const c0 = document.createElement('canvas').getContext('2d'); c0.font = `700 ${size}px Poppins`;
    const w = Math.ceil(c0.measureText(s_).width + 60), h = Math.ceil(size * 1.5), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    g.font = `700 ${size}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = 16; g.shadowOffsetY = 7; g.lineWidth = size * 0.2; g.strokeStyle = '#0c1c4a'; g.strokeText(s_, w / 2, h / 2 + 6);
    g.shadowColor = 'transparent'; g.fillStyle = col; g.fillText(s_, w / 2, h / 2 + 6);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const sc = 2.9 / 1000;
    const m = mesh(new THREE.PlaneGeometry(w * sc, h * sc), basic(0xffffff, { map: t, transparent: true, depthTest: false }), hud); m.renderOrder = 60; return m; };
  const a = mk('MOMENTO', '#ffffff', 150), b = mk('MAGNETICO', '#ffd23a', 150);
  const lampo = mesh(new THREE.PlaneGeometry(3.2, 1.6), basic(0xffffff, { transparent: true, depthTest: false, blending: THREE.AdditiveBlending, map: (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(190,230,255,1)'); gr.addColorStop(1, 'rgba(120,200,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })() }), hud);
  lampo.renderOrder = 59;
  return { a, b, lampo };
}

export function creaPrimoPiano14(I, hud, M, puntoAcqua) {
  // titolo
  const titolo = mesh(new THREE.PlaneGeometry(3.1, 3.1 * 400 / 1000), basic(0xffffff, { map: testoTex([['MACCHINA', 150, '#ffffff', 115], ['NUCLEARE?', 150, '#ffd23a', 285]], 1000, 400), transparent: true, depthTest: false }), hud, V(0, 1.62, 0.5));   // più in basso (nota v2)
  titolo.renderOrder = 50;
  const radio = creaRadio(hud);
  const parole = creaParole(hud); const YM = 2.12;   // in alto, sopra il protone e la calamita (nota v3)
  // etichetta «acqua · H₂O» con la lineetta verso una molecola (nota v3)
  // etichetta (nota v5): «acqua» e a capo «H₂O», niente puntino
  const etich = mesh(new THREE.PlaneGeometry(0.95, 0.62), basic(0xffffff, { map: (() => { const c = document.createElement('canvas'); c.width = 380; c.height = 248; const g = c.getContext('2d');
    g.fillStyle = 'rgba(12,28,74,0.93)'; g.beginPath(); g.roundRect(4, 4, 372, 240, 44); g.fill();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff';
    g.font = '700 76px Poppins'; g.fillText('acqua', 190, 78);
    g.font = '700 76px Poppins'; const wH = g.measureText('H').width, wO = g.measureText('O').width; g.font = '700 48px Poppins'; const w2 = g.measureText('2').width;
    let x = 190 - (wH + w2 + 4 + wO) / 2; g.textAlign = 'left'; g.font = '700 76px Poppins'; g.fillText('H', x, 170); x += wH;
    g.font = '700 48px Poppins'; g.fillText('2', x, 192); x += w2 + 4; g.font = '700 76px Poppins'; g.fillText('O', x, 170);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })(), transparent: true, depthTest: false }), hud); etich.renderOrder = 55;
  const linGeo = new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(1, 0, 0)]);
  const lineetta = new THREE.Line(linGeo, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, depthTest: false, linewidth: 2 })); lineetta.renderOrder = 55; hud.add(lineetta);
  const pallino = mesh(new THREE.CircleGeometry(0.035, 16), basic(0xffffff, { transparent: true, depthTest: false }), hud); pallino.renderOrder = 55;
  // freccia del momento magnetico del neutrone: esce dal centro della mascotte e punta in basso (B6)
  const frN = new THREE.Group(); M.group.add(frN);
  { const m = std(0xe8f4ff, { roughness: 0.35, emissive: 0xe8f4ff, emissiveIntensity: 0.35 });
    mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.55, 14), m, frN, V(0, -0.78, 0.0));
    mesh(new THREE.ConeGeometry(0.17, 0.4, 20), m, frN, V(0, -1.75, 0)).rotation.x = Math.PI;
    frN.userData.alone = glow(0xbfe4ff, frN, 1.4); frN.userData.alone.position.set(0, -1.6, 0.3); }
  // icone (B12)
  const icOsso = I.icon(-0.72, 1.95, 0.46), icRad = I.icon(0.72, 1.95, 0.46);
  // raggi X (nota v3: l'osso sembrava «un essere»): una lastra da radiografia, blu scuro con il torace bianco (colonna, costole,
  // clavicole) come la si vede appesa al diafanoscopio
  { const c = document.createElement('canvas'); c.width = 200; c.height = 240; const g = c.getContext('2d');
    g.fillStyle = '#0e1a33'; g.beginPath(); g.roundRect(4, 4, 192, 232, 16); g.fill();
    g.strokeStyle = 'rgba(235,242,255,0.95)'; g.lineCap = 'round'; g.shadowColor = 'rgba(200,225,255,0.9)'; g.shadowBlur = 8;
    g.lineWidth = 9; g.beginPath(); g.moveTo(100, 30); g.lineTo(100, 215); g.stroke();
    g.lineWidth = 7; for (let k = 0; k < 6; k++) { const y = 70 + k * 23, w = 52 + 10 * Math.sin(k * 0.6 + 0.6);
      [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(100 + sd * 6, y); g.quadraticCurveTo(100 + sd * (w + 12), y - 12, 100 + sd * (w + 6), y + 18); g.stroke(); }); }
    g.lineWidth = 8; [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(100 + sd * 8, 52); g.quadraticCurveTo(100 + sd * 40, 40, 100 + sd * 70, 50); g.stroke(); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    mesh(new THREE.PlaneGeometry(0.5, 0.6), basic(0xffffff, { map: t, transparent: true }), icOsso.c, V(0, 0, 0.01)).renderOrder = 10; }
  { const g = new THREE.Group(); icRad.c.add(g);
    mesh(new THREE.CircleGeometry(0.33, 40), basic(0xffd23a), g, V(0, 0, -0.01));
    mesh(new THREE.CircleGeometry(0.055, 24), basic(0x1a1a1a), g, V(0, 0, 0.005));
    for (let i = 0; i < 3; i++) { const a0 = Math.PI / 2 + i * 2 * Math.PI / 3 - Math.PI / 6; const s = new THREE.Shape(); s.absarc(0, 0, 0.28, a0, a0 + Math.PI / 3, false); s.absarc(0, 0, 0.085, a0 + Math.PI / 3, a0, true);
      mesh(new THREE.ShapeGeometry(s, 16), basic(0x1a1a1a), g, V(0, 0, 0.004)); } }
  // cartello di divieto: anello rosso e barra, compare tutto insieme (nota v3: la barra che cresceva sembrava una linea che lo attraversava)
  // nota v5: il cartello era più avanti del disco (z +0,1) e con la prospettiva del primo piano scivolava rispetto al cerchio:
  // ora sta sullo stesso piano del disco (z −0,28) e si disegna sopra a tutto
  const sbarre = [icOsso, icRad].map(ic => { const g = new THREE.Group(); ic.g.add(g); g.position.z = -0.28;
    const rm = basic(0xe8302a, { depthTest: false, transparent: true });   // trasparente: così si disegna dopo la lastra (che è trasparente) const a = mesh(new THREE.RingGeometry(ic.r - 0.035, ic.r + 0.035, 64), rm, g); a.renderOrder = 70;
    const s = mesh(new THREE.PlaneGeometry(2 * ic.r, 0.075), rm, g); s.rotation.z = -0.78; s.renderOrder = 70; return g; });

  function aggiorna(t, tn) {
    const vt = 1 - smooth(ramp(t, T.titolo[1], T.titolo[1] + 0.35));
    titolo.visible = vt > 0.01 && t >= 0; titolo.material.opacity = vt; titolo.scale.setScalar(1 + 0.02 * Math.sin(tn * 3));
    // radiolina
    const r1 = win(t, T.radio1, T.radio1 + 1.5, 0.35), r2 = win(t, T.radio2 - 0.1, B.b8[0] - 0.3, 0.3);
    const vr = Math.max(r1, r2);
    radio.g.visible = vr > 0.01 && t >= 0;
    if (r1 >= r2) { radio.g.position.set(lerp(-2.6, -1.0, smooth(r1)), 1.75, 0.3); radio.g.scale.setScalar(0.75); radio.g.rotation.z = -0.15; }
    else { radio.g.position.set(0, 1.72, 0.3); radio.g.scale.setScalar(Math.max(0.001, backOut(ramp(t, T.radio2 - 0.1, T.radio2 + 0.3)) * (1 - smooth(ramp(t, B.b8[0] - 0.6, B.b8[0] - 0.3))))); radio.g.rotation.z = 0; }
    const forte = r2 > r1 ? 1 : 0.35, beat = Math.pow(Math.max(0, Math.sin(tn * Math.PI * 3.4)), 4);
    radio.k.scale.set(1 + 0.05 * beat * forte, 1 - 0.04 * beat * forte, 1); radio.k.rotation.z = 0.06 * forte * Math.sin(tn * 21) * (r1 > r2 ? 1 : 0.4);
    radio.note.forEach((n, i) => {
      const per = 1.1, ph = ((tn + i * per / radio.note.length) % per) / per, attivo = r2 > r1 ? 1 : (i === 0 ? 1 : 0);
      const u = r2 > r1 ? ph : clamp01((t - T.radio1 - 0.25) / 1.0);
      n.visible = radio.g.visible && attivo > 0 && u > 0 && u < 1;
      n.position.set(0.55 * (i % 2 ? 1 : -1) * (0.5 + u) , 0.4 + 0.9 * u, 0.3); n.scale.setScalar(0.32 * (1 - 0.3 * u)); n.material.opacity = 1 - u * u;
    });
    // freccia del neutrone (B6)
    const fa = backOut(ramp(t, B.b5[0] - 0.15, B.b5[0] + 0.2)) * (1 - smooth(ramp(t, B.b5[1] + 0.15, B.b5[1] + 0.45)));
    frN.visible = fa > 0.01; frN.scale.setScalar(Math.max(0.001, fa)); frN.userData.alone.material.opacity = 0.5 * fa * (0.7 + 0.3 * Math.sin(tn * 8));
    // «MOMENTO MAGNETICO»: le due parole si attirano da sinistra e da destra, si agganciano con un rimbalzo e un lampo, restano
    { const t0 = T.momento, uA = clamp01((t - t0) / 0.42), uB = clamp01((t - t0 - 0.12) / 0.42), fin = smooth(ramp(t, T.momentoFine - 0.35, T.momentoFine));
      const att = u => u < 1 ? u * u * u : 1;   // accelerano come attirate
      const rim = tt => tt > 0 && tt < 0.35 ? 0.08 * Math.sin(tt / 0.35 * Math.PI * 2) * (1 - tt / 0.35) : 0;
      const tA = t - t0 - 0.42, tB = t - t0 - 0.54;
      parole.a.visible = t >= t0 && fin < 0.999 && t >= 0; parole.b.visible = t >= t0 + 0.12 && fin < 0.999 && t >= 0;
      parole.a.position.set(lerp(-3.4, 0, att(uA)) + rim(tA), YM, 0.6); parole.b.position.set(lerp(3.6, 0, att(uB)) - rim(tB), YM - 0.5, 0.6);
      const pul = 1 + 0.025 * Math.sin(tn * 6) * smooth(ramp(t, t0 + 0.7, t0 + 1.0));
      parole.a.scale.setScalar(pul * (1 - 0.15 * fin)); parole.b.scale.setScalar(pul * (1 - 0.15 * fin));
      parole.a.material.opacity = parole.b.material.opacity = 1 - fin;
      const fl = Math.max(0, 1 - Math.abs(tB) / 0.25); parole.lampo.visible = fl > 0.01 && t >= 0; parole.lampo.position.set(0, YM - 0.25, 0.55); parole.lampo.material.opacity = 0.8 * fl; parole.lampo.scale.setScalar(0.8 + 0.6 * (1 - fl)); }
    // etichetta «acqua · H₂O» (nota v3)
    { const v = win(t, T.acqua[0], T.acqua[1], 0.25), q = puntoAcqua ? puntoAcqua() : [0.2, 0.6];
      etich.visible = lineetta.visible = pallino.visible = v > 0.01 && t >= 0;
      if (etich.visible) { const X = (q[0] - 0.5) * 2 * 1.659, Y = 3.15 - q[1] * 5.9;
        const ex = Math.min(1.6 - 0.55, X + 0.8), ey = Y + 0.55; etich.position.set(ex, ey, 0.5); etich.material.opacity = v;
        const pos = linGeo.attributes.position; pos.setXYZ(0, X + 0.05, Y + 0.05, 0.5); pos.setXYZ(1, ex - 0.42, ey - 0.2, 0.5); pos.needsUpdate = true; lineetta.material.opacity = v;
        pallino.position.set(X, Y, 0.5); pallino.material.opacity = v; } }
    // icone (B12)
    I.showIcon(icOsso, pop(t, T.osso, T.iconeFine)); I.showIcon(icRad, pop(t, T.rad, T.iconeFine + 0.1));
    sbarre[0].scale.setScalar(Math.max(0.001, backOut(ramp(t, T.osso + 0.45, T.osso + 0.7)))); sbarre[1].scale.setScalar(Math.max(0.001, backOut(ramp(t, T.rad + 0.55, T.rad + 0.8))));
    I.centerIcons([icOsso, icRad]);
  }
  return { aggiorna };
}
