// Puntata 9 — PRIMO PIANO: icone nei dischi bianchi con il bordo blu (comune/icone.js).
//   B8 (29,0–35,3): torta piatta della pastiglia usata, dalle ore 12 in senso orario: 95% uranio (azzurro), 4% frammenti
//                   (arancione, con l'alone che trema), 1% plutonio (verde); i due spicchi piccoli escono un po' dalla torta
//   B13: ospedale, fabbrichetta, provette (68,2 · 68,9 · 69,5)
//   B15 (78,0–80,8): fusto giallo con il simbolo della radioattività e la sagoma del busto di una persona (cerchio più grande)
import { THREE, V, clamp01, smooth, ramp, lerp, pop, std, basic, mesh, glow } from '/comune/base.js';
import { creaFusto } from './oggetti.js';

export const TORTA = [29.0, 35.3];
export const B13 = [68.2, 68.9, 69.5], B13_FINE = 70.6, FUSTO = [78.0, 80.8];

export function creaPrimoPiano9(I, hud) {
  const icone = [];
  // ---------------- torta
  const icT = I.icon(0, 1.4, 0.74); icone.push(icT);
  const torta = new THREE.Group(); icT.c.add(torta);
  const fetta = (a0, a1, col, o = {}) => { const g = new THREE.CylinderGeometry(0.33, 0.33, 0.07, 96, 1, false, a0 * Math.PI * 2, (a1 - a0) * Math.PI * 2);
    const m = mesh(g, std(col, { roughness: 0.45, ...o }), torta); m.rotation.x = -Math.PI / 2; m.userData.mid = (a0 + a1) / 2; return m; };
  const uranio = fetta(0, 0.95, 0x5aa8f0), frammenti = fetta(0.95, 0.99, 0xff8a30, { emissive: 0xff6a10, emissiveIntensity: 0.5 }), pluto = fetta(0.99, 1.0, 0x3fd46a, { emissive: 0x1fa040, emissiveIntensity: 0.4 });
  const fuori = m => { const a = m.userData.mid * Math.PI * 2; return V(Math.sin(a), Math.cos(a), 0); };
  const frGlow = glow(0xff5fd2, torta, 0.32), plGlow = glow(0x3fd46a, torta, 0.22);
  // ---------------- B13: ospedale, fabbrichetta, provette
  const icO = I.icon(-0.95, 1.75, 0.42), icF = I.icon(0, 1.75, 0.42), icP = I.icon(0.95, 1.75, 0.42); icone.push(icO, icF, icP);
  const white = std(0xf4f6fa, { roughness: 0.7 }), winM = std(0x3a6fd0, { roughness: 0.3, emissive: 0x2a5fc0, emissiveIntensity: 0.25 }), red = std(0xe8403a, { roughness: 0.5 }), grey = std(0x9aa6b6, { roughness: 0.6 });
  { const g = new THREE.Group(); icO.c.add(g); g.rotation.set(0.25, -0.4, 0); g.position.y = -0.06;
    mesh(new THREE.BoxGeometry(0.36, 0.3, 0.2), white, g, V(0, 0, 0)); mesh(new THREE.BoxGeometry(0.2, 0.18, 0.18), white, g, V(0.26, -0.06, 0));
    mesh(new THREE.BoxGeometry(0.4, 0.03, 0.24), grey, g, V(0, 0.165, 0)); mesh(new THREE.BoxGeometry(0.24, 0.025, 0.21), grey, g, V(0.26, 0.04, 0));
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) if (!(r === 0 && (c === 1 || c === 2))) mesh(new THREE.BoxGeometry(0.05, 0.045, 0.01), winM, g, V(-0.12 + c * 0.08, -0.08 + r * 0.08, 0.101));
    for (let c = 0; c < 2; c++) mesh(new THREE.BoxGeometry(0.05, 0.045, 0.01), winM, g, V(0.22 + c * 0.08, -0.06, 0.091));
    mesh(new THREE.BoxGeometry(0.1, 0.07, 0.01), std(0x6a8fc8), g, V(0, -0.115, 0.101)); mesh(new THREE.BoxGeometry(0.16, 0.012, 0.06), grey, g, V(0, -0.075, 0.13));   // porta e pensilina
    const cr = new THREE.Group(); cr.position.set(0, 0.25, 0.02); g.add(cr); mesh(new THREE.BoxGeometry(0.12, 0.12, 0.03), white, cr); mesh(new THREE.BoxGeometry(0.09, 0.028, 0.035), red, cr); mesh(new THREE.BoxGeometry(0.028, 0.09, 0.035), red, cr);
    mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.07, 6), grey, g, V(0, 0.2, 0.02)); icO.mod = g; }
  { const g = new THREE.Group(); icF.c.add(g); g.rotation.set(0.25, -0.45, 0); g.position.y = -0.08;
    const wall = std(0xd9c7a8, { roughness: 0.85 }), roof = std(0x6f7c93, { roughness: 0.5, metalness: 0.2 }), glass = std(0x9fd0ff, { roughness: 0.2, emissive: 0x6fb0ff, emissiveIntensity: 0.3 });
    mesh(new THREE.BoxGeometry(0.44, 0.18, 0.24), wall, g, V(0, 0, 0));
    for (let k = 0; k < 3; k++) { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.147, 0); s.lineTo(0, 0.11); s.closePath();
      const m = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: false }), roof, g, V(-0.22 + k * 0.147, 0.09, -0.12));
      mesh(new THREE.BoxGeometry(0.005, 0.1, 0.22), glass, g, V(-0.22 + k * 0.147 + 0.002, 0.145, 0)); }
    const ch = new THREE.Group(); ch.position.set(0.16, 0.2, -0.06); g.add(ch);
    for (let k = 0; k < 4; k++) mesh(new THREE.CylinderGeometry(0.032 - k * 0.002, 0.034 - k * 0.002, 0.06, 20), k % 2 ? red : white, ch, V(0, k * 0.06, 0));
    for (let c = 0; c < 4; c++) mesh(new THREE.BoxGeometry(0.06, 0.05, 0.01), glass, g, V(-0.16 + c * 0.1, 0.01, 0.121));
    mesh(new THREE.BoxGeometry(0.08, 0.09, 0.01), std(0x3a64b8), g, V(0.17, -0.045, 0.121));
    icF.fumo = [0, 1, 2].map(k => { const s = glow(0xffffff, g, 0.12); s.userData.k = k; return s; }); icF.ch = ch; icF.mod = g; }
  { const g = new THREE.Group(); icP.c.add(g); g.rotation.set(0.2, -0.3, 0); g.position.y = -0.04;
    const rack = std(0x3a64b8, { roughness: 0.5 }), glass = new THREE.MeshStandardMaterial({ color: 0xe8f4ff, transparent: true, opacity: 0.45, roughness: 0.1, depthWrite: false });
    mesh(new THREE.BoxGeometry(0.42, 0.03, 0.12), rack, g, V(0, -0.2, 0)); mesh(new THREE.BoxGeometry(0.42, 0.03, 0.12), rack, g, V(0, -0.02, 0));
    [-1, 1].forEach(s => mesh(new THREE.BoxGeometry(0.03, 0.21, 0.12), rack, g, V(s * 0.2, -0.11, 0)));
    [[-0.12, 0x3fd46a, 0.16], [0, 0xffc928, 0.22], [0.12, 0xe8403a, 0.12]].forEach(([x, col, h]) => {
      const liq = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.35, roughness: 0.3 });
      mesh(new THREE.CylinderGeometry(0.03, 0.03, h, 20), liq, g, V(x, -0.17 + h / 2, 0)); mesh(new THREE.SphereGeometry(0.03, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), liq, g, V(x, -0.17, 0));
      const tb = mesh(new THREE.CapsuleGeometry(0.036, 0.3, 6, 20), glass, g, V(x, -0.03, 0)); tb.renderOrder = 4;
      mesh(new THREE.TorusGeometry(0.037, 0.008, 8, 20), std(0xdfe6f0), g, V(x, 0.135, 0)).rotation.x = Math.PI / 2; });
    icP.mod = g; }
  // ---------------- B15: fusto
  // cerchio più grande, fusto a sinistra e, a destra, la sagoma del busto di una persona (le conseguenze sulla salute)
  const icZ = I.icon(0, 1.3, 0.8); icone.push(icZ);
  { const f = creaFusto({ segni: 64 }); f.g.scale.setScalar(0.56); f.g.position.set(-0.24, -0.3, 0); f.g.rotation.x = 0.22; icZ.c.add(f.g); icZ.mod = f.g;
    // busto di una persona: testa, collo e spalle arrotondate (mezza capsula schiacciata)
    const bustM = std(0x4a5f86, { roughness: 0.5 }), busto = new THREE.Group(); busto.position.set(0.28, -0.1, 0); icZ.c.add(busto);
    mesh(new THREE.SphereGeometry(0.095, 28, 20), bustM, busto, V(0, 0.2, 0));
    mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.08, 20), bustM, busto, V(0, 0.09, 0));
    const sp = mesh(new THREE.SphereGeometry(0.2, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), bustM, busto, V(0, -0.15, 0)); sp.scale.set(1, 1.05, 0.55);
    icZ.busto = busto; }

  function aggiorna(t, tn) {
    // torta
    I.showIcon(icT, pop(t, ...TORTA, 0.4, 0.3));
    torta.rotation.set(0.35, -0.25 + 0.06 * Math.sin(tn * 0.9), 0);
    const out = smooth(ramp(t, TORTA[0] + 1.6, TORTA[0] + 2.3));
    frammenti.position.copy(fuori(frammenti)).multiplyScalar(0.07 * out); frammenti.position.x += 0.004 * Math.sin(tn * 40) * out; frammenti.position.y += 0.004 * Math.cos(tn * 37) * out;
    pluto.position.copy(fuori(pluto)).multiplyScalar(0.11 * out);
    frGlow.position.copy(fuori(frammenti)).multiplyScalar(0.3).add(frammenti.position).setZ(0.06); frGlow.material.opacity = 0.75 * out * (0.8 + 0.2 * Math.sin(tn * 7));
    plGlow.position.copy(fuori(pluto)).multiplyScalar(0.32).add(pluto.position).setZ(0.06); plGlow.material.opacity = 0.6 * out;
    // B13
    [icO, icF, icP].forEach((ic, i) => { I.showIcon(ic, pop(t, B13[i], B13_FINE)); ic.mod.rotation.y = -0.4 + 0.18 * Math.sin(tn * 0.9 + i); });
    icF.fumo.forEach(s => { const q = (tn * 0.5 + s.userData.k / 3) % 1; s.position.set(0.16 + q * 0.06, 0.45 + q * 0.18, -0.06); s.material.opacity = 0.7 * Math.sin(q * Math.PI); s.scale.setScalar(0.08 + q * 0.1); });
    // B15
    I.showIcon(icZ, pop(t, ...FUSTO)); icZ.mod.rotation.y = 0.35 * Math.sin(tn * 1.1); icZ.busto.rotation.y = 0.15 * Math.sin(tn * 0.9 + 1);
    I.centerIcons(icone);
  }
  return { aggiorna, lampo: () => 0 };
}
