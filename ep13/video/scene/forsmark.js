// Puntata 13 — FORSMARK, ingresso della centrale (B2, 9,2–12,1). Mattina grigia del 28 aprile 1986: atrio di calcestruzzo
// con la vetrata sul piazzale (pini, cielo coperto), pavimento di linoleum, due portali di controllo della contaminazione
// (montanti con i rivelatori, lampada in cima, display). Un operaio in tuta e casco attraversa il portale di destra:
// la lampada passa dal verde al rosso (10,7), la luce rossa si riflette sul pavimento, il display conta in su.
// Scala: 1 unità = 1 m.
import { THREE, W, H, V, clamp01, smooth, ramp, lerp, hash, track, setSeed, rnd, std, basic, mesh, glow, gradientBg, addFade } from '/comune/base.js';
import { calcestruzzo, ambiente } from './materiali.js';
import { persona } from './figure.js';

export const ALLARME = 10.7;

export function creaForsmark(renderer) {
  setSeed(1303);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, W / H, 0.05, 200); scene.add(camera); addFade(camera);
  gradientBg(scene, 0x8b939c, 0xc4c9ce);
  if (renderer) { scene.environment = ambiente(renderer); scene.environmentIntensity = 0.25; }
  scene.add(new THREE.HemisphereLight(0xd8e0e8, 0x50504c, 1.2));
  const fin = new THREE.DirectionalLight(0xdde6f0, 1.2); fin.position.set(0, 6, -10); scene.add(fin);
  const neon = [-3, 0, 3].map(z => { const l = new THREE.PointLight(0xf2f4ff, 3, 9, 1.6); l.position.set(0, 3.3, z); scene.add(l); return l; });
  const rossa = new THREE.PointLight(0xff2a1a, 0, 7, 1.4); rossa.position.set(1.2, 2.6, 0.2); scene.add(rossa);
  // pavimento di linoleum (riquadri) e soffitto con i neon
  const lino = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#7f8579'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '40,44,40' : '200,204,196'},${0.03 + rnd() * 0.05})`; g.fillRect(rnd() * 512, rnd() * 512, 2 + rnd() * 6, 2 + rnd() * 6); }
    g.strokeStyle = 'rgba(40,44,40,0.35)'; g.lineWidth = 2; for (let x = 0; x <= 512; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(512, x); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 6); return t; })();
  const pav = mesh(new THREE.PlaneGeometry(10, 12), std(0xffffff, { map: lino, roughness: 0.35, metalness: 0.05 }), scene, V(0, 0, 0)); pav.rotation.x = -Math.PI / 2;
  const sof = mesh(new THREE.PlaneGeometry(10, 12), std(0xd8d8d2, { roughness: 0.9 }), scene, V(0, 3.6, 0)); sof.rotation.x = Math.PI / 2;
  [-3, 0, 3].forEach(z => mesh(new THREE.BoxGeometry(1.4, 0.05, 0.25), basic(0xc8ccd4), scene, V(0, 3.57, z)));
  // muri di calcestruzzo ai lati, vetrata sul fondo con i montanti
  const cem = std(0xffffff, { map: calcestruzzo([2, 1]), roughness: 0.95 });
  mesh(new THREE.BoxGeometry(0.3, 3.6, 12), cem, scene, V(-5, 1.8, 0)); mesh(new THREE.BoxGeometry(0.3, 3.6, 12), cem, scene, V(5, 1.8, 0));
  const vetroM = new THREE.MeshPhysicalMaterial({ color: 0xc8d4dc, transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.1 });
  mesh(new THREE.PlaneGeometry(10, 3.6), vetroM, scene, V(0, 1.8, -6));
  const telM = std(0x40464c, { metalness: 0.6, roughness: 0.4 });
  for (let x = -5; x <= 5; x += 1.25) mesh(new THREE.BoxGeometry(0.08, 3.6, 0.1), telM, scene, V(x, 1.8, -6));
  mesh(new THREE.BoxGeometry(10, 0.1, 0.12), telM, scene, V(0, 2.4, -6));
  // fuori: piazzale, pini, cielo coperto, un edificio del reattore in lontananza
  const fuori = std(0x6a6e6a, { roughness: 1 }); const pf = mesh(new THREE.PlaneGeometry(200, 120), fuori, scene, V(0, -0.02, -66)); pf.rotation.x = -Math.PI / 2;
  const pinoM = std(0x2c3a30, { roughness: 1 }), troncoM = std(0x5a4638);
  for (let i = 0; i < 40; i++) { const x = -40 + i * 2 + rnd(), z = -32 - rnd() * 18, s = 1.6 + rnd() * 1.6; mesh(new THREE.ConeGeometry(1.4 * s, 6 * s, 8), pinoM, scene, V(x, 3 * s + 1.5, z)); mesh(new THREE.CylinderGeometry(0.15 * s, 0.2 * s, 1.6, 6), troncoM, scene, V(x, 0.8, z)); }
  mesh(new THREE.BoxGeometry(26, 22, 18), std(0xb8bcbe, { roughness: 0.9 }), scene, V(14, 11, -60));
  mesh(new THREE.BoxGeometry(40, 9, 14), std(0x9ea4a8, { roughness: 0.9 }), scene, V(-18, 4.5, -56));
  // portali di controllo della contaminazione
  const metM = std(0xd4d0c2, { roughness: 0.55, metalness: 0.2 }), scM = std(0x3a3f44, { roughness: 0.5 });
  const portale = x => { const g = new THREE.Group(); g.position.set(x, 0, 0); scene.add(g);
    // v6: portale più largo (passaggio di 1 m) e pedana bassa: il manichino non tocca più i montanti
    [-0.64, 0.64].forEach(s => { mesh(new THREE.BoxGeometry(0.28, 2.2, 0.9), metM, g, V(s, 1.1, 0));
      for (let k = 0; k < 4; k++) mesh(new THREE.BoxGeometry(0.02, 0.4, 0.6), scM, g, V(s * 0.79, 0.45 + k * 0.48, 0)); });
    mesh(new THREE.BoxGeometry(1.56, 0.3, 0.9), metM, g, V(0, 2.35, 0));
    mesh(new THREE.BoxGeometry(1.0, 0.02, 0.9), std(0x5a5f64, { roughness: 0.6 }), g, V(0, 0.01, 0));   // pedana
    const lampM = new THREE.MeshStandardMaterial({ color: 0x40c060, emissive: 0x30d050, emissiveIntensity: 1.2 });
    const lamp = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.18, 16), lampM, g, V(0, 2.6, 0.15));
    const alone = glow(0x40ff60, g, 0.8); alone.position.set(0, 2.62, 0.25); alone.material.opacity = 0.6;
    // display con le cifre
    const dc = document.createElement('canvas'); dc.width = 256; dc.height = 96; const dg = dc.getContext('2d'); const dtx = new THREE.CanvasTexture(dc); dtx.colorSpace = THREE.SRGBColorSpace;
    const disp = mesh(new THREE.PlaneGeometry(0.42, 0.16), new THREE.MeshBasicMaterial({ map: dtx }), g, V(-0.64, 1.55, 0.452)); disp.rotation.y = 0;
    return { g, lampM, lamp, alone, dg, dtx, disp };
  };
  const P1 = portale(-1.4), P2 = portale(1.2);
  // ringhiera fra i portali (si passa solo dai portali)
  [[-3.3, -2.22], [-0.58, 0.38], [2.02, 4.8]].forEach(([a, b]) => { mesh(new THREE.BoxGeometry(b - a, 0.05, 0.05), telM, scene, V((a + b) / 2, 1.0, 0)); [a, b].forEach(x => mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.0, 8), telM, scene, V(x, 0.5, 0))); });
  // operaio: viene dal fondo, passa dal portale di destra, si ferma appena dopo
  const op = persona({ giacca: 0x2f4f7a, pantaloni: 0x2c4a72, casco: 0xf2f2ea, scarpe: 0x222222, capelli: 0x8a6a48 }); scene.add(op.g);
  const CAM = track([[9.2, [3.2, 1.75, 6.4, 0.6, 1.3, -0.6]], [12.1, [2.7, 1.7, 5.6, 0.8, 1.35, -0.4]]]);
  const disegnaDisplay = (P, v, rosso) => { const g = P.dg; g.fillStyle = '#101410'; g.fillRect(0, 0, 256, 96); g.font = '700 64px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = rosso ? '#ff4a3a' : '#5aff7a'; g.fillText(String(v).padStart(4, '0'), 128, 52); P.dtx.needsUpdate = true; };

  // ---- camminata: passo 0,55 m (ciclo 1,1 m), 1,32 m/s, appoggio per il 60 % del ciclo
  const HB = 0.94, Z0 = -1.4, LC = 1.1, VEL = 1.32, T0 = 9.2, DFIN = 2.14, TFIN = T0 + DFIN / VEL, AP = 0.6, YA = 0.062, TSTOP = 0.55, OFF = [0.055, 0.555];
  const piede = (d, o) => {   // piede a distanza percorsa d, sfasamento o: [z nel mondo, altezza, inclinazione]
    const q = d / LC + o, n = Math.floor(q), p = q - n, zImp = n * LC - o * LC + AP * LC / 2;   // impronta del ciclo n
    // v8 (nota: «sembra che sbatta i piedi»): il tallone arriva piano (velocità verticale nulla all'appoggio) con la punta
    // ancora un po' alzata, e il piede si appoggia tutto nel primo 20 % dell'appoggio, senza schiaffo
    if (p < AP) { const r = p / AP, pu = smooth(ramp(r, 0.72, 1));
      return [Z0 + zImp, YA + 0.045 * pu + 0.03 * (1 - smooth(ramp(r, 0, 0.2))), 0.18 * (1 - smooth(ramp(r, 0, 0.2))) - 0.45 * pu]; }
    const r = (p - AP) / (1 - AP), e = smooth(r), al = 16 * r * r * (1 - r) * (1 - r);
    return [Z0 + lerp(zImp, zImp + LC, e), YA + 0.045 * (1 - smooth(ramp(r, 0, 0.3))) + 0.03 * smooth(ramp(r, 0.6, 1)) + 0.075 * al, -0.45 * (1 - smooth(ramp(r, 0, 0.35))) + 0.18 * smooth(ramp(r, 0.55, 1))];
  };
  function cammina(t, liscia = true) {
    let d, pS, pD, osc = 1;
    if (t < TFIN) { d = Math.max(0, t - T0) * VEL; pS = piede(d, OFF[0]); pD = piede(d, OFF[1]); }
    else {   // arresto: il sinistro è appena appoggiato davanti, il destro fa l'ultimo passo e si mette accanto
      const ta = clamp01((t - TFIN) / TSTOP), e = 1 - (1 - ta) * (1 - ta);
      d = DFIN + AP * LC / 2 * e; osc = 1 - smooth(ta);
      pS = piede(DFIN - 1e-6, OFF[0]); pS = [pS[0], YA, 0];
      const R0 = piede(DFIN, OFF[1]), r = smooth(ramp(ta, 0.05, 0.85));
      pD = [lerp(R0[0], pS[0], r), lerp(R0[1], YA, r) + 0.08 * Math.sin(Math.PI * r), lerp(R0[2], 0, r)];
    }
    const z = Z0 + d, rel = P => [P[0] - z, P[1], P[2]], A = rel(pS), B = rel(pD);
    // il bacino sta il più alto possibile (0,95 m) ma non oltre quanto arrivano le gambe dei piedi a terra
    const lim = P => P[1] + Math.sqrt(Math.max(0, 0.867 * 0.867 - P[0] * P[0])) + 0.02;
    let cala = 0; [A, B].forEach(P => { const w = 1 - smooth(ramp(P[1], YA + 0.04, YA + 0.09)); cala = Math.max(cala, w * Math.max(0, HB - lim(P))); });
    let h = HB - cala;
    // altezza del bacino ammorbidita nel tempo (niente sobbalzi), ma mai più alta di quanto arrivano le gambe
    if (liscia) { let m = 0; for (let k = -3; k <= 3; k++) m += cammina(t + k * 0.035, false).h; h = Math.min(m / 7, h + 0.012); }
    h += 0.009 * (1 - osc);   // da fermo le gambe si distendono
    return { z, pS: A, pD: B, h, osc };
  }

  function aggiorna(tn, t) {
    const c = CAM(t); camera.position.set(c[0] + Math.sin(tn * 0.4) * 0.01, c[1], c[2]); camera.lookAt(c[3], c[4], c[5]);
    // operaio: da z = -4,5 al portale (z = 0) e un passo oltre (z = 1,2), poi si ferma e si guarda indietro
    // v4: passo normale (1,3 m/s), fase della camminata legata alla strada fatta; sulla pedana del portale sale di 5 cm
    // v7: piedi piantati (impronte fisse a terra, niente più pattinata), il bacino scende un po' quando i piedi sono lontani;
    // l'arresto è un passo vero: il sinistro appoggia, il corpo rallenta sopra di lui, il destro arriva accanto
    const { z, pS, pD, h, osc } = cammina(t);
    op.g.position.set(1.2, 0.02 * smooth(ramp(0.5 - Math.abs(z), 0, 0.08)), z); op.g.rotation.y = lerp(0, 2.4, smooth(ramp(t, 11.45, 12.05)));
    op.passi(h, pS, pD, osc);
    // portale di destra: allarme
    const al = t >= ALLARME, lamp = al ? 0.6 + 0.4 * (Math.sin(tn * 12) > 0 ? 1 : 0) : 1;
    P2.lampM.color.set(al ? 0xe83a2a : 0x40c060); P2.lampM.emissive.set(al ? 0xff2010 : 0x30d050); P2.lampM.emissiveIntensity = 1.4 * lamp;
    P2.alone.material.color.set(al ? 0xff3a20 : 0x40ff60); P2.alone.material.opacity = 0.7 * lamp; P2.alone.scale.setScalar(al ? 1.6 : 0.8);
    rossa.intensity = al ? 9 * lamp : 0;
    neon.forEach((l, i) => { l.intensity = 3 * (1 - 0.15 * (al ? 1 : 0)); });
    disegnaDisplay(P1, 12 + Math.floor(hash(Math.floor(tn * 4)) * 4), false);
    disegnaDisplay(P2, al ? Math.round(14 + 860 * smooth(ramp(t, ALLARME, ALLARME + 1.1))) : 13 + Math.floor(hash(Math.floor(tn * 4) + 7) * 4), al);
  }
  return { scene, camera, aggiorna };
}
