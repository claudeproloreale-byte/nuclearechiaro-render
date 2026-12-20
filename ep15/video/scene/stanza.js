// Puntata 14 — STANZA DELLA RISONANZA (B1–B3, poi B10–B14). Macchina in proporzioni vere (dalla v2; vernice lucida e cornice
// a imbuto dalla v3), lettino che scorre, scritta «RISONANZA MAGNETICA / NUCLEARE» che compare per magia sulla scocca nella B2
// (oro → nero, idea dell'autore; eccezione alla regola delle scritte), monitor su braccio a destra.
// La mascotte qui è DENTRO il mondo (creaMascotte(scene)): così entra davvero nel tubo e il tubo la copre.
//   B1  la mascotte sul lettino scivola nel tubo, la macchina fa TUN-TUN (scossoni)
//   B2  esce, indica la scocca dove compare la scritta; su «tolta» una gomma cancella NUCLEARE (briciole), mascotte triste
//   B3  contatore Geiger nel tubo: l'ago resta fermo, alza le spalle; la camera entra nel tubo → lampo → corpo (scene/corpo.js)
//   B10 lo schermo sulla parete compone un ginocchio a fette · B11 di nuovo nel tubo con le cuffie enormi, scossoni, scocca
//   trasparente con le bobine di rame che vibrano · B12 chiavi che volano sulla macchina (CLANG), cartellina con il foglio
//   lunghissimo · B13 NUCLEARE ricompare per magia come nella B2 · B14 indica i commenti, saluta, esce; paesaggio pulito.
import { THREE, V, clamp01, smooth, ramp, lerp, hash, win, backOut, std, basic, mesh, glow, lights, track, addFade, setSeed, rnd } from '/comune/base.js';
import { W, H } from '/comune/base.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { creaMascotte, R0, WAVE, POINT, creaLabiale, creaBlink } from '/comune/mascotte.js';
import { B, P, EXIT, END, SPEECH, LIP, T_DENTRO, T_FUORI } from '../tempi.js';

// ---- tempi degli eventi (agganciati alle parole)
export const T = {
  nucleare1: P('b1', 'NUCLEARE'),
  punta: P('b2', 'il') - 0.1, gomma: P('b2', 'tolta') - 0.2, triste: P('b2', 'faceva'),
  geiger: B.b3[0], spalle: P('b3', 'niente'), dentro: P('b3', 'lavora'),
  fette: P('b8', 'computer'), fetteFine: B.b8[1] - 0.2,
  inTubo: B.b9[0] - 0.4, bobine: P('b9', 'bobine'), bobineFine: P('b9', 'arriva'),
  chiavi: P('b10', 'oggetti'), clang: P('b10', 'attira', 0, true) - 0.05, domande: P('b10', 'tante'),
  scritta1: [P('b2', 'risonanza'), P('b2', 'magnetica', 0, true) - 0.1], scritta2: [P('b2', 'nucleare'), P('b2', 'nucleare', 0, true)],
  inchiostro: P('b11', 'NUCLEARE'),
  commenti: P('b12', 'commenti'),
};

// ---- scritta incisa sulla scocca che compare «per magia» (idea dell'autore, nota sulla v2): ogni lettera nasce dorata e
// luminosa e in circa un secondo si raffredda fino al nero; intorno una cornice a rettangolo con gli angoli smussati (non più
// l'ovale, che sporgeva e toccava il monitor). stato: età di ogni lettera (null = non ancora scritta), età della cornice, u =
// quanto di NUCLEARE ha cancellato la gomma. Restituisce anche la posizione locale di ogni lettera (per le scintille).
const ORO = [255, 214, 90], NERO = [29, 36, 51];
function creaScritta(parent, LW = 1.5) {
  const cw = 1024, ch = 300, c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const g = c.getContext('2d'), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const LH = LW * ch / cw;
  const m = mesh(new THREE.PlaneGeometry(LW, LH), basic(0xffffff, { map: tex, transparent: true, depthWrite: false }), parent);
  const RIGHE = [['RISONANZA MAGNETICA', 66, 108], ['NUCLEARE', 92, 212]];
  const POS = RIGHE.map(([s_, size, y]) => { g.font = `700 ${size}px Poppins`; const w = g.measureText(s_).width, x0 = cw / 2 - w / 2;
    return { s: s_, size, y, x0, w, xs: [...s_].map((_, i) => x0 + g.measureText(s_.slice(0, i)).width), ws: [...s_].map(ch_ => g.measureText(ch_).width) }; });
  const colore = (a, al = 1) => { const k = smooth(clamp01((a - 0.3) / 1.0)); const q = ORO.map((v, i) => Math.round(lerp(v, NERO[i], k))); return `rgba(${q[0]},${q[1]},${q[2]},${al})`; };
  let last = '';
  function draw(eta, etaCornice, u) {
    const key = eta.map(r => r.map(a => a === null ? '-' : Math.min(2, a).toFixed(2)).join(',')).join('|') + '|' + (etaCornice === null ? '-' : Math.min(2, etaCornice).toFixed(2)) + '|' + u.toFixed(3);
    if (key === last) return; last = key;
    g.clearRect(0, 0, cw, ch);
    if (etaCornice !== null) {   // cornice che si disegna girando, oro → nero
      const pr = clamp01(etaCornice / 0.9), x = 22, y = 18, w = cw - 44, h = ch - 36, r = 46, per = 2 * (w + h - 4 * r) + 2 * Math.PI * r;
      g.save(); g.lineWidth = 7; g.strokeStyle = colore(etaCornice - 0.3); g.shadowColor = `rgba(255,214,90,${0.8 * (1 - smooth(clamp01((etaCornice - 0.2) / 1.2)))})`; g.shadowBlur = 24;
      g.setLineDash([per * pr, per]); g.beginPath(); g.roundRect(x, y, w, h, r); g.stroke(); g.restore();
    }
    g.textBaseline = 'middle'; g.textAlign = 'left';
    POS.forEach((R, ri) => { g.font = `700 ${R.size}px Poppins`;
      [...R.s].forEach((ch_, i) => { const a = eta[ri][i]; if (a === null || a === undefined || ch_ === ' ') return;
        const al = smooth(clamp01(a / 0.18)), cal = 1 - smooth(clamp01((a - 0.15) / 1.1));
        g.save(); g.shadowColor = `rgba(255,214,90,${0.95 * cal})`; g.shadowBlur = 34 * cal; g.fillStyle = colore(a, al);
        const sc = 1 + 0.25 * (1 - smooth(clamp01(a / 0.25))); const cx = R.xs[i] + R.ws[i] / 2;
        g.translate(cx, R.y); g.scale(sc, sc); g.fillText(ch_, -R.ws[i] / 2, 0); g.restore(); }); });
    if (u > 0) {   // la gomma toglie NUCLEARE da DESTRA a sinistra, come si muove (nota v3), con il bordo sbavato e un alone grigio
      const R = POS[1], x1 = R.x0 + R.w + 18, xe = x1 - (R.w + 36) * u;
      g.clearRect(xe, R.y - 60, x1 - xe, 120);
      for (let j = 0; j < 9; j++) { const w_ = 3 + 14 * hash(j * 3.1 + u * 7); g.clearRect(xe - w_, R.y - 56 + j * 13, w_ + 3, 11); }
      g.globalAlpha = 0.12; g.fillStyle = '#9aa4b2'; g.fillRect(xe + 8, R.y - 26, x1 - xe - 16, 46); g.globalAlpha = 1;
    }
    tex.needsUpdate = true;
  }
  const posLettera = (ri, i) => { const R = POS[ri]; return V((R.xs[i] + R.ws[i] / 2) / cw * LW - LW / 2, LH / 2 - R.y / ch * LH, 0.02); };
  const yRiga = ri => LH / 2 - POS[ri].y / ch * LH;
  return { m, draw, posLettera, yRiga, N: POS.map(R => R.s.length), larghezza: ri => POS[ri].w / cw * LW };
}

// ---- ginocchio a fette per lo schermo (canvas): disegnato una volta, scoperto fetta dopo fetta
function creaSchermo(parent, LW = 1.7) {
  const cw = 512, ch = 360, c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const g = c.getContext('2d'), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const k = document.createElement('canvas'); k.width = cw; k.height = ch; const q = k.getContext('2d');
  // ginocchio stilizzato in toni di grigio (niente immagine medica vera): parti molli, femore, tibia, menisco, rotula
  q.fillStyle = '#000'; q.fillRect(0, 0, cw, ch);
  q.fillStyle = '#6d7480'; q.beginPath(); q.moveTo(150, 0); q.bezierCurveTo(140, 120, 120, 170, 135, 200); q.bezierCurveTo(150, 250, 170, 300, 175, 360); q.lineTo(345, 360); q.bezierCurveTo(345, 290, 370, 240, 385, 195); q.bezierCurveTo(400, 150, 370, 100, 360, 0); q.closePath(); q.fill();
  q.fillStyle = '#9aa2ad'; q.beginPath(); q.moveTo(165, 0); q.bezierCurveTo(160, 110, 150, 150, 160, 168); q.lineTo(345, 168); q.bezierCurveTo(355, 140, 345, 100, 342, 0); q.closePath(); q.fill();
  q.fillStyle = '#e8ecf1'; q.beginPath(); q.moveTo(215, 0); q.lineTo(205, 120); q.bezierCurveTo(170, 135, 168, 165, 190, 172); q.lineTo(320, 172); q.bezierCurveTo(345, 165, 340, 132, 305, 120); q.lineTo(297, 0); q.closePath(); q.fill();
  q.fillStyle = '#e8ecf1'; q.beginPath(); q.moveTo(192, 192); q.lineTo(318, 192); q.bezierCurveTo(325, 205, 310, 220, 290, 228); q.lineTo(285, 360); q.lineTo(222, 360); q.lineTo(218, 228); q.bezierCurveTo(195, 220, 185, 205, 192, 192); q.closePath(); q.fill();
  q.fillStyle = '#2a2f38'; q.beginPath(); q.ellipse(215, 183, 30, 7, 0, 0, 7); q.fill(); q.beginPath(); q.ellipse(298, 183, 30, 7, 0, 0, 7); q.fill();
  q.fillStyle = '#d6dbe2'; q.beginPath(); q.ellipse(372, 150, 16, 34, -0.2, 0, 7); q.fill();
  const m = mesh(new THREE.PlaneGeometry(LW, LW * ch / cw), basic(0xffffff, { map: tex }), parent);
  let last = -1; const N = 16;
  function draw(u, accesa) {
    const n = Math.round(u * N * 10) / 10, key = n + (accesa ? 100 : 0); if (key === last) return; last = key;
    g.fillStyle = accesa ? '#05070b' : '#1a2330'; g.fillRect(0, 0, cw, ch);
    if (accesa) { g.strokeStyle = 'rgba(80,140,220,0.12)'; g.lineWidth = 1; for (let x = 0; x < cw; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, ch); g.stroke(); } }
    const hs = ch / N;
    for (let i = 0; i < N; i++) {
      const a = clamp01(n - i); if (a <= 0) break;
      g.globalAlpha = a; g.drawImage(k, 0, i * hs, cw, hs + 1, 0, i * hs, cw, hs + 1);
      if (a < 1) { g.globalAlpha = 0.6 * (1 - a); g.fillStyle = '#7fd0ff'; g.fillRect(0, i * hs + hs - 2, cw, 3); }
    }
    g.globalAlpha = 1; tex.needsUpdate = true;
  }
  return { m, draw };
}

export function creaStanza(renderer) {
  setSeed(1401);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xeef1f4);
  lights(scene, 0.55);   // un po' meno luce piatta (v6), le spot dal soffitto e l'ambiente fanno il resto
  const camera = new THREE.PerspectiveCamera(44, W / H, 0.05, 200); addFade(camera); scene.add(camera);

  // ---- stanza più realistica (nota dell'autore sulla v1: «un po' troppo giocattolosa»): ombre morbide, pavimento in vinile, zoccolo con il corrimano, finestra della sala comandi
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  { const sole = new THREE.DirectionalLight(0xffffff, 1.1); sole.position.set(2.5, 7, 5); sole.castShadow = true;
    sole.shadow.mapSize.set(1024, 1024); Object.assign(sole.shadow.camera, { left: -4, right: 4, top: 4, bottom: -2, near: 1, far: 20 }); sole.shadow.radius = 6; sole.shadow.bias = -0.0005;
    scene.add(sole); scene.add(sole.target); }
  { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
    g.fillStyle = '#d6d9dc'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) { const v = 150 + 70 * hash(i); g.fillStyle = `rgba(${v},${v + 3},${v + 6},0.22)`; g.fillRect(512 * hash(i * 3.1), 512 * hash(i * 7.3), 2 + 3 * hash(i), 2 + 3 * hash(i * 2)); }
    g.strokeStyle = 'rgba(150,156,163,0.5)'; g.lineWidth = 2; g.strokeRect(0, 0, 512, 512);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 10); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    // pavimento in vinile lucido che riflette appena (nota v5 sulla prima scena: «più realistica»): sotto c'è uno specchio,
    // il vinile è un po' trasparente
    const f = mesh(new THREE.PlaneGeometry(24, 24), std(0xffffff, { map: t, roughness: 0.32, transparent: true, opacity: 0.92 }), scene); f.rotation.x = -Math.PI / 2; f.receiveShadow = true;
    const spec = new Reflector(new THREE.PlaneGeometry(24, 24), { textureWidth: W, textureHeight: H, color: 0x7d838b, clipBias: 0.003 });
    spec.rotation.x = -Math.PI / 2; spec.position.y = -0.002; scene.add(spec); }
    // (provato di nuovo nella v6: anche a 0,32 sbianca tutto; niente ambiente)
  // luci dal soffitto: due coni morbidi che fanno pozze di luce sul pavimento e una sfumatura sulla parete
  for (const [x, z] of [[-1.5, 0.6], [1.5, 0.6]]) { const sp = new THREE.SpotLight(0xfff6ea, 2.2, 9, 0.7, 0.9, 1.2); sp.position.set(x, 3.55, z); sp.target.position.set(x * 0.7, 0, z - 0.6); scene.add(sp); scene.add(sp.target); }
  // ombre di contatto (occlusione finta): macchie scure sfumate sotto la macchina e lungo l'attacco fra parete e pavimento
  const macchia = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    gr.addColorStop(0, 'rgba(20,26,34,0.55)'); gr.addColorStop(0.55, 'rgba(20,26,34,0.25)'); gr.addColorStop(1, 'rgba(20,26,34,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const ombra = (x, z, w, d, o = 1) => { const m = mesh(new THREE.PlaneGeometry(w, d), basic(0xffffff, { map: macchia, transparent: true, opacity: o, depthWrite: false }), scene, V(x, 0.004, z)); m.rotation.x = -Math.PI / 2; m.renderOrder = 1; return m; };
  ombra(0, 0, 3.0, 2.5); ombra(3.0, -2.75, 1.6, 0.9, 0.8); ombra(-2.7, -1.6, 1.0, 0.8, 0.6);
  { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 64);
    gr.addColorStop(0, 'rgba(30,36,44,0)'); gr.addColorStop(1, 'rgba(30,36,44,0.35)'); g.fillStyle = gr; g.fillRect(0, 0, 4, 64);
    mesh(new THREE.PlaneGeometry(24, 0.6), basic(0xffffff, { map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }), scene, V(0, 0.3, -3.165));
    const m = mesh(new THREE.PlaneGeometry(24, 0.5), basic(0xffffff, { map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }), scene, V(0, 0.003, -2.95)); m.rotation.x = -Math.PI / 2; m.rotation.z = Math.PI; }
  // pannello di legno chiaro sulla parete dietro la macchina, come nelle sale nuove, con le doghe
  { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#c9a27a'; g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 260; i++) { const y = 256 * hash(i * 1.7); g.strokeStyle = `rgba(${120 + 40 * hash(i)},${80 + 30 * hash(i * 2)},${50},${0.12 + 0.1 * hash(i * 3)})`; g.lineWidth = 1 + 2 * hash(i * 5); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + 6 * hash(i * 7) - 3, 340, y - 5, 512, y + 4 * hash(i * 9) - 2); g.stroke(); }
    g.fillStyle = 'rgba(70,45,25,0.5)'; for (let x = 0; x < 512; x += 64) g.fillRect(x, 0, 3, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(2, 1);
    mesh(new THREE.BoxGeometry(4.2, 2.4, 0.04), std(0xffffff, { map: t, roughness: 0.6 }), scene, V(1.3, 2.0, -3.15)).receiveShadow = true;
    mesh(new THREE.BoxGeometry(4.2, 0.04, 0.12), basic(0xfff4dc), scene, V(1.3, 3.22, -3.1)); }
  // vignettatura leggera davanti alla camera (solo nella stanza): bordi un po' più scuri, come in una ripresa vera
  const vign = (() => { const c = document.createElement('canvas'); c.width = 270; c.height = 480; const g = c.getContext('2d'); const gr = g.createRadialGradient(135, 230, 120, 135, 240, 330);
    gr.addColorStop(0, 'rgba(10,14,20,0)'); gr.addColorStop(1, 'rgba(10,14,20,0.42)'); g.fillStyle = gr; g.fillRect(0, 0, 270, 480); return new THREE.CanvasTexture(c); })();
  { const h = 2 * 0.1 * Math.tan(THREE.MathUtils.degToRad(27)), m = mesh(new THREE.PlaneGeometry(h * W / H * 1.02, h * 1.02), basic(0xffffff, { map: vign, transparent: true, depthTest: false, depthWrite: false }), camera, V(0, 0, -0.1)); m.renderOrder = 900; }
  const wallM = std(0xf1f3f5, { roughness: 0.85 });
  { const w = mesh(new THREE.PlaneGeometry(24, 8), wallM, scene, V(0, 4, -3.2)); w.receiveShadow = true; }
  mesh(new THREE.BoxGeometry(24, 1.0, 0.03), std(0xdfe5eb, { roughness: 0.7 }), scene, V(0, 0.5, -3.18));
  mesh(new THREE.BoxGeometry(24, 0.05, 0.07), std(0xb9c2cc, { metalness: 0.6, roughness: 0.3 }), scene, V(0, 1.02, -3.15));
  mesh(new THREE.BoxGeometry(24, 0.1, 0.03), std(0x8b96a3, { roughness: 0.6 }), scene, V(0, 0.05, -3.17));
  // finestra della sala comandi (vetro scuro con la scrivania e due monitor dietro, disegnati sul vetro): cornice fatta di 4 pezzi
  { const c = document.createElement('canvas'); c.width = 512; c.height = 288; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 288); gr.addColorStop(0, '#2c3e52'); gr.addColorStop(1, '#1b2838'); g.fillStyle = gr; g.fillRect(0, 0, 512, 288);
    g.fillStyle = '#121b26'; g.fillRect(0, 190, 512, 98);
    [[110, 120], [230, 112], [350, 124]].forEach(([x, y], i) => { g.fillStyle = '#0a0f15'; g.fillRect(x - 6, y - 6, 92, 62); g.fillStyle = i === 1 ? '#3d6f9e' : '#2f5a7f'; g.fillRect(x, y, 80, 50);
      g.fillStyle = 'rgba(160,210,255,0.5)'; for (let k = 0; k < 4; k++) g.fillRect(x + 8, y + 8 + k * 10, 30 + 30 * hash(i * 5 + k), 4); });
    g.fillStyle = 'rgba(255,255,255,0.07)'; g.beginPath(); g.moveTo(40, 0); g.lineTo(170, 0); g.lineTo(60, 288); g.lineTo(-70, 288); g.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const X = -2.35, Y = 1.85, WW = 1.9, HH = 1.05, Z = -3.17;
    mesh(new THREE.PlaneGeometry(WW, HH), std(0xffffff, { map: t, roughness: 0.08, metalness: 0.1 }), scene, V(X, Y, Z + 0.01));
    const fr = std(0xe2e6ea, { roughness: 0.4, metalness: 0.2 }), sp = 0.07;
    mesh(new THREE.BoxGeometry(WW + 2 * sp, sp, 0.1), fr, scene, V(X, Y + HH / 2 + sp / 2, Z + 0.04));
    mesh(new THREE.BoxGeometry(WW + 2 * sp, sp, 0.1), fr, scene, V(X, Y - HH / 2 - sp / 2, Z + 0.04));
    mesh(new THREE.BoxGeometry(sp, HH, 0.1), fr, scene, V(X - WW / 2 - sp / 2, Y, Z + 0.04));
    mesh(new THREE.BoxGeometry(sp, HH, 0.1), fr, scene, V(X + WW / 2 + sp / 2, Y, Z + 0.04)); }
  // armadio a destra, carrello con le bobine per il ginocchio, lampade a soffitto (pannelli luminosi)
  { const a = mesh(new RoundedBoxGeometry(1.1, 2.0, 0.55, 3, 0.03), std(0xf6f7f8, { roughness: 0.5 }), scene, V(3.0, 1.0, -2.85)); a.castShadow = true;
    mesh(new THREE.BoxGeometry(0.02, 1.85, 0.02), std(0xaab3bd), scene, V(3.0, 1.0, -2.57));
    [-0.08, 0.08].forEach(x => mesh(new THREE.BoxGeometry(0.02, 0.25, 0.03), std(0x9aa4ae, { metalness: 0.6 }), scene, V(3.0 + x, 1.1, -2.55))); }
  { const c = new THREE.Group(); c.position.set(-2.7, 0, -1.6); c.rotation.y = 0.4; scene.add(c);
    const met = std(0xc9ced4, { metalness: 0.7, roughness: 0.3 });
    [0.25, 0.75].forEach(y => mesh(new RoundedBoxGeometry(0.7, 0.04, 0.45, 2, 0.015), std(0xeef0f2), c, V(0, y, 0)));
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.75, 8), met, c, V(a * 0.32, 0.4, b * 0.2)));
    const bob = mesh(new THREE.TorusGeometry(0.13, 0.05, 12, 28), std(0x3b4656, { roughness: 0.5 }), c, V(0, 0.86, 0)); bob.rotation.x = Math.PI / 2; bob.castShadow = true; }
  for (const x of [-1.5, 1.5]) mesh(new THREE.BoxGeometry(1.2, 0.03, 0.6), basic(0xffffff), scene, V(x, 3.6, 0.6));

  // ---- la macchina, in proporzioni vere: scocca larga con il tubo stretto (diametro circa un terzo dell'altezza),
  // cornice chiara con l'anello di luce azzurra, due display ai lati, zoccolo scuro; bobine di rame dentro (B11)
  const mac = new THREE.Group(); scene.add(mac);
  const CY = 1.07, RB = 0.37, D = 1.8;
  const shellM = new THREE.MeshPhysicalMaterial({ color: 0xf3f5f7, roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: 0.25, transparent: true, opacity: 1 });   // vernice lucida (nota v2: «ancora più realistica»)
  { const s = new THREE.Shape(), w = 1.15, y0 = 0.08, y1 = 2.45, r = 0.62;
    s.moveTo(-w + r, y0); s.lineTo(w - r, y0); s.quadraticCurveTo(w, y0, w, y0 + r); s.lineTo(w, y1 - r); s.quadraticCurveTo(w, y1, w - r, y1);
    s.lineTo(-w + r, y1); s.quadraticCurveTo(-w, y1, -w, y1 - r); s.lineTo(-w, y0 + r); s.quadraticCurveTo(-w, y0, -w + r, y0);
    const h = new THREE.Path(); h.absarc(0, CY, RB + 0.07, 0, Math.PI * 2, true); s.holes.push(h);   // il bevel restringe il foro di 0,06
    const geo = new THREE.ExtrudeGeometry(s, { depth: D, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 5, curveSegments: 64 });
    geo.translate(0, 0, -D / 2); const m = mesh(geo, shellM, mac); m.castShadow = true; m.receiveShadow = true; }
  // cornice a imbuto intorno al tubo (profilo ruotato), come sulle macchine vere
  const bezelM = new THREE.MeshPhysicalMaterial({ color: 0xe2e6eb, roughness: 0.35, clearcoat: 0.4, transparent: true, opacity: 1, side: THREE.DoubleSide });
  { const prof = [[RB, -0.02], [RB + 0.015, 0.02], [RB + 0.05, 0.045], [0.5, 0.075], [0.7, 0.09], [0.8, 0.09], [0.835, 0.07], [0.845, 0.0]].map(([r, z]) => new THREE.Vector2(r, z));
    const geo = new THREE.LatheGeometry(prof, 96); geo.rotateX(Math.PI / 2); const bz = mesh(geo, bezelM, mac, V(0, CY, D / 2 + 0.05)); bz.castShadow = true; }
  mesh(new THREE.TorusGeometry(RB + 0.006, 0.012, 8, 64), std(0x9aa4b0, { roughness: 0.4 }), mac, V(0, CY, D / 2 + 0.07));
  // giunture del pannello frontale e fasce basse più scure ai lati
  const giuM = std(0xd3d9e0, { roughness: 0.5 });
  [-1, 1].forEach(sd => { mesh(new THREE.BoxGeometry(0.008, 1.2, 0.006), giuM, mac, V(sd * 0.99, 1.15, D / 2 + 0.062));
    mesh(new RoundedBoxGeometry(0.06, 0.5, D * 0.98, 2, 0.02), std(0xc6cdd5, { roughness: 0.45 }), mac, V(sd * 1.17, 0.36, 0)); });
  mesh(new THREE.BoxGeometry(1.6, 0.008, 0.006), giuM, mac, V(0, 0.33, D / 2 + 0.062));
  const lucePM = basic(0x7cc8ff, { transparent: true, opacity: 1 });
  const anelloLuce = mesh(new THREE.TorusGeometry(0.62, 0.01, 8, 96), lucePM, mac, V(0, CY, D / 2 + 0.145));
  const linerM = (() => { const c = document.createElement('canvas'); c.width = 8; c.height = 256; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#f4f7fa'); gr.addColorStop(0.5, '#dfe5eb'); gr.addColorStop(1, '#f4f7fa'); g.fillStyle = gr; g.fillRect(0, 0, 8, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return basic(0xffffff, { map: t, side: THREE.BackSide, transparent: true, opacity: 1 }); })();   // dentro il tubo è chiaro (senza, la luce dal basso lo tingeva di verde)
  { const l = mesh(new THREE.CylinderGeometry(RB, RB, D + 0.1, 64, 1, true), linerM, mac, V(0, CY, 0)); l.rotation.x = Math.PI / 2; }
  { const st = mesh(new THREE.TorusGeometry(RB - 0.01, 0.01, 6, 48, Math.PI * 0.5), basic(0xffffff, { transparent: true, opacity: 1 }), mac, V(0, CY, D / 2 - 0.15)); st.rotation.z = Math.PI * 0.25; }
  mesh(new RoundedBoxGeometry(2.25, 0.1, 1.75, 2, 0.03), std(0x6c7684, { roughness: 0.5 }), mac, V(0, 0.05, 0));
  // display ai lati del tubo (vetro scuro con righe di stato) e lucine sul display di destra
  const dispTex = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 160; const g = c.getContext('2d');
    g.fillStyle = '#0f1822'; g.fillRect(0, 0, 128, 160); g.fillStyle = '#5fb6ff'; g.fillRect(14, 18, 70, 8); g.fillStyle = 'rgba(160,210,255,0.6)';
    for (let k = 0; k < 5; k++) g.fillRect(14, 44 + k * 20, 40 + 50 * hash(k * 3.3), 6);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  [-1, 1].forEach(sd => { mesh(new RoundedBoxGeometry(0.22, 0.28, 0.03, 2, 0.01), std(0x1a222c, { roughness: 0.2 }), mac, V(sd * 0.94, CY, D / 2 + 0.06));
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
  // B11: il campo che cambia (frecce sopra il tubo che si allungano e si accorciano) e le onde radio che partono dalla mascotte in tutte le direzioni
  const frecceG = []; const frM = basic(0x7fd0ff, { transparent: true, opacity: 0, depthWrite: false });
  for (let k = 0; k < 7; k++) { const g = new THREE.Group(); mac.add(g); g.position.set(-0.45 + k * 0.15, CY + 0.47, D / 2 + 0.16);
    mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 8).translate(0, 0.5, 0), frM, g); const pu = mesh(new THREE.ConeGeometry(0.035, 0.08, 12), frM, g); g.userData.pu = pu; frecceG.push(g); }
  const ondeM = []; for (let k = 0; k < 14; k++) { const m = mesh(new THREE.TorusGeometry(1, 0.03, 6, 64), basic(0x8fd8ff, { transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), scene); m.visible = false;
    m.userData.ax = V(hash(k * 3.3) - 0.5, hash(k * 5.1) - 0.5, hash(k * 7.7) - 0.5).normalize(); ondeM.push(m); }
  // scritta sul fronte, sopra la cornice del tubo
  const targa = creaScritta(mac, 1.5); targa.m.position.set(0, 2.16, D / 2 + 0.066); targa.m.renderOrder = 2;
  const scint = []; for (let k = 0; k < 10; k++) { const sp = glow(0xffe08a, mac, 0.12); sp.material.opacity = 0; scint.push(sp); }
  // ---- lettino: piedistallo rastremato, carrello, piano con il materassino scuro e il cuscino
  { const g = mesh(new RoundedBoxGeometry(0.44, 0.52, 1.1, 3, 0.05), std(0xcfd5dc, { roughness: 0.5 }), scene, V(0, 0.28, 1.95)); g.castShadow = true;
    const h = mesh(new RoundedBoxGeometry(0.62, 0.2, 1.5, 3, 0.05), std(0xeceff2, { roughness: 0.4 }), scene, V(0, 0.65, 1.9)); h.castShadow = true; }
  const piano = new THREE.Group(); scene.add(piano);
  { const a = mesh(new RoundedBoxGeometry(0.58, 0.05, 2.4, 2, 0.02), std(0xdfe4ea, { roughness: 0.35 }), piano, V(0, 0.79, 0)); a.castShadow = true;
    const b = mesh(new RoundedBoxGeometry(0.52, 0.07, 2.3, 3, 0.03), std(0x3d4f6e, { roughness: 0.8 }), piano, V(0, 0.85, 0)); b.castShadow = true;
    mesh(new RoundedBoxGeometry(0.4, 0.07, 0.3, 3, 0.03), std(0x4a5f82, { roughness: 0.85 }), piano, V(0, 0.91, 0.9)); }
  const SLAB = track([[0, 1.75], [0.35, 1.75], [3.5, 0.2], [4.75, 0.2], [5.4, 1.75], [T.inTubo + 0.55, 1.75], [T.inTubo + 1.25, -0.35], [B.b9[1] + 0.3, -0.35], [B.b9[1] + 0.95, 1.75]]);
  const SOPRA = 0.65, YL = 0.89 + 0.17;   // la mascotte sul lettino: verso la testa del materassino, raggio 0,17

  // ---- monitor su braccio dal soffitto, a destra della macchina (B10)
  const schermoG = new THREE.Group(); schermoG.position.set(1.8, 2.05, 0.15); schermoG.rotation.y = -0.4; scene.add(schermoG);   // dietro il piano della scritta: non la copre più (nota v2)
  mesh(new RoundedBoxGeometry(1.06, 0.76, 0.06, 3, 0.03), std(0xd5dbe2, { roughness: 0.35 }), schermoG, V(0, 0, -0.03));   // scocca chiara: spento non è più un blocco nero
  mesh(new THREE.PlaneGeometry(1.0, 0.7), basic(0x1a222c), schermoG, V(0, 0, 0.001));
  mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.7, 10), std(0xb9c2cc, { metalness: 0.6, roughness: 0.3 }), schermoG, V(0, 1.2, -0.08));
  const schermo = creaSchermo(schermoG, 0.96); schermo.m.position.z = 0.005;

  // ---- la mascotte nel mondo
  const M = creaMascotte(scene);
  const mg = M.group; mg.traverse(o => { if (o.isMesh) o.castShadow = true; });
  mg.children[0].visible = false;   // niente alone azzurro nella stanza chiara (sbiancava la targhetta)
  // contatore Geiger (nota v2: più bello e tenuto davvero in mano): corpo arancione con la maniglia in alto (la mano la stringe),
  // quadrante con la scala verde-giallo-rossa e l'ago fermo sullo zero, interruttore, sonda con la griglia collegata dal cavo a spirale
  const geiger = new THREE.Group(); mg.add(geiger);
  { const corpo = std(0xf08a24, { roughness: 0.45 }), scuro = std(0x2b3442, { roughness: 0.4 }), met = std(0xc9ced4, { metalness: 0.75, roughness: 0.3 });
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
    mesh(new THREE.BoxGeometry(0.08, 0.05, 0.03), std(0xe53935), geiger, V(0.2, -0.38, 0.18));
    const sonda = new THREE.Group(); sonda.position.set(0.55, -0.42, 0.1); sonda.rotation.z = -0.15; geiger.add(sonda);
    mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.42, 18), met, sonda).rotation.z = Math.PI / 2;
    mesh(new THREE.CircleGeometry(0.068, 18), std(0x4a525e, { metalness: 0.6 }), sonda, V(0.212, 0, 0)).rotation.y = Math.PI / 2;
    mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 14), scuro, sonda, V(-0.27, 0, 0)).rotation.z = Math.PI / 2;
    const pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60; pts.push(V(lerp(0.36, 0.25, u) + 0.03 * Math.cos(u * 40), lerp(-0.42, -0.45, u) - 0.08 * Math.sin(Math.PI * u) + 0.03 * Math.sin(u * 40), lerp(0.1, -0.05, u))); }
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.012, 6), scuro, geiger); }
  const ago = new THREE.Group(); ago.position.set(-0.12, -0.37, 0.188); geiger.add(ago);
  mesh(new THREE.BoxGeometry(0.008, 0.13, 0.003), basic(0x1d2433), ago, V(0, 0.065, 0)); ago.rotation.z = 0.95;
  // cuffie enormi (B11)
  const cuffie = new THREE.Group(); mg.add(cuffie);
  { const bandM = std(0x24324a, { roughness: 0.5 }), cupM = std(0xe8604a, { roughness: 0.45 });
    mesh(new THREE.TorusGeometry(1.12, 0.09, 12, 40, Math.PI), bandM, cuffie, V(0, 0.05, 0));
    [-1, 1].forEach(sd => { const c = mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.34, 28), cupM, cuffie, V(sd * 1.1, 0.0, 0)); c.rotation.z = Math.PI / 2;
      mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.36, 24), bandM, cuffie, V(sd * 1.12, 0.0, 0)).rotation.z = Math.PI / 2; }); }
  // cartellina con il foglio lunghissimo (B12)
  const carte = new THREE.Group(); mg.add(carte); carte.position.set(0, -0.55, 1.15);
  mesh(new RoundedBoxGeometry(1.0, 1.25, 0.06, 2, 0.03), std(0xb07a48), carte);
  mesh(new THREE.BoxGeometry(0.4, 0.12, 0.08), std(0x9aa6b6, { metalness: 0.5 }), carte, V(0, 0.6, 0.03));
  const fogTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
    g.fillStyle = '#fbfbf7'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#9fb0c6';
    for (let i = 0; i < 6; i++) { const y = 20 + i * 40; g.strokeStyle = '#2f5fb0'; g.lineWidth = 3; g.strokeRect(20, y, 20, 20); g.fillRect(56, y + 7, 150 - 40 * (i % 2), 7); }
    const t = new THREE.CanvasTexture(c); t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; })();
  mesh(new THREE.PlaneGeometry(0.86, 1.05), basic(0xffffff, { map: fogTex }), carte, V(0, -0.03, 0.035));
  const rotolo = new THREE.Group(); rotolo.position.set(0, -0.6, 0.04); carte.add(rotolo);
  const strisciaGeo = new THREE.PlaneGeometry(0.86, 1); strisciaGeo.translate(0, -0.5, 0);
  const fogTex2 = fogTex.clone(); fogTex2.wrapT = THREE.RepeatWrapping;
  const striscia = mesh(strisciaGeo, basic(0xffffff, { map: fogTex2, side: THREE.DoubleSide }), rotolo);
  const rullo = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.88, 16), std(0xfbfbf7), rotolo); rullo.rotation.z = Math.PI / 2;

  // ---- gomma (B2) e briciole
  const gomma = new THREE.Group(); scene.add(gomma);
  mesh(new RoundedBoxGeometry(0.24, 0.34, 0.16, 3, 0.04), std(0xff8fb0, { roughness: 0.8 }), gomma, V(0, -0.07, 0));
  mesh(new RoundedBoxGeometry(0.245, 0.2, 0.165, 3, 0.04), std(0x4f9be6, { roughness: 0.6 }), gomma, V(0, 0.17, 0));
  const briciole = []; for (let i = 0; i < 16; i++) briciole.push({ m: mesh(new THREE.SphereGeometry(0.018 + 0.012 * hash(i), 6, 5), std(0xf7a8c0, { roughness: 0.9 }), scene), x: -0.33 + 0.66 * hash(i * 1.3), t0: 0.1 + 0.6 * hash(i * 2.7), vz: 0.2 + 0.5 * hash(i * 4.1) });
  // ---- mazzo di chiavi (B12)
  const chiavi = new THREE.Group(); scene.add(chiavi);
  { const met = std(0xc9ccd3, { metalness: 0.85, roughness: 0.25 }), oro = std(0xd8b25a, { metalness: 0.8, roughness: 0.3 });
    mesh(new THREE.TorusGeometry(0.09, 0.012, 8, 28), met, chiavi);
    [[-0.5, met], [0.2, oro], [0.9, met]].forEach(([a, m], i) => { const k = new THREE.Group(); k.rotation.z = a - Math.PI / 2; chiavi.add(k);
      mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 20), m, k, V(0, -0.15, 0)).rotation.x = Math.PI / 2;
      mesh(new THREE.BoxGeometry(0.035, 0.2, 0.015), m, k, V(0, -0.3, 0));
      mesh(new THREE.BoxGeometry(0.035, 0.025, 0.015), m, k, V(0.03, -0.35 + i * 0.01, 0)); }); }
  const CH0 = V(3.0, 2.3, 2.4), CH1 = V(0.68, 0.6, D / 2 + 0.17);   // sul pannello, fuori dalla cornice e lontano dal bordo curvo, un po' davanti (note v2 e v3)
  const scintilla = glow(0xfff2b0, scene, 0.7); scintilla.position.copy(CH1);

  // ---- camera: [t, px, py, pz, lx, ly, lz, fov]
  const cam = track([
    [0, [2.8, 2.25, 7.0, 0.1, 1.15, 0.7, 48]], [3.6, [2.35, 2.05, 6.2, 0.05, 1.1, 0.7, 48]],
    [4.9, [0.9, 1.95, 5.4, -0.2, 1.5, 0.8, 48]], [6.0, [-0.15, 1.85, 5.0, -0.15, 1.72, 0.8, 48]], [11.9, [-0.15, 1.85, 4.8, -0.15, 1.72, 0.8, 48]],
    [12.9, [0.2, 1.5, 4.0, -0.5, 1.15, 0.8, 48]], [P('b3', 'nucleare'), [0.15, 1.42, 3.8, -0.46, 1.12, 0.7, 48]],
    [T_DENTRO, [0.0, 1.07, 1.15, 0, 1.07, -1.2, 52]],
    [T_FUORI, [0.75, 1.85, 6.8, 0.75, 1.65, 0.3, 48]], [B.b8[1], [0.75, 1.85, 6.5, 0.75, 1.65, 0.3, 48]],
    [B.b9[0], [0, 1.25, 3.3, 0, 1.07, 0, 46]], [B.b9[1], [0, 1.22, 3.1, 0, 1.07, 0, 46]],
    [B.b10[0] + 0.1, [0.25, 1.8, 6.1, 0, 1.3, 0.4, 48]], [B.b10[1], [0.2, 1.75, 5.8, 0, 1.3, 0.4, 48]],
    [B.b11[0], [0, 1.6, 4.5, 0, 1.48, 0.8, 46]], [B.b11[1], [0, 1.6, 4.3, 0, 1.48, 0.8, 46]],
    [B.b12[0] + 0.6, [0, 1.68, 4.8, 0, 1.5, 0.8, 46]], [END, [0, 1.68, 5.1, 0, 1.5, 0.8, 46]],
  ]);
  // ---- posizioni della mascotte fuori dal lettino: [x, y, z, scala]. Più piccola della v1 (nota dell'autore): 0,2 sul lettino, 0,28 fuori
  const SU = 0.145, LET = [0, YL, 1.75 + SOPRA, 0.17];   // fuori dal lettino 0,145 (nota v5: «troppo grande!!»; era 0,2)
  const posM = track([
    [0, LET], [5.3, LET], [6.0, [-0.66, 1.38, 1.45, SU]], [T.geiger - 0.4, [-0.66, 1.38, 1.45, SU]],
    [T.geiger + 0.4, [-0.52, 1.18, 1.3, SU]], [T.dentro, [-0.52, 1.18, 1.3, SU]], [T.dentro + 0.6, [-1.8, 1.3, 1.6, SU]],
    [T_FUORI, [-0.12, 1.6, 1.45, SU]], [B.b8[1] + 0.05, [-0.12, 1.6, 1.45, SU]], [T.inTubo + 0.55, LET],
    [B.b9[1] + 0.95, LET], [B.b10[0] + 0.3, [-0.6, 1.35, 1.5, 0.16]], [B.b10[1] + 0.2, [-0.6, 1.35, 1.5, 0.16]],
    [B.b11[0] + 0.1, [0, 1.36, 1.55, 0.17]], [B.b12[0], [0, 1.36, 1.55, 0.17]], [B.b12[0] + 0.6, [-0.1, 1.36, 1.75, 0.18]],
  ]);
  const bedT = t => (t < 5.3) || (t > T.inTubo + 0.55 && t < B.b9[1] + 0.95);
  // espressioni
  const smile = track([[0, 0.5], [3.2, 0.5], [3.5, 0.3], [4.6, 0.3], [4.9, 0.8], [T.triste - 0.3, 0.8], [T.triste, -0.15], [B.b2[1] + 0.3, -0.15], [B.b3[0], 0.45],
    [T_FUORI, 0.75], [B.b9[0], 0.75], [B.b9[0] + 0.4, 0.25], [B.b9[1], 0.25], [B.b10[0] + 0.2, 0.65], [T.clang, 0.65], [T.clang + 0.1, 0.1], [T.clang + 1.4, 0.4], [B.b11[0], 0.4], [B.b11[0] + 0.4, 0.95], [END, 0.9]]);
  const browY = track([[0, 0.07], [3.2, 0.07], [3.4, 0.16], [4.4, 0.16], [4.7, 0.07], [T.triste - 0.2, 0.07], [T.triste, 0.0], [B.b2[1] + 0.3, 0.0], [B.b3[0], 0.07],
    [B.b9[0] + 0.3, 0.07], [B.b9[0] + 0.6, 0.15], [B.b9[1], 0.15], [B.b9[1] + 0.4, 0.07], [T.clang, 0.07], [T.clang + 0.1, 0.17], [T.clang + 1.2, 0.07], [END, 0.07]]);
  const SPALLE = [-1.35, 0.55, 0.3], GEI = [1.2, -0.1, 0.75], PETTO = [0.65, -0.55, 0.75], CARTA = [0.55, -0.45, 1.0];
  const handR = track([[0, R0], [T.punta - 0.3, R0], [T.punta, POINT], [T.gomma - 0.4, POINT], [T.gomma - 0.1, R0], [T.geiger - 0.2, R0], [T.geiger + 0.3, GEI], [T.spalle - 0.2, GEI],
    [T.spalle, [1.35, 0.55, 0.3]], [T.spalle + 0.9, [1.35, 0.55, 0.3]], [T.spalle + 1.2, R0], [T.clang + 0.15, R0], [T.clang + 0.35, PETTO], [T.domande - 0.8, PETTO], [T.domande - 0.5, CARTA], [T.domande + 1.6, CARTA], [T.domande + 2.0, R0],
    [T.commenti - 0.3, R0], [T.commenti, POINT], [T.commenti + 0.9, POINT], [T.commenti + 1.15, WAVE], [END, WAVE]]);
  const handL = track([[0, [-1.2, -0.3, 0.35]], [T.spalle - 0.2, [-1.2, -0.3, 0.35]], [T.spalle, SPALLE], [T.spalle + 0.9, SPALLE], [T.spalle + 1.2, [-1.2, -0.3, 0.35]],
    [T.clang + 0.15, [-1.2, -0.3, 0.35]], [T.clang + 0.45, [-0.65, -0.6, 0.75]], [T.domande - 0.8, [-0.65, -0.6, 0.75]], [T.domande - 0.5, [-0.55, -0.45, 1.0]], [T.domande + 1.6, [-0.55, -0.45, 1.0]], [T.domande + 2.0, [-1.2, -0.3, 0.35]]]);
  const lip = creaLabiale(SPEECH, LIP), blink = creaBlink(END);
  const camP = new THREE.Vector3(), look = new THREE.Vector3();

  function aggiorna(tn, t) {
    // camera
    const c = cam(t); camP.set(c[0], c[1], c[2]); look.set(c[3], c[4], c[5]);
    // scossoni: TUN-TUN nella B1, forti nella B11 (con il BZZZ)
    const tun = (a, b, k) => k * win(t, a, b, 0.2) * Math.pow(Math.max(0, Math.sin(t * Math.PI * 4.2)), 8);
    const sh = tun(0.5, 4.6, 0.0035) + tun(B.b9[0] - 0.2, B.b9[1] + 0.2, 0.011) + 0.003 * win(t, P('b9', 'mentre'), P('b9', 'campo', 0, true), 0.1) * Math.sin(t * 90);   // nota v2: sobbalzava troppo
    mac.position.set(sh * Math.sin(t * 37), sh * 0.6, 0); mac.rotation.z = sh * 0.6 * Math.sin(t * 23);
    camP.x += sh * 0.25 * Math.sin(t * 41); camera.position.copy(camP); camera.lookAt(look);
    if (camera.fov !== c[6]) { camera.fov = c[6]; camera.updateProjectionMatrix(); }
    // scocca trasparente con le bobine (B11)
    const tr = win(t, T.bobine - 0.15, T.bobineFine + 0.6, 0.45);
    shellM.opacity = 1 - 0.9 * tr; bezelM.opacity = 1 - 0.9 * tr; linerM.opacity = 1 - 0.85 * tr; [shellM, bezelM, linerM].forEach(m => { m.depthWrite = tr < 0.05; });
    interno.visible = tr > 0.02; coppM.emissiveIntensity = 0.3 + 0.9 * tr;
    gradiente.scale.set(1 + 0.012 * tr * Math.sin(t * 52), 1, 1 + 0.012 * tr * Math.sin(t * 47)); gradM.opacity = 0.95 * tr;
    rfM.emissiveIntensity = 0.9 * win(t, P('b9', 'capire'), B.b9[1] + 0.2, 0.2) * (0.5 + 0.5 * Math.sin(t * 20));
    // il campo che cambia: frecce che si allungano da una parte e si accorciano dall'altra, e il verso del gradiente gira
    const vf = win(t, P('b9', 'cambiano') - 0.1, P('b9', 'segnale') + 0.2, 0.3);
    frM.opacity = 0.9 * vf; frecceG.forEach((g, k) => { g.visible = vf > 0.01; const x = (k - 3) / 3, ph = Math.sin((t - P('b9', 'cambiano')) * 2.2);
      const L = 0.04 + 0.08 * (1 + x * ph); g.children[0].scale.y = L; g.userData.pu.position.y = L + 0.035; });
    // onde radio dalla mascotte nel tubo, in direzioni diverse
    let oi = 0; ondeM.forEach(m => { m.visible = false; });
    for (let te = P('b9', 'capire') - 0.2; te < B.b9[1] + 0.2; te += 0.28) { const u = (t - te) / 1.0; if (u < 0 || u > 1 || oi >= ondeM.length) continue;
      const m = ondeM[oi++]; m.visible = true; m.position.set(0, YL + 0.02, SLAB(t) + SOPRA); m.lookAt(m.position.clone().add(m.userData.ax)); m.scale.setScalar(0.12 + 0.9 * u); m.material.opacity = 0.85 * (1 - u) * (1 - u); }
    led.forEach((l, i) => { l.visible = (Math.floor(t * 2 + i * 0.7) % 3) !== 0; });
    lucePM.color.setHSL(0.56, 0.9, 0.72 + 0.06 * Math.sin(tn * 2));
    // scritta magica: la prima riga sulle parole «risonanza magnetica», NUCLEARE su «nucleare»; la gomma la cancella; nella B13
    // NUCLEARE torna con lo stesso effetto (nota v2)
    const uE = smooth(ramp(t, T.gomma, T.gomma + 0.42));   // al primo passaggio (da destra a sinistra) la parola sparisce; il secondo ripulisce
    const eta = [[], []]; let nuova = null, tNuova = -9;
    const scrivi = (ri, t0, t1) => { const n = targa.N[ri]; for (let i = 0; i < n; i++) { const ti = lerp(t0, t1, i / Math.max(1, n - 1)); eta[ri][i] = t >= ti ? t - ti : null; if (t >= ti && ti > tNuova) { tNuova = ti; nuova = [ri, i]; } } };
    scrivi(0, T.scritta1[0], T.scritta1[1]);
    if (t < T.inchiostro - 0.05) scrivi(1, T.scritta2[0], T.scritta2[1]); else scrivi(1, T.inchiostro, T.inchiostro + 0.9);
    const etaC = t >= T.scritta1[0] ? t - T.scritta1[0] : null;
    targa.draw(eta, etaC, t >= T.inchiostro - 0.05 ? 0 : (t > T.gomma ? uE : 0));
    // scintille dorate intorno alla lettera appena scritta
    scint.forEach((sp, k) => { const age = t - tNuova; const on = nuova && age < 0.6 && age >= 0;
      if (!on) { sp.material.opacity = 0; return; }
      const p = targa.posLettera(nuova[0], nuova[1]); const a = hash(k * 7.1 + tNuova * 3) * 6.28, r = 0.04 + 0.12 * age * (0.5 + hash(k * 2.3));
      sp.position.set(targa.m.position.x + p.x + Math.cos(a) * r, targa.m.position.y + p.y + Math.sin(a) * r, targa.m.position.z + 0.03); sp.material.opacity = 0.9 * (1 - age / 0.6); sp.scale.setScalar(0.08 + 0.06 * hash(k)); });
    // gomma: arriva dall'alto a destra, due passate, se ne va
    { const yR = targa.m.position.y + targa.yRiga(1), wR = targa.larghezza(1) / 2 + 0.04;   // la punta rosa deve toccare NUCLEARE (nota v2)
      const gx = track([[T.gomma - 0.45, 1.2], [T.gomma, wR - 0.05], [T.gomma + 0.4, -wR - 0.05], [T.gomma + 0.8, wR - 0.05], [T.gomma + 1.2, 1.4]])(t);
      const gy = track([[T.gomma - 0.45, 2.9], [T.gomma, yR + 0.17], [T.gomma + 0.8, yR + 0.17], [T.gomma + 1.2, 3.0]])(t);
      gomma.visible = t > T.gomma - 0.45 && t < T.gomma + 1.2;
      gomma.position.set(gx, gy + 0.012 * Math.sin(t * 40), D / 2 + 0.14); gomma.scale.setScalar(0.8); gomma.rotation.z = -0.35 + 0.15 * Math.sin(t * 30); }
    briciole.forEach(b => { const t0 = T.gomma + b.t0, u = t - t0; b.m.visible = u > 0 && t < B.b3[1];
      const y = Math.max(0.02, targa.m.position.y + targa.yRiga(1) - 0.05 - 4.9 * u * u); b.m.position.set(b.x, y, D / 2 + 0.12 + b.vz * Math.min(u, 0.65)); });
    // schermo (B10)
    schermo.draw(clamp01((t - T.fette) / (T.fetteFine - T.fette)), t > T_FUORI + 0.3);
    // chiavi (B12): volano accelerando verso il fronte della macchina e ci restano attaccate
    { const u = clamp01((t - T.chiavi) / (T.clang - T.chiavi)), e = u * u * u;
      chiavi.visible = t > T.chiavi && t < B.b11[0];
      chiavi.position.copy(CH0).lerp(CH1, e); chiavi.position.y += Math.sin(u * Math.PI) * 0.5;
      const w = t > T.clang ? Math.exp(-(t - T.clang) * 5) * Math.sin((t - T.clang) * 30) * 0.4 : 0;
      chiavi.rotation.set(0, 0, t < T.clang ? -u * 9 : 0.25 + w);
      scintilla.material.opacity = 0.9 * Math.max(0, 1 - Math.abs(t - T.clang - 0.05) / 0.25); }
    // mascotte
    let mx, my, mz, ms;
    if (bedT(t)) { const z = SLAB(t); [mx, my, mz] = [0, YL, z + SOPRA]; ms = 0.17; } else [mx, my, mz, ms] = posM(t);
    piano.position.z = SLAB(t);
    const out = 1 - smooth(ramp(t, EXIT - 0.3, EXIT));
    const salto = 0.16 * Math.sin(Math.PI * clamp01((t - T.clang) / 0.45)) * (t > T.clang ? 1 : 0)
      + 0.035 * win(t, B.b9[0], B.b9[1], 0.2) * Math.pow(Math.max(0, Math.sin(t * Math.PI * 4.2)), 6);
    const visible = !(t > T_DENTRO && t < T_FUORI) && t < EXIT;
    const wide = 1 + 0.07 * win(t, T.nucleare1 - 0.1, B.b1[1] + 0.6, 0.2) + 0.06 * win(t, B.b9[0], B.b9[0] + 1.2, 0.2) + 0.08 * win(t, T.clang, T.clang + 1.0, 0.1);
    const nod = 0.25 * win(t, T_FUORI + 0.5, B.b8[1], 0.3) * Math.sin(t * 5);
    const gx0 = Math.atan2(camP.x - mx, camP.z - mz);
    M.update(tn, t, { pos: [mx, my + salto, ms * out], lift: 0, visible: visible && ms * out > 0.001,
      lip: lip(tn, t), gaze: [0, nod * 0.6], blink: t < 0.3 ? 0 : blink(t), smile: smile(t), browY: browY(t), wide,
      handR: handR(t), handL: handL(t), wave: win(t, T.commenti + 1.15, END, 0.15), point: win(t, T.commenti, T.commenti + 0.9, 0.25) });
    mg.position.z = mz; mg.rotation.y = gx0;
    // rotazione extra: guarda la targhetta mentre la indica, guarda dentro il tubo con il Geiger
    mg.rotation.y += 0.35 * win(t, T.punta, T.gomma, 0.3) - 0.45 * win(t, T.geiger + 0.3, T.spalle, 0.3);
    geiger.visible = t > T.geiger - 0.05 && t < T.dentro + 0.3; geiger.scale.setScalar(Math.max(0.001, 1.35 * backOut(ramp(t, T.geiger - 0.05, T.geiger + 0.3))));
    { const h = handR(t); geiger.position.set(h[0] + 0.02, h[1] + 0.05, h[2]); geiger.rotation.set(0, -0.35, 0); }   // la mano stringe la maniglia (nota v2)
    ago.rotation.z = 0.95 + 0.01 * Math.sin(t * 7);
    cuffie.visible = t > T.inTubo + 0.3 && t < B.b9[1] + 0.9; cuffie.scale.setScalar(backOut(ramp(t, T.inTubo + 0.3, T.inTubo + 0.7)));
    carte.visible = t > T.domande - 0.6 && t < B.b11[0] + 0.2; carte.scale.setScalar(backOut(ramp(t, T.domande - 0.6, T.domande - 0.25)) * (1 - smooth(ramp(t, B.b10[1] + 0.3, B.b11[0] + 0.2))));
    { const L = 0.05 + 2.6 * easeOutQ(ramp(t, T.domande, T.domande + 1.1)); striscia.scale.y = L; rullo.position.y = -L; fogTex2.repeat.set(1, L / 1.05); }
  }
  return { scene, camera, aggiorna, T };
}
const easeOutQ = u => 1 - (1 - u) * (1 - u);
