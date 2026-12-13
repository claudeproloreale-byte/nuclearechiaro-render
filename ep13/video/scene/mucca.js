// Puntata 13 — MUCCA FRISONA (v6, revisione dell'autore sulla v5: testa più grossa, collo più spesso, alcune con la testa
// alzata, niente bozzi sulla groppa). Scala: 1 m (garrese 1,42 m).
// Tronco e collo sono un unico pezzo «modellato»: tante sfere che si fondono fra loro (metaball, MarchingCubes di three),
// messe dove stanno le masse vere (groppa arrotondata, costole, pancia piena, garrese, spalle, petto, cosce, collo con la
// giogaia). La testa è un pezzo liscio a parte (fronte larga, naso più stretto, muso largo), messa lungo l'asse
// nuca → muso della posa; occhi, orecchie, corna corte, narici e mascella sono messi nelle coordinate della testa.
// Sotto il ginocchio e il garretto stinchi sottili e zoccoli; mammella, coda.
// Macchie nere disegnate per pixel dalla posizione nello spazio della mucca (bordi irregolari, diverse per ogni mucca),
// calze bianche; testa scura con la lista bianca in mezzo e il muso rosa.
//   creaMucca(variante, posa) → { g, aggiorna(tn) }   posa: 'bruca' (testa nell'erba) | 'su' (testa alzata)
import { THREE, V, std, mesh } from '/comune/base.js';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';

// v11 (nota: «corpo troppo lungo»): tronco accorciato del 14 % dietro le spalle (K), collo e testa restano uguali
const K = x => (x < 0.7 ? 0.7 + (x - 0.7) * 0.86 : x);
const sfere = posa => {
  const S = [], sfera = (x, y, z, r) => S.push([K(x), y, z, r]), pari = (x, y, z, r) => { sfera(x, y, z, r); sfera(x, y, -z, r); };
  // tronco (groppa arrotondata: niente più sfere sporgenti per anche e ischi)
  [-0.95, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.7].forEach((x, i) => sfera(x, 1.1 + (i < 2 ? 0.02 : 0), 0, 0.27));
  [-0.55, -0.28, 0, 0.28].forEach(x => sfera(x, 0.86, 0, 0.3));                    // pancia
  [-0.5, -0.2, 0.1, 0.38].forEach(x => pari(x, 1.0, 0.13, 0.26));                 // costole (larghezza)
  sfera(-0.86, 1.22, 0, 0.2); sfera(-1.04, 1.2, 0, 0.14);                           // groppa e attacco della coda
  sfera(0.58, 1.3, 0, 0.15); sfera(0.4, 1.28, 0, 0.13);                           // garrese
  pari(0.64, 1.04, 0.17, 0.17); sfera(0.86, 0.86, 0, 0.16);                       // spalle e petto
  pari(-0.82, 0.94, 0.15, 0.19); pari(-0.88, 0.72, 0.13, 0.13); pari(-0.92, 0.58, 0.12, 0.085);   // cosce, gamba, sopra il garretto
  pari(0.66, 0.76, 0.15, 0.1);                                                    // avambracci
  if (posa === 'su') {   // collo in avanti e in su
    sfera(0.86, 1.25, 0, 0.27); sfera(1.0, 1.3, 0, 0.24); sfera(1.12, 1.37, 0, 0.21); sfera(1.21, 1.44, 0, 0.17); sfera(0.98, 1.06, 0, 0.18); sfera(1.08, 1.12, 0, 0.14); sfera(1.24, 1.52, 0, 0.14);
  } else {               // collo che scende verso l'erba
    // v8 (nota: «non noti nulla di strano con questo collo?»): prima era un blocco alto e piatto fino a terra (giogaia troppo
    // grossa); ora un collo che scende dal garrese e si assottiglia verso la nuca, con una giogaia piccola sotto
    sfera(0.84, 1.2, 0, 0.25); sfera(0.98, 1.06, 0, 0.21); sfera(1.1, 0.92, 0, 0.18); sfera(1.2, 0.8, 0, 0.155); sfera(1.29, 0.7, 0, 0.14); sfera(0.97, 0.93, 0, 0.12);
  }
  return S;
};
// asse della testa: nuca → muso
// v7 (nota: «la testa sembra ancora piccola e lunga, da cavallo»): testa corta (0,58 m) e larga, fronte piatta e muso largo
// v8: ancora più grande (0,65 m), come la testa di una frisona vera rispetto al collo
const TESTA = { bruca: [V(1.33, 0.68, 0), V(1.6, 0.08, 0)], su: [V(1.22, 1.57, 0), V(1.7, 1.12, 0)] };

const materialePelo = (uInv, uOff, testa) => {
  const m = new THREE.MeshStandardMaterial({ color: 0xe2ded6, roughness: 0.88 });
  m.onBeforeCompile = sh => {
    sh.uniforms.uInv = uInv; sh.uniforms.uOff = uOff;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uInv; varying vec3 vMuc; varying vec3 vLoc;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vMuc = (uInv * modelMatrix * vec4(transformed, 1.0)).xyz; vLoc = transformed;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMuc; varying vec3 vLoc; uniform vec3 uOff;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 p = vMuc, q = vMuc + uOff;
        float n = 0.25 + sin(q.x * 3.1 + 1.1) * cos(q.y * 3.6 - 0.7) + sin(q.z * 3.8 + q.x * 2.1 + 0.4) * 0.8 + sin(q.x * 6.3 - q.y * 4.7 + q.z * 2.0) * 0.35 + cos(q.y * 2.1 + q.z * 2.7) * 0.4;
        n += 0.1 * sin(q.x * 21.0 + q.y * 17.0) * sin(q.z * 19.0 + q.y * 13.0) + 0.05 * sin(q.x * 47.0 - q.z * 41.0);
        float k = smoothstep(0.40, 0.44, n) * smoothstep(0.42, 0.55, p.y);       // macchie, calze bianche
        ${testa ? `k = smoothstep(0.035, 0.065, abs(vLoc.z)) * smoothstep(0.27, 0.22, vLoc.x);   // testa scura, lista bianca, muso chiaro
        float muso = smoothstep(0.22, 0.27, vLoc.x);` : 'float muso = 0.0;'}
        vec3 col = mix(diffuseColor.rgb, vec3(0.06, 0.055, 0.052), k);
        diffuseColor.rgb = mix(col, vec3(0.78, 0.55, 0.52), muso);`);
  };
  m.customProgramCacheKey = () => testa ? 'mucca-testa' : 'mucca';
  return m;
};

export function creaMucca(variante = 0, posa = 'bruca') {
  const g = new THREE.Group();
  const uInv = { value: new THREE.Matrix4() }, uOff = { value: new THREE.Vector3(variante * 1.7, variante * 0.9, variante * 2.3) };
  const pelo = materialePelo(uInv, uOff, false), peloT = materialePelo(uInv, uOff, true);
  // ---------------- tronco e collo (metaball; sottrazione alta, 40: le sfere si fondono senza gonfiarsi)
  const L = 3.4, MIN = V(-1.35, -0.05, -0.85);
  const mc = new MarchingCubes(110, pelo, false, false, 400000);
  mc.isolation = 80; mc.reset();
  sfere(posa).forEach(([x, y, z, r]) => { const rn = r / L; mc.addBall((x - MIN.x) / L, (y - MIN.y) / L, (z - MIN.z) / L, 120 * rn * rn * 0.8, 40); });
  mc.update();
  mc.scale.setScalar(L / 2); mc.position.set(MIN.x + L / 2, MIN.y + L / 2, MIN.z + L / 2); g.add(mc);
  // ---------------- testa: pezzo liscio lungo 0,65 m, largo (v8), sull'asse nuca → muso
  const [P1, P2] = TESTA[posa], LT = P1.distanceTo(P2) / 2;
  const testa = new THREE.Group(); testa.position.copy(P1).lerp(P2, 0.5); testa.rotation.z = Math.atan2(P2.y - P1.y, P2.x - P1.x); g.add(testa);
  { const geo = new THREE.SphereGeometry(1, 48, 32), p = geo.attributes.position;
    const tab = [[0, 0.15], [0.2, 0.18], [0.42, 0.17], [0.66, 0.14], [0.86, 0.135], [1, 0.115]];
    const w = u => { for (let i = 1; i < tab.length; i++) if (u <= tab[i][0]) { const k = (u - tab[i - 1][0]) / (tab[i][0] - tab[i - 1][0]); return tab[i - 1][1] + (tab[i][1] - tab[i - 1][1]) * k * k * (3 - 2 * k); } return tab[tab.length - 1][1]; };
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), u = (x + 1) / 2, r = w(u);
      p.setXYZ(i, x * LT, y * r * (y > 0 ? 1.0 : 0.95) - (u > 0.6 ? 0.02 * (u - 0.6) : 0), z * r * 1.1); }
    geo.computeVertexNormals(); mesh(geo, peloT, testa); }
  // dettagli della testa, in coordinate della testa (x dalla nuca al muso, y verso la fronte, z di lato)
  const occ = new THREE.MeshPhysicalMaterial({ color: 0x0c0907, roughness: 0.05, clearcoat: 1 }), rosa = std(0xd59c94, { roughness: 0.55 });
  const T = (x, y, z) => V(x * LT, y, z);
  [-1, 1].forEach(s => {
    mesh(new THREE.SphereGeometry(0.028, 14, 10), occ, testa, T(-0.3, 0.06, s * 0.18));
    mesh(new THREE.SphereGeometry(0.016, 8, 6), std(0x1a1210), testa, T(0.97, 0.02, s * 0.055)).scale.set(0.6, 1.2, 1.6);
    mesh(new THREE.ConeGeometry(0.022, 0.07, 10), std(0xe2d6bc, { roughness: 0.5 }), testa, T(-0.82, 0.08, s * 0.15)).rotation.x = -s * 1.2; });
  const OR = [-1, 1].map(s => { const o = new THREE.Group(); o.position.copy(T(-0.66, -0.01, s * 0.18)); testa.add(o);
    const m = mesh(new THREE.SphereGeometry(1, 16, 10), pelo, o, V(0, 0, s * 0.1)); m.scale.set(0.065, 0.025, 0.12);
    const r = mesh(new THREE.SphereGeometry(1, 12, 8), rosa, o, V(0.006, -0.01, s * 0.1)); r.scale.set(0.05, 0.012, 0.1); o.rotation.x = s * 0.25; return o; });
  const mascella = new THREE.Group(); mascella.position.copy(T(0.72, -0.1, 0)); testa.add(mascella);
  { const m = mesh(new THREE.SphereGeometry(1, 14, 10), peloT, mascella); m.scale.set(0.1, 0.045, 0.1); }
  // ---------------- stinchi e zoccoli
  const zoc = std(0x2a2522, { roughness: 0.45 });
  const stinco = (x, z, y0, inclina) => { const p = new THREE.Group(); p.position.set(x, y0, z); p.rotation.z = inclina; g.add(p);
    const h = y0 - 0.1, pr = [[0.048, 0], [0.042, 0.05], [0.036, 0.12], [0.034, h * 0.55], [0.04, h - 0.04], [0.05, h]].map(([r, y]) => new THREE.Vector2(r, -y));
    mesh(new THREE.LatheGeometry(pr, 16), pelo, p); mesh(new THREE.SphereGeometry(0.05, 14, 10), pelo, p, V(0, -h + 0.06, 0)).scale.set(1, 0.8, 1);
    mesh(new THREE.CylinderGeometry(0.042, 0.056, 0.08, 16), zoc, p, V(0.012, -h - 0.04 + 0.02, 0)); return p; };
  [0.15, -0.15].forEach(z => { stinco(0.67, z, 0.7, 0.02); stinco(K(-0.94), z, 0.52, -0.08); });
  // ---------------- mammella
  const mam = mesh(new THREE.SphereGeometry(1, 28, 18), rosa, g, V(K(-0.5), 0.64, 0)); mam.scale.set(0.2, 0.13, 0.16);
  [[-0.58, 0.06], [-0.58, -0.06], [-0.42, 0.06], [-0.42, -0.06]].forEach(([x, z]) => mesh(new THREE.CylinderGeometry(0.014, 0.011, 0.07, 8), rosa, g, V(K(x), 0.52, z)));
  // ---------------- coda
  const coda = new THREE.Group(); coda.position.set(K(-1.1), 1.3, 0); g.add(coda);
  mesh(new THREE.CylinderGeometry(0.03, 0.014, 0.86, 10), pelo, coda, V(-0.02, -0.43, 0)).rotation.z = 0.04;
  { const f = mesh(new THREE.ConeGeometry(0.045, 0.22, 10), std(0x15130f, { roughness: 1 }), coda, V(-0.04, -0.94, 0)); f.rotation.x = Math.PI; }

  const su = posa === 'su', a0 = testa.rotation.z;
  function aggiorna(tn) {
    g.updateMatrixWorld(true); uInv.value.copy(g.matrixWorld).invert();
    mascella.rotation.z = -0.06 * Math.max(0, Math.sin(tn * 5.5));
    if (su) testa.rotation.z = a0 + 0.04 * Math.sin(tn * 0.8);   // la testa alzata si muove appena
    coda.rotation.x = 0.22 * Math.sin(tn * 1.6); coda.rotation.z = 0.08 + 0.04 * Math.sin(tn * 1.1);
    OR.forEach((o, i) => { o.rotation.y = 0.18 * Math.sin(tn * 1.3 + i * 2); });
  }
  aggiorna(0);
  return { g, aggiorna };
}
