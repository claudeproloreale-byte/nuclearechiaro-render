// OKLO, versione lunga — la SEZIONE: terreno tagliato di netto, strati di roccia veri, lenti di minerale, acqua nelle fessure, vapore, superficie e cielo.
import { THREE, V, clamp01, smooth, ramp, lerp, hash, win, mesh, glow, setSeed, rnd } from '/comune/base.js';
import { cam, foto, modello, metti, cielo, sole, rum, fbm, dati, sbuffo } from './base2.js';
import { curva, respiro } from './camera.js';
export const LENTI = [[0, -3.5, 1.5, 0.66], [-2.7, -5.3, 0.95, 0.36], [2.5, -5.6, 0.9, 0.34], [0.2, -7.4, 1.15, 0.36]];
const VIE = [[[0.95, 0.1], [0.35, -0.9], [0.8, -1.8], [0.4, -3.1]], [[-0.8, 0.1], [-0.25, -0.8], [-0.9, -1.75], [-0.55, -3.1]], [[1.9, 0.1], [1.35, -1.1], [1.6, -2.1], [1.0, -3.3]]];
export async function creaRoccia({ P, B, EXIT, END, fra, renderer, T }) {
  const scene = new THREE.Scene(), camera = cam(scene), C = await cielo('rocky_ridge_puresky', renderer);
  scene.background = C.sfondo; scene.environment = C.env; scene.environmentIntensity = 0.5; scene.backgroundIntensity = 0.6; scene.backgroundRotation.y = scene.environmentRotation.y = 2.3 + Math.PI; scene.fog = new THREE.Fog(0x9a8478, 30, 130);
  sole(scene, 0xffe2bd, 3.6, V(-7, 9, 8), 13, V(0, -3, 0));
  // spezzate delle fessure, con i nodi irregolari
  const vie = VIE.map((p, j) => { const c = new THREE.CatmullRomCurve3(p.map(q => V(q[0], q[1], 0))); return Array.from({ length: 40 }, (_, i) => { const q = c.getPoint(i / 39), a = i && i < 39 ? 1 : 0; return [q.x + a * (0.42 * (rum(i * 0.31 + 3, j * 9.7) - 0.5) + 0.07 * (hash(i * 3.1 + j * 7) - 0.5)), q.y]; }); });
  const TA = dati(640, 640, (u, v) => { const x = u * 5 - 2.4, y = v * 5 - 4.8; let m = 9, s = 0; for (const p of vie) for (let i = 0; i < 39; i++) { const [ax, ay] = p[i], [bx, by] = p[i + 1]; if (Math.abs(y - ay) > 0.8) continue; const dx = bx - ax, dy = by - ay, k = clamp01(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)), d = Math.hypot(x - ax - k * dx, y - ay - k * dy); if (d < m) { m = d; s = (i + k) / 39; } }
    const n = fbm(x * 5, y * 5, 3); return [Math.exp(-((m / (0.009 + 0.022 * n)) ** 2)), clamp01(Math.exp(-m / 0.16) * (0.5 + 1.1 * n)), s, 1]; });
  // minerale: blocchi scuri separati da fessure (celle di Voronoi a due scale), bordo irregolare
  const vor = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9, id = 0; for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) { const X = i + p, Y = j + q, d = Math.hypot(X + hash(X * 1.7 + Y * 31.1 + s) - x, Y + hash(X * 7.9 + Y * 13.7 + s) - y); if (d < a) { b = a; a = d; id = hash(X * 3.3 + Y * 5.7 + s); } else if (d < b) b = d; } return [b - a, id]; };
  const TM = dati(1280, 640, (u, v) => { const x = (u * 2 - 1) * 1.25, y = (v * 2 - 1) * 1.25, n = fbm(x * 4 + 3, y * 2.2 + 8, 4) - 0.47, r = Math.hypot(x, y) + n * 0.5, dx = 0.25 * (fbm(x * 6, y * 3, 3) - 0.5), [f, id] = vor(x * 6.5 + dx * 6, y * 3 + dx * 5, 1), [f2, id2] = vor(x * 17 + dx * 8, y * 8 + dx * 8, 9);
    return [clamp01((0.98 - r) / 0.1), clamp01(Math.max(Math.exp(-f / 0.045) * (0.25 + 1.1 * fbm(x * 5 + 40, y * 3 + 9, 3)), 0.42 * Math.exp(-f2 / 0.06) * (0.2 + 1.3 * fbm(x * 9 + 4, y * 5 + 70, 2)))), 0.6 * id + 0.4 * id2, clamp01(1.15 - r)]; });
  // parete: strati che sporgono e rientrano, gibbosità
  const X = 11, YB = -13, quota = x => 0.16 * Math.sin(x * 0.7 + 1) + 0.1 * Math.sin(x * 1.9), strato = y => { const k = y * 1.55 + 40, i = Math.floor(k), f = k - i, e = smooth(clamp01((f - 0.78) / 0.22)); return lerp(hash(i * 3.7), hash((i + 1) * 3.7), e); };
  const gp = new THREE.PlaneGeometry(2 * X, 1, 300, 360), pp = gp.attributes.position, uv = gp.attributes.uv;
  for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), y = lerp(YB, quota(x), pp.getY(i) + 0.5), yo = y + 0.22 * Math.sin(x * 0.6) + 0.12 * Math.sin(x * 1.5 + 2) + 0.18 * (rum(x * 3, y * 3) - 0.5); let z = 0.3 * strato(yo) + 0.3 * (fbm(x * 1.6, y * 2.2, 4) - 0.5) + 0.12 * (fbm(x * 6, y * 9, 2) - 0.4);
    for (const [cx, cy, a, b] of LENTI) z -= 0.2 * smooth(clamp01((1.25 - Math.hypot((x - cx) / a, (y - cy) / b)) / 0.4)); z -= 0.0 * smooth(clamp01((y - quota(x) + 0.25) / 0.25)); pp.setXYZ(i, x, y, z); uv.setXY(i, x / 5.2, y / 5.2); }
  gp.computeVertexNormals();
  const mr = await foto('cliff_side', [1, 1], { roughness: 1 }), U = { TA: { value: TA }, TM: { value: TM }, L: { value: LENTI.map(l => new THREE.Vector4(...l)) }, caldo: { value: [0, 0, 0, 0] }, acqua: { value: 0 }, asciuga: { value: 0 }, tt: { value: 0 }, resti: { value: 0 } }; mr.normalScale.set(1.5, 1.5);
  mr.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = 'varying vec2 vP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position.xy;');
    s.fragmentShader = 'varying vec2 vP; uniform sampler2D TA, TM; uniform vec4 L[4]; uniform float caldo[4]; uniform float acqua, asciuga, tt;\n' + s.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec3 fr = texture2D(TA, vec2((vP.x + 2.4) / 5.0, (vP.y + 4.8) / 5.0)).rgb; if (vP.x < -2.38 || vP.x > 2.58 || vP.y < -4.78) fr = vec3(0.0);
        float om = 0.0, oc = 0.0, oid = 0.0, od = 0.0, hot = 0.0;
        for (int i = 0; i < 4; i++) { vec2 q = (vP - L[i].xy) / L[i].zw / 2.5; if (i == 1 || i == 3) q = -q; if (abs(q.x) < 0.499 && abs(q.y) < 0.499) { vec4 m = texture2D(TM, q + 0.5); if (m.r > om) { om = m.r; oc = m.g; oid = m.b; od = m.a; hot = caldo[i]; } } }
        float fronte = smoothstep(fr.b - 0.03, fr.b + 0.06, acqua * 1.12) * (1.0 - smoothstep(1.0 - fr.b - 0.1, 1.05 - fr.b, asciuga * 1.15));
        float bagnato = fr.g * fronte, filo = fr.r * fronte, dentro = om * smoothstep(0.85, 1.0, acqua) * (1.0 - smoothstep(0.0, 0.5, asciuga));
        vec3 tinta = mix(vec3(0.95, 0.72, 0.62), vec3(1.12, 1.05, 0.92), smoothstep(-0.5, 0.5, sin(vP.y * 1.1 + 0.5 * sin(vP.x * 0.6)) + 0.4 * sin(vP.y * 2.9))); diffuseColor.rgb *= tinta;
        float lum = dot(diffuseColor.rgb, vec3(0.33)); vec3 min_ = mix(vec3(0.028, 0.026, 0.027), vec3(0.10, 0.092, 0.075), oid * oid) * (0.55 + 1.6 * lum); min_ = mix(min_, vec3(0.30, 0.23, 0.05), smoothstep(0.84, 0.9, oid) * 0.4);
        diffuseColor.rgb = mix(diffuseColor.rgb, min_ * (1.0 - 0.75 * oc), om); diffuseColor.rgb *= 1.0 - 0.3 * smoothstep(0.02, 0.3, od) * (1.0 - om);
        diffuseColor.rgb *= 1.0 - 0.55 * clamp(bagnato + 0.6 * dentro, 0.0, 1.0); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.012, 0.012, 0.014), fr.r * (1.0 - fronte) * 0.8); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.07, 0.21, 0.29), filo * 0.8);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, 0.42 + 0.3 * oid, om); roughnessFactor = mix(roughnessFactor, 0.12, clamp(bagnato * 1.1 + dentro * 0.35, 0.0, 1.0)); roughnessFactor = mix(roughnessFactor, 0.7, om * hot);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float onde = 0.55 + 0.45 * sin(fr.b * 85.0 - tt * 9.0) * sin(fr.b * 31.0 - tt * 5.0); totalEmissiveRadiance += vec3(0.03, 0.12, 0.19) * filo * (0.15 + 1.2 * onde * onde) + vec3(0.03, 0.17, 0.30) * dentro * oc * (1.0 - hot);
        float batt = 0.85 + 0.15 * sin(tt * 3.0 + oid * 40.0); totalEmissiveRadiance += om * hot * batt * (vec3(3.0, 0.66, 0.09) * oc * oc * (0.3 + 1.2 * od) + vec3(0.42, 0.055, 0.005) * (0.15 + 1.2 * oid * oid) * od);`); };
  const parete = new THREE.Mesh(gp, mr); parete.receiveShadow = parete.castShadow = true; scene.add(parete);
  // superficie: laterite ondulata, una pozza, colline sullo sfondo
  const pozza = [1.1, -4.6], alt = (x, z) => { const d = Math.hypot((x - pozza[0]) / 1.7, (z - pozza[1]) / 1.25), l = -z; return -0.05 + quota(x) * Math.exp(z * 0.4) + 0.5 * (fbm(x * 0.35 + 5, z * 0.35, 4) - 0.45) * smooth(l / 4) + 0.12 * (fbm(x * 2, z * 2, 3) - 0.45) - 0.45 * Math.exp(-d * d * 1.3) + 0.05 + 11 * smooth(ramp(l, 24, 70)) * (fbm(x * 0.06 + 2, z * 0.05, 4) - 0.18); };
  const gs = new THREE.PlaneGeometry(90, 1, 260, 260), ps = gs.attributes.position, us = gs.attributes.uv; for (let i = 0; i < ps.count; i++) { const f = 0.5 - ps.getY(i), k = ps.getX(i) / 45, z = 0.02 - 85 * (1 - f) ** 2.4, x = 45 * Math.sign(k) * Math.abs(k) ** 1.7; ps.setXYZ(i, x, alt(x, z), z); us.setXY(i, x / 3.1, z / 3.1); } gs.computeVertexNormals();
  const ms = await foto('red_laterite_soil_stones', [1, 1], { color: 0xffd8c0 }); ms.normalScale.set(1.6, 1.6); const suolo = new THREE.Mesh(gs, ms); suolo.receiveShadow = true; ms.side = THREE.DoubleSide; scene.add(suolo);
  const acq = mesh(new THREE.CircleGeometry(2.4, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x18303a, roughness: 0.06, metalness: 0.35, envMapIntensity: 1.9, transparent: true, opacity: 0.93 }), scene, V(pozza[0], -0.13, pozza[1])); acq.scale.z = 0.75;
  // massi veri: sul bordo del taglio e verso l'orizzonte
  const [r7, r9, bo] = await Promise.all(['rock_07', 'rock_09', 'boulder_01'].map(modello)); setSeed(23);
  const pos = (o, x, z, h) => metti(o, scene, x, alt(x, z) - h * 0.16, z, h / o.userData.dim.y, rnd() * 6.28);
  for (let i = 0; i < 30; i++) { const x = (i - 14.5) * 0.36 + (rnd() - 0.5) * 0.3; pos(i % 2 ? r7 : r9, x, -0.12 - rnd() * 0.5, 0.07 + 0.17 * rnd() ** 2); }
  for (let i = 0; i < 26; i++) { const z = -2 - rnd() * 26, x = (rnd() - 0.5) * (8 - z * 0.7); if (Math.hypot(x - pozza[0], z - pozza[1]) < 2) continue; pos(i % 3 ? r9 : r7, x, z, 0.15 + 0.6 * rnd() ** 2); }
  pos(bo, -2.2, -5.5, 1.1); pos(bo, 4.6, -11, 2.0); pos(bo, -7, -17, 2.6);
  // brace, neutroni, lampi di fissione, vapore
  const [zx, zy, za, zb] = LENTI[0], luci = LENTI.map(([x, y], i) => { const l = new THREE.PointLight(0xff7a2a, 0, 6, 1.8); l.position.set(x, y, 1.1); if (i < 3) scene.add(l); return l; });
  const neu = Array.from({ length: 26 }, () => { const g = glow(0x6cc8ff, scene, 0.13), n = glow(0xffffff, scene, 0.05); return [g, n]; }), lam = Array.from({ length: 12 }, () => glow(0xffc070, scene, 0.5));
  const tv = [0, 1, 2].map(i => sbuffo(i * 7.7)), vap = Array.from({ length: 110 }, (_, i) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tv[i % 3], color: 0xf4f1ec, transparent: true, opacity: 0, depthWrite: false })); m.material.rotation = hash(i * 9) * 6.28; scene.add(m); return m; });
  // resti della fissione: granelli luminosi fermi nel minerale
  const res = Array.from({ length: 46 }, (_, i) => { const a = hash(i * 2.3) * 6.283, r = Math.sqrt(hash(i * 5.9)) * 0.88, g = glow([0x59e0c0, 0xffc64d, 0xff8fb0][i % 3], scene, 0.1 + 0.07 * hash(i)); g.position.set(zx + Math.cos(a) * r * za, zy + Math.sin(a) * r * zb, 0.22); return g; });
  // ---------------- tempi
  const ent = P('b9', 'entrata'), par = P('b9', 'partita'), boll = P('b10', 'bollire'), spe = P('b10', 'spegneva'), tor = P('b10', 'tornava'), ria = P('b10', 'riaccendeva'), c0 = P('b11', 'Circa'), c1 = T.fineCicli;
  const lin = (K, t) => { let v = K[0][1]; for (let i = 1; i < K.length; i++) if (t >= K[i - 1][0]) v = lerp(K[i - 1][1], K[i][1], smooth(ramp(t, K[i - 1][0], K[i][0]))); return v; };
  // il primo «acceso» continua quello di prima (niente buio in mezzo); nei cicli veloci si accende in 3 fotogrammi; in fondo si spegne piano
  const ciclo = (t, d = 0) => { const u = T.ciclo(t + d), k = u < 1 / 6 ? (t + d < P('b11', 'due') ? 1 : smooth(clamp01(u / 0.12))) : 1 - smooth(clamp01((u - 1 / 6) / 0.16)); return k * (1 - smooth(ramp(t, c1 - 0.4, c1))); };
  const caldo = t => t < T.terra ? 1 : t < par - 0.4 ? 0 : t < c0 - 0.3 ? lin([[par - 0.4, 0], [par + 0.5, 1], [spe - 0.7, 1], [spe + 0.3, 0], [ria - 0.35, 0], [ria + 0.3, 1], [c0 - 0.3, 1]], t) : t < c1 ? ciclo(t) : 0;
  const acqua = t => t < T.terra ? 1 : t > T.resti ? 0 : lin([[ent - 0.5, 0], [par - 0.5, 1], [tor - 0.4, 1], [tor - 0.35, 0], [ria - 0.4, 1]], t), secca = t => t > T.terra && t < tor - 0.38 ? lin([[boll, 0], [spe, 1]], t) : 0;
  const K1 = curva([[-1, [0.45, -3.75, 3.6, 0.15, -3.5]], [0, [0.4, -3.7, 3.9, 0.1, -3.48]], [B.b1[1], [0.1, -3.3, 6.4, 0, -3.2]], [P('b2', 'miliardi'), [-0.3, 0.1, 15.5, 0, -1.4]], [T.terra + 0.5, [-0.5, 1.4, 21, 0, -0.2]]], 0.3);
  const K2 = curva([[T.acqua - 0.5, [-0.7, 0.3, 14.5, 0.1, -1.0]], [ent, [-0.3, -0.7, 11.5, 0.2, -1.5]], [par, [0.15, -3.1, 6.3, 0.05, -3.3]], [P('b10', 'calore'), [0.35, -3.2, 5.8, 0.05, -3.35]], [boll + 0.4, [0.3, -1.9, 11, 0, -2.1]], [spe, [0.1, -1.7, 12, 0, -2.1]], [ria, [-0.1, -2.6, 9, 0, -2.8]], [c0 + 0.7, [-0.2, -2.8, 13.5, 0, -3.3]], [P('b11', 'centinaia'), [-0.2, -2.6, 17, 0, -3.6]], [T.resti + 0.3, [0, -2.2, 18.5, 0, -3.4]]], 0.22);
  // dopo lo stacco una curva sua: con una sola la camera scattava 0,35 s prima e dopo il taglio
  const K2b = curva([[T.resti - 0.3, [0.32, -3.62, 7.4, 0.05, -3.3]], [P('b12', 'quasi'), [0.1, -3.4, 5.2, 0, -3.35]], [T.dep + 0.3, [0, -3.3, 4.6, 0, -3.4]]], 0.22);
  const K3 = curva([[T.fine - 0.5, [-0.4, -1.4, 13, 0, -1.6]], [B.b14[1], [0.1, 1.2, 17, 0, 0.4]], [END, [0.4, 2.3, 19.5, 0.1, 1.3]]], 0.3);
  const NN = [T.acqua, c1]; renderer.shadowMap.autoUpdate = true;
  return { scene, camera, exp: 0.95, bloom: 0.34, soglia: 1.5, aggiorna(t) {
    const c = t < T.terra ? K1(t) : t < T.fine ? (t < T.resti ? K2(t) : K2b(t)) : K3(t), [dx, dy] = respiro(t, 0.05); camera.position.set(c[0] + dx, c[1] + dy, c[2]); camera.lookAt(c[3], c[4], 0);
    const k = caldo(t), a = t < T.fine ? acqua(t) : 0, s = secca(t), cic = t > c0 && t < c1; U.tt.value = t; U.acqua.value = a; U.asciuga.value = s;
    for (let i = 0; i < 4; i++) { const h = t < T.terra ? (i ? 0.8 : 1) : t < T.acqua || t > c1 ? 0 : cic && i ? ciclo(t, [0, 0.12, 0.3, 0.2][i]) : i ? k * 0.7 : k; U.caldo.value[i] = h * (0.96 + 0.04 * Math.sin(t * 8 + i)); if (i < 3) luci[i].intensity = 9 * h; }
    const at = (t < T.terra ? 1 : win(t, par - 0.35, spe - 0.2, 0.3) + (t > ria - 0.5 && t <= c0 ? smooth(ramp(t, ria - 0.5, ria - 0.2)) : 0) + (cic ? ciclo(t) : 0)), pt = n => { const w = hash(n) * 6.283, r = Math.sqrt(hash(n + 0.5)) * 0.86; return [zx + Math.cos(w) * r * za, zy + Math.sin(w) * r * zb]; };
    neu.forEach(([g, n], i) => { const f = t * 1.9 + hash(i), q = Math.floor(f), u = f - q, A = pt(i * 31 + q), D = pt(i * 31 + q + 1); g.visible = n.visible = at > 0.05; g.position.set(lerp(A[0], D[0], u), lerp(A[1], D[1], u), 0.3); n.position.copy(g.position); g.material.opacity = 0.9 * Math.min(1, at); n.material.opacity = Math.min(1, at); });
    lam.forEach((g, i) => { const f = t * 2.1 + i / 12, q = Math.floor(f), u = f - q, p = pt(i * 7 + q * 3); g.position.set(p[0], p[1], 0.3); g.material.opacity = 0.85 * Math.min(1, at) * (1 - u) ** 2; g.scale.setScalar(0.25 + 0.45 * u); });
    const vp = Math.max(win(t, boll - 0.3, tor + 0.1, 0.5), cic ? 0.65 * ciclo(t, -0.3) * smooth(ramp(t, c0, c0 + 0.6)) : 0);
    vap.forEach((m, i) => { const u = (t * 0.33 + hash(i * 5.1)) % 1, w = vie[i % 3]; m.visible = vp > 0.02 && t > T.acqua && t < c1; if (!m.visible) return; let x, y; if (u < 0.45) { const j = (1 - u / 0.45) * 38.99, q = Math.floor(j); x = lerp(w[q][0], w[q + 1 > 39 ? 39 : q + 1][0], j - q); y = lerp(w[q][1], w[Math.min(39, q + 1)][1], j - q); } else { const e = (u - 0.45) / 0.55; x = w[0][0] + (hash(i) - 0.35) * e * 1.9; y = 0.05 + e * 2.6; }
      m.position.set(x, y, u < 0.45 ? 0.42 : 0.1); m.scale.setScalar(u < 0.45 ? 0.42 + 0.3 * hash(i * 3) : 0.5 + 2.6 * (u - 0.45)); m.material.opacity = vp * (u < 0.45 ? 0.3 : 0.62 * (1 - (u - 0.45) / 0.55)); });
    const rr = t > T.resti && t < T.fine ? smooth(ramp(t, P('b12', 'rimaste') - 0.3, P('b12', 'rimaste') + 0.5)) : 0; res.forEach((g, i) => { g.visible = rr > 0; g.material.opacity = rr * (0.7 + 0.3 * Math.sin(t * 2.2 + i * 1.7)); });
  } };
}
