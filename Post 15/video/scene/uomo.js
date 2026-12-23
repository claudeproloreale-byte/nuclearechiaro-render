// Puntata 15, v8 — IL CORPO: figura umana trasparente. B3 trasmette come una radio · B4 si riempie d'acqua fino al 60 % e la camera ci
// si tuffa dentro · B7 «ma bastano»: tutto il corpo punteggiato di protoni allineati · B9 «il tuo corpo sta trasmettendo un segnale!»
import { THREE, V, clamp01, smooth, ramp, lerp, hash, win, basic, mesh, glow, gradientBg, glowTex } from '/comune/base.js';
import { W, H } from '/comune/base.js';
import { B, P, SW } from '../tempi.js';
import { curva, respiro } from '../camera.js';
export const TU = { fa: P('B3', 'fa'), meta: P('B4', 'metà'), acqua: P('B4', 'acqua'), segnale: P('B9', 'trasmettendo'), corpo: P('B9', 'corpo'), tess: P('B10', 'tessuto'), pc: P('B10', 'computer') };
export async function creaUomo() {
  const scene = new THREE.Scene(); gradientBg(scene, 0x050a18, 0x10224a); const camera = new THREE.PerspectiveCamera(40, W / H, 0.02, 60); scene.add(camera);
  const b = await (await fetch('/dati/uomo.bin')).arrayBuffer(), [nv, nf] = new Uint32Array(b, 0, 2);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(b, 8, nv * 3), 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(b, 8 + nv * 12, nv * 3), 3)); geo.setIndex(new THREE.BufferAttribute(new Uint32Array(b, 8 + nv * 24, nf * 3), 1));
  const U = { liv: { value: -1 }, oro: { value: 0 }, tt: { value: 0 }, onda: { value: 0 }, k: { value: 1 }, sc: { value: H / 960 } };
  const corpoM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: U,
    vertexShader: 'varying vec3 N, E, Q; void main(){ Q = position; vec4 m = modelViewMatrix * vec4(position, 1.0); N = normalMatrix * normal; E = -m.xyz; gl_Position = projectionMatrix * m; }',
    fragmentShader: `varying vec3 N, E, Q; uniform float liv, oro, tt, onda, k;
      void main(){ vec3 n = normalize(N), e = normalize(E); float f = clamp(1.0 - abs(dot(n, e)), 0.0, 1.0); float r = pow(f, 2.2);
        float sup = liv + 0.006 * sin(Q.x * 34.0 + tt * 3.1) + 0.004 * sin(Q.x * 61.0 - tt * 4.3 + Q.z * 40.0); float w = smoothstep(0.004, -0.004, Q.y - sup);
        vec3 c = vec3(0.42, 0.72, 1.0) * (0.035 + 0.95 * r); c += vec3(0.5, 0.75, 1.0) * 0.10 * pow(max(0.0, dot(n, normalize(vec3(0.5, 0.7, 0.6)))), 6.0);
        c += w * (vec3(0.01, 0.16, 0.48) * (0.55 + 0.45 * (1.0 - f)) + vec3(0.10, 0.45, 0.95) * r * 0.7);
        c += vec3(0.6, 0.9, 1.0) * exp(-pow((Q.y - sup) / 0.006, 2.0)) * step(0.0, liv) * 0.9;
        c = mix(c, vec3(1.0, 0.66, 0.22) * (0.05 + 0.95 * r), 0.55 * oro);
        float d = distance(Q, vec3(0.0, 1.18, 0.0)); c += vec3(0.35, 0.75, 1.0) * onda * exp(-pow((fract(d * 0.9 - tt * 0.85) - 0.5) / 0.09, 2.0)) * (0.25 + 0.75 * r);
        gl_FragColor = vec4(c * k, 1.0); }` });
  const corpo = new THREE.Group(); scene.add(corpo); // prima solo la profondità: si vede la pelle più vicina, non le cavità interne (bocca, orbite)
  mesh(geo, new THREE.MeshBasicMaterial({ colorWrite: false }), corpo).renderOrder = 1; corpoM.depthFunc = THREE.LessEqualDepth; corpoM.polygonOffset = true; corpoM.polygonOffsetFactor = -1; corpoM.polygonOffsetUnits = -2; mesh(geo, corpoM, corpo).renderOrder = 2;
  // interno: puntini d'acqua; una parte può diventare dorata (protoni allineati)
  const pb = new Float32Array(await (await fetch('/dati/uomo_punti.bin')).arrayBuffer()), np = pb.length / 3, pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pb, 3)); pg.setAttribute('s', new THREE.BufferAttribute(Float32Array.from({ length: np }, (_, i) => hash(i * 1.37)), 1));
  const puntiM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: U,
    vertexShader: `attribute float s; uniform float liv, oro, tt, sc; varying vec3 C; varying float A;
      void main(){ vec3 q = position; q += 0.004 * vec3(sin(tt * 1.3 + s * 40.0), cos(tt * 1.1 + s * 63.0), 0.0); vec4 m = modelViewMatrix * vec4(q, 1.0); gl_Position = projectionMatrix * m;
        float w = smoothstep(0.01, -0.01, position.y - liv); float g = step(0.80, s) * oro; float tw = 0.6 + 0.4 * sin(tt * (3.0 + 5.0 * s) + s * 90.0);
        C = mix(vec3(0.25, 0.62, 1.0), vec3(1.0, 0.60, 0.10), g); A = max(w * 0.34 * tw, g * tw * 0.62); gl_PointSize = sc * (g > 0.0 ? 20.0 : 13.0) * (0.5 + s * 0.6) / -m.z; }`,
    fragmentShader: 'varying vec3 C; varying float A; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.0, d); gl_FragColor = vec4(C * A * (a * a + 0.6 * smoothstep(0.35, 0.0, d)), 1.0); }' });
  const punti = new THREE.Points(pg, puntiM); punti.frustumCulled = false; punti.renderOrder = 3; corpo.add(punti);
  // pedana di luce sotto i piedi e pulviscolo
  for (const [r, o] of [[0.42, 0.55], [0.62, 0.25], [0.9, 0.12]]) { const m = mesh(new THREE.RingGeometry(r, r + 0.007, 96), basic(0x6fb6ff, { transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), scene, V(0, 0, 0)); m.rotation.x = -Math.PI / 2; }
  { const m = mesh(new THREE.PlaneGeometry(2.4, 2.4), basic(0x2b6fd0, { map: glowTex, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }), scene); m.rotation.x = -Math.PI / 2; m.position.y = -0.01; }
  { const q = []; for (let i = 0; i < 500; i++) q.push((hash(i) - 0.5) * 9, hash(i * 2.3) * 5 - 1.2, -0.8 - hash(i * 3.7) * 7); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); scene.add(new THREE.Points(g, new THREE.PointsMaterial({ map: glowTex, color: 0x7fb0ea, size: 0.035, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }))); }
  // onde radio che partono dal petto
  const anelli = Array.from({ length: 14 }, () => { const m = mesh(new THREE.RingGeometry(0.975, 1, 128), basic(0x8fd4ff, { transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), scene, V(0, 1.18, -0.1)); m.visible = false; return m; });
  const cuore = glow(0x9fdcff, scene, 0.7); cuore.position.set(0, 1.18, 0.05); cuore.material.depthTest = false; cuore.renderOrder = 4;   // il bagliore attraversa il petto, non viene tagliato dal torso
  const c1 = SW.corpoUmano, c2 = SW.dentro, c5 = SW.segnale;
  // [px, py, pz, lx, ly, lz]
  const camA = curva([[c1 - 0.35, [0, 1.22, 0.5, 0, 1.2, 0]], [c1 + 0.35, [0.15, 1.2, 1.5, 0, 1.12, 0]], [c1 + 1.5, [0.75, 1.1, 3.35, 0, 0.92, 0]], [TU.meta, [0.35, 1.0, 3.75, 0, 0.80, 0]], [TU.acqua, [-0.45, 1.05, 3.55, 0, 0.82, 0]], [c2 - 0.42, [-0.42, 1.14, 3.1, 0, 0.98, 0]], [c2 + 0.12, [0, 1.2, 0.33, 0, 1.2, -0.5]]], 0.13);
  const camC = curva([[c5 - 0.1, [0, 1.2, 0.35, 0, 1.2, -0.2]], [c5 + 0.7, [-0.35, 1.1, 2.9, 0, 0.98, 0]], [B.B9[1] + 0.2, [-0.6, 1.1, 3.75, 0, 0.84, 0]], [TU.tess + 0.4, [-0.35, 1.2, 3.2, 0, 1.0, 0]], [TU.pc, [0.0, 1.45, 2.5, 0, 1.30, 0]], [P('B10', 'disegna'), [0.12, 1.5, 2.15, 0, 1.36, 0]], [SW.stanza + 0.3, [0.4, 1.55, 1.9, 0, 1.36, 0]]], 0.2);
  function aggiorna(t) {
    const c = (t < c5 - 1 ? camA : camC)(t), r = respiro(t, 0.02); camera.position.set(c[0] + r[0], c[1] + r[1], c[2]); camera.lookAt(c[3], c[4], c[5]);
    U.tt.value = t; U.liv.value = t < c5 - 1 ? lerp(-0.06, 1.10, smooth(ramp(t, B.B4[0] + 0.25, TU.acqua + 0.25))) - (t < B.B4[0] + 0.2 ? 1 : 0) : -1;
    U.oro.value = 0.85 * smooth(ramp(t, c5 - 0.4, c5 - 0.2));
    const o1 = win(t, TU.fa - 0.05, B.B4[0] + 0.1, 0.25), o2 = win(t, TU.corpo - 0.2, TU.pc + 0.4, 0.3), on = Math.max(0.75 * o1, o2); U.onda.value = on * 0.9; U.k.value = 1 - 0.72 * smooth(ramp(t, TU.pc - 0.1, TU.pc + 0.4));
    cuore.material.opacity = on * (0.35 + 0.35 * Math.sin(t * 11) ** 2); let i = 0; anelli.forEach(m => { m.visible = false; });
    for (const [a, z, f] of [[TU.fa, B.B4[0] - 0.15, 0.8], [TU.corpo - 0.1, TU.pc - 0.1, 1.1]]) for (let e = a; e < z; e += 0.24) { const u = (t - e) / 1.7; if (u <= 0 || u >= 1 || i >= anelli.length) continue; const m = anelli[i++]; m.visible = true; m.quaternion.copy(camera.quaternion); m.scale.setScalar(0.1 + 1.9 * Math.pow(u, 0.8)); m.material.opacity = f * 0.8 * Math.pow(1 - u, 1.4) * smooth(u * 8); }
  }
  // punto dello schermo (0..1) del livello dell'acqua, per la scritta «60%»
  const q = new THREE.Vector3(); const livello = () => { q.set(0.3, U.liv.value, 0).project(camera); return [(q.x + 1) / 2, (1 - q.y) / 2]; };
  return { scene, camera, aggiorna, livello, exp: () => 1.15 };
}
