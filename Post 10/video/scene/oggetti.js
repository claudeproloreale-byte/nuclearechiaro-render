// Puntata 10 — MODELLINI riusati in più scene. Fusto e omino vengono dalla puntata 9 (scene/oggetti.js), con due aggiunte
// all'omino: la pelle che impallidisce (pallido) e la posa seduta stanca (siedi), per la B5.
//   creaFusto(o)          fusto da 200 litri tornito, cerchi di rinforzo, coperchio con i tappi, etichetta curva col simbolo
//   creaOmino(o)          l'omino della puntata 7 (maglietta arancione); o.casco: casco giallo
//                         → { g, passo(ph, walking), siedi(u), pallido(u), ... }
import { THREE, V, std, mesh, glow, lerp } from '/comune/base.js';

const DRUM_R = 0.34, DRUM_H = 1;
function drumProfile() {
  const p = [], R = DRUM_R, H = DRUM_H, push = (r, y) => p.push(new THREE.Vector2(r, y));
  push(0.001, 0.012); push(R - 0.03, 0.012); push(R - 0.012, 0.0); push(R + 0.008, 0.012); push(R + 0.012, 0.03); push(R, 0.045);
  const hoop = y => { push(R, y - 0.035); push(R + 0.018, y - 0.02); push(R + 0.022, y); push(R + 0.018, y + 0.02); push(R, y + 0.035); };
  hoop(H * 0.33); hoop(H * 0.67);
  push(R, H - 0.045); push(R + 0.012, H - 0.03); push(R + 0.008, H - 0.012); push(R - 0.012, H);
  push(R - 0.03, H - 0.012); push(0.001, H - 0.012);
  return p;
}
let _labTex = null;
function etichettaTex() {
  if (_labTex) return _labTex;
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#ffd21f'; g.strokeStyle = '#1c1c22'; g.lineWidth = 14;
  const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  rr(10, 10, 236, 236, 22); g.fill(); g.stroke();
  g.fillStyle = '#1c1c22'; g.strokeStyle = '#1c1c22'; g.lineJoin = 'round'; g.lineWidth = 8;
  const cx = 128, cy = 132, R = 16;
  g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill();
  for (let k = 0; k < 3; k++) { const c0 = -Math.PI / 2 + k * 2 * Math.PI / 3, a0 = c0 - Math.PI / 6 + 0.06, a1 = c0 + Math.PI / 6 - 0.06;
    g.beginPath(); g.arc(cx, cy, 5 * R - 4, a0, a1); g.arc(cx, cy, 1.5 * R + 4, a1, a0, true); g.closePath(); g.fill(); g.stroke(); }
  _labTex = new THREE.CanvasTexture(c); _labTex.colorSpace = THREE.SRGBColorSpace; _labTex.anisotropy = 4; return _labTex;
}
export function creaFusto(o = {}) {
  const { colore = 0xffc928, simbolo = true, segni = 48 } = o;
  const g = new THREE.Group(), corpo = new THREE.Group(); g.add(corpo);
  const bodyM = std(colore, { roughness: 0.42, metalness: 0.25 }), steelM = std(0xb8c0cc, { roughness: 0.35, metalness: 0.6 });
  mesh(new THREE.LatheGeometry(drumProfile(), segni), bodyM, corpo);
  const lid = new THREE.Group(); lid.position.y = DRUM_H - 0.012; corpo.add(lid);
  mesh(new THREE.TorusGeometry(DRUM_R - 0.06, 0.008, 6, 48), bodyM, lid).rotation.x = Math.PI / 2;
  [[0.17, 0.04, 0.055], [-0.19, -0.05, 0.035]].forEach(([x, z, r]) => {
    mesh(new THREE.CylinderGeometry(r * 1.3, r * 1.3, 0.012, 24), bodyM, lid, V(x, 0.006, z));
    mesh(new THREE.CylinderGeometry(r, r, 0.03, 6), steelM, lid, V(x, 0.02, z)).rotation.y = 0.3;
  });
  if (simbolo) {
    const w = 0.62;
    mesh(new THREE.CylinderGeometry(DRUM_R + 0.004, DRUM_R + 0.004, 0.24, 32, 1, true, -w / 2, w), new THREE.MeshStandardMaterial({ map: etichettaTex(), roughness: 0.55, transparent: true, alphaTest: 0.5 }), corpo, V(0, 0.5, 0));
  }
  return { g, corpo, mats: { bodyM, steelM } };
}

// ---------------- omino della puntata 7 (adulto giocattolo), con il casco giallo facoltativo
const SKIN = new THREE.Color(0xf6c9a2), PALE = new THREE.Color(0xdcd8c4);
export function creaOmino(o = {}) {
  const skin = std(0xf6c9a2, { roughness: 0.7 }), shirt = std(o.maglia ?? 0xff9a3c, { roughness: 0.7 }), pants = std(0x3a5fa8, { roughness: 0.8 });
  const shoe = std(0xe8504a, { roughness: 0.6 }), sole = std(0xf4f4f4, { roughness: 0.6 });
  const hairM = std(0x6b4226, { roughness: 0.8 }), dark = std(0x241c28, { roughness: 0.4 }), white = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const man = new THREE.Group();
  const body = new THREE.Group(); man.add(body);
  const legs = [-1, 1].map(sd => { const p = new THREE.Group(); p.position.set(sd * 0.14, 1.0, 0); body.add(p);
    mesh(new THREE.CapsuleGeometry(0.11, 0.7, 6, 16), pants, p, V(0, -0.46, 0));
    const f = mesh(new THREE.SphereGeometry(0.13, 16, 12), shoe, p, V(0, -0.9, 0.07)); f.scale.set(0.95, 0.6, 1.5);
    const s2 = mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.03, 16), sole, p, V(0, -0.97, 0.07)); s2.scale.set(0.95, 1, 1.5);
    return p; });
  const torso = new THREE.Group(); torso.position.set(0, 1.06, 0); body.add(torso);   // si piega in avanti quando è stanco
  mesh(new THREE.CapsuleGeometry(0.29, 0.58, 8, 24), shirt, torso, V(0, 0.41, 0));
  mesh(new THREE.CylinderGeometry(0.27, 0.29, 0.18, 24), pants, torso, V(0, 0, 0));
  mesh(new THREE.TorusGeometry(0.275, 0.018, 8, 32), std(0x2b3a66), torso, V(0, 0.06, 0)).rotation.x = Math.PI / 2;
  mesh(new THREE.TorusGeometry(0.13, 0.03, 8, 24), shirt, torso, V(0, 0.92, 0)).rotation.x = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.2, 16), skin, torso, V(0, 1.01, 0));
  const arms = [-1, 1].map(sd => { const p = new THREE.Group(); p.position.set(sd * 0.35, 0.8, 0); p.rotation.z = sd * 0.1; torso.add(p);
    mesh(new THREE.CapsuleGeometry(0.085, 0.62, 6, 16), shirt, p, V(0, -0.38, 0));
    mesh(new THREE.SphereGeometry(0.09, 16, 12), skin, p, V(0, -0.8, 0)); return p; });
  const head = new THREE.Group(); head.position.set(0, 1.3, 0); head.scale.setScalar(0.66); torso.add(head);
  mesh(new THREE.SphereGeometry(0.46, 40, 30), skin, head);
  if (!o.casco) { const h = mesh(new THREE.SphereGeometry(0.485, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.42), hairM, head); h.rotation.x = -0.32;
    [-0.2, 0, 0.2].forEach(x => { const c = mesh(new THREE.SphereGeometry(0.12, 14, 10), hairM, head, V(x, 0.36 - Math.abs(x) * 0.3, 0.3)); c.scale.set(1.2, 0.6, 0.8); }); }
  else {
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
  const sad = mesh(new THREE.TorusGeometry(0.06, 0.014, 8, 20, Math.PI), dark, head, V(0, -0.2, 0.43)); sad.visible = false;   // bocca all'ingiù
  const cheeks = [-1, 1].map(sd => { const c = glow(0xff7f98, head, 0.2); c.position.set(sd * 0.26, -0.08, 0.44); c.material.opacity = 0.2; return c; });
  function passo(ph, walking) {
    const sw = 0.55 * walking * Math.sin(ph);
    legs[0].rotation.x = sw; legs[1].rotation.x = -sw; arms[0].rotation.x = -sw * 0.8; arms[1].rotation.x = sw * 0.8;
    head.rotation.z = 0.06 * walking * Math.sin(ph); body.position.y = 0.05 * walking * Math.abs(Math.sin(ph));
  }
  // seduto per terra, stanco: gambe in avanti, busto piegato, braccia sulle ginocchia, testa bassa (u da 0 a 1)
  function siedi(u) {
    body.position.y = -0.92 * u;
    legs.forEach((l, i) => { l.rotation.x = -1.45 * u; l.rotation.z = (i ? 1 : -1) * 0.12 * u; });
    torso.rotation.x = 0.38 * u;
    arms.forEach((a, i) => { a.rotation.x = -0.95 * u; a.rotation.z = (i ? 1 : -1) * (0.1 + 0.12 * u); });
    head.rotation.x = 0.32 * u;
    smile.visible = u < 0.5; sad.visible = u >= 0.5;
    brows.forEach((b, i) => { b.rotation.z = Math.PI / 2 - (i ? 1 : -1) * (0.12 - 0.5 * u); b.position.y = 0.15 + 0.02 * u; });
  }
  function pallido(u) { skin.color.copy(SKIN).lerp(PALE, u); cheeks.forEach(c => { c.material.opacity = 0.2 * (1 - u); }); }
  return { g: man, body, torso, head, arms, legs, eyes, brows, smile, passo, siedi, pallido };
}
