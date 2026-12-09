// Puntata 12 — SALA TURBINE del blocco 4 (B2, 5,1–8,6), in 3D (v2). Misure in metri, asse della turbina lungo x.
// Turboalternatore da 500 MW: cilindro di alta pressione, quattro cilindri di bassa pressione con le grandi casse di
// scarico, alternatore ed eccitatrice; fra un corpo e l'altro i giunti che girano (bulloni visibili sotto le protezioni gialle).
// Tubi del vapore sopra le macchine, carroponte, file di lampade sotto il tetto.
//   7,0  la corrente esterna se ne va: le lampade sfarfallano e restano basse (luce d'emergenza); la turbina continua a girare
//        per inerzia e rallenta (giri, curve.js)
import { THREE, W, H, V, clamp01, smooth, ramp, lerp, hash, track, std, basic, mesh, bar, glow, pipeCurve, tube, gradientBg, addFade } from '/comune/base.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { ambiente, calcestruzzo, pannelli } from './materiali.js';
import { giri, T_SPINA } from './curve.js';
import { rt } from '../tempi.js';

export function creaTurbina(renderer) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 400); scene.add(camera); addFade(camera);
  scene.environment = ambiente(renderer); scene.environmentIntensity = 0.5;
  gradientBg(scene, 0x30363c, 0x15181b);
  const hemi = new THREE.HemisphereLight(0xe8eef4, 0x4a4438, 0.9); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0dc, 1.8); sun.position.set(10, 30, 20); scene.add(sun);
  // v4 (nota dell'autore): le casse diventano semitrasparenti (dal 5,8) e si vedono i rotori con le file di pale che girano
  const casM = std(0x9fb2c2, { metalness: 0.35, roughness: 0.45, transparent: true }), casScuro = std(0x7d909f, { metalness: 0.35, roughness: 0.5, transparent: true });
  const lucEm = [];   // luci d'emergenza rosse che si accendono quando va via la corrente
  const ROTORI = [], paleM = std(0xd8dce2, { metalness: 0.85, roughness: 0.25, transparent: true, opacity: 0 }), mozzoM = std(0x8a929c, { metalness: 0.8, roughness: 0.3, transparent: true, opacity: 0 });   // v8: i rotori compaiono insieme alla trasparenza delle casse
  // rotore: albero e stadi di pale (InstancedMesh); stadi = [[x, raggio mozzo, raggio punta]]
  const rotore = (g, len, stadi) => { const r = new THREE.Group(); g.add(r); ROTORI.push(r);
    mesh(new THREE.CylinderGeometry(0.32, 0.32, len, 20), mozzoM, r).rotation.z = Math.PI / 2;
    const NP = 64, im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.04, 1, 0.3), paleM, stadi.length * NP); r.add(im);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); let k = 0;
    stadi.forEach(([x, ri, ro]) => { mesh(new THREE.CylinderGeometry(ri, ri, 0.14, 32), mozzoM, r, V(x, 0, 0)).rotation.z = Math.PI / 2;
      for (let b = 0; b < NP; b++) { const a = b / NP * Math.PI * 2, rm = (ri + ro) / 2;   // pala radiale, girata di 0,5 rad sul suo asse
        q.setFromEuler(e.set(a, 0, 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.5, 0)));
        m.compose(V(x, Math.cos(a) * rm, Math.sin(a) * rm), q, V(1, ro - ri, 1)); im.setMatrixAt(k++, m); } });
    r.traverse(o => { o.renderOrder = -1; });   // v9: i rotori (trasparenti mentre compaiono) si disegnano prima delle casse: niente sfarfallio
    return r; };
  const genM = std(0x86ad92, { metalness: 0.3, roughness: 0.45 }), giallo = std(0xe8c030, { roughness: 0.5 }), acciaio = std(0xb4bcc6, { metalness: 0.75, roughness: 0.35 });
  // pavimento della sala macchine (piastrelle) e muri con le finestre
  { const m = mesh(new THREE.PlaneGeometry(90, 60), std(0xffffff, { map: pannelli('#9a978c', 16, [12, 8]), roughness: 0.7 }), scene, V(0, 0, -5)); m.rotation.x = -Math.PI / 2; }
  mesh(new THREE.PlaneGeometry(90, 30), std(0xffffff, { map: pannelli('#b9bab2', 12, [9, 3]), roughness: 0.9 }), scene, V(0, 15, -16));
  const finM = basic(0x1e2836);
  for (let i = 0; i < 14; i++) mesh(new THREE.PlaneGeometry(4.5, 7), finM, scene, V(-38 + i * 6, 14, -15.95));
  // capriate del tetto e lampade
  const travM = std(0x6f7880, { metalness: 0.5, roughness: 0.5 });
  for (let i = 0; i < 12; i++) { const x = -36 + i * 6.5; bar(V(x, 26, -16), V(x, 26, 14), 0.25, travM, scene); bar(V(x, 24, -16), V(x, 24, 14), 0.15, travM, scene); }
  const lampM = basic(0xfff4dc), LAMPS = [];
  for (let i = 0; i < 12; i++) for (const z of [-8, 0, 8]) { const x = -36 + i * 6.5; mesh(new THREE.CylinderGeometry(0.5, 0.7, 0.3, 16), travM, scene, V(x, 23.6, z)); const d = mesh(new THREE.CircleGeometry(0.5, 16), lampM, scene, V(x, 23.44, z)); d.rotation.x = Math.PI / 2; const g = glow(0xfff0d0, scene, 3); g.position.set(x, 23.2, z); LAMPS.push(g); }
  for (let i = 0; i < 8; i++) { const g = glow(0xff3a20, scene, 2.2); g.position.set(-30 + i * 8.5, 18, -15.6); g.material.opacity = 0; lucEm.push(g); }
  // carroponte
  const gru = new THREE.Group(); gru.position.set(6, 21, 0); scene.add(gru);
  [-1.2, 1.2].forEach(x => mesh(new THREE.BoxGeometry(1.0, 1.6, 30), giallo, gru, V(x, 0, -1)));
  mesh(new RoundedBoxGeometry(3.6, 1.6, 3.2, 2, 0.15), std(0x5a6068), gru, V(0, 0.9, 2));
  // ================= turboalternatore (asse y = 2,4, su un basamento)
  const AY = 2.4;
  mesh(new RoundedBoxGeometry(62, 1.2, 9, 2, 0.1), std(0xffffff, { map: calcestruzzo([10, 2]) }), scene, V(0, 0.6, 0));
  // cilindro di alta pressione
  const corpo = (x, len, r, mat) => { const g = new THREE.Group(); g.position.set(x, AY, 0); scene.add(g);
    mesh(new THREE.BoxGeometry(len, 1.4, r * 2.1), mat, g, V(0, -0.7, 0));
    const c = mesh(new THREE.CylinderGeometry(r, r, len, 48, 1, false, 0, Math.PI), mat, g); c.rotation.z = Math.PI / 2; c.rotation.y = Math.PI / 2;
    [-len / 2, len / 2].forEach(xx => { const f = mesh(new THREE.CylinderGeometry(r + 0.04, r + 0.04, 0.3, 48, 1, false, 0, Math.PI), mat, g, V(xx, 0, 0)); f.rotation.z = Math.PI / 2; f.rotation.y = Math.PI / 2; });   // v18 (nota dell'autore): flange dello stesso colore della cassa, non più cerchi scuri sporgenti
    for (let k = 0; k < 12; k++) mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.25, 8), casScuro, g, V(-len / 2 + 0.3 + k * (len - 0.6) / 11, 0.05, r * 1.02));
    return g; };
  rotore(corpo(-24, 6, 1.8, casM), 6.4, Array.from({ length: 9 }, (_, k) => [-2.4 + k * 0.6, 0.55, 0.85 + k * 0.08]));
  // quattro cilindri di bassa pressione: cassa più grande, cupola, scarico verso il condensatore (sotto il pavimento)
  [-13.5, -4.5, 4.5, 13.5].forEach(x => { const g = corpo(x, 6.5, 3.0, casM);
    rotore(g, 6.8, [-1, 1].flatMap(sd => Array.from({ length: 5 }, (_, k) => [sd * (0.5 + k * 0.6), 0.75, 1.35 + k * 0.32])));
    mesh(new THREE.BoxGeometry(6.0, 2.0, 7.6), casScuro, g, V(0, -1.6, 0));
    [-1, 1].forEach(s => mesh(new THREE.CylinderGeometry(0.9, 0.9, 2.2, 24), acciaio, g, V(s * 1.2, 3.4, -1.4))); });
  const gen = new THREE.Group(); gen.position.set(25, AY, 0); scene.add(gen);
  mesh(new THREE.CylinderGeometry(2.3, 2.3, 9, 48), genM, gen).rotation.z = Math.PI / 2;
  [-4.6, 4.6].forEach(x => mesh(new THREE.CylinderGeometry(2.45, 2.45, 0.4, 48), std(0x5f8a6e), gen, V(x, 0, 0)).rotation.z = Math.PI / 2);
  mesh(new THREE.BoxGeometry(9.5, 1.5, 4.8), genM, gen, V(0, -1.6, 0));
  mesh(new THREE.CylinderGeometry(1.0, 1.0, 2.5, 32), genM, scene, V(32, AY, 0)).rotation.z = Math.PI / 2;
  // giunti con l'albero che gira (fra i corpi), protezioni gialle aperte davanti
  const GIUNTI = [];
  [-19.5, -9, 0, 9, 18.8, 30.2].forEach(x => {
    const g = new THREE.Group(); g.position.set(x, AY, 0); scene.add(g);
    mesh(new THREE.CylinderGeometry(0.45, 0.45, 2.6, 24), acciaio, g).rotation.z = Math.PI / 2;
    const rot = new THREE.Group(); g.add(rot);
    [-0.45, 0.45].forEach(dx => { const d = mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.3, 32), std(0xc8ccd0, { metalness: 0.7, roughness: 0.3 }), rot, V(dx, 0, 0)); d.rotation.z = Math.PI / 2;
      for (let b = 0; b < 10; b++) { const a = b / 10 * Math.PI * 2; mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.5, 8), std(0x3a3f45, { metalness: 0.6 }), rot, V(dx, Math.cos(a) * 0.75, Math.sin(a) * 0.75)).rotation.z = Math.PI / 2; } });
    // v16 (nota dell'autore: «qualcosa non va con il tubo giallo»): tolta la protezione gialla aperta dei giunti
    GIUNTI.push(rot);
  });
  // tubi del vapore: dall'alta pressione ai quattro corpi di bassa (archi sopra), ringhiere
  [-13.5, -4.5, 4.5, 13.5].forEach((x, i) => tube(pipeCurve([V(-22, AY + 2.2, -0.8), V(-22, AY + 6.5 + i * 0.15, -0.8 - i * 0.3), V(x - 1.2, AY + 6.5 + i * 0.15, -0.8 - i * 0.3), V(x - 1.2, AY + 3.5, -1.4)]), 0.55, acciaio, scene, 60));
  for (let x = -27; x <= 30; x += 1.5) { bar(V(x, 1.2, 4.6), V(x, 2.3, 4.6), 0.04, giallo, scene); }
  bar(V(-27, 2.3, 4.6), V(30, 2.3, 4.6), 0.05, giallo, scene);
  const CAM = track(rt([[5.1, [34, 17, 52, -2, 3, 0]], [8.6, [16, 8.5, 24, -6.5, 2.4, 0]]]));   // v17 (note dell'autore: partenze di colpo e scatti): le chiavi della camera passano per la WARP e la camera segue il tempo del video (un solo movimento)
  let ang = 0, tPrec = null;

  function aggiorna(tn, t) {
    const c = CAM(tn); camera.position.set(c[0] + Math.sin(tn * 0.3) * 0.05, c[1], c[2]); camera.lookAt(c[3], c[4], c[5]);
    // luce: alla perdita della corrente sfarfalla e resta bassa
    const via = t > T_SPINA, flick = via && t < T_SPINA + 0.45 ? (Math.sin(tn * 70) > 0 ? 0.8 : 0.15) : 1, liv = via ? (t < T_SPINA + 0.45 ? flick : 0.06) : 1;   // v5: senza corrente la sala diventa quasi buia
    hemi.intensity = 0.06 + 0.84 * liv; sun.intensity = 0.05 + 1.75 * liv; scene.environmentIntensity = 0.04 + 0.46 * liv;
    lucEm.forEach(g => { g.material.opacity = via && t > T_SPINA + 0.45 ? 0.85 * (0.75 + 0.25 * Math.sin(tn * 4)) : 0; });
    lampM.color.set(0xfff4dc).multiplyScalar(0.25 + 0.75 * liv); LAMPS.forEach(g => { g.material.opacity = 0.7 * liv; });
    // giri: angolo integrato (il giunto rallenta senza scatti)
    if (tPrec !== null) ang += (tn - tPrec) * 7 * giri(t); tPrec = tn;
    GIUNTI.forEach(r => { r.rotation.x = ang; });
    const tr = smooth(ramp(t, 5.8, 6.6));
    casM.opacity = 1 - 0.8 * tr; casScuro.opacity = 1 - 0.8 * tr;   // v5: depthWrite sempre attivo e rotori sempre presenti: tutto diventa trasparente insieme, gradualmente
    const trR = smooth(ramp(tr, 0.3, 1)); ROTORI.forEach(r => { r.rotation.x = ang; r.visible = trR > 0.01; }); paleM.opacity = mozzoM.opacity = trR;   // v15: i rotori compaiono solo quando la cassa è già un po' trasparente   // v10: depthWrite sempre attivo anche sui rotori (prima scattava a 0,95 e faceva sparire di colpo parti delle casse)
  }
  return { scene, camera, aggiorna };
}
