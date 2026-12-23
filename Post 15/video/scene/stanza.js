// Puntata 15, v8 — STANZA (B1–B3, B11–B14). Modelli della v7; tempi, camera, recitazione e finale rifatti.
import { THREE, V, clamp01, smooth, ramp, lerp, hash, win, backOut, std, basic, mesh, glow, setSeed } from '/comune/base.js';
import { W, H } from '/comune/base.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { ambiente, vinile, pareteTex, soffittoTex, legnoTex, rugosita } from './materiali.js';
import { creaMascotte, R0, WAVE, POINT, creaLabiale, creaBlink } from '/comune/mascotte.js';
import { B, P, EXIT, END, SPEECH, LIP, SW } from '../tempi.js';
import { curva, respiro } from '../camera.js';
export const T = { nuc1: P('B1', 'NUCLEARE'), ris: P('B2', 'risonanza'), mag: P('B2', 'magnetica'), nuc2: P('B2', 'nucleare'), ma: P('B2', 'Ma'), tolta: P('B2', 'tolta') - 0.05, paura: P('B2', 'faceva'),
  geiger: B.B3[0] - 0.15, niente: P('B3', 'niente'), dentro: P('B3', 'lavora'), bob: P('B11', 'bobine') - 0.15, vibra: P('B11', 'vibrano'), cambia: P('B11', 'cambiano'), capire: P('B11', 'capire'),
  ogg: P('B12', 'oggetti') - 0.3, attira: P('B12', 'attira'), dom: P('B12', 'questo'), nuc3: P('B13', 'NUCLEARE'), atomi: P('B13', 'ma') - 0.05, li: P('B13', 'lì'), volte: P('B13', 'volte'), parola: P('B13', 'fa', 1), comm: P('B14', 'commenti') };
const ORO = [255, 150, 30], NERO = [40, 46, 56];   // v7: luce bianca fredda che si spegne nel grafite (prima oro → nero)
function creaScritta(parent, LW = 1.5) {
  const cw = 1024, ch = 300, c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const g = c.getContext('2d'), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const LH = LW * ch / cw;
  const m = mesh(new THREE.PlaneGeometry(LW, LH), basic(0xffffff, { map: tex, transparent: true, depthWrite: false }), parent);
  const RIGHE = [['RISONANZA MAGNETICA', 66, 108], ['NUCLEARE', 92, 212]];
  const POS = RIGHE.map(([s_, size, y]) => { g.font = `700 ${size}px Poppins`; const w = g.measureText(s_).width, x0 = cw / 2 - w / 2;
    return { s: s_, size, y, x0, w, xs: [...s_].map((_, i) => x0 + g.measureText(s_.slice(0, i)).width), ws: [...s_].map(ch_ => g.measureText(ch_).width) }; });
  const colore = (a, al = 1) => { const k = smooth(clamp01((a - 0.1) / 0.55)); const q = ORO.map((v, i) => Math.round(lerp(v, NERO[i], k))); return `rgba(${q[0]},${q[1]},${q[2]},${al})`; };
  let last = '';
  function draw(eta, etaCornice, u, u2 = 0) {
    const key = eta.map(r => r.map(a => a === null ? '-' : Math.min(2, a).toFixed(2)).join(',')).join('|') + '|' + (etaCornice === null ? '-' : Math.min(2, etaCornice).toFixed(2)) + '|' + u.toFixed(3) + '|' + u2.toFixed(3);
    if (key === last) return; last = key;
    g.clearRect(0, 0, cw, ch);
    if (etaCornice !== null) {   // cornice che si disegna girando, oro → nero
      const pr = clamp01(etaCornice / 0.9), x = 22, y = 18, w = cw - 44, h = ch - 36, r = 46, per = 2 * (w + h - 4 * r) + 2 * Math.PI * r;
      g.save(); g.lineWidth = 7; g.strokeStyle = colore(etaCornice - 0.3); g.shadowColor = `rgba(170,215,255,${0.6 * (1 - smooth(clamp01((etaCornice - 0.2) / 1.2)))})`; g.shadowBlur = 16; g.lineWidth = 4;
      g.setLineDash([per * pr, per]); g.beginPath(); g.roundRect(x, y, w, h, r); g.stroke(); g.restore();
    }
    g.textBaseline = 'middle'; g.textAlign = 'left';
    POS.forEach((R, ri) => { g.font = `700 ${R.size}px Poppins`;
      [...R.s].forEach((ch_, i) => { const a = eta[ri][i]; if (a === null || a === undefined || ch_ === ' ') return;
        const al = smooth(clamp01(a / 0.18)), cal = 1 - smooth(clamp01((a - 0.15) / 1.1));
        g.save(); g.shadowColor = `rgba(255,170,60,${0.6 * cal})`; g.shadowBlur = 20 * cal; g.fillStyle = colore(a, al);
        const sc = 1 + 0.06 * (1 - smooth(clamp01(a / 0.25))); const cx = R.xs[i] + R.ws[i] / 2;
        g.translate(cx, R.y); g.scale(sc, sc); g.fillText(ch_, -R.ws[i] / 2, 0); g.restore(); }); });
    if (u > 0) {   // la gomma toglie NUCLEARE da DESTRA a sinistra, come si muove (nota v3), con il bordo sbavato e un alone grigio
      const R = POS[1], x1 = R.x0 + R.w + 18, xe = x1 - (R.w + 36) * u;
      // prima passata: resta un alone sbavato; la seconda (da sinistra a destra) lo pulisce
      g.save(); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 0.84; g.fillStyle = '#000'; g.beginPath(); g.moveTo(x1 + 4, R.y - 62); g.lineTo(x1 + 4, R.y + 62); for (let j = 12; j >= 0; j--) g.lineTo(xe - 14 * hash(j * 3.1 + Math.floor(u * 26)) + 6 * Math.sin(j * 1.3), R.y - 62 + j * 124 / 12); g.closePath(); g.fill(); g.restore();
      if (u2 > 0) g.clearRect(R.x0 - 40, R.y - 64, (R.w + 80) * u2, 128);
    }
    tex.needsUpdate = true;
  }
  const posLettera = (ri, i) => { const R = POS[ri]; return V((R.xs[i] + R.ws[i] / 2) / cw * LW - LW / 2, LH / 2 - R.y / ch * LH, 0.02); };
  const yRiga = ri => LH / 2 - POS[ri].y / ch * LH;
  return { m, draw, posLettera, yRiga, N: POS.map(R => R.s.length), larghezza: ri => POS[ri].w / cw * LW };
}

export async function creaStanza(renderer) {
  setSeed(1401);
  // v7 (20/12/2026, richiesta dell'autore: «meno giocattolosa, più realistica, come la puntata 12»): luce d'ambiente vera
  // (RoomEnvironment, come rbmk.js e sala.js della 12) per i riflessi della vernice, luci più basse e ombre più morbide,
  // stanza con il controsoffitto, le pareti a pannelli, la parete di doghe di legno illuminata dall'alto e il vinile.
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xd9dbdc);
  scene.environment = ambiente(renderer); scene.environmentIntensity = 0.3;
  
  const camera = new THREE.PerspectiveCamera(44, W / H, 0.05, 200); scene.add(camera); let ledM, lu, soff; const LUCI = [], luce_ = (l) => { LUCI.push([l, l.intensity]); return l; };

  scene.add(luce_(new THREE.HemisphereLight(0xcfe0f6, 0x4a4640, 0.26)));
  { const sole = new THREE.DirectionalLight(0xfff1e0, 1.05); sole.position.set(4.2, 6.2, 3.2); sole.castShadow = true;
    sole.shadow.mapSize.set(2048, 2048); Object.assign(sole.shadow.camera, { left: -4.5, right: 4.5, top: 4, bottom: -2.5, near: 1, far: 20 }); sole.shadow.radius = 8; sole.shadow.bias = -0.0004; sole.shadow.normalBias = 0.02;
    scene.add(luce_(sole)); scene.add(sole.target); }
  { const fill = new THREE.DirectionalLight(0xcfe0ff, 0.22); fill.position.set(-5, 2.5, 6); scene.add(luce_(fill)); }
  const ZW = -3.2, YC = 3.3;   // parete di fondo e controsoffitto
  // pavimento in vinile con un riflesso appena accennato (specchio sotto il vinile quasi opaco)
  { const f = mesh(new THREE.PlaneGeometry(24, 24), std(0xffffff, { map: vinile([6, 6]), roughness: 0.42, roughnessMap: rugosita([10, 10]), transparent: true, opacity: 0.95 }), scene); f.rotation.x = -Math.PI / 2; f.receiveShadow = true;
    const spec = new Reflector(new THREE.PlaneGeometry(24, 24), { textureWidth: W / 2, textureHeight: H / 2, color: 0x6c6f73, clipBias: 0.003 });
    spec.rotation.x = -Math.PI / 2; spec.position.y = -0.002; scene.add(spec); }
  // luci dal controsoffitto: pannelli a LED (che si vedono nell'inquadratura larga) con la loro luce a cono
  { soff = mesh(new THREE.PlaneGeometry(24, 14), std(0xffffff, { map: soffittoTex([40, 23.3]), roughness: 0.9, emissive: 0xffffff, emissiveMap: soffittoTex([40, 23.3]), emissiveIntensity: 0.55 }), scene, V(0, YC, 3.8)); soff.rotation.x = Math.PI / 2;
    ledM = basic(0xfbfcff);
    for (const [x, z] of [[-1.2, -0.3], [1.2, -0.3], [-1.2, 2.1], [1.2, 2.1], [3.6, 0.9], [-3.6, 0.9]]) {
      mesh(new THREE.BoxGeometry(1.18, 0.02, 0.58), ledM, scene, V(x, YC - 0.012, z));
      mesh(new THREE.BoxGeometry(1.24, 0.03, 0.64), std(0xc9ccd0, { metalness: 0.5, roughness: 0.4 }), scene, V(x, YC - 0.004, z)); }
    for (const [x, z] of [[-1.2, 0.6], [1.2, 0.6]]) { const sp = new THREE.SpotLight(0xfff4e6, 0.9, 10, 0.85, 0.95, 1.4); sp.position.set(x, YC - 0.05, z); sp.target.position.set(x * 0.6, 0, z - 0.4); scene.add(luce_(sp)); scene.add(sp.target); } }
  // ombre di contatto (occlusione finta) sotto la macchina, il lettino e i mobili, e lungo l'attacco parete-pavimento
  const macchia = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    gr.addColorStop(0, 'rgba(18,20,24,0.6)'); gr.addColorStop(0.55, 'rgba(18,20,24,0.28)'); gr.addColorStop(1, 'rgba(18,20,24,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const ombra = (x, z, w, d, o = 1) => { const m = mesh(new THREE.PlaneGeometry(w, d), basic(0xffffff, { map: macchia, transparent: true, opacity: o, depthWrite: false }), scene, V(x, 0.004, z)); m.rotation.x = -Math.PI / 2; m.renderOrder = 1; return m; };
  ombra(0, 0, 3.0, 2.6); ombra(0, 2.0, 1.1, 1.9, 0.7); ombra(3.0, -2.75, 1.6, 0.9, 0.8); ombra(-2.7, -1.6, 1.0, 0.8, 0.6);
  { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 64);
    gr.addColorStop(0, 'rgba(30,32,36,0)'); gr.addColorStop(1, 'rgba(30,32,36,0.4)'); g.fillStyle = gr; g.fillRect(0, 0, 4, 64);
    mesh(new THREE.PlaneGeometry(24, 0.6), basic(0xffffff, { map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }), scene, V(0, 0.3, ZW + 0.035));
    const m = mesh(new THREE.PlaneGeometry(24, 0.5), basic(0xffffff, { map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }), scene, V(0, 0.003, ZW + 0.25)); m.rotation.x = -Math.PI / 2; m.rotation.z = Math.PI;
    // ombra morbida sotto il controsoffitto
    const s = mesh(new THREE.PlaneGeometry(24, 0.7), basic(0xffffff, { map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, opacity: 0.6 }), scene, V(0, YC - 0.35, ZW + 0.03)); s.rotation.z = Math.PI; }
  // parete a pannelli e zoccolo
  { const w = mesh(new THREE.PlaneGeometry(24, YC), std(0xffffff, { map: pareteTex([20, 1]), roughness: 0.92 }), scene, V(0, YC / 2, ZW)); w.receiveShadow = true;
    mesh(new THREE.BoxGeometry(24, 0.1, 0.02), std(0x5c6066, { roughness: 0.5 }), scene, V(0, 0.05, ZW + 0.01)); }
  // parete di doghe verticali di rovere dietro la macchina, con la striscia di luce calda nascosta in alto (sale nuove)
  { const X0 = 1.3, LW_ = 4.2, n = 34, dx = LW_ / n, legno = std(0xffffff, { map: legnoTex([1, 1]), roughness: 0.62 });
    mesh(new THREE.BoxGeometry(LW_ + 0.04, YC, 0.02), std(0x2a2622, { roughness: 0.8 }), scene, V(X0, YC / 2, ZW + 0.012));
    const doga = new THREE.InstancedMesh(new THREE.BoxGeometry(dx * 0.72, YC - 0.12, 0.045), legno, n); doga.receiveShadow = true;
    const mm = new THREE.Matrix4(); for (let i = 0; i < n; i++) { mm.makeTranslation(X0 - LW_ / 2 + dx * (i + 0.5), (YC - 0.12) / 2 + 0.1, ZW + 0.045); doga.setMatrixAt(i, mm); } scene.add(doga);
    const c = document.createElement('canvas'); c.width = 4; c.height = 128; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, 'rgba(255,214,160,0.55)'); gr.addColorStop(1, 'rgba(255,214,160,0)'); g.fillStyle = gr; g.fillRect(0, 0, 4, 128);
    lu = mesh(new THREE.PlaneGeometry(LW_, 1.4), basic(0xffffff, { map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), scene, V(X0, YC - 0.75, ZW + 0.072)); lu.renderOrder = 2;
    mesh(new THREE.BoxGeometry(LW_, 0.02, 0.02), basic(0xffe3bd), scene, V(X0, YC - 0.03, ZW + 0.09)); }
  // finestra della sala comandi: vetro scuro che riflette, con la sala in penombra dietro (scrivania e tre monitor)
  { const c = document.createElement('canvas'); c.width = 512; c.height = 288; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 288); gr.addColorStop(0, '#1f2a36'); gr.addColorStop(1, '#141c26'); g.fillStyle = gr; g.fillRect(0, 0, 512, 288);
    g.fillStyle = '#0d131a'; g.fillRect(0, 196, 512, 92);
    [[110, 126], [230, 118], [350, 130]].forEach(([x, y], i) => { g.fillStyle = '#05080c'; g.fillRect(x - 5, y - 5, 90, 60);
      const s = g.createLinearGradient(x, y, x + 80, y + 50); s.addColorStop(0, '#2c4a66'); s.addColorStop(1, '#1d3247'); g.fillStyle = s; g.fillRect(x, y, 80, 50);
      g.fillStyle = 'rgba(150,190,230,0.35)'; for (let k = 0; k < 4; k++) g.fillRect(x + 8, y + 8 + k * 10, 26 + 30 * hash(i * 5 + k), 3); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const X = -2.35, Y = 1.75, WW = 1.9, HH = 1.05, Z = ZW;
    mesh(new THREE.PlaneGeometry(WW, HH), new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.05, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.03 }), scene, V(X, Y, Z + 0.01));
    const fr = std(0xb8bcc1, { roughness: 0.35, metalness: 0.6 }), sp = 0.06;
    mesh(new THREE.BoxGeometry(WW + 2 * sp, sp, 0.09), fr, scene, V(X, Y + HH / 2 + sp / 2, Z + 0.04));
    mesh(new THREE.BoxGeometry(WW + 2 * sp, sp, 0.12), fr, scene, V(X, Y - HH / 2 - sp / 2, Z + 0.05));
    mesh(new THREE.BoxGeometry(sp, HH, 0.09), fr, scene, V(X - WW / 2 - sp / 2, Y, Z + 0.04));
    mesh(new THREE.BoxGeometry(sp, HH, 0.09), fr, scene, V(X + WW / 2 + sp / 2, Y, Z + 0.04));
    // citofono e spia «campo magnetico» accanto alla finestra
    mesh(new RoundedBoxGeometry(0.16, 0.24, 0.03, 2, 0.01), std(0xe9eaeb, { roughness: 0.4 }), scene, V(X + WW / 2 + 0.3, 1.45, Z + 0.02));
    mesh(new THREE.CircleGeometry(0.045, 24), std(0x2a2e33, { roughness: 0.6 }), scene, V(X + WW / 2 + 0.3, 1.49, Z + 0.036));
    mesh(new THREE.CircleGeometry(0.014, 12), basic(0x60d070), scene, V(X + WW / 2 + 0.3, 1.38, Z + 0.036)); }
  // armadio a destra (laminato chiaro con le maniglie a barra), carrello con la bobina per il ginocchio
  { const a = mesh(new RoundedBoxGeometry(1.1, 2.0, 0.55, 3, 0.02), std(0xeeeeec, { roughness: 0.45 }), scene, V(3.0, 1.0, -2.85)); a.castShadow = true; a.receiveShadow = true;
    mesh(new THREE.BoxGeometry(0.01, 1.9, 0.01), std(0x9aa0a6), scene, V(3.0, 1.0, -2.57));
    [-0.08, 0.08].forEach(x => mesh(new THREE.BoxGeometry(0.018, 0.4, 0.025), std(0x8a9098, { metalness: 0.8, roughness: 0.25 }), scene, V(3.0 + x, 1.1, -2.555))); }
  { const c = new THREE.Group(); c.position.set(-2.7, 0, -1.6); c.rotation.y = 0.4; scene.add(c);
    const met = std(0xc9ced4, { metalness: 0.8, roughness: 0.28 });
    [0.25, 0.75].forEach(y => { const p = mesh(new RoundedBoxGeometry(0.7, 0.035, 0.45, 2, 0.012), std(0xe7e8e9, { roughness: 0.4 }), c, V(0, y, 0)); p.castShadow = true; });
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.75, 8), met, c, V(a * 0.32, 0.4, b * 0.2)));
    // bobina per il ginocchio: guscio bianco a due metà con la fascia grigia
    const bob = mesh(new THREE.TorusGeometry(0.12, 0.055, 16, 32), std(0xeef0f2, { roughness: 0.35 }), c, V(0, 0.86, 0)); bob.rotation.x = Math.PI / 2; bob.scale.z = 1.6; bob.castShadow = true;
    const fa = mesh(new THREE.TorusGeometry(0.12, 0.057, 16, 32, Math.PI * 0.4), std(0x6d747c, { roughness: 0.5 }), c, V(0, 0.86, 0)); fa.rotation.x = Math.PI / 2; fa.scale.z = 1.6; }

  // ---- la macchina, in proporzioni vere: scocca larga con il tubo stretto (diametro circa un terzo dell'altezza),
  // cornice chiara con l'anello di luce azzurra, due display ai lati, zoccolo scuro; bobine di rame dentro (B11)
  const mac = new THREE.Group(); scene.add(mac);
  const CY = 1.07, RB = 0.37, D = 1.8;
  const shellM = new THREE.MeshPhysicalMaterial({ color: 0xdfe3e8, roughness: 0.36, roughnessMap: rugosita([3, 3]), clearcoat: 0.35, clearcoatRoughness: 0.35, transparent: true, opacity: 1 });   // vernice lucida (nota v2: «ancora più realistica»)
  { const s = new THREE.Shape(), w = 1.15, y0 = 0.08, y1 = 2.45, r = 0.62;
    s.moveTo(-w + r, y0); s.lineTo(w - r, y0); s.quadraticCurveTo(w, y0, w, y0 + r); s.lineTo(w, y1 - r); s.quadraticCurveTo(w, y1, w - r, y1);
    s.lineTo(-w + r, y1); s.quadraticCurveTo(-w, y1, -w, y1 - r); s.lineTo(-w, y0 + r); s.quadraticCurveTo(-w, y0, -w + r, y0);
    const h = new THREE.Path(); h.absarc(0, CY, RB + 0.07, 0, Math.PI * 2, true); s.holes.push(h);   // il bevel restringe il foro di 0,06
    const geo = new THREE.ExtrudeGeometry(s, { depth: D, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 5, curveSegments: 64 });
    geo.translate(0, 0, -D / 2); const m = mesh(geo, shellM, mac); m.castShadow = true; m.receiveShadow = true; }
  // cornice a imbuto intorno al tubo (profilo ruotato), come sulle macchine vere
  const bezelM = new THREE.MeshPhysicalMaterial({ color: 0xd8dadc, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.15, transparent: true, opacity: 1, side: THREE.DoubleSide });
  { const prof = [[RB, -0.02], [RB + 0.015, 0.02], [RB + 0.05, 0.045], [0.5, 0.075], [0.7, 0.09], [0.8, 0.09], [0.835, 0.07], [0.845, 0.0]].map(([r, z]) => new THREE.Vector2(r, z));
    const geo = new THREE.LatheGeometry(prof, 96); geo.rotateX(Math.PI / 2); const bz = mesh(geo, bezelM, mac, V(0, CY, D / 2 + 0.05)); bz.castShadow = true; }
  mesh(new THREE.TorusGeometry(RB + 0.006, 0.012, 8, 64), std(0x7d838a, { roughness: 0.35, metalness: 0.3 }), mac, V(0, CY, D / 2 + 0.07));
  // giunture del pannello frontale e fasce basse più scure ai lati
  const giuM = std(0xa9adb2, { roughness: 0.5 });
  [-1, 1].forEach(sd => { mesh(new THREE.BoxGeometry(0.008, 1.2, 0.006), giuM, mac, V(sd * 0.99, 1.15, D / 2 + 0.062));
    mesh(new RoundedBoxGeometry(0.06, 0.5, D * 0.98, 2, 0.02), std(0x8d939a, { roughness: 0.4, metalness: 0.2 }), mac, V(sd * 1.17, 0.36, 0)); });
  mesh(new THREE.BoxGeometry(1.6, 0.008, 0.006), giuM, mac, V(0, 0.33, D / 2 + 0.062));
  const lucePM = basic(0xa9d8ff, { transparent: true, opacity: 1 });
  const anelloLuce = mesh(new THREE.TorusGeometry(0.62, 0.01, 8, 96), lucePM, mac, V(0, CY, D / 2 + 0.145));
  const linerM = (() => { const c = document.createElement('canvas'); c.width = 8; c.height = 256; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#d6dade'); gr.addColorStop(0.5, '#b4bac0'); gr.addColorStop(1, '#d6dade'); g.fillStyle = gr; g.fillRect(0, 0, 8, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return basic(0xffffff, { map: t, side: THREE.BackSide, transparent: true, opacity: 1 }); })();   // dentro il tubo è chiaro (senza, la luce dal basso lo tingeva di verde)
  { const l = mesh(new THREE.CylinderGeometry(RB, RB, D + 0.1, 64, 1, true), linerM, mac, V(0, CY, 0)); l.rotation.x = Math.PI / 2; }
  { const st = mesh(new THREE.TorusGeometry(RB - 0.01, 0.01, 6, 48, Math.PI * 0.5), basic(0xffffff, { transparent: true, opacity: 1 }), mac, V(0, CY, D / 2 - 0.15)); st.rotation.z = Math.PI * 0.25; }
  mesh(new RoundedBoxGeometry(2.25, 0.1, 1.75, 2, 0.03), std(0x3c4046, { roughness: 0.55 }), mac, V(0, 0.05, 0));
  // display ai lati del tubo (vetro scuro con righe di stato) e lucine sul display di destra
  const dispTex = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 160; const g = c.getContext('2d');
    g.fillStyle = '#0b1118'; g.fillRect(0, 0, 128, 160); g.fillStyle = '#8fc6ee'; g.fillRect(14, 18, 54, 6); g.fillStyle = 'rgba(160,200,235,0.45)';
    for (let k = 0; k < 5; k++) g.fillRect(14, 44 + k * 20, 40 + 50 * hash(k * 3.3), 6);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  [-1, 1].forEach(sd => { mesh(new RoundedBoxGeometry(0.22, 0.28, 0.03, 2, 0.01), new THREE.MeshPhysicalMaterial({ color: 0x0c1016, roughness: 0.08, clearcoat: 1 }), mac, V(sd * 0.94, CY, D / 2 + 0.06));
    mesh(new THREE.PlaneGeometry(0.18, 0.23), basic(0xffffff, { map: dispTex }), mac, V(sd * 0.94, CY, D / 2 + 0.077)); });
  const led = [0x5fd06a, 0xffc93a, 0x4f9be6].map((c, i) => mesh(new THREE.SphereGeometry(0.015, 10, 8), basic(c), mac, V(0.885 + i * 0.05, CY - 0.18, D / 2 + 0.07)));
  // ---- dentro la scocca (B11, nota v2: «più realistiche»): 4 bobine principali di filo di rame avvolto, con le flange scure;
  // la bobina di gradiente (cilindro di resina con le spire a impronta digitale); l'antenna a radiofrequenza «a gabbia d'uccello»
  const avvolto = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d');
    for (let y = 0; y < 256; y += 4) { const v = 150 + 40 * hash(y * 1.7); g.fillStyle = `rgb(${v + 50},${Math.round(v * 0.55)},${Math.round(v * 0.25)})`; g.fillRect(0, y, 64, 3); g.fillStyle = 'rgba(60,25,5,0.6)'; g.fillRect(0, y + 3, 64, 1); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(24, 1); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const coppM = new THREE.MeshStandardMaterial({ map: avvolto, metalness: 0.6, roughness: 0.35, emissive: 0x3a1804, emissiveIntensity: 0.3, side: THREE.DoubleSide });
  const flangiaM = std(0x3a3f47, { roughness: 0.5, metalness: 0.4, side: THREE.DoubleSide });
  const interno = new THREE.Group(); interno.position.set(0, CY, 0); mac.add(interno); interno.visible = false;
  [-0.62, -0.21, 0.21, 0.62].forEach(z => { const g = new THREE.Group(); g.position.z = z; interno.add(g);
    const c = mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.3, 64, 1, true), coppM, g); c.rotation.x = Math.PI / 2;
    const c2 = mesh(new THREE.CylinderGeometry(0.74, 0.74, 0.3, 64, 1, true), coppM, g); c2.rotation.x = Math.PI / 2;
    [-0.155, 0.155].forEach(dz => mesh(new THREE.RingGeometry(0.72, 0.9, 64), flangiaM, g, V(0, 0, dz))); });
  const gradTex = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
    g.fillStyle = '#3f5a4c'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#d0873f'; g.lineWidth = 3;
    for (const cx of [128, 384]) for (let r = 12; r < 110; r += 10) { g.beginPath(); g.ellipse(cx, 128, r * 1.1, r * 0.9, 0, 0, 7); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.repeat.set(2, 1); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const gradM = new THREE.MeshStandardMaterial({ map: gradTex, roughness: 0.5, metalness: 0.2, side: THREE.DoubleSide, transparent: true, opacity: 0.95 });
  const gradiente = mesh(new THREE.CylinderGeometry(0.56, 0.56, 1.7, 64, 1, true), gradM, interno); gradiente.rotation.x = Math.PI / 2;
  const rfM = std(0xd8dde3, { metalness: 0.8, roughness: 0.25, emissive: 0x6fc3ff, emissiveIntensity: 0 });
  const gabbia = new THREE.Group(); interno.add(gabbia);
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; const r = mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.0, 8), rfM, gabbia, V(Math.cos(a) * 0.44, Math.sin(a) * 0.44, 0)); r.rotation.x = Math.PI / 2; }
  [-0.5, 0.5].forEach(z => mesh(new THREE.TorusGeometry(0.44, 0.02, 8, 64), rfM, gabbia, V(0, 0, z)));
  // scritta sul fronte, sopra la cornice del tubo
  const targa = creaScritta(mac, 1.5); targa.m.position.set(0, 2.16, D / 2 + 0.066); targa.m.renderOrder = 2;
  // ---- lettino: piedistallo rastremato, carrello, piano con il materassino scuro e il cuscino
  { const g = mesh(new RoundedBoxGeometry(0.46, 0.52, 1.3, 3, 0.04), new THREE.MeshPhysicalMaterial({ color: 0xe4e5e6, roughness: 0.35, clearcoat: 0.6 }), scene, V(0, 0.28, 1.95)); g.castShadow = true; g.receiveShadow = true;
    mesh(new RoundedBoxGeometry(0.5, 0.05, 1.34, 2, 0.02), std(0x3c4046, { roughness: 0.6 }), scene, V(0, 0.025, 1.95));
    const h = mesh(new RoundedBoxGeometry(0.62, 0.2, 1.6, 3, 0.05), new THREE.MeshPhysicalMaterial({ color: 0xeeeff0, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.15 }), scene, V(0, 0.622, 1.93)); h.castShadow = true;
    mesh(new THREE.BoxGeometry(0.625, 0.01, 1.4), std(0x8d939a, { roughness: 0.4 }), scene, V(0, 0.58, 1.93)); }
  const piano = new THREE.Group(); scene.add(piano);
  // v9: piano a culla con il fondo curvo CONCENTRICO al tubo (raggio 0,335 contro 0,37): scorre dentro senza toccarlo, come quelli veri
  { const R1 = 0.335, yT = 0.822, a0 = Math.acos((CY - yT) / R1), sh = new THREE.Shape(); for (let k = 0; k <= 40; k++) { const a = -a0 + 2 * a0 * k / 40, x = Math.sin(a) * R1, y = CY - Math.cos(a) * R1; k ? sh.lineTo(x, y) : sh.moveTo(x, y); } sh.lineTo(Math.sin(a0) * R1 - 0.018, yT); sh.lineTo(-Math.sin(a0) * R1 + 0.018, yT); sh.closePath();
    const a = mesh(new THREE.ExtrudeGeometry(sh, { depth: 2.36, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.008, bevelSegments: 4 }).translate(0, 0, -1.18), new THREE.MeshPhysicalMaterial({ color: 0xe9eaeb, roughness: 0.3, clearcoat: 0.7 }), piano); a.castShadow = true; a.receiveShadow = true;
    const b = mesh(new RoundedBoxGeometry(0.43, 0.062, 2.26, 4, 0.028), std(0x4a4e55, { roughness: 0.9 }), piano, V(0, 0.844, 0)); b.castShadow = true; b.receiveShadow = true;
    mesh(new RoundedBoxGeometry(0.33, 0.055, 0.28, 4, 0.026), std(0x565a61, { roughness: 0.92 }), piano, V(0, 0.893, 0.95)).receiveShadow = true; }
  const RL = 0.12, SOPRA = 0.65, YL = 0.875 + RL;
  // ---- monitor su braccio dal soffitto, a destra della macchina (B10)
  const schermoG = new THREE.Group(); schermoG.position.set(1.8, 2.05, 0.15); schermoG.rotation.y = -0.4; scene.add(schermoG);   // dietro il piano della scritta: non la copre più (nota v2)
  mesh(new RoundedBoxGeometry(1.06, 0.76, 0.06, 3, 0.02), std(0x2a2d32, { roughness: 0.4, metalness: 0.3 }), schermoG, V(0, 0, -0.03));
  mesh(new THREE.PlaneGeometry(1.0, 0.7), basic(0x161a20), schermoG, V(0, 0, 0.001));
  mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.7, 10), std(0xb9c2cc, { metalness: 0.6, roughness: 0.3 }), schermoG, V(0, 1.2, -0.08));
  // ---- la mascotte nel mondo
  const M = creaMascotte(scene);
  const mg = M.group; mg.traverse(o => { if (o.isMesh) o.castShadow = true; });
  mg.children[0].visible = false;   // niente alone azzurro nella stanza chiara (sbiancava la targhetta)
  // contatore Geiger (nota v2: più bello e tenuto davvero in mano): corpo arancione con la maniglia in alto (la mano la stringe),
  // quadrante con la scala verde-giallo-rossa e l'ago fermo sullo zero, interruttore, sonda con la griglia collegata dal cavo a spirale
  const geiger = new THREE.Group(); mg.add(geiger);
  { const corpo = new THREE.MeshPhysicalMaterial({ color: 0xcfc8b6, roughness: 0.45, clearcoat: 0.3 }), scuro = std(0x23262b, { roughness: 0.5 }), met = std(0xc9ced4, { metalness: 0.85, roughness: 0.25 });
    mesh(new RoundedBoxGeometry(0.72, 0.46, 0.34, 4, 0.07), corpo, geiger, V(0, -0.33, 0));
    mesh(new THREE.TorusGeometry(0.17, 0.045, 10, 24, Math.PI), scuro, geiger, V(0, -0.1, 0));
    mesh(new RoundedBoxGeometry(0.34, 0.26, 0.02, 2, 0.02), std(0x1a1f27), geiger, V(-0.12, -0.3, 0.172));
    const q = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 96; const g = c.getContext('2d');
      g.fillStyle = '#f6f2e6'; g.fillRect(0, 0, 128, 96); g.lineWidth = 9;
      [['#4caf50', Math.PI * 1.15, Math.PI * 1.45], ['#ffc93a', Math.PI * 1.45, Math.PI * 1.65], ['#e53935', Math.PI * 1.65, Math.PI * 1.85]].forEach(([col, a0, a1]) => { g.strokeStyle = col; g.beginPath(); g.arc(64, 84, 58, a0, a1); g.stroke(); });
      g.fillStyle = '#1d2433'; for (let k = 0; k <= 6; k++) { const a = Math.PI * (1.15 + 0.7 * k / 6); g.fillRect(64 + Math.cos(a) * 46 - 1, 84 + Math.sin(a) * 46 - 1, 3, 3); }
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    mesh(new THREE.PlaneGeometry(0.3, 0.22), basic(0xffffff, { map: q }), geiger, V(-0.12, -0.3, 0.184));
    mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.04, 14), scuro, geiger, V(0.2, -0.22, 0.18)).rotation.x = Math.PI / 2;
    mesh(new THREE.BoxGeometry(0.08, 0.05, 0.03), std(0x23262b), geiger, V(0.2, -0.38, 0.18));
    const sonda = new THREE.Group(); sonda.position.set(0.55, -0.42, 0.1); sonda.rotation.z = -0.15; geiger.add(sonda);
    mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.42, 18), met, sonda).rotation.z = Math.PI / 2;
    mesh(new THREE.CircleGeometry(0.068, 18), std(0x4a525e, { metalness: 0.6 }), sonda, V(0.212, 0, 0)).rotation.y = Math.PI / 2;
    mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 14), scuro, sonda, V(-0.27, 0, 0)).rotation.z = Math.PI / 2;
    const pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60; pts.push(V(lerp(0.36, 0.25, u) + 0.03 * Math.cos(u * 40), lerp(-0.42, -0.45, u) - 0.08 * Math.sin(Math.PI * u) + 0.03 * Math.sin(u * 40), lerp(0.1, -0.05, u))); }
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.012, 6), scuro, geiger); }
  const ago = new THREE.Group(); ago.position.set(-0.12, -0.37, 0.188); geiger.add(ago);
  mesh(new THREE.BoxGeometry(0.008, 0.13, 0.003), basic(0x1d2433), ago, V(0, 0.065, 0)); ago.rotation.z = 0.95;
  // cuffie enormi (B11)
  mg.traverse(o => { if (o.isMesh && o.material.color && o.material.color.getHex() === 0x58b0ff) { o.material.color.setHex(0x2f97ff); o.material.emissiveIntensity = 0.45; } });
  const cuffie = new THREE.Group(); mg.add(cuffie);
  { const bandM = std(0x2b2f35, { roughness: 0.55 }), cupM = new THREE.MeshPhysicalMaterial({ color: 0xd9dcdf, roughness: 0.4, clearcoat: 0.5 });
    mesh(new THREE.TorusGeometry(1.12, 0.09, 12, 40, Math.PI), bandM, cuffie, V(0, 0.05, 0));
    [-1, 1].forEach(sd => { const c = mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.34, 28), cupM, cuffie, V(sd * 1.1, 0.0, 0)); c.rotation.z = Math.PI / 2;
      mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.36, 24), bandM, cuffie, V(sd * 1.12, 0.0, 0)).rotation.z = Math.PI / 2; }); }
  const chiavi = new THREE.Group(); scene.add(chiavi);
  { const met = std(0xc9ccd3, { metalness: 0.85, roughness: 0.25 }), oro = std(0xd8b25a, { metalness: 0.8, roughness: 0.3 });
    mesh(new THREE.TorusGeometry(0.09, 0.012, 8, 28), met, chiavi);
    [[-0.5, met], [0.2, oro], [0.9, met]].forEach(([a, m], i) => { const k = new THREE.Group(); k.rotation.z = a - Math.PI / 2; chiavi.add(k);
      mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 20), m, k, V(0, -0.15, 0)).rotation.x = Math.PI / 2;
      mesh(new THREE.BoxGeometry(0.035, 0.2, 0.015), m, k, V(0, -0.3, 0));
      mesh(new THREE.BoxGeometry(0.035, 0.025, 0.015), m, k, V(0.03, -0.35 + i * 0.01, 0)); }); }
  chiavi.removeFromParent();
  { const t = new THREE.TextureLoader().load('/dati/fette.png'); t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(1 / 6, 1 / 4); t.offset.set(1 / 6, 1 / 4); mesh(new THREE.PlaneGeometry(0.66, 0.66), basic(0xb8c4d0, { map: t }), schermoG, V(0, 0, 0.004)); }
  // ---- B12: oggetti di metallo che volano verso la macchina (chiavi, forbici, chiave inglese, moneta, graffetta)
  const metM = std(0x6f7883, { metalness: 0.92, roughness: 0.27 }), OGG = [];
  const ogg = (g, da, a, s, dt, rot) => { const h = new THREE.Group(); h.add(g); scene.add(h); OGG.push({ h, da: V(...da), a: V(...a), s, dt, rot, sc: glow(0xffe2a0, scene, 0.30) }); };
  // v9: contorni veri (modelli/oggetti.py) estrusi con lo smusso
  metM.envMap = ambiente(renderer); metM.envMapIntensity = 0.62; const OS = await (await fetch('/dati/oggetti.json')).json();
  const estr = (n, sp, mat, par, z = 0, sm = 0.0008) => { const q = OS[n], s_ = new THREE.Shape(q.fuori.map(([x, y]) => new THREE.Vector2(x, y))); q.fori.forEach(h => s_.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))))); return mesh(new THREE.ExtrudeGeometry(s_, { depth: sp - 2 * sm, bevelEnabled: sm > 0, bevelThickness: sm, bevelSize: sm * 0.8, bevelOffset: -sm * 0.8, bevelSegments: 3 }).translate(0, 0, z - sp / 2 + sm), mat, par); };
  const met2 = metM.clone(); met2.color.setHex(0x6d7681); met2.roughness = 0.42; const ott = metM.clone(); ott.color.setHex(0xb8862c); ott.roughness = 0.28;
  { const f = new THREE.Group(), plM = new THREE.MeshPhysicalMaterial({ color: 0xb8231d, roughness: 0.38, clearcoat: 0.5 });   // forbici: due mezze forbici incrociate sul perno
    [1, -1].forEach(sd => { const b = new THREE.Group(); b.rotation.z = -sd * 0.20; f.add(b); const c = new THREE.Group(); if (sd < 0) c.rotation.y = Math.PI; b.add(c); estr('forbice_metallo', 0.004, metM, c, 0.0021); estr('forbice_manico', 0.013, plM, c, 0.0, 0.0035); });
    mesh(new THREE.CylinderGeometry(0.0062, 0.0062, 0.012, 28).rotateX(Math.PI / 2), met2, f); mesh(new THREE.BoxGeometry(0.0095, 0.0014, 0.0004), std(0x33373c), f, V(0, 0, 0.0061)).rotation.z = 0.6;
    const w = new THREE.Group(); estr('chiave_inglese', 0.0085, metM, w, 0, 0.0014); [-1, 1].forEach(sd => estr('chiave_incavo', 0.0006, met2, w, sd * 0.0043, 0));   // chiave combinata
    // moneta da 2 euro: corona argento, centro oro, bordo rialzato
    const m0 = new THREE.Group(), m = m0, RM = 0.0258, cg = 512, fac = (() => { const mk = rel => { const c = document.createElement('canvas'); c.width = c.height = cg; const g = c.getContext('2d'); g.fillStyle = rel ? '#707070' : '#c9ced4'; g.fillRect(0, 0, cg, cg); g.translate(cg / 2, cg / 2); g.fillStyle = rel ? '#707070' : '#d9ad4e'; g.beginPath(); g.arc(0, 0, 187, 0, 7); g.fill(); if (rel) { g.strokeStyle = '#303030'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 187, 0, 7); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 14; g.beginPath(); g.arc(0, 0, 247, 0, 7); g.stroke(); }
        const inc = rel ? '#ffffff' : '#a87f2c', arg = rel ? '#ffffff' : '#9aa1a9'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = inc; g.font = '700 300px Poppins'; g.fillText('2', -62, 14); g.font = '700 82px Poppins'; g.fillText('EURO', 62, 62); g.lineWidth = 7; g.strokeStyle = inc; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(30 + i * 20, -Math.sqrt(165 ** 2 - (30 + i * 20) ** 2)); g.lineTo(30 + i * 20, 8); g.stroke(); }
        g.fillStyle = arg; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.save(); g.translate(Math.cos(a) * 217, Math.sin(a) * 217); g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 7 : 17, b = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(Math.cos(b) * r, Math.sin(b) * r); } g.fill(); g.restore(); } const t = new THREE.CanvasTexture(c); if (!rel) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }; return { map: mk(false), bumpMap: mk(true) }; })();
    const mM = new THREE.MeshStandardMaterial({ color: 0xffffff, ...fac, bumpScale: 1.6, metalness: 0.75, roughness: 0.32, envMap: metM.envMap, envMapIntensity: 0.5 }); mesh(new THREE.CylinderGeometry(RM, RM, 0.0022, 120, 1, true).rotateX(Math.PI / 2), met2, m); [0, Math.PI].forEach(r => { mesh(new THREE.CircleGeometry(RM, 96).translate(0, 0, 0.0011), mM, m).rotation.y = r; }); mesh(new THREE.TorusGeometry(RM - 0.0006, 0.0011, 10, 120), metM, m); for (let i = 0; i < 90; i++) { const a = i / 90 * 6.2832, b = mesh(new THREE.BoxGeometry(0.0006, 0.0008, 0.0024), met2, m, V(Math.cos(a) * RM, Math.sin(a) * RM, 0)); b.rotation.z = a; }
    // mazzo di chiavi: tre chiavi forate infilate nell'anello
    const mz = new THREE.Group(); mesh(new THREE.TorusGeometry(0.0155, 0.0011, 10, 64), metM, mz); mesh(new THREE.TorusGeometry(0.0146, 0.0010, 10, 64), metM, mz, V(0, 0, 0.0018)); [['chiave_a', -0.55, metM, -0.003], ['chiave_b', 0.05, ott, 0.0], ['chiave_c', 0.62, met2, 0.003]].forEach(([n, a, mat, z]) => { const h = new THREE.Group(), r = 0.0150; h.position.set(Math.sin(a) * r, -Math.cos(a) * r, z); h.rotation.set(0, 0.12 * Math.sign(z), a); const k = new THREE.Group(); k.position.y = -0.0065; h.add(k); estr(n, 0.0022, mat, k, 0, 0.0004); mz.add(h); });
    const gp = new THREE.CatmullRomCurve3([[-.02, -.05], [-.02, .05], [.02, .05], [.02, -.07], [-.035, -.07], [-.035, .065], [.035, .065], [.035, -.04]].map(([x, y]) => V(x, y, 0)), false, 'catmullrom', 0.6), g = new THREE.Group(); mesh(new THREE.TubeGeometry(gp, 80, 0.005, 6), metM, g);
    const z = D / 2 + 0.19, q = a => [Math.cos(a) * 0.62, CY + Math.sin(a) * 0.62, z];
    ogg(mz, [0.75, 1.75, 2.9], [0.45, 1.50, z], 4.4, 0, 9); ogg(f, [-0.75, 0.75, 2.8], [-0.50, 0.90, z], 1.75, 0.16, -11); ogg(w, [0.8, 0.55, 2.8], [0.52, 0.86, z], 2.35, 0.3, 8); const mR = new THREE.Group(); m.rotation.z = -1.25; mR.add(m); ogg(mR, [-0.5, 2.15, 2.8], [-0.50, 1.27, z], 4.6, 0.42, 14); ogg(g, [-0.7, 0.4, 2.9], [0.02, 1.62, z], 1.5, 0.52, -13); }
  // ---- la parola fatta di particelle: su «tolta» si sbriciola, nel finale torna fatta di atomi dorati che escono dal tubo
  const YN = targa.m.position.y + targa.yRiga(1), ZT = D / 2 + 0.075, LN = targa.larghezza(1), NP = 2600;
  const bers = (() => { const c = document.createElement('canvas'); c.width = 640; c.height = 130; const g = c.getContext('2d', { willReadFrequently: true }); g.font = '700 118px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; const w = g.measureText('NUCLEARE').width; g.fillText('NUCLEARE', 320, 70);
    const d = g.getImageData(0, 0, 640, 130).data, l = []; for (let y = 0; y < 130; y += 1) for (let x = 0; x < 640; x += 1) if (d[(y * 640 + x) * 4 + 3] > 140) l.push([(x - 320) / w * LN, (65 - y - 4) / w * LN]); const o = []; for (let i = 0; i < NP; i++) o.push(l[Math.floor(hash(i * 1.931 + 0.3) * l.length)]); return o; })();
  const pg = new THREE.BufferGeometry(); { const a = new Float32Array(NP * 3), h = new Float32Array(NP * 3); bers.forEach(([x, y], i) => { a.set([x, y, 0], i * 3); h.set([hash(i * 3.3), hash(i * 5.1), hash(i * 7.7)], i * 3); }); pg.setAttribute('position', new THREE.BufferAttribute(a, 3)); pg.setAttribute('h', new THREE.BufferAttribute(h, 3)); }
  const PU = { op: { value: 1 }, e: { value: -1 }, f: { value: 0 }, sc: { value: H / 960 }, tt: { value: 0 }, LN: { value: LN }, giu: { value: YN - CY } };
  const pmat = (vs, blending) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending, uniforms: PU, vertexShader: `attribute vec3 h; uniform float e, f, sc, tt, LN, giu, op; varying vec4 C; ${vs}`, fragmentShader: 'varying vec4 C; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(C.rgb, C.a * smoothstep(1.0, 0.55, d)); }' });
  // v9: torna la GOMMA (richiesta dell'autore): bicolore, smussata, strofina avanti e indietro; briciole arrotolate che cadono
  const gomma = new THREE.Group(); scene.add(gomma); { const pz = (y0, y1, c) => { const k = 0.32, w = 0.085, s_ = new THREE.Shape(), P_ = [[-w + y0 * k, y0], [w + y0 * k, y0], [w + y1 * k, y1], [-w + y1 * k, y1]]; P_.forEach(([x, y], i) => i ? s_.lineTo(x, y) : s_.moveTo(x, y)); s_.closePath(); mesh(new THREE.ExtrudeGeometry(s_, { depth: 0.075, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.013, bevelSegments: 5 }).translate(0, 0.013, 0), std(c, { roughness: 0.88, roughnessMap: rugosita([2, 2]) }), gomma).castShadow = true; }; pz(0, 0.17, 0xe58a90); pz(0.186, 0.30, 0x4f7fb8); }
  const DU = 0.86, BR = Array.from({ length: 64 }, (_, i) => mesh(new THREE.CapsuleGeometry(0.0035 + 0.003 * hash(i * 1.9), 0.008 + 0.018 * hash(i * 2.7), 3, 7), std(hash(i * 4.4) < 0.35 ? 0x5a5358 : 0xc9848a, { roughness: 0.95 }), scene));
  const oroP = new THREE.Points(pg, pmat(`void main(){ float t0 = h.x * 0.55, u = clamp((f - t0) / 0.95, 0.0, 1.0), q = u * u * (3.0 - 2.0 * u); float a = h.y * 6.283 + 5.5 * (1.0 - q); vec3 da = vec3(cos(a) * 0.34 * h.z, -giu + sin(a) * 0.34 * h.z, -0.5);
      vec3 p = mix(da, position, q); float g = sin(3.14159 * q); p.z += g * (0.55 + 0.5 * h.z); p.x += g * 0.55 * cos(a); p.y += g * 0.2 * sin(a); p.xy += 0.0035 * vec2(sin(tt * 5.0 + h.y * 50.0), cos(tt * 4.0 + h.z * 50.0)) * q; vec4 m = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * m;
      C = vec4(vec3(1.25, 0.70, 0.14) * (0.8 + 0.3 * sin(tt * 6.0 + h.x * 60.0)), smoothstep(0.0, 0.08, u) * op); gl_PointSize = sc * mix(20.0, 10.0, q) * (0.6 + 0.6 * h.y) / -m.z; }`, THREE.NormalBlending)); oroP.position.set(0, YN, ZT + 0.02); oroP.frustumCulled = false; oroP.renderOrder = 7; mac.add(oroP);
  const aureola = mesh(new THREE.PlaneGeometry(LN * 2.0, 0.75), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 u; uniform float k; void main(){ vec2 p = (u - 0.5) * 2.0; float d = length(vec2(max(0.0, abs(p.x) - 0.45) / 0.55, p.y)); gl_FragColor = vec4(vec3(1.0, 0.6, 0.18) * k * pow(max(0.0, 1.0 - d), 2.0), 1.0); }' }), mac, V(0, YN, ZT)); aureola.renderOrder = 3;
  const pieno = mesh(new THREE.PlaneGeometry(LN * 640 / 600, LN * 640 / 600 * 130 / 640), basic(0xffffff, { transparent: true, depthWrite: false, map: (() => { const c = document.createElement('canvas'); c.width = 1280; c.height = 260; const g = c.getContext('2d'); g.scale(2, 2); g.font = '700 118px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffb21e'; g.fillText('NUCLEARE', 320, 70); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; return x; })() }), mac, V(0, YN - 0.004, ZT + 0.012)); { const g = document.createElement('canvas').getContext('2d'); g.font = '700 118px Poppins'; const k = LN * 640 / g.measureText('NUCLEARE').width; pieno.geometry = new THREE.PlaneGeometry(k, k * 130 / 640); } pieno.renderOrder = 5;
  const luceOro = new THREE.PointLight(0xffb040, 0, 5); luceOro.position.set(0, YN + 1.15, ZT + 0.75); scene.add(luceOro);
  // anelli di luce dentro il tubo: danno la velocità quando la camera lo attraversa
  const anT = Array.from({ length: 9 }, (_, i) => { const m = mesh(new THREE.TorusGeometry(RB - 0.006, 0.005, 8, 72), basic(0x9fdcff, { transparent: true, opacity: 0 }), mac, V(0, CY, 0.72 - i * 0.18)); return m; });
  // ---- lettino
  const T1 = B.B11[0], T1f = B.B11[1];
  const SLAB = curva([[0, 1.75], [0.05, 1.7], [T.nuc1 + 0.3, 0.15], [T.nuc1 + 0.8, 0.12], [5.0, 1.75], [T1 - 0.5, 0.9], [T1 + 0.5, -0.1], [T1f - 0.1, -0.2], [B.B12[0] + 1.1, 1.75]], 0.1);
  // ---- camera [px, py, pz, lx, ly, lz, fov]
  const INIZIO = [2.15, 1.42, 5.55, 0.02, 1.27, 0.6, 46];
  const cam = curva([[0, INIZIO], [1.6, [1.75, 1.42, 5.0, 0, 1.26, 0.6, 46]], [T.nuc1 + 0.4, [1.0, 1.5, 4.5, 0, 1.34, 0.7, 46]], [T.ris, [0.2, 1.75, 4.62, 0, 1.72, 0.8, 45]], [T.ma, [-0.18, 1.86, 4.4, 0, 1.88, 0.8, 45]], [T.tolta - 0.1, [-0.1, 1.94, 3.95, 0, 1.95, 0.8, 45]], [T.paura + 0.5, [0.1, 1.9, 3.75, 0, 1.92, 0.8, 45]], [B.B2[1] - 0.15, [0.1, 1.76, 3.8, -0.04, 1.75, 0.8, 45]],
    [T.geiger + 0.75, [-0.22, 1.26, 3.0, -0.2, 1.14, 0.6, 44]], [T.niente + 0.4, [-0.16, 1.2, 2.72, -0.16, 1.11, 0.4, 44]], [P('B3', 'dire'), [-0.05, 1.12, 2.35, -0.05, 1.08, 0, 46]], [T.dentro + 0.3, [0, 1.09, 1.55, 0, 1.07, -1, 52]], [SW.corpoUmano + 0.1, [0, 1.07, -0.15, 0, 1.07, -3, 62]],
    [SW.mag - 0.5, [2.0, 1.2, 5.6, 0.0, 1.52, 0.3, 48]], [SW.mag + 1.4, [1.45, 1.12, 5.0, 0.0, 1.52, 0.3, 48]], [SW.campo - 0.4, [0.75, 1.08, 4.5, 0, 1.45, 0.3, 48]], [SW.campo + 0.3, [0.35, 1.07, 3.2, 0, 1.2, 0.3, 48]],
    [SW.stanza - 0.6, [2.5, 1.75, 5.0, 0, 1.12, 0.5, 45]], [T1 + 0.6, [2.15, 1.6, 4.3, 0, 1.1, 0.4, 45]], [T.bob, [1.85, 1.5, 4.0, 0, 1.08, 0.3, 45]], [T.capire, [1.25, 1.42, 3.85, 0, 1.07, 0.2, 45]], [T1f, [0.95, 1.48, 4.3, 0, 1.14, 0.3, 45]],
    [B.B12[0] + 0.6, [0.35, 1.5, 5.3, 0, 1.36, 0.6, 45]], [T.ogg, [-0.35, 1.4, 4.75, 0, 1.25, 0.6, 45]], [T.attira + 0.5, [-0.1, 1.3, 4.25, 0, 1.14, 0.7, 45]], [T.dom + 0.6, [0.25, 1.4, 4.7, 0, 1.42, 0.6, 45]], [T.nuc3 - 0.2, [0.12, 1.75, 4.75, 0, 1.75, 0.8, 45]], [T.atomi + 0.4, [-0.1, 1.72, 4.7, 0, 1.7, 0.8, 45]], [T.volte, [-0.14, 1.84, 4.4, 0, 1.86, 0.8, 45]], [T.parola, [-0.04, 1.92, 3.85, 0, 1.97, 0.8, 45]], [B.B13[1] + 0.1, [0.03, 1.95, 3.6, 0, 1.99, 0.8, 45]],
    [B.B14[0] + 0.75, [0.2, 1.66, 4.75, 0, 1.6, 0.8, 45]], [T.comm, [0.4, 1.6, 4.85, 0, 1.55, 0.8, 45]], [END - 0.05, INIZIO], [END + 0.5, INIZIO]], 0.17);
  // ---- v13: linee del campo del magnete: dritte dentro il tubo, poi si aprono e girano attorno alla macchina; ci corrono impulsi di luce
  const T_MAG = P('B7', 'magnete'), campoM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 }, tt: { value: 0 } }, vertexShader: 'varying float x; varying vec3 q; void main(){ x = uv.x; q = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `varying float x; varying vec3 q; uniform float k, tt; void main(){ float f = fract(x * 3.0 - tt * 0.9), p = smoothstep(0.55, 0.88, f) * smoothstep(1.0, 0.90, f), r = length(q.xy - vec2(0.0, ${CY.toFixed(3)})); float via = mix(smoothstep(-0.5, 0.35, q.z), 1.0, smoothstep(0.9, 1.2, r)); gl_FragColor = vec4(vec3(0.22, 0.58, 1.0) * k * via * (0.40 + 1.5 * p), 1.0); }` }), campoG = new THREE.Group(); mac.add(campoG); campoG.visible = false;
  [[0.09, 1.02, 1.62], [0.20, 1.50, 2.25], [0.29, 2.15, 3.0]].forEach(([r0, R, zf], q) => { for (let i = 0; i < 10; i++) { const a = (i + 0.5 * (q % 2) + 0.25) / 10 * Math.PI * 2; if (Math.sin(a) < -0.45) continue; const prof = [[r0, -0.95], [r0, 0], [r0, 0.95], [r0 + 0.22 * (R - r0), 0.95 + 0.62 * (zf - 0.95)], [r0 + 0.66 * (R - r0), zf], [R + 0.26, zf * 0.62], [R + 0.36, 0], [R + 0.26, -zf * 0.62], [r0 + 0.66 * (R - r0), -zf], [r0 + 0.22 * (R - r0), -0.95 - 0.62 * (zf - 0.95)]];
      mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(prof.map(([r, z]) => V(Math.cos(a) * r, CY + Math.sin(a) * r, z)), true, 'centripetal'), 150, 0.0068, 6, true), campoM, campoG).renderOrder = 6; } });
  // ---- mascotte: posizioni [x, y, z, scala]
  const SU = 0.092, posM = curva([[T.nuc1 + 0.5, [0, YL, 0.8, RL]], [5.0, [-0.46, 1.5, 1.5, SU]], [T.ma, [-0.44, 1.58, 1.5, SU]], [T.tolta - 0.5, [-0.34, 1.72, 1.5, SU]], [B.B2[1] - 0.2, [-0.33, 1.68, 1.5, SU]], [T.geiger + 0.6, [-0.34, 1.12, 1.2, SU]], [T.dentro - 0.1, [-0.32, 1.1, 1.2, SU]], [T.dentro + 0.7, [-1.5, 1.3, 1.7, SU]],
    [B.B12[0] - 0.15, [0, YL, SLAB(B.B12[0] - 0.15) + SOPRA, RL]], [B.B12[0] + 0.25, [-0.12, 1.08, 1.3, SU]], [B.B12[0] + 0.8, [-0.5, 1.42, 1.55, SU]], [T.ogg, [-0.5, 1.4, 1.55, SU]], [T.attira + 0.3, [-0.36, 1.50, 1.5, SU]], [T.dom + 0.35, [0, 1.17, 1.45, SU]], [T.nuc3 - 0.75, [0, 1.19, 1.45, SU]], [T.nuc3 - 0.4, [-0.46, 1.5, 1.6, SU]], [T.volte, [-0.44, 1.56, 1.55, SU]], [T.parola + 0.3, [-0.33, 1.70, 1.5, SU * 0.9]], [B.B14[0] + 0.7, [0, 1.30, 1.75, 0.125]], [END, [0, 1.30, 1.75, 0.125]]], 0.1);
  const smile = curva([[0, 0.6], [T.nuc1, 0.5], [T.nuc1 + 0.3, 0.2], [4.6, 0.7], [T.tolta, 0.6], [T.tolta + 0.4, -0.1], [B.B2[1], -0.1], [T.geiger + 0.4, 0.5], [T.niente + 0.4, 0.8], [T1, 0.35], [T1f, 0.3], [B.B12[0] + 0.5, 0.6], [T.attira, 0.5], [T.attira + 0.2, 0.0], [T.dom, 0.3], [T.nuc3, 0.2], [T.li, 0.8], [T.parola, 0.5], [B.B14[0], 0.95], [END, 0.95]], 0.08);
  const browY = curva([[0, 0.07], [T.nuc1 - 0.1, 0.07], [T.nuc1 + 0.15, 0.17], [4.5, 0.08], [T.tolta, 0.12], [T.paura, 0.0], [B.B2[1], 0.0], [T.geiger + 0.3, 0.07], [T.attira, 0.08], [T.attira + 0.2, 0.18], [T.dom + 0.4, 0.07], [T.atomi, 0.07], [T.li, 0.15], [T.volte, 0.07], [END, 0.09]], 0.06);
  const L0 = [-1.2, -0.3, 0.35], GEI = [1.2, -0.1, 0.75];
  const handR = curva([[0, R0], [T.ris - 0.3, R0], [T.ris, [1.35, 0.7, 0.3]], [T.nuc2 + 0.4, [1.35, 0.7, 0.3]], [T.ma + 0.2, R0], [T.geiger, R0], [T.geiger + 0.35, GEI], [T.dentro, GEI], [T.dentro + 0.4, R0], [T.attira - 0.1, R0], [T.attira + 0.2, [0.7, -0.45, 0.8]], [T.dom, [0.7, -0.45, 0.8]], [T.dom + 0.4, R0], [T.atomi, R0], [T.li, [1.3, 0.8, 0.3]], [T.volte + 0.3, [1.3, 0.8, 0.3]], [T.parola, R0], [T.comm - 0.35, R0], [T.comm - 0.05, POINT], [END, POINT]], 0.05);
  const handL = curva([[0, L0], [T.niente - 0.2, L0], [T.niente + 0.1, [-1.35, 0.5, 0.3]], [T.niente + 0.9, [-1.35, 0.5, 0.3]], [T.niente + 1.2, L0], [T.attira - 0.1, L0], [T.attira + 0.2, [-0.7, -0.45, 0.8]], [T.dom, [-0.7, -0.45, 0.8]], [T.dom + 0.4, L0], [END, L0]], 0.05);
  const lip = creaLabiale(SPEECH, LIP), blink = creaBlink(END); let lucek = 1;
  function aggiorna(t) {
    // le luci di sala si abbassano quando conta la parola: hook, «faceva paura», finale
    lucek = 1 - 0.35 * win(t, T.tolta, B.B2[1] + 0.2, 0.6) - 0.86 * win(t, T.nuc3 + 0.2, B.B14[0] + 0.9, 0.9) - 0.45 * win(t, B.B14[0] - 0.1, END - 0.05, 0.8) * (1 - win(t, T.nuc3 + 0.2, B.B14[0] + 0.9, 0.9)) - 0.25 * win(t, T.bob - 0.3, T1f + 0.2, 0.6) - 0.80 * win(t, T_MAG - 0.2, SW.campo + 1, 0.55); const kM = smooth(ramp(t, T_MAG - 0.1, T_MAG + 0.7)) * (t < SW.campo + 0.4 ? 1 : 0); campoG.visible = kM > 0.01 && t < SW.campo + 0.4; campoM.uniforms.k.value = 0.85 * kM; campoM.uniforms.tt.value = t;
    LUCI.forEach(([l, b]) => { l.intensity = b * lucek; }); scene.environmentIntensity = 0.22 * lucek; ledM.color.setRGB(0.05 + 1.45 * lucek, 0.05 + 1.47 * lucek, 0.07 + 1.49 * lucek); soff.material.emissiveIntensity = 0.5 * lucek * lucek; linerM.color.setScalar(0.25 + 0.75 * lucek); scene.background.setScalar(0.6 * lucek); lu.material.opacity = 0.5 + 0.5 * lucek;
    const c = cam(t), r = respiro(t, 0.018 * (1 - ramp(t, END - 1.2, END)) * ramp(t, 0, 0.6)); camera.position.set(c[0] + r[0], c[1] + r[1], c[2]); camera.lookAt(c[3], c[4], c[5]); camera.fov = c[6]; camera.updateProjectionMatrix();
    // TUN-TUN: vibra la macchina, non la camera
    const tun = (a, b, k) => k * win(t, a, b, 0.25) * Math.pow(Math.max(0, Math.sin(t * Math.PI * 4.2)), 8), sh = tun(0.3, 4.2, 0.003) + tun(SW.stanza, T1f + 0.2, 0.009), vib = win(t, T.vibra - 0.1, T1f + 0.1, 0.25); mac.position.set(sh * Math.sin(t * 37), sh * 0.6, 0);
    const tr = win(t, T.bob - 0.2, T1f + 0.25, 0.6); shellM.opacity = 1 - 0.93 * tr; bezelM.opacity = 1 - 0.9 * tr; linerM.opacity = 1 - 0.88 * tr; [shellM, bezelM, linerM].forEach(m => { m.depthWrite = tr < 0.04; }); interno.visible = tr > 0.02;
    coppM.emissiveIntensity = 0.25 + 1.0 * tr * (0.88 + 0.12 * Math.sin(t * 26)); interno.position.x = vib * 0.006 * Math.sin(t * 150); gradiente.scale.set(1 + 0.02 * vib * Math.sin(t * 90), 1, 1 + 0.02 * vib * Math.cos(t * 83)); gradM.opacity = 0.95 * tr; rfM.emissiveIntensity = 1.2 * win(t, T.capire - 0.2, T1f + 0.2, 0.25) * (0.5 + 0.5 * Math.sin(t * 18));
    led.forEach((l, i) => { l.visible = (Math.floor(t * 2 + i * 0.7) % 3) !== 0; }); lucePM.color.setRGB(0.75, 1.35, 2.0).multiplyScalar((0.97 + 0.03 * Math.sin(t * 2)) * (0.55 + 0.45 * lucek) * (1 + 0.9 * kM) * (1 - 0.72 * win(t, T.ogg + 0.1, T.nuc3 + 0.1, 0.4)));   // v13: più viva quando il magnete «si accende»; più bassa dietro agli oggetti, che sbiadivano
    // scritta sulla scocca
    const eta = [[], []], scrivi = (ri, t0, t1) => { const n = targa.N[ri]; for (let i = 0; i < n; i++) { const ti = lerp(t0, t1, i / (n - 1)); eta[ri][i] = t >= ti ? t - ti : null; } };
    if (t < END) scrivi(0, T.ris - 0.05, P('B2', 'magnetica', 0, true) - 0.15); if (t < SW.corpoUmano + 1) scrivi(1, T.nuc2 - 0.05, P('B2', 'nucleare', 0, true) - 0.1);
    const T2 = B.B14[0] + 0.1; if (t > T2) for (let i = 0; i < 8; i++) eta[1][i] = clamp01((t - T2) / 0.5) * 1.2;
    const uE = t > T2 ? 0 : ramp(t, T.tolta, T.tolta + DU); targa.draw(eta, t >= T.ris ? t - T.ris : null, t > T.tolta ? uE : 0, t > T2 ? 0 : smooth(ramp(t, T.tolta + DU, T.tolta + DU + 0.5)));
    const TF = B.B14[0] + 0.15, kF = 1 - smooth(ramp(t, TF, TF + 0.6)); PU.tt.value = t; PU.op.value = lerp(1, 0.3, smooth(ramp(t, T.li + 0.5, T.li + 1.3))) * kF; PU.f.value = t - T.atomi; oroP.visible = t > T.atomi; const kO = smooth(ramp(t, T.li - 0.2, T.li + 0.8)); targa.m.material.opacity = (1 - 0.9 * tr) * (1 - win(t, P('B12', 'raggi') + 0.15, T.ogg - 0.05, 0.2)) * (1 - win(t, T.dom + 0.15, T.nuc3 + 0.12, 0.22)) * (1 - win(t, P('B7', 'decine') - 0.15, SW.campo + 0.5, 0.25));   /* v13: non traspare dietro ai riquadri */ pieno.material.opacity = kO * kF; pieno.visible = kO > 0; aureola.material.uniforms.k.value = 0.42 * kO * kF * (1 + 0.12 * Math.sin(t * 3)); aureola.visible = kO > 0; luceOro.intensity = 1.1 * kO * kF;
    anT.forEach((m, i) => { const k = smooth(ramp(t, T.dentro - 0.5 + i * 0.05, T.dentro + 0.1 + i * 0.05)); m.visible = k > 0 && t < SW.corpoUmano + 0.5; m.material.opacity = k; });
    { const w2 = LN / 2 + 0.03, t0 = T.tolta, t1 = t0 + DU, t2 = t1 + 0.5, sfr = 0.5 - 0.5 * Math.cos((t - t0) * 2 * Math.PI * 4.65), su = smooth(ramp(t, t2, t2 + 0.45)), arr = smooth(ramp(t, t0 - 0.5, t0)); gomma.scale.setScalar(0.86); gomma.visible = t > t0 - 0.5 && t < t2 + 0.45;
      const bordo = t < t1 ? lerp(w2, -w2, ramp(t, t0, t1)) + 0.085 * sfr * win(t, t0, t1 + 0.01, 0.08) : lerp(-w2, w2, smooth(ramp(t, t1, t2))); gomma.position.set(bordo + 0.02 + 0.5 * (1 - arr) + 0.5 * su, YN - 0.045 + 0.035 * Math.sin((t - t0) * 2 * Math.PI * 4.65) * win(t, t0, t2, 0.1) + 0.75 * (1 - arr) + 0.8 * su, ZT + 0.018 + 0.35 * (1 - arr) + 0.3 * su); gomma.rotation.set(0.10, -0.25, -0.30 + 0.10 * Math.sin((t - t0) * 2 * Math.PI * 4.65 + 1) * win(t, t0, t2, 0.1));
      BR.forEach((m, i) => { const q = (i + hash(i * 6.1)) / BR.length, d = t - (t0 + 0.04 + q * (DU + 0.38)); m.visible = d > 0 && d < 1.5; if (!m.visible) return; const xb = q < 0.68 ? lerp(w2, -w2, q / 0.68) : lerp(-w2, w2, (q - 0.68) / 0.32); m.position.set(xb + (hash(i * 3.3) - 0.35) * 0.35 * d, YN - 0.06 + 0.25 * hash(i * 7.9) * d - 1.7 * d * d, ZT + 0.03 + (0.12 + 0.3 * hash(i * 5.2)) * d); m.rotation.set(d * 9 * hash(i), i, d * 12 * hash(i * 2.1)); }); }
    // oggetti attirati
    OGG.forEach(o => { const a = T.ogg + o.dt, b = T.attira + 0.05 + o.dt * 0.9, u = ramp(t, a, b), e = Math.pow(u, 1.9); o.h.visible = t > a && t < T.nuc3 + 0.1; if (!o.h.visible) { o.sc.material.opacity = 0; return; } o.h.position.copy(o.da).lerp(o.a, e); o.h.position.y += 0.25 * Math.sin(Math.PI * u) * (1 - u); const w = t > b ? Math.exp(-(t - b) * 6) * Math.sin((t - b) * 42) * 0.35 : 0;
      o.h.rotation.set((1 - u) * o.rot * 0.35, (1 - u) * o.rot * 0.25, (u - 1) * o.rot + w + o.rot * 0.1); o.h.scale.setScalar(o.s * (1 - smooth(ramp(t, T.nuc3 - 0.35, T.nuc3)))); o.sc.position.copy(o.a); o.sc.position.z += 0.05; o.sc.material.opacity = 0.7 * Math.max(0, 1 - Math.abs(t - b - 0.03) / 0.09); });
    // mascotte
    const letto = t < T.nuc1 + 0.55 || (t > T1 - 1.2 && t < B.B12[0] - 0.15); let x, y, z, s; if (letto) { x = 0; y = YL; z = SLAB(t) + SOPRA; s = RL; } else [x, y, z, s] = posM(t); piano.position.z = SLAB(t);
    const out = 1 - smooth(ramp(t, EXIT - 0.25, EXIT)), entra = t < SW.stanza ? 1 : 1, colpo = Math.max(...OGG.map(o => { const q = t - T.attira - 0.05 - o.dt * 0.9; return q > 0 && q < 0.4 ? Math.sin(Math.PI * q / 0.4) : 0; }));
    const vis = !(t > SW.corpoUmano && t < SW.stanza - 0.3) && t < EXIT; const a0 = Math.atan2(camera.position.x - x, camera.position.z - z);
    M.update(t, t, { pos: [x, y + 0.05 * colpo + 0.02 * win(t, SW.stanza, T1f, 0.2) * Math.pow(Math.max(0, Math.sin(t * Math.PI * 4.2)), 6), s * out * entra], lift: 0, visible: vis && s * out > 0.001, lip: lip(t, t), gaze: [0, 0.35 * win(t, T.ris, T.tolta + 1, 0.4) + 0.5 * win(t, T.atomi + 0.2, T.volte + 0.5, 0.4)], blink: blink(t), smile: smile(t), browY: browY(t),
      wide: 1 + 0.08 * win(t, T.nuc1 - 0.05, T.nuc1 + 1.0, 0.15) + 0.1 * win(t, T.attira, T.dom, 0.12) + 0.06 * win(t, T1, T1 + 1.5, 0.2), handR: handR(t), handL: handL(t), wave: 0, point: win(t, T.comm - 0.05, EXIT, 0.2) });
    mg.position.z = z; mg.rotation.y = a0 + 0.3 * win(t, T.ris, T.nuc2 + 0.4, 0.35) - 0.35 * win(t, T.geiger + 0.4, T.niente, 0.3); const kg = smooth(ramp(t, T.geiger + 0.1, T.geiger + 0.4)) * (1 - smooth(ramp(t, T.dentro + 0.1, T.dentro + 0.4)));
    geiger.visible = kg > 0.01; geiger.scale.setScalar(Math.max(0.001, 1.9 * kg)); { const h = handR(t); geiger.position.set(h[0] + 0.25, h[1] + 0.05, h[2]); geiger.rotation.set(0, -0.35, 0); } ago.rotation.z = 0.95 + 0.015 * Math.sin(t * 7);
    cuffie.visible = t > SW.stanza - 0.3 && t < B.B12[0] + 0.1; cuffie.scale.setScalar(Math.max(0.001, 1 - smooth(ramp(t, B.B12[0] - 0.2, B.B12[0] + 0.1))));
  }
  return { scene, camera, aggiorna, exp: () => 1.02 };
}
