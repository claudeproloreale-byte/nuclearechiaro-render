// Puntata 9 — MODELLINI riusati in più scene (stile giocattolo, ma con i dettagli: l'autore ha chiesto geometrie non troppo semplici).
//   trifoglio(R, spessore)           simbolo della radioattività «morbido» (pale arrotondate, come la copertina 7)
//   creaFusto(o)                     fusto da 200 litri: corpo tornito con i bordi arrotolati, due cerchi di rinforzo, coperchio con i tappi,
//                                    simbolo sul fianco; o = { colore, ammaccato, simbolo }  → { g, corpo, mats }
//   pastigliaGeo(r, h)               pastiglia di combustibile con smussi e incavi alle facce
//   creaOmino(o)                     l'omino della puntata 7 (adulto giocattolo, maglietta arancione); o.casco: casco giallo da cantiere
//   guanto(), tuta(), filtro(), rottame(k)   rifiuti di basso e medio livello (B17)
import { THREE, V, std, basic, mesh, hash, glow } from '/comune/base.js';

export function trifoglio(R = 0.2, depth = 0.05, morbido = true) {
  const shapes = [], disc = new THREE.Shape(); disc.absarc(0, 0, R, 0, Math.PI * 2, false); shapes.push(disc);
  const r1 = 1.5 * R, r2 = 5 * R, half = Math.PI / 6;
  for (let k = 0; k < 3; k++) {
    const c = -Math.PI / 2 + k * 2 * Math.PI / 3, a0 = c - half, a1 = c + half, s = new THREE.Shape();
    if (!morbido) {
      s.moveTo(Math.cos(a0) * r1, Math.sin(a0) * r1); s.absarc(0, 0, r2, a0, a1, false); s.lineTo(Math.cos(a1) * r1, Math.sin(a1) * r1); s.absarc(0, 0, r1, a1, a0, true);
    } else {
      // pala con gli spigoli arrotondati: archi interno ed esterno raccordati da piccoli archi
      const rr = 0.32 * R, e0 = a0 + rr / r2, e1 = a1 - rr / r2, i0 = a0 + rr / r1, i1 = a1 - rr / r1;
      s.moveTo(Math.cos(i0) * (r1 + rr), Math.sin(i0) * (r1 + rr));
      s.lineTo(Math.cos(a0 + 0.02) * (r2 - rr), Math.sin(a0 + 0.02) * (r2 - rr));
      s.quadraticCurveTo(Math.cos(a0) * r2, Math.sin(a0) * r2, Math.cos(e0) * r2, Math.sin(e0) * r2);
      s.absarc(0, 0, r2, e0, e1, false);
      s.quadraticCurveTo(Math.cos(a1) * r2, Math.sin(a1) * r2, Math.cos(a1 - 0.02) * (r2 - rr), Math.sin(a1 - 0.02) * (r2 - rr));
      s.lineTo(Math.cos(i1) * (r1 + rr), Math.sin(i1) * (r1 + rr));
      s.quadraticCurveTo(Math.cos(a1) * r1, Math.sin(a1) * r1, Math.cos(i1) * r1, Math.sin(i1) * r1);
      s.absarc(0, 0, r1, i1, i0, true);
      s.quadraticCurveTo(Math.cos(a0) * r1, Math.sin(a0) * r1, Math.cos(i0) * (r1 + rr), Math.sin(i0) * (r1 + rr));
    }
    shapes.push(s);
  }
  const bev = depth * 0.35;
  const g = new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 4, curveSegments: 40 });
  g.translate(0, 0, -depth / 2); return g;
}

// ---------------- fusto: altezza 1, raggio 0,34 (in unità del modellino)
const DRUM_R = 0.34, DRUM_H = 1;
function drumProfile(aperto = false) {
  const p = [], R = DRUM_R, H = DRUM_H, push = (r, y) => p.push(new THREE.Vector2(r, y));
  push(0.001, 0.012); push(R - 0.03, 0.012); push(R - 0.012, 0.0); push(R + 0.008, 0.012); push(R + 0.012, 0.03); push(R, 0.045);   // bordo arrotolato in basso
  const hoop = (y) => { push(R, y - 0.035); push(R + 0.018, y - 0.02); push(R + 0.022, y); push(R + 0.018, y + 0.02); push(R, y + 0.035); };
  hoop(H * 0.33); hoop(H * 0.67);                                                                                                     // cerchi di rinforzo
  push(R, H - 0.045); push(R + 0.012, H - 0.03); push(R + 0.008, H - 0.012); push(R - 0.012, H);   // bordo in alto
  if (aperto) { push(R - 0.025, H - 0.01); push(R - 0.025, 0.06); push(0.001, 0.06); }   // senza coperchio: parete interna e fondo
  else { push(R - 0.03, H - 0.012); push(0.001, H - 0.012); }
  return p;
}
export function creaFusto(o = {}) {
  const { colore = 0xffc928, ammaccato = 0, simbolo = true, segni = 48, aperto = false } = o;
  const g = new THREE.Group(), corpo = new THREE.Group(); g.add(corpo);
  const bodyM = std(colore, { roughness: 0.42, metalness: 0.25 }), darkM = std(0x2a2f3a, { roughness: 0.5 }), steelM = std(0xb8c0cc, { roughness: 0.35, metalness: 0.6 });
  if (aperto) bodyM.side = THREE.DoubleSide;
  const geo = new THREE.LatheGeometry(drumProfile(aperto), segni);
  if (ammaccato) {   // ammaccature: qualche avvallamento sul fianco e il bordo in alto un po' storto
    const P = geo.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(z, x), r = Math.hypot(x, z);
      if (r < 0.05) continue;
      let d = 0;
      [[0.7, 0.55, 0.09], [2.6, 0.22, 0.06], [4.3, 0.8, 0.07]].forEach(([ac, yc, k]) => { const da = Math.atan2(Math.sin(a - ac), Math.cos(a - ac)); d += k * Math.exp(-(da * da) / 0.12 - ((y - yc) ** 2) / 0.02); });
      const s = 1 - ammaccato * d / r * 0.9;
      P.setX(i, x * s); P.setZ(i, z * s); P.setY(i, y + ammaccato * 0.025 * Math.sin(a * 2) * (y > 0.9 ? 1 : 0));
    }
    geo.computeVertexNormals();
  }
  mesh(geo, bodyM, corpo);
  // coperchio: anello e due tappi filettati (uno grande, uno piccolo); se il fusto è aperto, l'interno è in ombra
  if (aperto) { mesh(new THREE.CircleGeometry(DRUM_R - 0.03, segni), std(0x5a4a1a, { roughness: 0.9 }), corpo, V(0, 0.07, 0)).rotation.x = -Math.PI / 2; }
  const lid = new THREE.Group(); lid.position.y = DRUM_H - 0.012; lid.visible = !aperto; corpo.add(lid);
  mesh(new THREE.TorusGeometry(DRUM_R - 0.06, 0.008, 6, 48), bodyM, lid).rotation.x = Math.PI / 2;
  [[0.17, 0.04, 0.055], [-0.19, -0.05, 0.035]].forEach(([x, z, r]) => {
    mesh(new THREE.CylinderGeometry(r * 1.3, r * 1.3, 0.012, 24), bodyM, lid, V(x, 0.006, z));
    const c = mesh(new THREE.CylinderGeometry(r, r, 0.03, 6), steelM, lid, V(x, 0.02, z)); c.rotation.y = 0.3;
  });
  // simbolo della radioattività sul fianco, in un disco chiaro
  if (simbolo) {
    const lab = new THREE.Group(); lab.position.set(0, 0.5, DRUM_R + 0.004); corpo.add(lab);
    const disc = mesh(new THREE.CircleGeometry(0.15, 40), std(0xfff2b0, { roughness: 0.6 }), lab); disc.position.z = 0.001;
    mesh(new THREE.RingGeometry(0.15, 0.165, 48), darkM, lab, V(0, 0, 0.002));
    mesh(trifoglio(0.022, 0.006), darkM, lab, V(0, 0, 0.006));
  }
  g.userData.R = DRUM_R; g.userData.H = DRUM_H;
  return { g, corpo, mats: { bodyM, darkM, steelM } };
}

// ---------------- pastiglia di combustibile: cilindro con gli spigoli smussati e un incavo leggero sulle due facce
export function pastigliaGeo(r = 0.5, h = 0.6, seg = 48) {
  const c = r * 0.09, dish = r * 0.06, p = [], push = (x, y) => p.push(new THREE.Vector2(x, y));
  push(0.0005, h / 2 - dish); push(r * 0.5, h / 2 - dish * 0.75); push(r * 0.78, h / 2 - dish * 0.1); push(r * 0.8, h / 2); push(r - c, h / 2);
  push(r - c * 0.3, h / 2 - c * 0.3); push(r, h / 2 - c);
  push(r, -h / 2 + c); push(r - c * 0.3, -h / 2 + c * 0.3); push(r - c, -h / 2);
  push(r * 0.8, -h / 2); push(r * 0.78, -h / 2 + dish * 0.1); push(r * 0.5, -h / 2 + dish * 0.75); push(0.0005, -h / 2 + dish);
  const g = new THREE.LatheGeometry(p, seg); g.computeVertexNormals(); return g;
}

// ---------------- omino della puntata 7 (adulto giocattolo), con il casco giallo facoltativo
export function creaOmino(o = {}) {
  const skin = std(0xf6c9a2, { roughness: 0.7 }), shirt = std(o.maglia ?? 0xff9a3c, { roughness: 0.7 }), pants = std(0x3a5fa8, { roughness: 0.8 }), shoe = std(0xe8504a, { roughness: 0.6 }), sole = std(0xf4f4f4, { roughness: 0.6 });
  const hairM = std(0x6b4226, { roughness: 0.8 }), dark = std(0x241c28, { roughness: 0.4 }), white = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const man = new THREE.Group();
  const body = new THREE.Group(); man.add(body);
  const legs = [-1, 1].map(sd => { const p = new THREE.Group(); p.position.set(sd * 0.14, 1.0, 0); body.add(p);
    mesh(new THREE.CapsuleGeometry(0.11, 0.7, 6, 16), pants, p, V(0, -0.46, 0));
    const f = mesh(new THREE.SphereGeometry(0.13, 16, 12), shoe, p, V(0, -0.9, 0.07)); f.scale.set(0.95, 0.6, 1.5);
    const s2 = mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.03, 16), sole, p, V(0, -0.97, 0.07)); s2.scale.set(0.95, 1, 1.5); return p; });
  mesh(new THREE.CapsuleGeometry(0.29, 0.58, 8, 24), shirt, body, V(0, 1.47, 0));
  mesh(new THREE.CylinderGeometry(0.27, 0.29, 0.18, 24), pants, body, V(0, 1.06, 0));
  mesh(new THREE.TorusGeometry(0.275, 0.018, 8, 32), std(0x2b3a66), body, V(0, 1.12, 0)).rotation.x = Math.PI / 2;   // cintura
  mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.2, 16), skin, body, V(0, 2.07, 0));
  mesh(new THREE.TorusGeometry(0.13, 0.03, 8, 24), shirt, body, V(0, 1.98, 0)).rotation.x = Math.PI / 2;   // colletto
  const arms = [-1, 1].map(sd => { const p = new THREE.Group(); p.position.set(sd * 0.35, 1.86, 0); p.rotation.z = sd * 0.1; body.add(p);
    mesh(new THREE.CapsuleGeometry(0.085, 0.62, 6, 16), shirt, p, V(0, -0.38, 0));
    mesh(new THREE.SphereGeometry(0.09, 16, 12), skin, p, V(0, -0.8, 0)); return p; });
  const head = new THREE.Group(); head.position.set(0, 2.36, 0); head.scale.setScalar(0.66); body.add(head);
  mesh(new THREE.SphereGeometry(0.46, 40, 30), skin, head);
  if (!o.casco) { const h = mesh(new THREE.SphereGeometry(0.485, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.42), hairM, head); h.rotation.x = -0.32;
    [-0.2, 0, 0.2].forEach(x => { const c = mesh(new THREE.SphereGeometry(0.12, 14, 10), hairM, head, V(x, 0.36 - Math.abs(x) * 0.3, 0.3)); c.scale.set(1.2, 0.6, 0.8); }); }
  else {
    // casco giallo da cantiere: calotta con la cresta in mezzo, tesa tutto intorno un po' più lunga davanti
    const yel = std(0xffc928, { roughness: 0.35, metalness: 0.1 }), c = new THREE.Group(); c.position.y = 0.12; c.rotation.x = -0.12; head.add(c);
    mesh(new THREE.SphereGeometry(0.52, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.5), yel, c);
    const cr = mesh(new THREE.CapsuleGeometry(0.06, 0.62, 6, 16), yel, c, V(0, 0.38, 0)); cr.rotation.x = Math.PI / 2; cr.scale.set(1, 1, 0.9);
    const brim = mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.035, 40), yel, c, V(0, 0.0, 0.07)); brim.scale.set(1, 1, 1.12);
    mesh(new THREE.TorusGeometry(0.505, 0.022, 8, 40), std(0xe0a810, { roughness: 0.4 }), c, V(0, 0.02, 0)).rotation.x = Math.PI / 2;
  }
  [-1, 1].forEach(sd => mesh(new THREE.SphereGeometry(0.09, 12, 10), skin, head, V(sd * 0.45, 0, 0)));
  const eyes = [-1, 1].map(sd => { const e = new THREE.Group(); e.position.set(sd * 0.16, 0.02, 0.42); head.add(e);
    const b = mesh(new THREE.SphereGeometry(0.05, 16, 12), dark, e); b.scale.set(1, 1.15, 0.5);
    mesh(new THREE.SphereGeometry(0.018, 8, 6), white, e, V(0.02, 0.03, 0.03)); return e; });
  const brows = [-1, 1].map(sd => { const b = mesh(new THREE.CapsuleGeometry(0.016, 0.08, 4, 8), hairM, head, V(sd * 0.16, 0.15, 0.43)); b.rotation.z = Math.PI / 2 - sd * 0.12; return b; });
  const smile = mesh(new THREE.TorusGeometry(0.07, 0.016, 8, 20, Math.PI), dark, head, V(0, -0.13, 0.43)); smile.rotation.z = Math.PI;
  [-1, 1].forEach(sd => { const c = glow(0xff7f98, head, 0.2); c.position.set(sd * 0.26, -0.08, 0.44); c.material.opacity = 0.2; });
  // passo: fase ph (radianti), walking 0..1
  function passo(ph, walking) {
    const sw = 0.55 * walking * Math.sin(ph);
    legs[0].rotation.x = sw; legs[1].rotation.x = -sw; arms[0].rotation.x = -sw * 0.8; arms[1].rotation.x = sw * 0.8;
    head.rotation.z = 0.06 * walking * Math.sin(ph); body.position.y = 0.05 * walking * Math.abs(Math.sin(ph));
  }
  return { g: man, body, head, arms, legs, eyes, brows, smile, passo };
}

// ---------------- rifiuti di basso e medio livello (B17), alti circa 0,3–0,5
const glove = std(0x3fb07a, { roughness: 0.75 }), suitW = std(0xf2f4f8, { roughness: 0.8 }), suitB = std(0x3a6fd0, { roughness: 0.7 });
const metalM = std(0xa9b4c2, { roughness: 0.35, metalness: 0.65 }), rustM = std(0x9a6a4a, { roughness: 0.8, metalness: 0.2 });
export function guanto() {
  const g = new THREE.Group();
  const palm = mesh(new THREE.SphereGeometry(0.1, 20, 14), glove, g, V(0, 0.08, 0)); palm.scale.set(1, 1.2, 0.45);
  mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.16, 20), glove, g, V(0, -0.08, 0));   // polsino
  mesh(new THREE.TorusGeometry(0.1, 0.012, 8, 24), glove, g, V(0, -0.16, 0)).rotation.x = Math.PI / 2;
  [-0.06, -0.02, 0.02, 0.06].forEach((x, i) => { const f = mesh(new THREE.CapsuleGeometry(0.022, 0.09 + (i === 1 || i === 2 ? 0.02 : 0), 4, 10), glove, g, V(x, 0.24 + (i === 1 || i === 2 ? 0.01 : 0), 0)); f.rotation.z = -x * 1.5; });
  const th = mesh(new THREE.CapsuleGeometry(0.024, 0.07, 4, 10), glove, g, V(0.11, 0.1, 0.01)); th.rotation.z = -0.9;
  return g;
}
export function tuta() {
  const g = new THREE.Group();
  const t = mesh(new THREE.CapsuleGeometry(0.11, 0.18, 6, 16), suitW, g, V(0, 0.12, 0)); t.scale.set(1.15, 1, 0.6);
  mesh(new THREE.SphereGeometry(0.09, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), suitW, g, V(0, 0.27, -0.01)).scale.set(1, 0.9, 0.9);   // cappuccio
  [-1, 1].forEach(sd => { const a = mesh(new THREE.CapsuleGeometry(0.04, 0.2, 4, 12), suitW, g, V(sd * 0.16, 0.08, 0)); a.rotation.z = sd * 0.35;
    const l = mesh(new THREE.CapsuleGeometry(0.05, 0.22, 4, 12), suitW, g, V(sd * 0.06, -0.14, 0)); l.rotation.z = sd * 0.08;
    mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.03, 12), suitB, g, V(sd * 0.065, -0.27, 0)); });
  const z = mesh(new THREE.BoxGeometry(0.012, 0.22, 0.01), suitB, g, V(0, 0.12, 0.068)); z.rotation.z = 0.02;   // cerniera
  return g;
}
export function filtro() {
  const g = new THREE.Group(), frame = std(0x8a96a8, { roughness: 0.45, metalness: 0.5 }), media = std(0xe9e2c8, { roughness: 0.9 });
  mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.025, 32), frame, g, V(0, 0.16, 0)); mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.025, 32), frame, g, V(0, -0.16, 0));
  for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, f = mesh(new THREE.BoxGeometry(0.008, 0.3, 0.05), media, g, V(Math.cos(a) * 0.1, 0, Math.sin(a) * 0.1)); f.rotation.y = -a; }   // pieghe
  mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 20), std(0x2a2f3a), g, V(0, 0.175, 0));
  return g;
}
export function rottame(k = 0) {
  const g = new THREE.Group();
  if (k % 3 === 0) {   // gomito di tubo con le flange
    mesh(new THREE.TorusGeometry(0.13, 0.04, 14, 24, Math.PI / 2), metalM, g);
    [[0.13, 0, Math.PI / 2], [0, 0.13, 0]].forEach(([x, y, r]) => { const f = mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.02, 20), metalM, g, V(x, y, 0)); f.rotation.z = r;
      for (let b = 0; b < 6; b++) { const a = b / 6 * Math.PI * 2, bolt = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.03, 6), std(0x5a6270), f, V(Math.cos(a) * 0.052, 0, Math.sin(a) * 0.052)); } });
  } else if (k % 3 === 1) {   // spezzone di trave a doppia T
    const s = new THREE.Shape(), w = 0.07, h = 0.09, t = 0.016;
    s.moveTo(-w, -h); s.lineTo(w, -h); s.lineTo(w, -h + t); s.lineTo(t / 2, -h + t); s.lineTo(t / 2, h - t); s.lineTo(w, h - t); s.lineTo(w, h); s.lineTo(-w, h); s.lineTo(-w, h - t); s.lineTo(-t / 2, h - t); s.lineTo(-t / 2, -h + t); s.lineTo(-w, -h + t); s.closePath();
    const b = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.34, bevelEnabled: false }), rustM, g); b.position.z = -0.17; b.rotation.y = 0.4;
  } else {   // valvola a saracinesca con il volantino
    mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.26, 20), metalM, g).rotation.z = Math.PI / 2;
    mesh(new THREE.SphereGeometry(0.075, 20, 14), metalM, g);
    mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.16, 8), metalM, g, V(0, 0.1, 0));
    const wh = mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 24), std(0xd8403a, { roughness: 0.5 }), g, V(0, 0.18, 0)); wh.rotation.x = Math.PI / 2;
    [0, 1].forEach(i => { const sp = mesh(new THREE.BoxGeometry(0.12, 0.01, 0.01), std(0xd8403a), g, V(0, 0.18, 0)); sp.rotation.y = i * Math.PI / 2; });
  }
  return g;
}
