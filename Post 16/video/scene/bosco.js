// Puntata 16 — IL BOSCO DI KUNGÄLV. 1 unità = 1 m. La valle è verso −z; il tronco è nell'origine, i due siedono rivolti alla valle.
//   B1     la pallina-nucleo appesa al ramo, a un metro dalla camera; poi la camera la supera e scopre i due sul tronco
//   B4     la passeggiata (Lise a piedi, il nipote con gli sci) in un altro punto del bosco (x ≈ 30)
//   B6     i conti sul tronco, la luce che esce dai foglietti (E = mc²)
//   B7–B8  la luce diventa un'onda: si accendono gli abeti, il paese nella valle e, in fondo, la centrale
import { THREE, W, H, V, clamp01, smooth, ramp, lerp, hash, track, win, easeOut, setSeed, rnd, std, basic, mesh, bar, glow, addFade } from '/comune/base.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { personaggio } from './personaggi.js';
import { creaNucleo } from './nucleo.js';
import { fluido } from './fluido.js';
import { P, B, END, T_ALBERGO, T_BOSCO2, T_ATOMI2, T_BOSCO3 } from '../tempi.js';

const LANE = 10, X0 = 36;                        // passeggiata: lungo z = 10, da x = 36 verso −x
export const hy = (x, z) => { const giu = smooth((-z - 5) / 48), n = 0.16 * Math.sin(x * 0.35 + 1) * Math.cos(z * 0.31) + 0.07 * Math.sin(x * 0.9 + z * 0.7);
  const piatto = Math.min(1, Math.max(0, Math.hypot(x, z) - 2.5) / 5) * Math.min(1, Math.abs(z - LANE) / 4 + (x > 18 && x < 46 ? 0 : 1));
  return -10 * giu + n * piatto + 16 * smooth((Math.abs(x) - 45) / 90) * giu + (20 + 9 * Math.sin(x * 0.028 + 0.6) + 5 * Math.sin(x * 0.071 + 2)) * smooth((-z - 150) / 110); };

export function creaBosco(renderer) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, W / H, 0.05, 900); scene.add(camera); addFade(camera);
  // cielo: cupola con tre colori secondo l'altezza sull'orizzonte (così regge anche quando la camera guarda in basso)
  const cm3 = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, c: { value: new THREE.Color() } },
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 a; uniform vec3 b; uniform vec3 c; varying vec3 d; void main(){ float h = normalize(d).y; vec3 k = mix(c, b, smoothstep(-0.02, 0.17, h)); gl_FragColor = vec4(mix(k, a, smoothstep(0.12, 0.5, h)), 1.0); }' });
  const cupola = mesh(new THREE.SphereGeometry(850, 40, 24), cm3, scene); cupola.frustumCulled = false; cupola.renderOrder = -999;
  scene.fog = new THREE.Fog(0xb9a3bd, 22, 210);
  const emi = new THREE.HemisphereLight(0xa9c2ff, 0x8a86b8, 1.5); scene.add(emi);
  const sole = new THREE.DirectionalLight(0xffb27a, 2.3); sole.castShadow = true; sole.shadow.mapSize.set(1536, 1536); Object.assign(sole.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 70 }); sole.shadow.bias = -0.0006; sole.shadow.normalBias = 0.03; sole.shadow.radius = 4;
  scene.add(sole, sole.target);
  const riemp = new THREE.DirectionalLight(0x9db8ff, 0.9); scene.add(riemp, riemp.target);
  // ---------------- neve
  { const geo = new THREE.PlaneGeometry(420, 420, 210, 210); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, -120); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, hy(p.getX(i), p.getZ(i))); geo.computeVertexNormals();
    const m = mesh(geo, std(0xf1f4ff, { roughness: 0.92 }), scene); m.receiveShadow = true; }
  { const geo = new THREE.PlaneGeometry(64, 40, 160, 100); geo.rotateX(-Math.PI / 2); geo.translate(20, 0, 6); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), b = Math.min(1, Math.min(x + 12, 52 - x, z + 14, 26 - z) / 3); p.setY(i, hy(x, z) + 0.02 * b - 0.06 * (1 - b) + 0.012 * Math.sin(x * 5 + z * 3) * Math.sin(z * 6 - x * 2)); } geo.computeVertexNormals();
    const m = mesh(geo, std(0xf1f4ff, { roughness: 0.92 }), scene); m.receiveShadow = true; }
  // ---------------- abeti carichi di neve
  const colora = (geo, c) => { const g = geo.index ? geo.toNonIndexed() : geo, n = g.attributes.position.count, a = new Float32Array(n * 3), k = new THREE.Color(c); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
  const PIANI = [[1.25, 0.55, 1.5], [1.02, 1.3, 1.35], [0.78, 2.0, 1.2], [0.5, 2.7, 1.1]];   // raggio, quota, altezza
  const abete = mergeGeometries([colora(new THREE.CylinderGeometry(0.13, 0.17, 0.8, 7).translate(0, 0.3, 0), 0x5a3f30),
    ...PIANI.flatMap(([r, y, h], i) => [colora(new THREE.ConeGeometry(r, h, 11).rotateY(i * 0.6).translate(0, y + h / 2, 0), i % 2 ? 0x2b6b58 : 0x245e50), colora(new THREE.ConeGeometry(r * 0.8, h * 0.78, 11).rotateY(i * 0.6 + 0.2).translate(0, y + h * 0.64, 0), 0xf6f9ff)])]);
  setSeed(1624); const AB = [];
  const libero = (x, z, s) => {
    if (z > -16 && z < 14 && Math.abs(x) < 3.4 + (z < 0 ? 0 : 0)) return false;                       // corridoio della vista dal tronco
    if (z <= -16 && Math.abs(x) < 3 && z > -40) return false;
    if (x > 20 && x < 44 && z > LANE - 2.6 && z < LANE + 6.5) return false;                           // passeggiata e la sua camera
    if (Math.hypot(x, z) < 5.4) return false;
    if (Math.abs(x) < 26 && z < -62 && z > -128) return false;                                        // paese
    return AB.every(a => Math.hypot(a.x - x, a.z - z) > 1.25 * (a.s + s)); };
  const FISSI = [[-4.6, -5.5, 1.15], [4.9, -6.5, 1.3], [-6.2, 1.5, 1.4], [6.3, 0.5, 1.25], [-5.2, 7.2, 1.2], [5.0, 7.8, 1.3], [36, 6.6, 1.1], [32.4, 5.6, 1.5], [29, 6.8, 1.15], [25.6, 5.2, 1.45], [22, 6.5, 1.2], [39, 4.9, 1.4]];
  FISSI.forEach(([x, z, s]) => AB.push({ x, z, s }));
  for (let k = 0; k < 2600 && AB.length < 330; k++) { const vicino = k < 900, x = vicino ? rnd() * 76 - 28 : (rnd() - 0.5) * 170, z = vicino ? rnd() * 46 - 28 : -20 - rnd() * 125, s = 0.95 + rnd() * 0.75; if (libero(x, z, s)) AB.push({ x, z, s }); }
  const am = new THREE.InstancedMesh(abete, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true }), AB.length); am.castShadow = true; am.receiveShadow = true; am.frustumCulled = false; scene.add(am);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion();
  AB.forEach((a, i) => { a.y = hy(a.x, a.z) - 0.08; Q.setFromAxisAngle(V(0, 1, 0), hash(i) * 6.28); M.compose(V(a.x, a.y, a.z), Q, V(a.s, a.s * (0.95 + 0.2 * hash(i * 3)), a.s)); am.setMatrixAt(i, M); a.hs = a.s * (0.95 + 0.2 * hash(i * 3)); });
  // ---------------- lucine: punti sugli abeti, sulle finestre del paese e sulla centrale. Si accendono quando passa l'onda (uR, in metri dal tronco)
  const LP = [], LC = [], LS = [], LD = []; const PAL = [0xffd27a, 0xffd27a, 0xffc04a, 0xff5a4a, 0x5ab8ff, 0x7af09a].map(c => new THREE.Color(c));
  const luce = (x, y, z, c, s, d = Math.hypot(x, z)) => { LP.push(x, y, z); LC.push(c.r, c.g, c.b); LS.push(s); LD.push(d); };
  AB.forEach((a, i) => { const d = Math.hypot(a.x, a.z); if (a.x > 60) return; const n = d < 45 ? 54 : 26;
    for (let k = 0; k < n; k++) { const u = k / n, th = u * 24 + i, yy = lerp(0.62, 3.7, u); let R = 0; for (const [r, y, h] of PIANI) if (yy >= y && yy <= y + h) R = Math.max(R, r * (1 - (yy - y) / h)); R = R * 0.98 + 0.05;
      luce(a.x + Math.cos(th) * R * a.s, a.y + yy * a.hs, a.z + Math.sin(th) * R * a.s, PAL[Math.floor(hash(i * 31 + k) * PAL.length)], d < 45 ? 0.085 : 0.15, d + hash(k + i) * 1.2); }
    luce(a.x, a.y + 3.88 * a.hs, a.z, new THREE.Color(0xfff0b8), 0.3, d + 0.6); });
  // luci lontane sui fianchi della valle: gli altri «milioni di alberi»
  for (let i = 0; i < 1500; i++) { const x = (hash(i * 1.7) - 0.5) * 210, z = -48 - hash(i * 2.9) * 120, s = hash(i * 4.1); if (Math.abs(x) < 22 && z > -125) continue; for (let k = 0; k < 3; k++) luce(x + (k - 1) * 0.35, hy(x, z) + 0.5 + (k === 1 ? 1.3 : 0), z, PAL[Math.floor(hash(i * 7 + k) * PAL.length)], 0.17 + 0.12 * s); }
  // paese: case di legno rosse con la neve sul tetto, chiesa
  const casaM = std(0xa2382e, { roughness: 0.9 }), casaM2 = std(0xd9a94e, { roughness: 0.9 }), tettoM = std(0xf4f7ff, { roughness: 0.9 }), warm = new THREE.Color(0xffc46a);
  const casa = (x, z, w, h, l, rot, mat) => { const y = hy(x, z) - 0.2, g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rot; scene.add(g); mesh(new THREE.BoxGeometry(w, h, l), mat, g, V(0, h / 2, 0));
    const s = new THREE.Shape([[-w / 2 - 0.4, 0], [w / 2 + 0.4, 0], [0, w * 0.55]].map(p => new THREE.Vector2(...p))); mesh(new THREE.ExtrudeGeometry(s, { depth: l + 0.8, bevelEnabled: false }).translate(0, h, -l / 2 - 0.4), tettoM, g);
    g.updateMatrixWorld(); for (let i = 0; i < 3; i++) for (let j = 0; j < Math.max(1, Math.round(h / 2.6)); j++) { const p = V((i - 1) * w * 0.3, 1.3 + j * 2.3, l / 2 + 0.12).applyMatrix4(g.matrixWorld); luce(p.x, p.y, p.z, warm, 0.75, Math.hypot(p.x, p.z)); } };
  setSeed(88); const CS = []; for (let k = 0; k < 400 && CS.length < 34; k++) { const x = (rnd() - 0.5) * 48, z = -66 - rnd() * 56; if (CS.every(c => Math.hypot(c[0] - x, c[1] - z) > 7.4) && Math.hypot(x + 6, z + 84) > 9) CS.push([x, z]); }
  CS.forEach(([x, z], i) => casa(x, z, 4.2 + hash(i) * 1.4, 3 + (i % 3 === 0 ? 2.4 : 0), 5.5, (hash(i * 5) - 0.5) * 0.9, i % 4 === 1 ? casaM2 : casaM));
  casa(-6, -84, 6, 6, 12, 0.15, std(0xe9e4da)); { const y = hy(-6, -77); mesh(new THREE.BoxGeometry(3.4, 12, 3.4), std(0xe9e4da), scene, V(-6, y + 6, -77)); mesh(new THREE.ConeGeometry(2.8, 7, 4).rotateY(Math.PI / 4), std(0x3d4a63), scene, V(-6, y + 15.5, -77)); luce(-6, y + 19.4, -77, new THREE.Color(0xfff0b8), 1.3); luce(-6, y + 8.4, -74, warm, 1.2); }
  // centrale in fondo alla valle: due torri con il vapore e la cupola, senza dettagli
  const cz = -182, vap = []; const torreM = std(0xdfe5f2, { roughness: 0.85 }), torre = new THREE.LatheGeometry(Array.from({ length: 24 }, (_, i) => { const u = i / 23; return new THREE.Vector2(6.1 + 3.6 * Math.pow(Math.abs(u - 0.72) / 0.72, 1.7), u * 27); }), 40);
  const cen = new THREE.Group(); scene.add(cen);
  [[10, 0], [29, -8]].forEach(([x, dz], j) => { const y = hy(x, cz + dz) - 1; const m = mesh(torre, torreM, cen, V(x, y, cz + dz)); m.material.side = THREE.DoubleSide; mesh(new THREE.CylinderGeometry(6.78, 6.6, 1.8, 40, 1, true), std(0xe2574a), cen, V(x, y + 25.6, cz + dz));
    for (let k = 0; k < 7; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: vapTex(), color: 0xdfe6ff, transparent: true, opacity: 0, depthWrite: false, fog: false })); cen.add(s); vap.push({ s, x, y: y + 27, z: cz + dz, k: k / 7 + j * 0.07 }); }
    luce(x, y + 28.2, cz + dz + 6.5, new THREE.Color(0xff5040), 1.8); });
  { const y = hy(-1, cz + 6) - 1; mesh(new THREE.CylinderGeometry(4.6, 4.6, 8, 36), std(0xeef2fa), cen, V(-2, y + 4, cz + 6)); mesh(new THREE.SphereGeometry(4.6, 36, 18, 0, 6.29, 0, 1.571), std(0xeef2fa), cen, V(-2, y + 8, cz + 6)); mesh(new THREE.BoxGeometry(11, 5.5, 7), std(0xaebcd6), cen, V(-13, y + 2.7, cz + 7)); for (let i = 0; i < 6; i++) luce(-17.4 + i * 1.8, y + 3.5, cz + 10.7, warm, 0.9); luce(-2, y + 13.4, cz + 6, new THREE.Color(0xff5040), 1.4); }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(LP, 3)); lg.setAttribute('c', new THREE.Float32BufferAttribute(LC, 3)); lg.setAttribute('s', new THREE.Float32BufferAttribute(LS, 1)); lg.setAttribute('d', new THREE.Float32BufferAttribute(LD, 1));
  const lm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uR: { value: -5 }, uT: { value: 0 }, uK: { value: H / (2 * Math.tan(18 * Math.PI / 180)) } },
    vertexShader: `attribute vec3 c; attribute float s; attribute float d; uniform float uR; uniform float uT; uniform float uK; varying vec3 vc; varying float va;
      void main(){ vec4 p = modelViewMatrix * vec4(position, 1.0); float w = uR - d; float on = smoothstep(0.0, 1.5, w); float fl = exp(-max(0.0, w) * 0.16) * step(0.0, w);
        float tw = 0.86 + 0.14 * sin(uT * 3.0 + d * 17.0 + s * 90.0); vc = c * (1.25 + 1.5 * fl); va = on * tw; float px = s * 5.0 * (1.0 + 0.9 * fl) * uK / max(0.1, -p.z);
        va *= min(1.0, px / 3.0 + 0.25); gl_PointSize = on > 0.0 ? clamp(px, 3.0, uK * 0.12) : 0.0; gl_Position = projectionMatrix * p; if (on <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: `varying vec3 vc; varying float va; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; float a = exp(-r * r * 22.0) * 1.3 + 0.22 * exp(-r * r * 4.0) * (1.0 - r); if (r > 1.0) discard; gl_FragColor = vec4(mix(vc, vec3(1.0), exp(-r * r * 60.0) * 0.6), clamp(a, 0.0, 1.0) * va); }` });
  const lucine = new THREE.Points(lg, lm); lucine.frustumCulled = false; lucine.renderOrder = 20; scene.add(lucine);
  // stella cometa su «Buon Natale»
  const COMETA = Array.from({ length: 34 }, (_, i) => { const s = glow(i ? 0xffe2a0 : 0xffffff, scene, i ? 7 * (1 - i / 42) : 15); s.material.fog = false; s.visible = false; return s; });
  // onda sulla neve
  const onda = mesh(new THREE.RingGeometry(0.9, 1, 120).rotateX(-Math.PI / 2), basic(0xffd890, { transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false }), scene, V(0, 0.3, 0)); onda.visible = false;
  // ---------------- stelle e neve che cade
  const sg = new THREE.BufferGeometry(); { const a = []; for (let i = 0; i < 500; i++) { const th = (hash(i) - 0.5) * 2.6 - Math.PI / 2, el = 0.1 + hash(i * 3) * 1.1; a.push(Math.cos(th) * Math.cos(el) * 800, Math.sin(el) * 800, Math.sin(th) * Math.cos(el) * 800); } sg.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); }
  const stm = new THREE.PointsMaterial({ color: 0xffffff, size: 2.2 * H / 1920, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }); const stelle = new THREE.Points(sg, stm); stelle.frustumCulled = false; scene.add(stelle);
  const ng = new THREE.BufferGeometry(); { const a = [], b = []; for (let i = 0; i < 1500; i++) { a.push(hash(i) * 16, hash(i * 2.3) * 10, hash(i * 5.7) * 16); b.push(hash(i * 9.1)); } ng.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); ng.setAttribute('h', new THREE.Float32BufferAttribute(b, 1)); }
  const nm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uC: { value: V(0, 0, 0) }, uK: lm.uniforms.uK, uO: { value: 0.9 } },
    vertexShader: `attribute float h; uniform float uT; uniform vec3 uC; uniform float uK; varying float a; void main(){ vec3 b = vec3(16.0, 10.0, 16.0); vec3 q = position + vec3(sin(uT * 0.6 + h * 30.0) * 0.5 - uT * 0.25, -uT * (0.7 + h * 0.6), cos(uT * 0.5 + h * 20.0) * 0.4);
      q = mod(q - uC + b * 0.5, b) - b * 0.5 + uC; vec4 p = modelViewMatrix * vec4(q, 1.0); gl_PointSize = clamp((0.022 + 0.03 * h) * uK / max(0.3, -p.z), 1.0, uK * 0.028); a = smoothstep(0.5, 1.3, -p.z) * (1.0 - smoothstep(6.0, 8.0, -p.z)); gl_Position = projectionMatrix * p; }`,
    fragmentShader: 'uniform float uO; varying float a; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(1.0, 1.0, 1.0, a * uO * (1.0 - smoothstep(0.35, 1.0, r))); }' });
  const neve = new THREE.Points(ng, nm); neve.frustumCulled = false; neve.renderOrder = 30; scene.add(neve);
  // ---------------- tronco caduto con la neve sopra, sci e racchette piantati
  const legno = std(0x94674a, { roughness: 1 }), taglio = std(0xc99a68, { roughness: 0.95 }), biancoN = std(0xf6f9ff, { roughness: 0.9 });
  const seduti = new THREE.Group(); scene.add(seduti);
  { const l = mesh(new THREE.CylinderGeometry(0.25, 0.28, 3.1, 18).rotateZ(Math.PI / 2), legno, scene, V(0, 0.2, 0)); l.castShadow = l.receiveShadow = true;
    [-1, 1].forEach(s => { const c = mesh(new THREE.CylinderGeometry(s > 0 ? 0.215 : 0.24, s > 0 ? 0.215 : 0.24, 0.02, 18).rotateZ(Math.PI / 2), taglio, scene, V(s * 1.555, 0.2, 0)); mesh(new THREE.TorusGeometry(0.12, 0.008, 6, 24).rotateY(Math.PI / 2), legno, c, V(s * 0.012, 0, 0)); });
    [[-1.2, 0.5], [1.2, 0.45], [0.02, 0.2]].forEach(([x, w]) => { const n = mesh(new THREE.CapsuleGeometry(0.17, w, 6, 14).rotateZ(Math.PI / 2), biancoN, scene, V(x, 0.405, 0)); n.scale.set(1, 0.6, 1.05); n.castShadow = true; });
    const ramo = bar(V(-0.8, 0.3, 0.1), V(-1.0, 0.85, 0.42), 0.035, legno, scene); ramo.castShadow = true; }
  const sciM = std(0xd9803c, { roughness: 0.45 }), rac = std(0xc9b28a, { roughness: 0.6 });
  const sci = () => { const s = new THREE.Shape(); s.moveTo(-0.95, 0); s.lineTo(0.72, 0); s.quadraticCurveTo(0.92, 0, 1.02, 0.14); s.lineTo(1.0, 0.16); s.quadraticCurveTo(0.9, 0.03, 0.72, 0.025); s.lineTo(-0.95, 0.025); const g = new THREE.ExtrudeGeometry(s, { depth: 0.09, bevelEnabled: false, curveSegments: 10 }); g.translate(0, 0, -0.045); g.rotateY(-Math.PI / 2); return g; };   // punta verso +z
  [[-2.0, 0.1, 0.05], [-2.2, 0.2, -0.06]].forEach(([x, z, r]) => { const m = mesh(sci(), sciM, seduti, V(x, 0.75, z)); m.rotation.set(-Math.PI / 2, 0, r); m.castShadow = true; });
  // ---------------- i due (personaggi.js, v2)
  const L1 = personaggio('lise'), F1 = personaggio('otto'); seduti.add(L1.g, F1.g);
  L1.g.position.set(-0.36, 0, -0.04); F1.g.position.set(0.36, 0, -0.04); L1.g.rotation.y = Math.PI - 0.2; F1.g.rotation.y = Math.PI + 0.2;
  L1.gonna.scale.set(0.9, 0.42, 0.72); L1.gonna.position.y = -0.03;   // seduta: la gonna si raccoglie, il grembo la copre
  const grembo = mesh(new THREE.SphereGeometry(1, 24, 16), L1.stoffa, L1.busto, V(0, -0.03, 0.15)); grembo.scale.set(0.205, 0.115, 0.2); grembo.castShadow = true;
  // foglietti con i conti
  const carta = cv(256, 320, (g, w, h) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2b3a78'; g.lineWidth = 5; g.lineCap = 'round'; for (let r = 0; r < 6; r++) { g.beginPath(); let x = 28; g.moveTo(x, 50 + r * 44); while (x < 150 + hash(r) * 80) { x += 11; g.lineTo(x, 50 + r * 44 + (hash(x * 3 + r) - 0.5) * 24); } g.stroke(); } g.beginPath(); g.ellipse(180, 250, 30, 44, 0.5, 0, 6.29); g.stroke(); });
  const cartaM = new THREE.MeshStandardMaterial({ map: carta, side: THREE.DoubleSide, roughness: 0.9, emissive: 0xffc870, emissiveMap: carta, emissiveIntensity: 0 });
  const FG = [[L1, -0.02, 0.15], [F1, 0.02, -0.1]].map(([p, x, r]) => { const m = mesh(new THREE.PlaneGeometry(0.2, 0.25), cartaM, p.g, V(x, 0.78, 0.34)); m.rotation.set(-0.85, 0, r); m.castShadow = true; return m; });
  const matita = mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.16, 8), std(0xffc93c), F1.g); mesh(new THREE.ConeGeometry(0.009, 0.03, 8).rotateX(Math.PI), std(0x3a2a22), matita, V(0, -0.094, 0));
  const LUCEF = V(0, 0.92, -0.5), calda = new THREE.PointLight(0xffb050, 0, 26, 1.5); calda.position.copy(LUCEF); scene.add(calda);
  const gl1 = glow(0xffc060, scene, 1), gl2 = glow(0xfff0c8, scene, 1); gl1.position.copy(LUCEF); gl2.position.copy(LUCEF); gl1.material.fog = gl2.material.fog = false;
  const formT = cv(1024, 320, (g, w, h) => { g.clearRect(0, 0, w, h); g.font = 'italic 700 230px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(255,150,40,0.95)'; g.shadowBlur = 40; g.fillStyle = '#fff3cf'; g.fillText('E = mc²', w / 2, h / 2); g.fillText('E = mc²', w / 2, h / 2); });
  const formula = new THREE.Sprite(new THREE.SpriteMaterial({ map: formT, transparent: true, depthWrite: false, depthTest: false, fog: false })); formula.renderOrder = 40; scene.add(formula);
  const FAV = Array.from({ length: 40 }, (_, i) => { const s = glow(i % 3 ? 0xffc860 : 0xfff2cc, scene, 0.05 + 0.05 * hash(i)); s.material.fog = false; return s; });
  // la passeggiata (verso −x): Lise a piedi, il nipote con gli sci
  const cammino = new THREE.Group(); scene.add(cammino);
  const L2 = personaggio('lise');  const F2 = personaggio('otto'); cammino.add(L2.g, F2.g); L2.g.rotation.y = F2.g.rotation.y = -Math.PI / 2;
  const SK = [-1, 1].map(s => { const m = mesh(sci(), sciM, F2.g, V(s * 0.1, 0.01, 0)); m.scale.z = 0.8; m.castShadow = true; return m; });
  const RAC = [0, 1].map(() => { const r = mesh(new THREE.CylinderGeometry(0.011, 0.009, 1, 8).translate(0, -0.5, 0), rac, F2.g); r.castShadow = true; mesh(new THREE.TorusGeometry(0.05, 0.008, 6, 16).rotateX(Math.PI / 2), rac, r, V(0, -0.93, 0)); return r; });
  const VEL = 0.72, TP = 0.86, orma = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 6), std(0xa9b6e2, { roughness: 1 }), 60), scia = [-1, 1].map(s => mesh(new THREE.BoxGeometry(1, 0.012, 0.085), std(0xb4c0e8, { roughness: 1 }), cammino, V(0, 0.028, LANE - 0.42 + s * 0.1)));
  orma.frustumCulled = false; cammino.add(orma);
  const zL = LANE + 0.38, zF = LANE - 0.42, xw = t => X0 - 2.2 - VEL * (t - T_BOSCO2);
  // ---------------- ramo innevato con la pallina-nucleo (B1)
  const PAL0 = V(0, 1.60, 7.3), pall = new THREE.Group(); scene.add(pall);
  const pern = new THREE.Group(); pern.position.set(PAL0.x, PAL0.y + 0.36, PAL0.z); pall.add(pern);
  const oro = std(0xf0b93a, { metalness: 0.75, roughness: 0.28, emissive: 0x6a4200, emissiveIntensity: 0.5 });
  const NU = creaNucleo({ N: 170, seme: 5 }); NU.g.position.y = -0.36; pern.add(NU.g);
  mesh(new THREE.CylinderGeometry(0.034, 0.038, 0.04, 20), oro, pern, V(0, -0.182, 0)); mesh(new THREE.TorusGeometry(0.018, 0.005, 8, 20), oro, pern, V(0, -0.15, 0)); bar(V(0, -0.135, 0), V(0, 0.04, 0), 0.0028, oro, pern);
  const RC = new THREE.CatmullRomCurve3([V(0.62, 2.16, 7.12), V(0.3, 2.06, 7.24), V(0, 1.985, 7.3), V(-0.2, 1.9, 7.36)]); mesh(new THREE.TubeGeometry(RC, 30, 0.011, 8), legno, pall);
  { const ag = new THREE.ConeGeometry(0.0055, 0.12, 5).translate(0, 0.06, 0), n = 520, im = new THREE.InstancedMesh(ag, std(0xffffff, { roughness: 0.8 }), n), U = V(0, 1, 0), c = new THREE.Color();
    for (let i = 0; i < n; i++) { const u = i / n, p = RC.getPoint(u), tg = RC.getTangent(u), a = hash(i) * 6.28, lato = V(Math.cos(a), Math.sin(a), Math.sin(a * 2) * 0.5).addScaledVector(tg, 0.8).normalize(); Q.setFromUnitVectors(U, lato); M.compose(p, Q, V(1, 0.7 + 0.6 * hash(i * 3), 1)); im.setMatrixAt(i, M); im.setColorAt(i, c.set(hash(i * 7) < 0.5 ? 0x2f7a5e : 0x3f9470)); } pall.add(im);
    for (let i = 0; i < 26; i++) { const p = RC.getPoint(i / 25); const m = mesh(new THREE.SphereGeometry(0.03 + 0.016 * hash(i * 3), 12, 10), biancoN, pall, p.add(V((hash(i) - 0.5) * 0.02, 0.028, (hash(i * 5) - 0.5) * 0.03))); m.scale.set(1.3, 0.6, 1.1); } }
  const lp = new THREE.PointLight(0xffe2bd, 1.6, 3, 1.6); lp.position.set(-0.55, 2.0, 8.25); pall.add(lp); const lp2 = new THREE.PointLight(0x86b4ff, 1.0, 3, 1.6); lp2.position.set(0.6, 1.3, 8.0); pall.add(lp2);
  // lucine sul ramo: si accendono una dopo l'altra su «vigilia di Natale»
  const RL = Array.from({ length: 9 }, (_, i) => { const p = RC.getPoint(0.06 + i * 0.108).add(V(0, -0.045 - 0.02 * hash(i), 0.05)), col = [0xffc95a, 0xff5a4a, 0x5ab8ff, 0x7af09a][i % 4], m = mesh(new THREE.SphereGeometry(0.014, 14, 10), std(col, { emissive: col, emissiveIntensity: 0, roughness: 0.3 }), pall, p), s = glow(col, pall, 0.2); s.position.copy(p); return { m, s, t0: P('b1', 'vigilia') + i * 0.13 }; });
  const crepa = glow(0xffd070, pern, 0.1); crepa.position.set(0, -0.36, 0.17);

  // ---------------- camere [x, y, z, guardaX, guardaY, guardaZ]
  const nella = P('b1', 'Nella'), acc = P('b7', 'accende'), ene = P('b6', "un'energia"), fis = P('b6', 'fissione');
  // B1: un solo movimento, dalla pallina ai due sul tronco: curva morbida percorsa con un'unica accelerazione e frenata
  const VIA1 = new THREE.CatmullRomCurve3([V(0, 1.62, 8.98), V(0.1, 1.615, 8.5), V(0.3, 1.59, 7.9), V(0.38, 1.54, 7.1), V(0.3, 1.45, 5.9), V(0.14, 1.36, 4.5)], false, 'centripetal'), T1 = T_ALBERGO + 0.55;
  const CAM = t => { const e = clamp01((t - 1.55) / (T1 - 1.55)), s = 0.035 * clamp01(t / T1) + 0.965 * e * e * e * (e * (6 * e - 15) + 10), p = VIA1.getPointAt(clamp01(s)), k = smooth(clamp01(s / 0.62)), z = lerp(7.3, -1, k); return [p.x, p.y, p.z, 0.04 * k, lerp(1.62, 0.92, k), Math.min(z, p.z - 1.2)]; };
  const CAM3 = fluido([[T_BOSCO3 - 0.4, [1.35, 1.2, -3.45, 0, 0.9, -0.1]], [ene, [0.75, 1.15, -3.3, 0, 0.98, -0.1]], [fis + 0.1, [0.95, 1.15, -3.75, 0, 1.05, -0.1]]]);
  // da davanti a dietro girando attorno ai due, poi su: angolo, raggio, altezza, punto guardato (y, z)
  const a0 = Math.atan2(0.95, -3.75), r0 = Math.hypot(0.95, 3.75), VIA = fis + 0.1;
  const ORB = fluido([[VIA, [a0, r0, 1.2, 1.08, -0.1]], [acc + 0.05, [1.15, 4.3, 1.5, 0.95, -0.1]], [acc + 0.95, [0.45, 5.5, 2.1, 0.85, -0.4]], [acc + 2.1, [0.1, 6.8, 2.9, 0.1, -12]], [P('b8', 'Buon'), [0.0, 7.9, 3.35, -0.2, -24]], [END, [-0.04, 9.4, 3.9, 0.4, -24]]]);
  const NOTTE = track([[VIA, 0], [acc + 1.3, 1]]);
  const cA = new THREE.Color(), cB = new THREE.Color();
  const mixC = (u, a, b, k) => u.copy(cA.set(a)).lerp(cB.set(b), k);

  function aggiorna(tn) {
    const t = tn, s1 = t < (T_ALBERGO + T_BOSCO2) / 2, s2 = !s1 && t < (T_ATOMI2 + T_BOSCO3) / 2, s3 = !s1 && !s2;
    const n = s3 ? NOTTE(t) : 0, W0 = s2 ? xw(t) : 0;
    mixC(cm3.uniforms.a.value, 0x2a3f86, 0x040820, n); mixC(cm3.uniforms.b.value, 0xb07fa8, 0x101a48, n); mixC(cm3.uniforms.c.value, 0xffc09a, 0x34457f, n); mixC(scene.fog.color, 0xe2b1ab, 0x202c60, n); scene.fog.near = lerp(22, 40, n); scene.fog.far = lerp(210, 420, n);
    emi.intensity = lerp(1.5, 0.85, n); mixC(emi.color, 0xa9c2ff, 0x6f8dff, n); mixC(emi.groundColor, 0x8a86b8, 0x3c4a96, n); sole.intensity = lerp(2.3, 0.25, n); riemp.intensity = lerp(0.9, 0.35, n); stm.opacity = 0.9 * n;
    sole.target.position.set(W0, 0, s2 ? LANE : 0); sole.position.set(W0 - 14, 11, (s2 ? LANE : 0) - 24); riemp.target.position.copy(sole.target.position); riemp.position.set(W0 + (s2 ? -6 : 5), 7, (s2 ? LANE : 0) + (s3 && t < acc ? -10 : 12));
    pall.visible = s1; COMETA.forEach(s => { s.visible = false; }); seduti.visible = !s2; cammino.visible = s2; cen.visible = s3; onda.visible = false;
    formula.visible = false; gl1.visible = gl2.visible = s3; calda.intensity = 0; FAV.forEach(f => { f.visible = false; }); cartaM.emissiveIntensity = 0; lm.uniforms.uR.value = -5; lm.uniforms.uT.value = tn;
    // i due sul tronco: scrivono, si guardano, dondolano i piedi
    if (!s2) {
      const conti = s3 ? 1 - smooth(ramp(t, acc - 0.6, acc + 0.2)) : 0, eur = s3 ? smooth(ramp(t, ene - 0.1, ene + 0.25)) * (1 - smooth(ramp(t, VIA + 0.3, acc))) : 0, insieme = s3 ? smooth(ramp(t, P('b8', 'Seguimi') - 0.2, P('b8', 'Seguimi') + 0.5)) : 0, r = Math.sin(tn * 1.9) * 0.008, alto = s3 ? smooth(ramp(t, acc, acc + 0.7)) : 0;
      const guarda = s3 ? win(t, T_BOSCO3 + 1.5, ene - 0.3, 0.35) : 0, d = f => 0.05 * Math.sin(tn * 2.6 + f), scr = conti * (1 - eur);
      L1.posa({ hip: [0, 0.57 + r + 0.03 * eur * Math.abs(Math.sin((t - ene) * 7)), 0], lean: 0.1 * conti - 0.06 * alto, tilt: -0.07 * insieme, twist: -0.12 * guarda, schiaccia: r, manoS: [-0.12, 0.72, 0.3], manoD: [0.12, 0.72, 0.3], piedeS: [-0.09, 0.14 + d(0), 0.31 + d(1.2)], piedeD: [0.09, 0.14 + d(2.5), 0.31 + d(3.4)], punte: [-0.2, -0.2], testa: [0.34 * conti * (1 - eur) - 0.12 * eur - 0.16 * alto, -0.55 * guarda - 0.4 * insieme, 0.03 * Math.sin(tn * 1.1) - 0.08 * insieme] });
      const sx = 0.05 * Math.sin(tn * 9) * scr, sy = 0.012 * Math.sin(tn * 23) * scr, mD = lerpV([0.06 + sx, 0.86 + sy, 0.34], [0.24, 1.04 + 0.05 * Math.sin(tn * 10), 0.27], eur);
      F1.posa({ hip: [0, 0.57 - r + 0.035 * eur * Math.abs(Math.sin((t - ene) * 7 + 0.8)), 0], lean: 0.14 * conti * (1 - eur) - 0.06 * alto, tilt: 0.07 * insieme, twist: 0.1 * guarda, schiaccia: -r, manoS: [-0.12, 0.72, 0.3], manoD: conti > 0.02 ? lerpV([0.14, 0.7, 0.28], mD, conti) : [0.14, 0.7, 0.28], piedeS: [-0.09, 0.14 + d(4), 0.31 + d(5)], piedeD: [0.09, 0.14 + d(1), 0.31 + d(0.4)], punte: [-0.2, -0.2], testa: [0.36 * scr - 0.12 * eur - 0.16 * alto, 0.5 * win(t, T_BOSCO3 + 2.0, ene - 0.5, 0.3) * (s3 ? 1 : 0) + 0.4 * insieme, 0.03 * Math.sin(tn * 1.3 + 2) + 0.08 * insieme] });
      const bl = f => Math.max(0, 1 - Math.abs(((tn + f) % 3.4) - 1.7) / 0.125);
      L1.viso({ occhi: [0.5 * guarda, -0.8 * scr + 0.5 * eur], chiusi: bl(0), grandi: 1 + 0.12 * eur, su: 1.3 * eur, bocca: 0.75 * eur, felice: 1 }); F1.viso({ occhi: [0, -0.8 * scr + 0.5 * eur], chiusi: bl(1.3), grandi: 1 + 0.12 * eur, su: 1.4 * eur, bocca: 0.9 * eur, felice: 1 });
      matita.visible = conti > 0.3; matita.position.set(mD[0] - 0.02, mD[1] + 0.0, mD[2] + 0.055); matita.rotation.set(0.5, 0, -0.45); FG.forEach(f => { f.visible = s3 && t < acc + 1.2; });
    }
    if (s1) {
      RL.forEach((l, i) => { const k = smooth(ramp(t, l.t0, l.t0 + 0.12)); l.m.material.emissiveIntensity = 1.3 * k; l.s.material.opacity = k * (0.75 + 0.2 * Math.sin(tn * 5 + i * 2)); l.s.scale.setScalar(0.2 + 0.16 * k * Math.exp(-(t - l.t0) * 4)); });
      const c = CAM(t); camera.position.set(c[0], c[1], c[2]); camera.lookAt(c[3], c[4], c[5]);
      // la pallina: a 0,5 s comincia a tremare, si allunga quasi fino a spaccarsi… e torna indietro
      const g0 = 0.55, g1 = P('b1', 'atomo', 0, true) + 0.1, sq = smooth(ramp(t, g0, g1)), mol = t > g1 ? Math.exp(-(t - g1) * 2.6) * Math.cos((t - g1) * 15) : 1, e = 0.8 * sq * mol;
      NU.g.scale.setScalar(0.17 * (1 - 0.1 * sq * Math.max(0, mol))); NU.g.rotation.set(0.15, 0.5 + tn * 0.35, 1.571 - 0.12); const pr = NU.deforma(Math.min(0.95, Math.abs(e)), 0, tn, 0.8 * sq * (t < g1 ? 1 : Math.exp(-(t - g1) * 3)), 1.05); NU.g.position.y = -0.193 - pr.R[0] * NU.g.scale.x * 1.03; crepa.position.y = NU.g.position.y; NU.pelle(0.55); NU.caldo(0.8 * Math.max(0, e));
      crepa.scale.set(0.12 + 0.2 * Math.max(0, e), 0.45 * Math.max(0.01, e), 1); crepa.material.opacity = 0.75 * Math.max(0, e) ** 2;
      pern.rotation.set(0, 0, 0.05 * Math.sin(tn * 2.1) + (t < g1 ? 0.02 * sq * Math.sin(tn * 40) : 0));
    }
    if (s2) {
      const u = t - T_BOSCO2, x = xw(t), f = ((u / TP) % 1 + 1) % 1;
      const s0 = VEL * 0.6 * TP / 2, piede = f => { f = (f % 1 + 1) % 1; if (f < 0.6) return [lerp(s0, -s0, f / 0.6), 0.0, 0]; const k = (f - 0.6) / 0.4; return [lerp(-s0, s0, smooth(k)), 0.1 * Math.sin(k * Math.PI), 0.5 * (1 - k) * Math.sin(k * Math.PI)]; };
      const pa = piede(f), pb = piede(f + 0.5), osc = Math.sin(f * 2 * Math.PI), parla = smooth(ramp(t, P('b4', 'Così') - 0.35, P('b4', 'Così') + 0.25)), stup = 1 - parla;
      const gesto = win(t, P('b4', 'pensarci') - 0.2, P('b4', 'nipote', 0, true) + 0.2, 0.45); L2.gonna.rotation.set(0.035 * Math.cos(f * 4 * Math.PI), 0, 0.03 * osc);
      L2.g.position.set(x, 0, zL); L2.posa({ hip: [0.012 * osc, 0.585 + 0.018 * Math.cos(f * 4 * Math.PI), 0], lean: 0.05, twist: 0.08 * osc, tilt: 0.035 * osc, manoS: lerpV([-0.245, 0.625, 0.04 - 0.12 * osc], [-0.2, 1.0 + 0.04 * Math.sin(tn * 8), 0.26], stup), manoD: lerpV(lerpV([0.245, 0.625, 0.04 + 0.12 * osc], [0.24, 0.98 + 0.05 * Math.sin(tn * 7), 0.28], gesto), [0.2, 1.0 + 0.04 * Math.sin(tn * 8 + 1), 0.26], stup), piedeS: [-0.085, pa[1], pa[0]], piedeD: [0.085, pb[1], pb[0]], punte: [pa[2], pb[2]], testa: [0.02 + 0.03 * Math.sin(tn * 3), 0.3 * parla + 0.1 + 0.12 * stup * Math.sin(tn * 9), 0.05 * osc] });
      L2.viso({ occhi: [-0.55 * parla, 0.1], chiusi: Math.max(0, 1 - Math.abs(((tn) % 2.9) - 1.4) / 0.125), grandi: 1 + 0.12 * stup, su: 1.4 * stup + 0.4 * gesto, bocca: stup * 0.8 + parla * 0.6 * Math.abs(Math.sin(tn * 8)) * (t < P('b4', 'fisico') ? 1 : 0), felice: 0.5 });
      const k = Math.sin(f * 2 * Math.PI + 0.6), fz = [0.17 * k, -0.17 * k]; F2.g.position.set(x - 0.12 - 0.04 * Math.sin(f * 4 * Math.PI), 0.02, zF);
      const mani = [-1, 1].map((q, i) => [q * 0.27, 0.86 + 0.04 * Math.cos(f * 2 * Math.PI + i * Math.PI), 0.2 - q * 0.13 * k]);
      F2.posa({ hip: [0, 0.57 + 0.012 * Math.cos(f * 4 * Math.PI), -0.03], lean: 0.2, twist: -0.08 * k, manoS: mani[0], manoD: mani[1], piedeS: [-0.1, 0.02, fz[0]], piedeD: [0.1, 0.02, fz[1]], testa: [-0.05 + 0.06 * Math.sin(tn * 6) * (t > P('b4', 'nipote', 0, true) ? 1 : 0), 0.62 * win(t, P('b4', 'Così') - 0.5, T_ATOMI2 + 2, 0.35), -0.04 * k] });
      F2.viso({ occhi: [0.45 * parla, 0.1], chiusi: Math.max(0, 1 - Math.abs(((tn + 1.1) % 3.1) - 1.4) / 0.125), su: 0.5 * parla, sorriso: 1, bocca: t > P('b4', 'fisico') ? 0.6 * Math.abs(Math.sin(tn * 8)) : 0, felice: 1 });
      SK[0].position.z = fz[0] + 0.05; SK[1].position.z = fz[1] + 0.05;
      RAC.forEach((r, i) => { r.position.set(mani[i][0], mani[i][1] + 0.12, mani[i][2] + 0.03); const l = Math.hypot(mani[i][1] + 0.12, 0.34); r.scale.y = l; r.rotation.x = Math.atan2(0.34, mani[i][1] + 0.12); });
      for (let i = 0; i < 60; i++) { const d = i * VEL * TP / 2, px = X0 + 14 - d, vis = px > x + 0.1; M.compose(V(px, 0.012, zL + (i % 2 ? 1 : -1) * 0.085), Q.identity(), V(0.1, vis ? 0.022 : 0.0001, 0.06)); orma.setMatrixAt(i, M); } orma.instanceMatrix.needsUpdate = true;
      scia.forEach(m => { const a = x + 0.9, b = X0 + 16; m.scale.x = b - a; m.position.x = (a + b) / 2; });
      const c = fluido([[T_BOSCO2 - 0.3, [-3.1, 0.75, 2.7, -0.05, 0.86]], [T_ATOMI2 + 0.3, [-2.75, 1.0, 2.35, -0.05, 0.84]]])(t); camera.position.set(x + c[0], c[1], LANE + c[2]); camera.lookAt(x + c[3], c[4], LANE);
    }
    if (s3) {
      if (t < VIA) { const c = CAM3(t); camera.position.set(c[0], c[1], c[2]); camera.lookAt(c[3], c[4], c[5]); }
      else { const [a, r, y, ly, lz] = ORB(t); const sp = 0.42 * n, cx = Math.sin(a) * r, cz2 = Math.cos(a) * r; camera.position.set(cx + sp, y, cz2); camera.lookAt(sp + (cz2 > 1 && lz < 0 ? cx * lz / cz2 * smooth(ramp(cz2, 1, 3)) : 0), ly, lz); }
      const k = smooth(ramp(t, ene - 0.1, P('b6', 'enorme', 0, true))), sc = smooth(ramp(t, acc - 0.35, acc + 0.1)), giu = 1 - smooth(ramp(t, acc + 0.3, acc + 1.6));
      const l = (0.12 + 0.88 * k) * (1 + 0.6 * sc) * lerp(0.16, 1, giu); calda.intensity = 0.95 * l * (1 + 0.05 * Math.sin(tn * 13)); cartaM.emissiveIntensity = 0.16 * k * lerp(0.4, 1, giu);
      gl1.scale.setScalar(0.3 + 1.7 * l); gl1.material.opacity = 0.34 * l; gl2.scale.setScalar(0.15 + 0.5 * l); gl2.material.opacity = 0.3 * k * l;
      formula.visible = k > 0.02 && t < acc + 0.6; const fk = smooth(ramp(t, ene + 0.05, ene + 0.75)), fo = 1 - smooth(ramp(t, VIA, VIA + 0.6)); formula.material.opacity = fk * fo; formula.position.set(0.12, 1.35 + 0.42 * fk, -0.45); formula.scale.set(0.95, 0.297, 1).multiplyScalar(0.45 + 0.62 * fk);
      FAV.forEach((s, i) => { const d = (tn * (0.35 + 0.3 * hash(i * 3)) + hash(i)) % 1, a = hash(i * 7) * 6.28 + tn * 0.6; s.visible = k > 0.03; s.position.set(LUCEF.x + Math.cos(a) * (0.1 + 0.5 * d), LUCEF.y - 0.1 + d * 1.3, LUCEF.z + Math.sin(a) * (0.1 + 0.4 * d)); s.material.opacity = k * giu * Math.sin(d * Math.PI) * 0.9; });
      const R = t < acc ? -5 : 2 + 165 * Math.pow(clamp01((t - acc) / (B.b7[1] + 0.3 - acc)), 1.35); lm.uniforms.uR.value = R; const ov = clamp01((t - acc) / 1.1);
      onda.visible = ov > 0.2 && ov < 1; onda.scale.setScalar(Math.max(0.1, 14 * ov)); onda.material.opacity = 0.7 * (1 - ov) ** 1.5;
      { const c0 = P('b8', 'Buon') - 0.5, u = (t - c0) / 2.6; COMETA.forEach((s, i) => { const w = u - i * 0.011; s.visible = u > 0 && w > 0 && w < 1.1; s.position.set(lerp(-75, 62, w), lerp(66, 44, w) - 26 * (w - 0.5) ** 2, -400); s.material.opacity = Math.min(1, u * 6) * (1 - smooth(ramp(u, 0.75, 1.05))) * (i ? 0.55 * (1 - i / 34) : 1); }); }
      vap.forEach(v => { const q = (v.k + tn * 0.045) % 1; v.s.position.set(v.x + q * 9, v.y + q * 20, v.z); v.s.scale.setScalar(9 + 15 * q); v.s.material.opacity = 0.34 * Math.sin(Math.min(1, q * 3) * 1.57) * (1 - q) * n; });
    }
    nm.uniforms.uT.value = tn + 20; nm.uniforms.uC.value.copy(camera.position); nm.uniforms.uO.value = s1 ? 0.8 : 0.9;
  }
  return { scene, camera, aggiorna };
}
const lerpV = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
function cv(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
let _v = null; function vapTex() { return _v || (_v = cv(128, 128, g => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, 'rgba(255,255,255,0.9)'); r.addColorStop(0.5, 'rgba(255,255,255,0.4)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); })); }
