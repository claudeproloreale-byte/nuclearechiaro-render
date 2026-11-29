// Puntata 9 — COLLINA: la centrale della libreria comune (comune/centrale.js) con, sul prato davanti, gli oggetti della puntata.
//   B1 (0–2,6): scena «paura» (cielo rosso scuro, centrale in ombra): un fusto giallo ammaccato che cola liquido verde
//               fosforescente. Su «NON» (T_NON) il fusto si sgonfia e sparisce con un pop, il cielo torna azzurro.
//   B2 (3,0–5,7): la camera sale sulla centrale, la cupola si apre, zoom sul nocciolo; lampo → barrette
//   B17 (46,0–54,0): fila di fusti gialli che si riempiono di guanti, tute, filtri e rottami (alone verde debole);
//                    poi un fusto piccolo e grigio con l'alone forte (alto livello); su «meno del 5%» gli aloni gialli quasi si spengono
//   B11 (54,5–62,5): l'omino arriva e si ferma al centro (mattone e bilancia sono nel primo piano)
//   B13 (63,0–70,0): la camera torna sulla centrale, le torri smettono di fumare (centrale spenta)
//   B14 (70,5–75,5): 13 piscine olimpiche giocattolo piene di fusti gialli compaiono una dopo l'altra sul prato
//   B15–B16: inquadratura larga, poi paesaggio pulito
import { THREE, V, clamp01, smooth, ramp, lerp, hash, track, backOut, std, basic, mesh, glow, setSeed, rnd } from '/comune/base.js';
import { creaCentrale, CAM_WIDE, CAM_CORE } from '/comune/centrale.js';
import { creaFusto, creaOmino, guanto, tuta, filtro, rottame } from './oggetti.js';

export const T_NON = 1.75, CIELO = [1.9, 2.7], CUPOLA_T = [4.3, 5.2];
export const FUSTI_IN = [46.3, 47.6], CADONO = [[48.0, 48.35], [48.45, 48.8], [48.85, 49.2], [49.35, 49.7, 50.05]], ALONI = 50.2, GRIGIO = 50.4, SPENTI = [52.2, 52.9];
export const OMINO = [54.6, 56.4], SPENTA = [64.0, 65.6], PISCINE = [71.9, 74.9];

const CAM_B1 = [-1.0, 1.3, -21.0, -0.5, 1.6, -31];
const CAM_B17 = [-0.3, 3.4, -17.6, -0.3, 1.3, -28.8];
const CAM_B11 = [4.45, 2.3, -20.6, 4.45, 1.75, -28.6];
const CAM_B14 = [-0.4, 9.2, -11.5, -0.4, 0.6, -34.5];
// prova delle inquadrature: ?cam=x,y,z,gx,gy,gz sostituisce la camera della collina
const camQ = new URLSearchParams(location.search).get('cam');
const CAM0 = track([[0, CAM_B1], [2.9, CAM_B1], [4.3, CAM_WIDE], [4.6, CAM_WIDE], [5.7, CAM_CORE],
  [46.0, CAM_B17], [54.2, CAM_B17], [55.2, CAM_B11], [62.7, CAM_B11], [65.2, CAM_WIDE], [70.4, CAM_WIDE], [71.6, CAM_B14], [75.6, CAM_B14], [77.0, CAM_WIDE], [86, CAM_WIDE]]);
const CAM = camQ ? () => camQ.split(',').map(Number) : CAM0;
const CUPOLA = track([[0, 1], [CUPOLA_T[0], 1], [CUPOLA_T[1], 0.1], [6.0, 0.1], [6.1, 1]]);

export function creaMondo9() {
  const C = creaCentrale(), scene = C.scene, hillY = C.hillY;
  // normale della collina grande (sfera di centro 0, −58,5, −40): gli oggetti sul prato si inclinano con il terreno
  const suPrato = (o, x, z, dy = 0) => { const y = hillY(x, z); o.position.set(x, y + dy, z); const n = V(x, y + 58.5, z + 40).normalize(); o.quaternion.setFromUnitVectors(V(0, 1, 0), n); scene.add(o); return o; };
  // cielo e luci (per la scena «paura»)
  const bg = scene.children.find(o => o.renderOrder === -1000).material;
  const SKY = [bg.uniforms.top.value.clone(), bg.uniforms.bottom.value.clone()], FEAR = [new THREE.Color(0x2a0810), new THREE.Color(0x8a2a1e)];
  const luci = scene.children.filter(o => o.isLight).map(l => ({ l, i: l.intensity }));
  const puffs = []; scene.traverse(o => { if (o.isMesh && o.userData && o.userData.base !== undefined) puffs.push(o); });

  // ---------------- B1: fusto ammaccato che cola
  const F1 = creaFusto({ ammaccato: 1, segni: 64 }); F1.g.scale.setScalar(1.05); suPrato(F1.g, -0.5, -29.0); F1.g.rotateY(-0.2);
  const gooM = new THREE.MeshStandardMaterial({ color: 0x7dff4a, emissive: 0x2fd018, emissiveIntensity: 0.7, roughness: 0.25 });
  const goo = new THREE.Group(); F1.corpo.add(goo);
  // colate dal bordo del coperchio, giù lungo il fianco
  const colate = [[0.35, 0.42], [0.9, 0.3], [-0.5, 0.5], [2.4, 0.36], [-1.2, 0.22]].map(([a, L], i) => {
    const g = new THREE.Group(); g.position.set(Math.sin(a) * 0.35, 1.0, Math.cos(a) * 0.35); g.rotation.y = a; goo.add(g);
    const s = mesh(new THREE.CapsuleGeometry(0.035, 1, 6, 12), gooM, g); s.geometry.translate(0, -0.5, 0);
    const drop = mesh(new THREE.SphereGeometry(0.05, 14, 10), gooM, g); drop.scale.set(1, 1.3, 1);
    mesh(new THREE.SphereGeometry(0.06, 14, 10), gooM, g).scale.set(1.5, 0.32, 1.3);
    return { s, drop, L, ph: hash(i * 3.1) };
  });
  // pozza davanti al fusto, con le bolle
  const pozza = new THREE.Group(); F1.g.add(pozza);
  setSeed(2109);
  for (let k = 0; k < 7; k++) { const m = mesh(new THREE.SphereGeometry(0.1 + 0.08 * rnd(), 20, 12), gooM, pozza, V((rnd() - 0.3) * 0.5, 0.0, 0.36 + rnd() * 0.3)); m.scale.set(1.2, 0.09, 1); }
  const bolle = Array.from({ length: 6 }, (_, k) => { const m = mesh(new THREE.SphereGeometry(0.035, 14, 10), gooM, pozza, V((hash(k + 1) - 0.3) * 0.45, 0.02, 0.4 + hash(k + 7) * 0.28)); m.userData.ph = hash(k * 5.3); return m; });
  const gooGlow = glow(0x6cff40, scene, 2.6); gooGlow.position.copy(F1.g.position).add(V(0, 0.4, 0.5));

  // ---------------- B17: fila di fusti gialli che si riempiono di rifiuti, fusto piccolo grigio dell'alto livello
  // due file sfalsate: tre davanti, tre dietro
  const FXZ = [[-1.25, -29.75], [-0.45, -29.85], [0.35, -29.7], [-1.65, -28.85], [-0.85, -28.8], [-0.05, -28.9]];
  const fusti = FXZ.map(([x, z], i) => { const f = creaFusto({ simbolo: true, aperto: true }); f.g.scale.setScalar(0.62); suPrato(f.g, x, z); f.g.rotateY(0.25 * Math.sin(i * 2.3)); const h = glow(0x7dff4a, scene, 1.3); return { ...f, h, x, base: f.g.scale.x }; });
  // rifiuti: per ogni fusto due oggetti che cadono dall'alto ed entrano dal coperchio (aperto: il coperchio dei fusti B17 non c'è)
  const tipi = [guanto, guanto, tuta, filtro, () => rottame(0), () => rottame(1), () => rottame(2), filtro, tuta, guanto, () => rottame(1), () => rottame(0)];
  const quando = [CADONO[0][0], CADONO[0][1], CADONO[1][0], CADONO[2][0], CADONO[3][0], CADONO[3][1], CADONO[3][2], CADONO[2][1], CADONO[1][1], CADONO[0][0] + 0.15, CADONO[3][1] + 0.1, CADONO[3][2] + 0.1];
  const dove = [0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 5, 0];
  const rifiuti = tipi.map((fn, k) => { const o = fn(); o.scale.setScalar(1.25); scene.add(o); return { o, f: fusti[dove[k]], t: quando[k], spin: V(hash(k) - 0.5, hash(k + 3) - 0.5, hash(k + 6) - 0.5).multiplyScalar(5), dx: (hash(k + 9) - 0.5) * 0.12, rot: V(hash(k + 11) * 6, hash(k + 12) * 6, hash(k + 13) * 6) }; });
  // fusto piccolo grigio: un contenitore d'acciaio spesso con le viti sul coperchio
  const grigio = new THREE.Group(); suPrato(grigio, 1.05, -30.35);
  { const st = std(0x8c96a4, { metalness: 0.55, roughness: 0.35 }), dk = std(0x5a626e, { metalness: 0.5, roughness: 0.4 });
    mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.42, 40), st, grigio, V(0, 0.21, 0));
    [0.06, 0.36].forEach(y => mesh(new THREE.TorusGeometry(0.2, 0.018, 8, 40), dk, grigio, V(0, y, 0)).rotation.x = Math.PI / 2);
    mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 40), dk, grigio, V(0, 0.445, 0));
    for (let b = 0; b < 8; b++) { const a = b / 8 * Math.PI * 2; mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.03, 6), st, grigio, V(Math.cos(a) * 0.17, 0.48, Math.sin(a) * 0.17)); }
    [-1, 1].forEach(s => { const m = mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 16, Math.PI), dk, grigio, V(s * 0.21, 0.3, 0)); m.rotation.y = Math.PI / 2; }); }
  const grigioH = glow(0x7dff4a, scene, 1.6);

  // ---------------- B11: omino
  const om = creaOmino(); om.g.scale.setScalar(0.55); scene.add(om.g);
  const omOmbra = mesh(new THREE.CircleGeometry(0.28, 24), basic(0x1d4a22, { transparent: true, opacity: 0.35, depthWrite: false }), scene); omOmbra.rotation.x = -Math.PI / 2;
  const OMX = [6.6, 4.45], OMZ = -28.6;

  // ---------------- B14: 13 piscine olimpiche giocattolo, piene di fusti gialli
  const deckM = std(0xe9edf2, { roughness: 0.8 }), tileM = std(0x56b8f0, { roughness: 0.35, emissive: 0x1d6fc0, emissiveIntensity: 0.2 }), lineM = std(0x1d4fa8);
  const ropeR = std(0xe8504a, { roughness: 0.5 }), ropeW = std(0xf4f4f4, { roughness: 0.5 }), blockM = std(0x3a64b8);
  const miniDrumGeo = (() => { const p = []; [[0.001, 0], [0.11, 0], [0.12, 0.02], [0.12, 0.1], [0.13, 0.11], [0.12, 0.12], [0.12, 0.22], [0.13, 0.23], [0.12, 0.24], [0.12, 0.33], [0.11, 0.35], [0.001, 0.35]].forEach(([r, y]) => p.push(new THREE.Vector2(r, y))); return new THREE.LatheGeometry(p, 16); })();
  const miniDrumM = std(0xffc928, { roughness: 0.45, metalness: 0.2 });
  const ROWS = [[-2.8, -1.0, 0.8, 2.6, 4.4], [-1.9, -0.1, 1.7, 3.5], [-1.0, 0.8, 2.6, -2.8]], RZ = [-28.2, -30.6, -33.0];
  const piscine = [];
  ROWS.forEach((row, r) => row.forEach((x, i) => {
    const g = new THREE.Group(); suPrato(g, x - 0.8, RZ[r]); g.rotateY(0.04 * (i - 2));
    const PLX = 1.5, PLZ = 0.78;
    // bordo (deck) in quattro pezzi e vasca con le piastrelle, righe sul fondo, corsie con i galleggianti, blocchi di partenza
    [[0, PLZ / 2 + 0.07, PLX + 0.28, 0.14], [0, -PLZ / 2 - 0.07, PLX + 0.28, 0.14]].forEach(([dx, dz, w, d]) => mesh(new THREE.BoxGeometry(w, 0.08, d), deckM, g, V(dx, 0.04, dz)));
    [-1, 1].forEach(s => mesh(new THREE.BoxGeometry(0.14, 0.08, PLZ), deckM, g, V(s * (PLX / 2 + 0.07), 0.04, 0)));
    mesh(new THREE.BoxGeometry(PLX, 0.06, PLZ), tileM, g, V(0, -0.01, 0));
    for (let l = 1; l < 8; l++) mesh(new THREE.BoxGeometry(PLX * 0.92, 0.005, 0.012), lineM, g, V(0, 0.022, -PLZ / 2 + l * PLZ / 8));
    for (let b = 0; b < 8; b++) mesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), blockM, g, V(-PLX / 2 - 0.05, 0.11, -PLZ / 2 + (b + 0.5) * PLZ / 8));
    const fill = new THREE.InstancedMesh(miniDrumGeo, miniDrumM, 7 * 3); g.add(fill);
    { const m = new THREE.Matrix4(); let k = 0; for (let a = 0; a < 7; a++) for (let b = 0; b < 3; b++) { m.makeTranslation(-PLX / 2 + 0.16 + a * (PLX - 0.32) / 6, 0.0, -PLZ / 2 + 0.16 + b * (PLZ - 0.32) / 2); fill.setMatrixAt(k++, m); } }
    for (let l = 1; l < 4; l++) for (let b = 0; b < 16; b++) mesh(new THREE.SphereGeometry(0.022, 8, 6), b % 4 < 2 ? ropeR : ropeW, g, V(-PLX / 2 + (b + 0.5) * PLX / 16, 0.37, -PLZ / 2 + l * PLZ / 4));
    g.userData.s = g.scale.x; g.visible = false; piscine.push(g);
  }));

  function aggiorna(tn, t) {
    // cielo e luci: rosso scuro nella B1, poi azzurro
    const paura = 1 - smooth(ramp(t, ...CIELO));
    bg.uniforms.top.value.copy(SKY[0]).lerp(FEAR[0], paura); bg.uniforms.bottom.value.copy(SKY[1]).lerp(FEAR[1], paura);
    luci.forEach(({ l, i }) => { l.intensity = i * (1 - 0.55 * paura); });
    const spenta = smooth(ramp(t, ...SPENTA));
    C.update(tn, CAM(t), CUPOLA(t), 1 - spenta);
    puffs.forEach(p => { p.material.opacity *= (1 - spenta); p.visible = spenta < 0.999; });
    // B1: il fusto cola; su «NON» si sgonfia (si schiaccia e si allarga un attimo) e sparisce con un pop
    { const u = ramp(t, T_NON, T_NON + 0.35), sq = Math.sin(Math.min(1, u * 1.6) * Math.PI) * 0.3;
      const s = 1.05 * (1 - smooth(ramp(t, T_NON + 0.15, T_NON + 0.42)));
      F1.g.visible = s > 0.002 && t < 3;
      F1.g.scale.set(s * (1 + sq), s * Math.max(0.05, 1 - u * 0.8), s * (1 + sq));
      colate.forEach(c => { const g = (tn * 0.45 + c.ph) % 1, L = c.L * (0.55 + 0.45 * smooth(g * 1.3)); c.s.scale.set(1, L, 1); c.drop.position.y = -L - 0.02 - (g > 0.75 ? (g - 0.75) * 2.4 : 0); c.drop.visible = g < 0.97; });
      bolle.forEach(b => { const q = (tn * 0.8 + b.userData.ph) % 1; b.scale.setScalar(Math.max(0.01, Math.sin(q * Math.PI)) * (q < 0.9 ? 1 : 0)); });
      gooGlow.material.opacity = F1.g.visible ? 0.28 * s * (0.85 + 0.15 * Math.sin(tn * 4)) : 0; gooGlow.position.copy(F1.g.position).add(V(0, 0.45, 0.45));
      gooM.emissiveIntensity = 0.7 * (0.9 + 0.1 * Math.sin(tn * 5)); }
    // B17: fusti, rifiuti, aloni
    const vis17 = t > FUSTI_IN[0] - 0.1 && t < 63;
    fusti.forEach((f, i) => { const a = backOut(ramp(t, FUSTI_IN[0] + i * 0.18, FUSTI_IN[0] + i * 0.18 + 0.4)); f.g.visible = vis17 && a > 0.001; f.g.scale.setScalar(f.base * Math.max(0.001, a));
      const on = smooth(ramp(t, ALONI, ALONI + 0.5)) * (1 - 0.85 * smooth(ramp(t, ...SPENTI)));
      f.h.position.copy(f.g.position).add(V(0, 0.38, 0.25)); f.h.material.opacity = vis17 ? 0.3 * on * (0.85 + 0.15 * Math.sin(tn * 3 + i)) : 0; });
    rifiuti.forEach(r => {
      const f = r.f, top = f.g.position.clone().add(V(r.dx, 0.62 * 0.98, 0)), u = ramp(t, r.t - 0.55, r.t);
      r.o.visible = vis17 && t > r.t - 0.55;
      if (!r.o.visible) return;
      // cade dall'alto girando, entra nel fusto e ne resta fuori un pezzetto
      const y = lerp(top.y + 2.2, top.y - 0.06, u * u);
      r.o.position.set(top.x, y, top.z); r.o.rotation.set(r.rot.x + r.spin.x * u * 0.6, r.rot.y + r.spin.y * u * 0.6, r.rot.z + r.spin.z * u * 0.6);
      r.o.scale.setScalar(1.25 * (u < 1 ? 1 : 0.95));
    });
    { const a = backOut(ramp(t, GRIGIO, GRIGIO + 0.4)); grigio.visible = vis17 && a > 0.001; grigio.scale.setScalar(Math.max(0.001, a));
      grigioH.position.copy(grigio.position).add(V(0, 0.25, -0.15)); grigioH.material.opacity = grigio.visible ? 0.8 * smooth(ramp(t, GRIGIO + 0.2, GRIGIO + 0.6)) * (0.85 + 0.15 * Math.sin(tn * 5)) : 0; grigioH.scale.setScalar(1.5 * (1 + 0.08 * Math.sin(tn * 4))); }
    // B11: l'omino arriva da destra e si ferma, poi si gira verso di noi
    { const vis = t > OMINO[0] - 0.1 && t < 66; om.g.visible = omOmbra.visible = vis;
      if (vis) { const u = smooth(ramp(t, ...OMINO)), x = lerp(OMX[0], OMX[1], u), walking = t < OMINO[1] ? 1 - smooth(ramp(t, OMINO[1] - 0.4, OMINO[1])) : 0;
        om.g.position.set(x, hillY(x, OMZ) - 0.02, OMZ); om.g.rotation.y = -Math.PI / 2 * (1 - smooth(ramp(t, OMINO[1], OMINO[1] + 0.5))); om.passo(tn * 2 * Math.PI * 1.5, walking);
        omOmbra.position.set(x, hillY(x, OMZ) + 0.01, OMZ);
        om.arms[0].rotation.z = -0.1 - 0.25 * smooth(ramp(t, 58.8, 59.3)) * (1 - smooth(ramp(t, 62.0, 62.4))); } }
    // B14: piscine
    piscine.forEach((p, i) => { const a = backOut(ramp(t, PISCINE[0] + i * (PISCINE[1] - PISCINE[0]) / 13, PISCINE[0] + i * (PISCINE[1] - PISCINE[0]) / 13 + 0.35)); p.visible = a > 0.001; p.scale.setScalar(Math.max(0.001, a)); });
  }
  return { scene, camera: C.camera, aggiorna };
}
