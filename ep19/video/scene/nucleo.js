// Puntata 16 — NUCLEO che si comporta come una GOCCIA (modello di Meitner e Frisch).
// N nucleoni impacchettati in una sfera di raggio 1; deforma(e, sep) li sposta, a volume costante, dentro un ovale di Cassini:
//   e = 0 sfera · 0,6–0,95 allungata con la strozzatura · 1 si stacca · oltre 1 due gocce, distanti ancora sep
// L'asse di allungamento è y. pelle(o) = opacità della superficie d'acqua.
import { THREE, clamp01, lerp, hash, setSeed, rnd, std } from '/comune/base.js';

const NZ = 90;
// profilo dell'ovale: per la metà y ≥ 0, tabella di y, raggio e volume accumulato, con volume totale come la sfera di raggio 1
function profilo(e) {
  const a = Math.max(0.0001, e), b4 = 1, y0 = e > 1 ? Math.sqrt(e * e - 1) : 0, y1 = Math.sqrt(a * a + 1);
  const Y = [], R = [], Vv = [0];
  for (let i = 0; i <= NZ; i++) { const u = i / NZ, k = e > 1 ? (1 - Math.cos(u * Math.PI)) / 2 : Math.sin(u * Math.PI / 2), y = lerp(y0, y1, k);
    Y.push(y); R.push(Math.sqrt(Math.max(0, Math.sqrt(b4 + 4 * a * a * y * y) - y * y - a * a))); }
  for (let i = 1; i <= NZ; i++) Vv.push(Vv[i - 1] + (Y[i] - Y[i - 1]) * (R[i] ** 2 + R[i - 1] ** 2 + R[i] * R[i - 1]) / 3);
  const s = Math.cbrt((2 / 3) / Vv[NZ]);
  return { Y: Y.map(y => y * s), R: R.map(r => r * s), F: Vv.map(v => v / Vv[NZ]) };
}
export function creaNucleo({ N = 150, pr = 0.39, seme = 5, det = 1, acqua = true } = {}) {
  const g = new THREE.Group();
  // impacchettamento: punti casuali che si respingono dentro la sfera
  setSeed(seme * 977 + 13);
  const r = Math.cbrt(0.66 / N), PT = [];
  while (PT.length < N) { const p = [rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1]; if (Math.hypot(...p) < 1) PT.push(p.map(v => v * (1 - r))); }
  for (let it = 0; it < 140; it++) {
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const a = PT[i], b = PT[j], d = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], l = Math.hypot(...d) || 1e-6, o = 2 * r * 0.97 - l; if (o > 0) for (let k = 0; k < 3; k++) { const q = d[k] / l * o * 0.5; a[k] += q; b[k] -= q; } }
    for (const p of PT) { const l = Math.hypot(...p), m = 1 - r; if (l > m) for (let k = 0; k < 3; k++) p[k] *= m / l; }
  }
  const D = PT.map((p, i) => { const f = 1 / (1 - r), x = p[0] * f, y = p[1] * f, z = p[2] * f, ay = Math.min(0.999, Math.abs(y));
    return { seg: y < 0 ? -1 : 1, fv: (3 * ay - ay ** 3) / 2, rel: Math.min(1, Math.hypot(x, z) / Math.sqrt(1 - ay * ay)), th: Math.atan2(z, x), P: hash(i * 7.3 + seme) < pr, ph: hash(i * 3.1) * 6.28 }; });
  const geo = new THREE.SphereGeometry(r, det ? 20 : 14, det ? 14 : 10);
  const mat = std(0xffffff, { roughness: 0.38 });
  const inst = new THREE.InstancedMesh(geo, mat, N); inst.frustumCulled = false; g.add(inst);
  const CP = new THREE.Color(0xf0563c), CN = new THREE.Color(0x4aa2f4); D.forEach((d, i) => inst.setColorAt(i, d.P ? CP : CN));
  // pelle d'acqua: due metà di solido di rotazione, bordo luminoso (effetto Fresnel)
  const SEG = 48, pelli = [];
  const pm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { o: { value: 0 }, caldo: { value: 0 } },
    vertexShader: 'varying vec3 n; varying vec3 v; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.0); n = normalize(normalMatrix * normal); v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
    fragmentShader: `uniform float o; uniform float caldo; varying vec3 n; varying vec3 v;
      void main(){ vec3 m = normalize(n); float f = pow(max(0.0, 1.0 - abs(dot(m, v))), 2.2); vec3 h = normalize(v + normalize(vec3(-0.5, 0.9, 0.6)));
        float s = pow(max(0.0, dot(m, h)), 90.0); vec3 c = mix(vec3(0.45, 0.8, 1.0), vec3(1.0, 0.75, 0.35), caldo);
        gl_FragColor = vec4(c * (0.75 + 0.6 * f) + s, clamp((0.13 + 0.85 * f + s) * o, 0.0, 1.0)); }` });
  if (acqua) for (const sg of [1, -1]) { const q = new THREE.BufferGeometry(), nV = (NZ + 1) * (SEG + 1), idx = [];
    q.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nV * 3), 3)); q.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nV * 3), 3));
    for (let i = 0; i < NZ; i++) for (let j = 0; j < SEG; j++) { const a = i * (SEG + 1) + j, b = a + SEG + 1; sg > 0 ? idx.push(a, b, a + 1, b, b + 1, a + 1) : idx.push(a, a + 1, b, b, a + 1, b + 1); }
    q.setIndex(idx); const m = new THREE.Mesh(q, pm); m.frustumCulled = false; m.renderOrder = 5; g.add(m); pelli.push([sg, q, m]); }
  const M4 = new THREE.Matrix4();
  // tremore: ampiezza dell'agitazione dei nucleoni; gonfia: quanto la pelle sta fuori dai nucleoni
  function deforma(e = 0, sep = 0, tn = 0, tremore = 0, gonfia = 1.07) {
    const p = profilo(e);
    D.forEach((d, i) => { let k = 1; while (k < NZ && p.F[k] < d.fv) k++;
      const u = clamp01((d.fv - p.F[k - 1]) / Math.max(1e-9, p.F[k] - p.F[k - 1])), ym = e > 1 ? (p.Y[0] + p.Y[NZ]) / 2 : 0, y = ym + (lerp(p.Y[k - 1], p.Y[k], u) - ym) * (1 - r * (e > 1 ? 1.9 : 0.95) / (p.Y[NZ] - ym)), R = lerp(p.R[k - 1], p.R[k], u), rr = d.rel * Math.max(0, R - r * 0.95);
      const w = tremore * r;
      M4.makeTranslation(Math.cos(d.th) * rr + w * Math.sin(tn * 31 + d.ph), d.seg * (y + sep) + w * Math.sin(tn * 27 + d.ph * 2), Math.sin(d.th) * rr + w * Math.sin(tn * 29 + d.ph * 3)); inst.setMatrixAt(i, M4); });
    inst.instanceMatrix.needsUpdate = true;
    for (const [sg, q, m] of pelli) { m.visible = pm.uniforms.o.value > 0.004; if (!m.visible) continue;
      const A = q.attributes.position.array, Nn = q.attributes.normal.array;
      for (let i = 0; i <= NZ; i++) { const a = Math.max(0, i - 1), b = Math.min(NZ, i + 1); let dy = p.Y[b] - p.Y[a], dr = p.R[b] - p.R[a]; const l = Math.hypot(dy, dr) || 1; let ny = -dr / l, nr = dy / l;
        if (i === NZ) { ny = 1; nr = 0; } if (i === 0) { if (e > 1) { ny = -1; nr = 0; } else { ny = 0; nr = 1; } }
        for (let j = 0; j <= SEG; j++) { const th = j / SEG * Math.PI * 2, n = (i * (SEG + 1) + j) * 3, onda = 1 + tremore * 0.035 * Math.sin(3 * th + tn * 17 + p.Y[i] * 5);
          A[n] = Math.cos(th) * p.R[i] * gonfia * onda; A[n + 1] = sg * (p.Y[i] * gonfia + sep); A[n + 2] = Math.sin(th) * p.R[i] * gonfia * onda;
          Nn[n] = Math.cos(th) * nr; Nn[n + 1] = sg * ny; Nn[n + 2] = Math.sin(th) * nr; } }
      q.attributes.position.needsUpdate = q.attributes.normal.needsUpdate = true; }
    return p;
  }
  deforma();
  return { g, inst, mat, r, deforma, pelle: o => { pm.uniforms.o.value = o; }, caldo: k => { pm.uniforms.caldo.value = k; mat.emissive.set(0xff7a20); mat.emissiveIntensity = 0.2 * k; } };
}
