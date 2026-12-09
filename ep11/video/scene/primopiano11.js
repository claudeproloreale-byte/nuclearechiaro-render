// Puntata 11 — PRIMO PIANO (icone sopra il mondo, camera fissa). Stile del canale: dischi bianchi con il bordo blu.
//   B2  bandiera francese: dalla v4 è grande sullo sfondo delle lampadine (scene/lampadine.js)
//   B3  (8,5–12,85)   clessidra con la sabbia che scende («per sempre?») · (10,9–12,85) l'Italia in rilievo con un fusto giallo
//   B4  (13,6–19,35)  (v5) pastiglia usata che si divide: corpo grigio con la U, pezzettino verde «Pu», pezzo rosso
//                     «Frammenti di fissione» (prima era una torta)
//   B6  (27,6–29,85)  la stessa pastiglia: U e Pu di nuovo insieme («96%») con le frecce del riciclo intorno; senza la fetta dei frammenti (v7)
//   B8  (35,4–41,85)  pannello con i due righelli del tempo (come l'asta delle dosi della puntata 10): in alto la pastiglia
//                     intera (puntino verde del plutonio), il colore diventa verde solo in fondo; in basso il cilindro di
//                     vetro, verde già a un decimo. Si colorano insieme da sinistra
//   B13 (65,2–71,85)  lampadina (richiamo al gancio); poi tre icone che compaiono sulle parole: bicchiere, secchio, vasca;
//                     sopra, un cilindro di vetro che oscilla fra le tre senza fermarsi (la risposta non si vede)
import { THREE, V, clamp01, smooth, ramp, lerp, hash, pop, win, std, basic, mesh, glow, backOut } from '/comune/base.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { fwarp } from '../tempi.js';
import { creaFusto, pastigliaGeo, creaCilindroVetro, creaBandiera, freccia } from './oggetti.js';

export const T_U = 15.1, T_PU = 15.95, CLESSIDRA = [8.5, 12.85], ITALIA = [10.9, 12.85], TORTA = [13.6, 19.35], T_FR = 16.9;
export const TORTA6 = [27.6, 29.85], RIGHELLI = [35.4, 41.85], CORSA = [37.4, 41.2], LAMPADINA = [65.2, 69.15], RISPOSTE = [69.2, 69.9, 70.6], FINE13 = 71.85, VETRINO = 67.9;
const edgeM = std(0x2f5fb0, { roughness: 0.5 });

// clessidra: due bulbi di vetro torniti, piatti di legno, colonnine, sabbia che scende
function makeClessidra(parent) {
  const g = new THREE.Group(); parent.add(g);
  const wood = std(0xb07a48, { roughness: 0.6 }), glassM = new THREE.MeshStandardMaterial({ color: 0xeaf4ff, transparent: true, opacity: 0.35, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide });
  const prof = []; for (let i = 0; i <= 24; i++) { const u = i / 24, y = lerp(-0.27, 0.27, u), r = 0.025 + 0.13 * Math.pow(Math.abs(Math.sin(u * Math.PI)), 0.8) * (Math.abs(y) > 0.02 ? 1 : 0.2); prof.push(new THREE.Vector2(Math.max(0.02, r), y)); }
  const vetro = mesh(new THREE.LatheGeometry(prof, 32), glassM, g); vetro.renderOrder = 3;
  [-0.3, 0.3].forEach(y => mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 32), wood, g, V(0, y, 0)));
  [0, 2.09, 4.19].forEach(a => mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.58, 8), wood, g, V(Math.cos(a) * 0.17, 0, Math.sin(a) * 0.17)));
  const sandM = std(0xf0c060, { roughness: 0.8, emissive: 0x8a5a10, emissiveIntensity: 0.15 });
  const top = mesh(new THREE.ConeGeometry(0.12, 0.16, 24), sandM, g, V(0, 0.06, 0)); top.rotation.x = Math.PI;
  const bot = mesh(new THREE.ConeGeometry(0.13, 0.12, 24), sandM, g, V(0, -0.21, 0));
  const filo = mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.25, 6), sandM, g, V(0, -0.13, 0));
  return { g, set(u) { const a = 1 - u; top.scale.set(Math.max(0.05, Math.sqrt(a)), Math.max(0.05, a), Math.max(0.05, Math.sqrt(a))); top.position.y = 0.02 + 0.08 * a; bot.scale.set(Math.max(0.2, Math.sqrt(u)), Math.max(0.1, u), Math.max(0.2, Math.sqrt(u))); bot.position.y = -0.27 + 0.06 * u; filo.visible = u < 0.98; } };
}
// Italia in rilievo (sagoma semplificata, la stessa della mappa)
const IT = [[7.53, 43.79], [8.93, 44.41], [9.85, 44.07], [10.3, 43.55], [10.52, 42.94], [11.2, 42.42], [12.3, 41.7], [13.05, 41.25], [13.9, 41.05], [14.45, 40.75], [14.95, 40.3], [15.65, 40.05], [16.05, 39.3], [16.2, 38.75], [15.65, 38.2], [15.63, 38.0], [16.06, 37.93], [16.55, 38.45], [17.1, 38.92], [17.05, 39.45], [16.5, 39.8], [16.9, 40.4], [17.5, 40.3], [18.0, 39.95], [18.36, 39.8], [18.45, 40.25], [17.5, 40.85], [16.87, 41.13], [15.9, 41.6], [16.18, 41.88], [15.2, 41.93], [14.4, 42.4], [13.75, 43.2], [13.5, 43.62], [12.5, 44.2], [12.25, 44.6], [12.55, 45.15], [12.35, 45.4], [13.1, 45.75], [13.77, 45.6], [13.6, 45.95], [13.7, 46.52], [12.25, 47.05], [11.0, 46.77], [10.45, 46.55], [9.6, 46.3], [9.05, 45.85], [8.45, 46.45], [7.85, 45.92], [7.05, 45.9], [7.1, 45.25], [6.65, 45.05], [6.9, 44.4], [7.7, 44.15]];
const SIC = [[15.65, 38.27], [15.1, 37.5], [15.3, 37.05], [15.1, 36.68], [14.25, 37.06], [12.45, 37.7], [12.5, 38.0], [13.36, 38.13], [14.75, 38.15]];
const SAR = [[9.2, 41.25], [9.72, 40.38], [9.55, 39.4], [9.1, 39.2], [8.6, 38.95], [8.4, 39.1], [8.5, 39.9], [8.15, 40.6], [8.2, 40.95], [8.9, 41.1]];
function makeItalia(parent) {
  const g = new THREE.Group(); parent.add(g); const k = 0.067, c = [12.2, 41.9];
  const m = [std(0x86d27e, { roughness: 0.7 }), std(0x5aa858, { roughness: 0.8 })];
  [IT, SIC, SAR].forEach(poly => { const sh = new THREE.Shape(poly.map(([lon, lat]) => new THREE.Vector2((lon - c[0]) * 0.74 * k, (lat - c[1]) * k)));
    mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 1 }), m, g); });
  return g;
}
// lampadina piccola (richiamo alla B1)
function makeLampadina(parent) {
  const g = new THREE.Group(); parent.add(g);
  const p = [[0.08, 0.06], [0.085, 0.0]]; for (let i = 0; i <= 18; i++) { const th = (30 + i * 150 / 18) * Math.PI / 180; p.push([Math.max(0.001, 0.19 * Math.sin(th)), -0.2 + 0.19 * Math.cos(th)]); }
  mesh(new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), 40), new THREE.MeshStandardMaterial({ color: 0xfff2c8, emissive: 0xffc860, emissiveIntensity: 0.3, roughness: 0.25 }), g);   // v7: meno abbagliante
  mesh(new THREE.CylinderGeometry(0.085, 0.08, 0.12, 24), std(0xd8c49a, { metalness: 0.7, roughness: 0.3 }), g, V(0, 0.12, 0));
  for (let i = 0; i < 3; i++) mesh(new THREE.TorusGeometry(0.086, 0.007, 6, 24), std(0xc8b48a, { metalness: 0.7 }), g, V(0, 0.08 + i * 0.03, 0)).rotation.x = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.04, 16), std(0x22252e), g, V(0, 0.2, 0));
  const h = glow(0xffd27a, g, 0.7); h.position.set(0, -0.2, -0.1); h.material.opacity = 0.25;
  g.rotation.z = Math.PI; g.position.y = -0.02; return g;
}
function makeBicchiere(parent) {
  const g = new THREE.Group(); parent.add(g);
  const prof = [[0.001, -0.2], [0.11, -0.2], [0.115, -0.19], [0.14, 0.2], [0.125, 0.2], [0.1, -0.17], [0.001, -0.17]].map(([r, y]) => new THREE.Vector2(r, y));
  const v = mesh(new THREE.LatheGeometry(prof, 40), new THREE.MeshStandardMaterial({ color: 0xeaf6ff, transparent: true, opacity: 0.45, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide }), g); v.renderOrder = 3;
  mesh(new THREE.CylinderGeometry(0.125, 0.1, 0.24, 32), std(0x5ab4f0, { roughness: 0.2, transparent: true, opacity: 0.8 }), g, V(0, -0.05, 0));
  return g;
}
function makeSecchio(parent) {
  const g = new THREE.Group(); parent.add(g);
  const m = std(0x8aa0bc, { metalness: 0.6, roughness: 0.3, side: THREE.DoubleSide });
  const prof = [[0.001, -0.2], [0.15, -0.2], [0.2, 0.16], [0.215, 0.18], [0.205, 0.19], [0.19, 0.17], [0.14, -0.18], [0.001, -0.18]].map(([r, y]) => new THREE.Vector2(r, y));
  mesh(new THREE.LatheGeometry(prof, 40), m, g);
  [-0.08, 0.05].forEach(y => mesh(new THREE.TorusGeometry(0.17 + 0.13 * (y + 0.2), 0.008, 6, 40), std(0x6a7c98, { metalness: 0.6 }), g, V(0, y, 0)).rotation.x = Math.PI / 2);
  const ma = mesh(new THREE.TorusGeometry(0.2, 0.01, 6, 32, Math.PI), std(0x5a6a80, { metalness: 0.6 }), g, V(0, 0.18, 0)); ma.rotation.y = 0.5;
  mesh(new THREE.CylinderGeometry(0.19, 0.16, 0.02, 32), std(0x5ab4f0, { roughness: 0.2 }), g, V(0, 0.1, 0));
  g.rotation.x = 0.25; return g;
}
function makeVasca(parent) {
  const g = new THREE.Group(); parent.add(g);
  const w = std(0xf6f8fb, { roughness: 0.3 });
  mesh(new RoundedBoxGeometry(0.62, 0.22, 0.3, 4, 0.08), w, g, V(0, 0, 0));
  mesh(new RoundedBoxGeometry(0.52, 0.04, 0.2, 3, 0.02), std(0x5ab4f0, { roughness: 0.15 }), g, V(0, 0.1, 0));
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => mesh(new THREE.SphereGeometry(0.035, 12, 10), std(0xffc93a, { metalness: 0.5, roughness: 0.3 }), g, V(a * 0.24, -0.13, b * 0.1)));
  const rub = new THREE.Group(); rub.position.set(0.27, 0.16, 0); g.add(rub);
  mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.12, 8), std(0xc0c8d4, { metalness: 0.8 }), rub, V(0, 0, 0)); mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.08, 8), std(0xc0c8d4, { metalness: 0.8 }), rub, V(-0.04, 0.06, 0)).rotation.z = Math.PI / 2;
  g.rotation.set(0.35, -0.35, 0); return g;
}
// testo su canvas (Poppins grassetto, blu scuro), piano alto h; o.left: allineato a sinistra; o.pill: dentro una pillola bianca bordata
function scritta(txt, h, o = {}) {
  const lines = txt.split('\n'), FS = 96, c = document.createElement('canvas'), k0 = c.getContext('2d');
  k0.font = `700 ${FS}px Poppins`; const tw = Math.ceil(Math.max(...lines.map(l => k0.measureText(l).width)));
  const pad = o.pill ? FS * 0.55 : 8, th = Math.ceil(FS * 1.2 * lines.length);
  c.width = tw + 2 * pad; c.height = th + (o.pill ? FS * 0.6 : 8); const g = c.getContext('2d');
  if (o.pill) { const R = Math.min(c.height / 2, FS * 0.7), L = 10; g.beginPath(); g.roundRect(L / 2, L / 2, c.width - L, c.height - L, R); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = L; g.strokeStyle = o.bordo || '#2f7df0'; g.stroke(); }
  g.font = `700 ${FS}px Poppins`; g.fillStyle = o.col || '#0c1c4a'; g.textBaseline = 'top'; g.textAlign = o.left ? 'left' : 'center';
  const y0 = (c.height - th) / 2 + FS * 0.06; lines.forEach((l, n) => g.fillText(l, o.left ? pad : c.width / 2, y0 + n * FS * 1.2));
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const hh = o.pill ? h * c.height / th : h * c.height / th, w = hh * c.width / c.height, geo = new THREE.PlaneGeometry(w, hh); if (o.left) geo.translate(w / 2, 0, 0);
  return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }));
}
// spicchio chiuso di pastiglia (settore estruso): angoli come CylinderGeometry (θ = 0 verso la camera, +z)
function spicchioGeo(r, h, a0, a1) {
  const sh = new THREE.Shape(); sh.moveTo(0, 0); const n = Math.max(2, Math.ceil((a1 - a0) / 0.05));
  for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); sh.lineTo(r * Math.sin(a), -r * Math.cos(a)); }
  sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 2, curveSegments: 4 });
  g.rotateX(-Math.PI / 2); g.translate(0, -h / 2, 0); return g;   // v6: tengo le normali lisce dell'estrusione (computeVertexNormals dava le facce a strisce)
}
// righello del tempo: barra con il colore che va dal rosso al verde; fGreen = punto in cui diventa verde
function gradTex(fGreen) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 8; const k = c.getContext('2d'), gr = k.createLinearGradient(0, 0, 512, 0);
  gr.addColorStop(0, '#e8403a'); gr.addColorStop(fGreen * 0.55, '#ff7a3a'); gr.addColorStop(fGreen * 0.85, '#ffc040'); gr.addColorStop(fGreen, '#4cc85a'); gr.addColorStop(1, '#3fbf55');
  k.fillStyle = gr; k.fillRect(0, 0, 512, 8); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function creaPrimoPiano11(I, hud) {
  const icone = [];
  // ---------------- B2: bandiera francese
  // v4: niente icona della bandiera (ora è grande sullo sfondo delle lampadine, scene/lampadine.js)
  // ---------------- B3: clessidra e Italia
  const icC = I.icon(-0.62, 1.6, 0.5), cl = makeClessidra(icC.c); icone.push(icC);
  const icI = I.icon(0.62, 1.6, 0.5); icone.push(icI);
  const ita = makeItalia(icI.c); ita.rotation.set(-0.35, 0.15, 0); ita.position.set(-0.02, 0.02, -0.05);
  const fu = creaFusto(); fu.g.scale.setScalar(0.16); fu.g.position.set(0.02, -0.02, 0.06); fu.g.rotation.set(0.3, -0.3, 0); icI.c.add(fu.g);
  // ---------------- B3 e B6 (v5, nota dell'autore): al posto della torta, una pastiglia usata che si divide nelle sue parti.
  // Su «uranio» il corpo diventa grigio e compare la U; su «plutonio» un pezzettino si stacca e diventa verde (Pu);
  // su «frammenti» si stacca un pezzo rosso (Frammenti di fissione). Nella B6 il Pu torna al suo posto, le frecce del
  // riciclo girano intorno a U + Pu e il pezzo rosso resta fuori. Proporzioni circa 94 / 2 / 4 (il Pu è un po' ingrandito per vederlo)
  const PR = 0.56, PHt = 0.78;   // v6: più grande
  const past = new THREE.Group(); past.position.set(-0.12, 0.95, 0.3); hud.add(past);   // v6: più in basso e al centro
  const corpo = new THREE.Group(); corpo.rotation.set(0.42, 0, 0); past.add(corpo);
  const A_PU = [0.46, 0.46 + 0.126], A_FR = [A_PU[1], A_PU[1] + 0.251];
  const USATA = new THREE.Color(0x6e625a), GRIGIO = new THREE.Color(0xaab3be);
  const uM = std(0x6e625a, { roughness: 0.5, metalness: 0.15 });
  mesh(spicchioGeo(PR, PHt, A_FR[1], A_PU[0] + Math.PI * 2), uM, corpo);
  const puM = std(0x6e625a, { roughness: 0.45, metalness: 0.15, emissive: 0x1fa040, emissiveIntensity: 0 });
  const frM = std(0x6e625a, { roughness: 0.45, metalness: 0.15, emissive: 0xc02018, emissiveIntensity: 0 });
  const puP = mesh(spicchioGeo(PR, PHt, ...A_PU), puM, corpo), frP = mesh(spicchioGeo(PR, PHt, ...A_FR), frM, corpo);
  // v9: finché niente si stacca si vede una pastiglia intera, senza i tagli; i pezzi colorati vincono sempre sul corpo nei punti dove si toccano
  const intera = mesh((() => { const sh = new THREE.Shape(); sh.absarc(0, 0, PR, 0, Math.PI * 2, false); const g = new THREE.ExtrudeGeometry(sh, { depth: PHt, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 2, curveSegments: 64 }); g.rotateX(-Math.PI / 2); g.translate(0, -PHt / 2, 0); return g; })(), uM, corpo);
  const corpoU = corpo.children[0];
  [puM, frM].forEach(m => { m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; });
  const dir = a => { const m = (a[0] + a[1]) / 2; return V(Math.sin(m), 0, Math.cos(m)); };
  const uLab = scritta('U', 0.5); uLab.position.set(-0.08, 0.02, PR + 0.03); corpo.add(uLab);
  const u96 = scritta('96%', 0.36); u96.position.set(-0.08, 0.02, PR + 0.03); corpo.add(u96);   // v7: nella B5 al posto della U
  const puLab = scritta('Pu', 0.24, { pill: true, col: '#147a2e', bordo: '#3fd46a' }); past.add(puLab);
  const frLab = scritta('Frammenti\ndi fissione', 0.3, { pill: true, col: '#b8241c', bordo: '#e8403a' }); past.add(frLab);
  const giro = new THREE.Group(); past.add(giro); giro.position.set(0.06, 0.02, 0.45);
  const fm = std(0x3fc25a, { roughness: 0.4, emissive: 0x1a6a2a, emissiveIntensity: 0.3 });
  [0.3, 0.3 + 2.094, 0.3 + 4.189].forEach(a => giro.add(freccia(a, 0.84, fm, 0.042, 1.5)));
  // ---------------- B8: righelli del tempo. v4 (nota dell'autore): titolo, nomi delle due righe e numeri (scala 0–120.000 anni)
  const pan = new THREE.Group(); pan.position.set(0, 1.42, 0.25); hud.add(pan);
  const PW = 3.05, PH = 2.05, SCALA = 120000;
  mesh(new RoundedBoxGeometry(PW + 0.22, PH + 0.22, 0.02, 4, 0.18), basic(0x0c1c4a, { transparent: true, opacity: 0.22 }), pan, V(0.04, -0.07, -0.09));   // v8: ombra morbida
  mesh(new RoundedBoxGeometry(PW + 0.1, PH + 0.1, 0.06, 4, 0.12), basic(0x2f7df0), pan, V(0, 0, -0.05));
  mesh(new RoundedBoxGeometry(PW, PH, 0.06, 4, 0.1), basic(0xffffff), pan, V(0, 0, -0.02));
  { const ti = scritta('Anni per tornare alla\nradioattività naturale', 0.36); ti.position.set(0, 0.76, 0.04); pan.add(ti); }
  const BX0 = -0.8, BX1 = 1.35, BL = BX1 - BX0, BH = 0.18, xAt = anni => BX0 + anni / SCALA * BL;
  const righe = [[0.17, 0.85, 'Combustibile usato', 'oltre 100.000', 100000], [-0.43, 10000 / SCALA, 'Vetro, senza plutonio', '10.000', 10000]].map(([y, fG, nome, num, anni]) => {
    mesh(new RoundedBoxGeometry(BL + 0.06, BH + 0.06, 0.03, 3, 0.05), edgeM, pan, V((BX0 + BX1) / 2, y, 0.01));
    const tx = gradTex(fG);
    const grad = mesh(new THREE.PlaneGeometry(BL, BH), basic(0xffffff, { map: tx }), pan, V((BX0 + BX1) / 2, y, 0.03));
    const cg = new THREE.PlaneGeometry(BL, BH + 0.01); cg.translate(-BL / 2, 0, 0);
    const cover = mesh(cg, basic(0xeef2f8), pan, V(BX1, y, 0.035));   // si accorcia da sinistra: il colore avanza
    for (let i = 1; i < 12; i++) mesh(new THREE.BoxGeometry(0.012, 0.05, 0.01), edgeM, pan, V(BX0 + i * BL / 12, y - BH / 2 - 0.045, 0.03));
    const lab = scritta(nome, 0.13, { left: true }); lab.position.set(BX0 - 0.02, y + 0.2, 0.04); pan.add(lab);
    const tic = mesh(new THREE.BoxGeometry(0.02, BH + 0.14, 0.01), basic(0x1f8a3a), pan, V(xAt(anni), y, 0.045));
    const nn = scritta(num, 0.15, { col: '#147a2e' }); const nw = nn.geometry.parameters.width; nn.position.set(Math.min(Math.max(xAt(anni), BX0 + nw / 2), BX1 - nw / 2), y - BH / 2 - 0.14, 0.04); pan.add(nn);   // v9: il numero resta dentro la larghezza della barra
    const ok = glow(0x5aff7a, pan, 0.32); ok.position.set(BX0 + fG * BL, y, 0.06); ok.material.opacity = 0; ok.userData.glowOk = true;
    return { y, fG, cover, ok, nn, tic, grad, at: anni / SCALA };
  });
  // modellini a sinistra: pastiglia intera con il puntino verde del plutonio, cilindro di vetro
  const pel = mesh(pastigliaGeo(0.13, 0.2), std(0x5a4a40, { roughness: 0.6, emissive: 0xff6a10, emissiveIntensity: 0.12 }), pan, V(-1.15, 0.17, 0.12)); pel.rotation.set(0.5, 0.3, 0);
  mesh(new THREE.SphereGeometry(0.04, 14, 10), std(0x3fd46a, { emissive: 0x1fa040, emissiveIntensity: 0.6 }), pan, V(-1.1, 0.21, 0.25));
  const plG = glow(0x3fd46a, pan, 0.25); plG.position.set(-1.1, 0.21, 0.27); plG.material.opacity = 0.6;
  const cv = creaCilindroVetro({ pieno: true }); cv.colore(0.12); cv.g.scale.setScalar(0.3); cv.g.position.set(-1.15, -0.62, 0.12); cv.g.rotation.x = 0.2; pan.add(cv.g);
  pan.children.slice(3).forEach(o => { o.position.x -= 0.04; o.position.y -= 0.1; });   // v9: contenuto centrato nel riquadro (prima era alto e un po' a destra)
  // ---------------- B13: lampadina, bicchiere, secchio, vasca, cilindro che oscilla
  const icL = I.icon(0, 1.2, 0.5); icone.push(icL); const lam = makeLampadina(icL.c); lam.scale.setScalar(1.35);
  const icR = [[-1.0, makeBicchiere], [0, makeSecchio], [1.0, makeVasca]].map(([x, mk]) => { const ic = I.icon(x, 1.2, 0.42); ic.mod = mk(ic.c); icone.push(ic); return ic; });
  // il blocco di vetro (la risposta non si vede): cilindro di vetro scuro lucido con il riflesso
  const vetrino = { g: new THREE.Group() }; hud.add(vetrino.g);
  mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.8, 40), new THREE.MeshStandardMaterial({ color: 0x9fe0c8, roughness: 0.05, metalness: 0.1, emissive: 0x3aa07a, emissiveIntensity: 0.35, transparent: true, opacity: 0.8 }), vetrino.g);   // v8: vetro chiaro verde acqua (prima sembrava un blocco nero)
  mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.62, 32), new THREE.MeshStandardMaterial({ color: 0x5cbf9a, roughness: 0.1, emissive: 0x2a8a62, emissiveIntensity: 0.3 }), vetrino.g);   // cuore più denso, dà profondità
  mesh(new THREE.PlaneGeometry(0.06, 0.66), basic(0xffffff, { transparent: true, opacity: 0.75 }), vetrino.g, V(-0.12, 0, 0.305)).rotation.y = -0.35;
  [0.4, -0.4].forEach(y => mesh(new THREE.TorusGeometry(0.3, 0.012, 8, 40), basic(0xe8fff4, { transparent: true, opacity: 0.8 }), vetrino.g, V(0, y, 0)).rotation.x = Math.PI / 2);   // bordi lucidi
  const vGlow = glow(0xb0ffe0, hud, 0.9);

  function aggiorna(t, tn) {
    // B2
    // B3
    I.showIcon(icC, pop(t, ...CLESSIDRA)); cl.set(clamp01((t - CLESSIDRA[0]) / 5.5)); cl.g.rotation.y = 0.3 * Math.sin(tn * 0.8);
    I.showIcon(icI, pop(t, ...ITALIA)); ita.rotation.y = 0.15 + 0.12 * Math.sin(tn * 0.9); fu.g.rotation.y = -0.3 + 0.3 * Math.sin(tn * 1.1);
    // B3 e B6: la pastiglia che si divide
    // v9: la pastiglia entra e esce con calma nel tempo del video (0,7 s), senza rimbalzo
    const inV = ([a, b]) => { const A = fwarp(a), B = fwarp(b); return smooth(ramp(tn, A, A + 0.7)) * (1 - smooth(ramp(tn, B - 0.45, B))); };
    const vis = Math.max(inV(TORTA), inV(TORTA6));
    past.visible = vis > 0.001; past.scale.setScalar(Math.max(0.001, 0.35 + 0.65 * vis)); past.position.y = 0.95 - 0.25 * (1 - vis);
    past.traverse(o => { if (o.material && o.material !== uLab.material && o.material !== puLab.material && o.material !== frLab.material && o.material !== u96.material) { o.material.transparent = vis < 0.999; o.material.opacity = vis; } });
    if (past.visible) {
      const in6 = t > 24, ku = in6 ? 1 : smooth(ramp(t, T_U, T_U + 0.5)), kp = in6 ? 1 : smooth(ramp(t, T_PU, T_PU + 0.5)), kf = in6 ? 1 : smooth(ramp(t, T_FR, T_FR + 0.5));
      const grig = USATA.clone().lerp(GRIGIO, ku);
      uM.color.copy(grig); uLab.material.opacity = ku; uLab.scale.setScalar(Math.max(0.001, backOut(ku))); uLab.visible = !in6; u96.visible = in6; u96.material.opacity = vis; uLab.material.opacity = ku * vis;
      puM.color.copy(USATA).lerp(GRIGIO, ku).lerp(new THREE.Color(0x3fd46a), kp); puM.emissiveIntensity = 0.45 * kp;
      frM.color.copy(USATA).lerp(GRIGIO, ku).lerp(new THREE.Color(0xe8403a), kf); frM.emissiveIntensity = 0.35 * kf;
      const puOut = in6 ? 0 : kp;   // nella B6 il plutonio torna dentro, col l'uranio
      puP.position.copy(dir(A_PU)).multiplyScalar(0.3 * puOut).add(V(0, 0.3 * puOut, 0));
      frP.position.copy(dir(A_FR)).multiplyScalar(0.5 * kf).add(V(0, -0.26 * kf, 0));
      // v6: niente aloni dentro i pezzi (facevano macchie di luce sulle facce)
      corpo.rotation.y = -0.15 + 0.08 * Math.sin(tn * 0.8);
      const wp = o => o.getWorldPosition(new THREE.Vector3()), loc = w => past.worldToLocal(w);
      const pp = loc(wp(puP).add(dir(A_PU).multiplyScalar(PR * 0.6).applyEuler(corpo.rotation).multiplyScalar(past.scale.x)));
      puLab.position.set(pp.x + 0.12, pp.y + 0.62, 0.7); const lp = in6 ? 0 : kp; puLab.material.opacity = lp; puLab.scale.setScalar(Math.max(0.001, backOut(lp)));   // v6: sopra il pezzo verde
      const fp = loc(wp(frP).add(dir(A_FR).multiplyScalar(PR * 0.6).applyEuler(corpo.rotation).multiplyScalar(past.scale.x)));
      frLab.position.set(Math.min(fp.x + 0.15, 1.05), fp.y - 0.72, 0.7); frLab.material.opacity = kf; frLab.scale.setScalar(Math.max(0.001, backOut(kf)));   // v6: sotto il pezzo rosso
      frP.visible = !in6; frLab.visible = !in6;   // v7: nella B5 niente fetta dei frammenti né scritta
      const diviso = in6 || kp > 0.001 || kf > 0.001; intera.visible = !diviso; corpoU.visible = diviso; puP.visible = diviso; if (!in6) frP.visible = diviso;
      giro.visible = in6; giro.rotation.z = tn * 1.3;   // frecce nel verso delle punte
    }
    // B8
    // v8: il pannello entra in 0,7 s di video (prima 0,18 s) salendo un po' e sfumando, ed esce sfumando
    const R0 = fwarp(RIGHELLI[0]), R1 = fwarp(RIGHELLI[1]), pa = smooth(ramp(tn, R0, R0 + 0.7)) * (1 - smooth(ramp(tn, R1 - 0.5, R1)));
    pan.visible = pa > 0.001; pan.scale.setScalar(0.9 + 0.1 * pa); pan.position.y = 1.42 - 0.3 * (1 - pa);
    if (pan.visible) pan.traverse(o => { const m = o.material; if (m && !o.userData.glowOk) { if (m.userData.op0 === undefined) { m.userData.op0 = m.transparent ? m.opacity : 1; m.transparent = true; } m.opacity = m.userData.op0 * pa; } });   // v9: l'opacità di partenza sta sul materiale (i bordi delle barre condividono lo stesso materiale e prima restavano quasi invisibili)
    const p = ramp(t, ...CORSA);
    righe.forEach(r => { r.grad.visible = pa > 0.98 || tn > R0 + 1; r.cover.scale.x = Math.max(0.001, 1 - p);   // il colore non traspare dalla copertura mentre il pannello sfuma in entrata
      const vis = smooth(clamp01((p - r.at) / 0.05)); r.nn.material.opacity = vis * pa; r.nn.userData.glowOk = true; r.tic.visible = vis > 0.01; const hit = clamp01((p - r.fG) / 0.06); r.ok.material.opacity = pa * 0.9 * hit * (1 - 0.5 * clamp01((p - r.fG - 0.15) / 0.3)) * (0.8 + 0.2 * Math.sin(tn * 6)); });
    pel.rotation.y = 0.3 + 0.25 * Math.sin(tn * 0.9); cv.g.rotation.y = 0.3 * Math.sin(tn * 0.8);
    // B13
    I.showIcon(icL, pop(t, ...LAMPADINA, 0.4, 0.3)); lam.rotation.y = 0.4 * Math.sin(tn * 0.9);
    icR.forEach((ic, i) => { I.showIcon(ic, pop(t, RISPOSTE[i], FINE13)); ic.mod.rotation.y = (i === 2 ? -0.35 : 0) + 0.2 * Math.sin(tn * 0.9 + i); });
    const va = pop(t, VETRINO, FINE13); vetrino.g.visible = va > 0.001;
    const amp = lerp(0.12, 1.0, smooth(ramp(t, RISPOSTE[0], RISPOSTE[1])));
    vetrino.g.position.set(amp * Math.sin(tn * 1.25), 1.98 + 0.04 * Math.sin(tn * 3), 0.4); vetrino.g.scale.setScalar(Math.max(0.001, 0.42 * va)); vetrino.g.rotation.set(0.15, tn * 0.8, 0.15 * Math.cos(tn * 1.25));
    vGlow.position.copy(vetrino.g.position).add(V(0, 0, -0.1)); vGlow.material.opacity = 0.5 * va;
    I.centerIcons(icone);
  }
  return { aggiorna, lampo: () => 0 };
}
