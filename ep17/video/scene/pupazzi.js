// Puntata 17 — I VOTANTI del seggio: i pupazzi della puntata 16 (Post 16/video/scene/personaggi.js) con colori a scelta,
// senza sciarpa né guanti. chi = 'lise' (gonna e chignon) o 'otto' (occhiali e pantaloni) è solo la sagoma di partenza.
//   personaggio('lise' | 'otto', { cappello }) → { g, posa({...}), viso({...}), testa, busto }     guarda verso +z, alto circa 1,45
import { THREE, V, lerp, clamp01, std, basic, mesh } from '/comune/base.js';
const UP = V(0, 1, 0), S = (r, m, p, pos, sc) => { const o = mesh(new THREE.SphereGeometry(r, 32, 24), m, p, pos); if (sc) o.scale.set(...sc); return o; };
const lathe = (pts, m, p, sz = 0.86) => { const g = new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(...q)), 40); g.scale(1, 1, sz); return mesh(g, m, p); };
export function personaggio(chi, { cappello = false, sciarpa = false, occhiali = chi === 'otto', col = {} } = {}) {
  const L = chi === 'lise', g = new THREE.Group();
  const pelle = std(col.pelle || 0xffcfa8, { roughness: 0.62, emissive: 0xd97a4a, emissiveIntensity: 0.10 }), stoffa = std(col.stoffa || (L ? 0xb0406a : 0x2f7fb5), { roughness: 0.85 }), scuro = std(col.scuro || (L ? 0x5a3a55 : 0x3f4a6b), { roughness: 0.9 }),
    lana = std(col.lana || (L ? 0xffc64d : 0xf0503c), { roughness: 1 }), capM = std(col.capelli || (L ? 0x9a8579 : 0x5b3522), { roughness: 0.75 }), guanto = pelle, stivale = std(0x6b4230, { roughness: 0.7 }), crema = std(0xfff3df, { roughness: 0.9 });
  // ---------------- busto a pera (perno sul bacino)
  const busto = new THREE.Group(); g.add(busto);
  lathe([[0, -0.10], [0.15, -0.10], [0.205, -0.05], [0.215, 0.04], [0.2, 0.16], [0.17, 0.29], [0.125, 0.4], [0.07, 0.45], [0, 0.46]], stoffa, busto);
  // cappotto di Lise: la gonna nasce dentro il busto e si apre con una curva sola, senza scalino in vita; in basso è più profonda (passo e ginocchia)
  const fondoZ = y => 0.86 + 0.2 * clamp01((0.06 - y) / 0.33), gonna = L ? lathe([[0.19, 0.17], [0.2045, 0.12], [0.2175, 0.06], [0.2285, 0.0], [0.243, -0.07], [0.26, -0.14], [0.278, -0.21], [0.294, -0.27], [0.28, -0.288], [0, -0.275]].reverse(), stoffa, busto, 1) : null;
  if (L) { const p = gonna.geometry.attributes.position; for (let q = 0; q < p.count; q++) p.setZ(q, p.getZ(q) * fondoZ(p.getY(q))); gonna.geometry.computeVertexNormals(); const o = mesh(new THREE.TorusGeometry(0.288, 0.024, 10, 48).rotateX(Math.PI / 2), crema, gonna, V(0, -0.272, 0)); o.scale.z = fondoZ(-0.272); }
  else { const o = mesh(new THREE.TorusGeometry(0.2, 0.026, 10, 40).rotateX(Math.PI / 2), crema, busto, V(0, -0.07, 0)); o.scale.z = 0.86; }
  for (let i = 0; i < 3; i++) S(0.019, crema, busto, V(0, 0.07 + i * 0.105, [0.186, 0.168, 0.138][i]), [1, 1, 0.6]);
  if (!sciarpa) { const t = mesh(new THREE.TorusGeometry(0.095, 0.03, 12, 32).rotateX(Math.PI / 2), crema, busto, V(0, 0.415, 0)); t.scale.set(1, 1.2, 0.95); } else { const t = mesh(new THREE.TorusGeometry(0.115, 0.052, 14, 32).rotateX(Math.PI / 2), lana, busto, V(0, 0.43, 0)); t.scale.set(1, 1.1, 0.95);
    const c = mesh(new THREE.CapsuleGeometry(0.043, 0.17, 6, 14), lana, busto, V(0.09, 0.3, 0.155)); c.scale.z = 0.5; c.rotation.set(-0.28, 0, 0.12); for (let i = -1; i < 2; i++) mesh(new THREE.CapsuleGeometry(0.008, 0.03, 3, 6), lana, busto, V(0.098 + i * 0.024, 0.165, 0.192)); }
  // ---------------- testa
  const testa = new THREE.Group(); testa.position.set(0, 0.66, 0.01); busto.add(testa); const R = 0.25;
  S(R, pelle, testa, null, [1.02, 0.95, 0.95]); [-1, 1].forEach(s => S(0.05, pelle, testa, V(s * 0.25, -0.02, -0.005), [0.6, 1, 0.8]));
  S(0.03, std(0xffb58f, { roughness: 0.6 }), testa, V(0, -0.035, 0.243), [1.05, 0.9, 0.9]);
  const su = (x, y, k = 1) => Math.sqrt(Math.max(0.001, 1 - (x / (R * 1.02)) ** 2 - (y / (R * 0.95)) ** 2)) * R * 0.95 * k;
  const bianco = std(0xffffff, { roughness: 0.85, emissive: 0xffffff, emissiveIntensity: 0.12 }), nero = std(0x2a1c22, { roughness: 0.7 }), rosa = std(0xff8f86, { roughness: 0.9 });
  // palpebra: un guscio color pelle appena più grande dell'occhio, disegnato solo sopra la riga che scende e sotto quella che sale.
  // A occhio aperto non si vede niente; a occhio chiuso le due righe si toccano e resta la riga delle ciglia.
  const palG = new THREE.SphereGeometry(1, 40, 28), palpebraM = () => { const m = pelle.clone(); m.userData.c = { value: 0 }; m.onBeforeCompile = sh => { sh.uniforms.uC = m.userData.c;
    sh.vertexShader = 'varying vec3 vL;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vL = position;');
    sh.fragmentShader = 'uniform float uC; varying vec3 vL;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float x2 = vL.x * vL.x, su = mix(1.12, -0.42, uC) + mix(-0.30, 0.30, uC) * x2, giu = mix(-1.25, -0.42, uC) + 0.30 * x2;
      if (vL.y < su && vL.y > giu) discard; if (uC < 0.02) discard;
      float cig = (1.0 - smoothstep(0.075, 0.115, vL.y - su)) * step(su, vL.y); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.03, 0.012, 0.016), cig);`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= 1.0 - cig;'); }; return m; };
  const occhi = [-1, 1].map(s => { const q = new THREE.Group(), x = s * 0.083, y = 0.03; q.position.set(x, y, su(x, y) - 0.008); q.rotation.set(-0.1, s * 0.33, 0); testa.add(q); S(0.052, bianco, q, null, [0.92, 1.16, 0.42]); const p = new THREE.Group(); q.add(p); S(0.031, nero, p, V(0, 0, 0.012), [1, 1.15, 0.45]); S(0.0105, basic(0xffffff), p, V(0.011, 0.014, 0.025)); S(0.005, basic(0xffffff), p, V(-0.009, -0.012, 0.025)); 
    const pal = mesh(palG, palpebraM(), q); pal.scale.set(0.0505, 0.0635, 0.0385); pal.castShadow = false; return { q, p, pal, s }; });
  const cig = [-1, 1].map(s => { const b = mesh(new THREE.CapsuleGeometry(0.0095, 0.05, 4, 10).rotateZ(Math.PI / 2), capM, testa); return { b, s }; });
  [-1, 1].forEach(s => { const x = s * 0.15, y = -0.055, c = S(0.035, rosa, testa, V(x, y, su(x, y) - 0.004), [1, 0.72, 0.16]); c.rotation.y = s * 0.68; });
  const sorr = mesh(new THREE.TorusGeometry(0.042, 0.0075, 8, 22, Math.PI * 0.8).rotateZ(Math.PI * 1.1), nero, testa, V(0, -0.075, 0.221)); sorr.rotation.x = 0.28;
  const boc = S(0.032, std(0x7a2230, { roughness: 0.6 }), testa, V(0, -0.108, 0.209), [1, 1, 0.35]); boc.rotation.x = 0.4;
  // capelli: calotta con la fronte scoperta; Lise riga in mezzo, onde ai lati e chignon; Otto ciuffo e occhiali tondi
  const cal = new THREE.SphereGeometry(R * 1.075, 48, 32); { const p = cal.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / R, y = p.getY(i) / R, z = p.getZ(i) / R; const fronte = z > 0 ? 0.42 + (L ? 0.24 * (1 - Math.min(1, Math.abs(x) * 1.5)) : 0.1 * Math.sin(x * 9)) : 0.42 - 1.05 * Math.min(1, -z * 1.6); if (y < fronte) { const k = 0.8; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } } cal.computeVertexNormals(); } mesh(cal, capM, testa).scale.set(1.02, 0.97, 0.98);
  if (L) { [-1, 1].forEach(s => { S(0.1, capM, testa, V(s * (cappello ? 0.16 : 0.17), cappello ? 0.07 : 0.115, cappello ? 0.14 : 0.125), cappello ? [0.6, 0.7, 0.5] : [0.75, 0.95, 0.72]).rotation.z = s * 0.5; S(0.075, capM, testa, V(s * 0.225, 0.0, 0.035), [0.55, 1.25, 0.9]); }); if (!cappello) { S(0.1, capM, testa, V(0, 0.225, -0.13), [1.1, 0.9, 1]); mesh(new THREE.TorusGeometry(0.066, 0.016, 8, 24), lana, testa, V(0, 0.19, -0.1)).rotation.x = 0.9; } else S(0.085, capM, testa, V(0, -0.1, -0.22), [1.2, 0.9, 0.9]); }
  else { [[-0.08, 0.6], [0.0, 0.2], [0.085, -0.25]].forEach(([x, r]) => { const c = S(0.07, capM, testa, V(x, 0.155, 0.19), [1.05, 0.62, 0.6]); c.rotation.z = r; }); [-1, 1].forEach(s => S(0.05, capM, testa, V(s * 0.232, 0.045, 0.045), [0.5, 1.1, 0.9]));
    const om = std(0x4a2c1c, { roughness: 0.35 }); if (occhiali) [-1, 1].forEach(s => { const t = mesh(new THREE.TorusGeometry(0.066, 0.0075, 10, 32), om, testa, V(s * 0.085, 0.028, 0.252)); t.rotation.y = s * 0.26; bar_(V(s * 0.15, 0.035, 0.235), V(s * 0.25, 0.03, 0.03), 0.006, om, testa); }); if (occhiali) bar_(V(-0.02, 0.035, 0.27), V(0.02, 0.035, 0.27), 0.006, om, testa); }
  if (cappello) { const h = new THREE.Group(); testa.add(h); if (L) { h.position.set(0, 0.105, -0.02); h.rotation.x = -0.13; const fel = std(0x7a2a52, { roughness: 1 }); lathe([[0, 0.215], [0.1, 0.205], [0.19, 0.155], [0.25, 0.06], [0.272, 0.0], [0.33, -0.028], [0.345, -0.045], [0.33, -0.05], [0.27, -0.03], [0.26, -0.03]], fel, h, 1).material.side = THREE.DoubleSide; mesh(new THREE.TorusGeometry(0.263, 0.021, 10, 44).rotateX(Math.PI / 2), lana, h, V(0, 0.028, 0)); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; S(0.024, crema, h, V(0.24 + 0.012, 0.035 + Math.cos(a) * 0.028, 0.11 + Math.sin(a) * 0.028), [0.6, 1, 1]); } S(0.018, lana, h, V(0.268, 0.035, 0.11)); }
    else { h.position.set(0, 0.1, -0.02); h.rotation.x = -0.16; const g2 = new THREE.SphereGeometry(0.272, 40, 20, 0, 6.2832, 0, 1.55); g2.scale(1, 0.82, 1); mesh(g2, lana, h); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, m = mesh(new THREE.CapsuleGeometry(0.024, 0.05, 5, 10), crema, h, V(Math.sin(a) * 0.268, 0.01, Math.cos(a) * 0.268)); m.scale.set(1.6, 1.15, 1); m.rotation.y = a; } S(0.07, crema, h, V(0, 0.262, 0)); } }
  // ---------------- braccia e gambe
  const seg = (r1, r2, l, m) => { const q = new THREE.Group(); g.add(q); mesh(new THREE.CylinderGeometry(r2, r1, l, 18), m, q, V(0, l / 2, 0)); S(r1, m, q); S(r2, m, q, V(0, l, 0)); return q; };
  const arto = (l1, l2, r, m1, m2) => ({ a: seg(r[0], r[1], l1, m1), b: seg(r[1], r[2], l2, m2), l1, l2 });
  const BR = [-1, 1].map(s => ({ s, ...arto(0.185, 0.175, [0.068, 0.058, 0.05], stoffa, stoffa), mano: new THREE.Group() })); BR.forEach(b => { g.add(b.mano); S(0.062, guanto, b.mano, null, [0.9, 1.05, 0.75]); S(0.026, guanto, b.mano, V(-b.s * 0.05, 0.012, 0.015), [0.9, 1.25, 0.9]); const p = mesh(new THREE.TorusGeometry(0.046, 0.018, 8, 20), crema, b.mano, V(0, -0.045, -0.02)); p.rotation.x = Math.PI / 2; });
  const GA = [-1, 1].map(s => ({ s, ...arto(0.23, 0.22, [0.082, 0.07, 0.058], scuro, scuro), piede: new THREE.Group() })); GA.forEach(q => { g.add(q.piede); S(0.075, stivale, q.piede, V(0, 0.0, 0.035), [0.86, 0.72, 1.35]); mesh(new THREE.CylinderGeometry(0.066, 0.062, 0.09, 18), stivale, q.piede, V(0, 0.055, 0)); mesh(new THREE.TorusGeometry(0.064, 0.02, 8, 22).rotateX(Math.PI / 2), crema, q.piede, V(0, 0.1, 0)); });
  const Q = new THREE.Quaternion();
  function ik(o, a, b, polo) { const d = b.clone().sub(a), D = Math.min(d.length(), (o.l1 + o.l2) * 0.995); d.normalize(); const x = (o.l1 ** 2 - o.l2 ** 2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, o.l1 ** 2 - x * x)), p = polo.clone().addScaledVector(d, -polo.dot(d)).normalize(), m = a.clone().addScaledVector(d, x).addScaledVector(p, h), f = a.clone().addScaledVector(d, D);
    o.a.position.copy(a); o.a.quaternion.setFromUnitVectors(UP, m.clone().sub(a).normalize()); o.b.position.copy(m); o.b.quaternion.setFromUnitVectors(UP, f.clone().sub(m).normalize()); return f; }
  // hip = [x, y, z] del bacino; lean/twist/tilt del busto; mani e piedi: [x, y, z] nelle coordinate del personaggio; testa: [su-giù, destra-sinistra, inclinata]
  function posa({ hip = [0, 0.6, 0], lean = 0, twist = 0, tilt = 0, manoS, manoD, piedeS = [-0.09, 0.06, 0], piedeD = [0.09, 0.06, 0], punte = [0, 0], testa: tt = [0, 0, 0], schiaccia = 0 }) {
    busto.position.set(...hip); busto.rotation.set(lean, twist, tilt); busto.scale.set(1 + schiaccia * 0.5, 1 - schiaccia, 1 + schiaccia * 0.5); testa.rotation.set(tt[0] - lean * 0.6, tt[1] - twist * 0.5, tt[2]); busto.updateMatrix();
    [manoS || [-0.27, hip[1] + 0.06, 0.04], manoD || [0.27, hip[1] + 0.06, 0.04]].forEach((m, i) => { const b = BR[i], a = V(b.s * 0.142, 0.345, 0).applyMatrix4(busto.matrix), d = V(...m).sub(a).normalize(), f = ik(b, a, V(...m), V(b.s * 0.45, -Math.max(0, d.z), Math.min(d.y, -0.15) - 0.35 * Math.max(0, -d.z)));   // il gomito va indietro a braccio basso, in giù a braccio teso avanti: gira senza mai ribaltarsi
      b.mano.position.copy(f); b.mano.quaternion.copy(b.b.quaternion); });
    [piedeS, piedeD].forEach((p, i) => { const q = GA[i], a = V(q.s * 0.09, -0.03, 0).applyMatrix4(busto.matrix), f = ik(q, a, V(p[0], p[1] + 0.09, p[2]), V(0, 0.25, 1)); q.piede.position.copy(f).add(V(0, -0.075, 0)); q.piede.rotation.set(punte[i] || 0, 0, 0); });
  }
  // occhi: [x, y] sguardo; chiusi 0–1; grandi; su = sopracciglia alzate; triste; bocca 0 = sorriso, >0 aperta
  function viso({ occhi: o = [0, 0], chiusi = 0, grandi = 1, su: al = 0, bocca = 0, sorriso = 1, felice = 0 } = {}) {
    occhi.forEach(e => { e.q.scale.setScalar(grandi); e.p.position.set(o[0] * 0.017, o[1] * 0.02, 0); const c = clamp01(chiusi * chiusi * (3 - 2 * chiusi) + Math.max(0, -o[1]) * 0.2); e.pal.material.userData.c.value = c; e.pal.visible = c >= 0.02; });
    cig.forEach(c => { const x = c.s * 0.085, y = 0.118 + al * 0.032; c.b.position.set(x, y, su(x, y) + 0.012 + (cappello ? 0.004 : 0)); c.b.rotation.set(0, c.s * 0.36, c.s * (-0.12 + al * 0.05)); });
    sorr.visible = bocca < 0.08; sorr.scale.set(0.85 + 0.35 * sorriso, 0.35 + 0.75 * sorriso, 1); sorr.position.y = -0.102 + 0.03 * sorriso; boc.visible = bocca >= 0.08; boc.scale.set(0.75 + 0.35 * felice, 0.35 + 0.85 * bocca, 0.35);
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  posa({}); viso(); return { g, posa, viso, busto, testa, gonna, BR, GA, stoffa };
}
function bar_(a, b, r, mat, parent) { const d = b.clone().sub(a), m = mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), mat, parent, a.clone().add(b).multiplyScalar(0.5)); m.quaternion.setFromUnitVectors(UP, d.normalize()); return m; }
